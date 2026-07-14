import re

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from mythos.services.embedding_service import generate_embedding
from mythos.db import get_supabase_client

router = APIRouter()


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=2)
    threshold: float = Field(default=0.85, ge=0.0, le=1.0)
    limit: int = Field(default=5, ge=1, le=20)


def _parse_point(point_data) -> tuple[float, float] | None:
    if not point_data:
        return None
    if isinstance(point_data, dict):
        if "coordinates" in point_data:
            lng, lat = point_data["coordinates"]
            return (lat, lng)
        if "lat" in point_data and "lng" in point_data:
            return (point_data["lat"], point_data["lng"])
    if isinstance(point_data, str):
        match = re.search(r"POINT\(([^ ]+) ([^ ]+)\)", point_data)
        if match:
            return (float(match.group(2)), float(match.group(1)))
    return None


def _enrich_myth(client, myth: dict) -> dict:
    accounts = (
        client.table("accounts")
        .select("*, cultures(*), sources(*)")
        .eq("myth_id", myth["id"])
        .execute()
    )
    for account in accounts.data:
        motifs_result = (
            client.table("account_motifs")
            .select("motifs(id, name)")
            .eq("account_id", account["id"])
            .execute()
        )
        account["motifs"] = [m["motifs"] for m in motifs_result.data]

        culture = account.get("cultures", {})
        coords = _parse_point(culture.get("center_point"))
        if coords:
            culture["lat"] = coords[0]
            culture["lng"] = coords[1]
        else:
            culture["lat"] = None
            culture["lng"] = None

    return {**myth, "accounts": accounts.data}


@router.post("/search")
def search_myths(req: SearchRequest):
    embedding = generate_embedding(req.query)
    client = get_supabase_client()

    result = client.rpc("match_myths", {
        "query_embedding": embedding,
        "match_threshold": req.threshold,
        "match_count": req.limit,
    }).execute()

    myths = [_enrich_myth(client, myth) for myth in result.data]
    return {"results": myths, "query": req.query}


@router.get("/myth/{myth_id}")
def get_myth_by_id(myth_id: str):
    client = get_supabase_client()
    result = client.table("myths").select("id, title, description").eq("id", myth_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Mito no encontrado")
    return _enrich_myth(client, result.data[0])
