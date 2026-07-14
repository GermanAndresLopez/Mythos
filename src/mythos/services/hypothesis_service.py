import math
from itertools import combinations

from mythos.db import get_supabase_client
from mythos.services.gemini_client import _get_client
from mythos.config import settings

WEIGHTS = {
    "independent_attestation": 0.35,
    "motif_overlap": 0.30,
    "temporal_proximity": 0.15,
    "source_quality": 0.20,
}

SOURCE_TYPE_SCORES = {
    "primaria": 1.0,
    "academica": 0.8,
    "divulgativa": 0.4,
    "especulativa": 0.2,
}


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlon / 2) ** 2
    )
    return R * 2 * math.asin(math.sqrt(a))


def _parse_point(point_data) -> tuple[float, float] | None:
    if not point_data:
        return None
    if isinstance(point_data, dict) and "coordinates" in point_data:
        lng, lat = point_data["coordinates"]
        return (lat, lng)
    if isinstance(point_data, str):
        import re
        match = re.search(r"POINT\(([^ ]+) ([^ ]+)\)", point_data)
        if match:
            return (float(match.group(2)), float(match.group(1)))
    return None


def _score_independent_attestation(cultures_with_coords: list[tuple[str, tuple[float, float] | None]]) -> float:
    n = len(cultures_with_coords)
    if n <= 1:
        return 0.0

    coords = [(cid, c) for cid, c in cultures_with_coords if c is not None]
    if len(coords) < 2:
        return min(n / 5, 1.0) * 0.5

    isolated_pairs = 0
    total_pairs = 0
    for (_, c1), (_, c2) in combinations(coords, 2):
        total_pairs += 1
        dist = _haversine_km(c1[0], c1[1], c2[0], c2[1])
        if dist > 3000:
            isolated_pairs += 1

    if total_pairs == 0:
        return 0.0
    isolation_ratio = isolated_pairs / total_pairs
    culture_factor = min(n / 5, 1.0)
    return culture_factor * 0.4 + isolation_ratio * 0.6


def _score_motif_overlap(accounts_motifs: list[set[str]]) -> float:
    if len(accounts_motifs) < 2:
        return 0.0

    jaccard_scores = []
    for s1, s2 in combinations(accounts_motifs, 2):
        if not s1 and not s2:
            continue
        union = s1 | s2
        if not union:
            continue
        intersection = s1 & s2
        jaccard_scores.append(len(intersection) / len(union))

    return sum(jaccard_scores) / len(jaccard_scores) if jaccard_scores else 0.0


def _score_temporal_proximity(year_ranges: list[tuple[int | None, int | None]]) -> float:
    valid = [(ymin, ymax) for ymin, ymax in year_ranges if ymin is not None and ymax is not None]
    if len(valid) < 2:
        return 0.5

    overlaps = 0
    total_pairs = 0
    for (a_min, a_max), (b_min, b_max) in combinations(valid, 2):
        total_pairs += 1
        if a_min <= b_max and b_min <= a_max:
            overlaps += 1

    return overlaps / total_pairs if total_pairs else 0.5


def _score_source_quality(sources: list[str]) -> float:
    if not sources:
        return 0.0
    scores = [SOURCE_TYPE_SCORES.get(s, 0.2) for s in sources]
    return sum(scores) / len(scores)


def calculate_hypothesis(myth_id: str) -> dict:
    client = get_supabase_client()

    accounts = client.table("accounts").select(
        "id, culture_id, year_min, year_max, cultures(id, name, center_point)"
    ).eq("myth_id", myth_id).execute()

    if not accounts.data:
        return {"confidence_score": 0.0, "summary": "Sin datos suficientes."}

    cultures_with_coords = []
    for acc in accounts.data:
        culture = acc["cultures"]
        coords = _parse_point(culture.get("center_point"))
        cultures_with_coords.append((culture["id"], coords))

    accounts_motifs_sets = []
    for acc in accounts.data:
        motifs_result = client.table("account_motifs").select(
            "motifs(name)"
        ).eq("account_id", acc["id"]).execute()
        motif_names = {m["motifs"]["name"] for m in motifs_result.data}
        accounts_motifs_sets.append(motif_names)

    year_ranges = [(acc["year_min"], acc["year_max"]) for acc in accounts.data]

    all_sources = []
    for acc in accounts.data:
        sources_result = client.table("sources").select(
            "source_type"
        ).eq("account_id", acc["id"]).execute()
        all_sources.extend([s["source_type"] for s in sources_result.data])

    f1 = _score_independent_attestation(cultures_with_coords)
    f2 = _score_motif_overlap(accounts_motifs_sets)
    f3 = _score_temporal_proximity(year_ranges)
    f4 = _score_source_quality(all_sources)

    confidence_score = (
        WEIGHTS["independent_attestation"] * f1
        + WEIGHTS["motif_overlap"] * f2
        + WEIGHTS["temporal_proximity"] * f3
        + WEIGHTS["source_quality"] * f4
    )
    confidence_score = round(min(max(confidence_score, 0.0), 1.0), 3)

    myth = client.table("myths").select("title").eq("id", myth_id).single().execute()
    culture_names = list({acc["cultures"]["name"] for acc in accounts.data})
    n_cultures = len(culture_names)

    confidence_label = "alta" if confidence_score > 0.65 else "media" if confidence_score > 0.35 else "baja"

    summary = (
        f"Evento con atestación en {n_cultures} civilizaciones "
        f"({', '.join(culture_names)}). "
        f"Confianza: {confidence_label} ({confidence_score:.2f})."
    )

    factors = {
        "independent_attestation": round(f1, 3),
        "motif_overlap": round(f2, 3),
        "temporal_proximity": round(f3, 3),
        "source_quality": round(f4, 3),
    }

    existing = client.table("hypotheses").select("id").eq("myth_id", myth_id).execute()
    hypothesis_data = {
        "myth_id": myth_id,
        "confidence_score": confidence_score,
        "summary": summary,
        "generated_at": "now()",
    }

    if existing.data:
        client.table("hypotheses").update(hypothesis_data).eq("myth_id", myth_id).execute()
    else:
        import uuid
        hypothesis_data["id"] = str(uuid.uuid4())
        client.table("hypotheses").insert(hypothesis_data).execute()

    return {
        "myth_id": myth_id,
        "confidence_score": confidence_score,
        "summary": summary,
        "factors": factors,
    }
