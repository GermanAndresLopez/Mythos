from fastapi import APIRouter

from mythos.db import get_supabase_client

router = APIRouter()


@router.get("/map")
def get_map_data(
    year_start: int | None = None,
    year_end: int | None = None,
):
    client = get_supabase_client()

    cultures_result = client.table("cultures").select(
        "id, name, period_start, period_end, language_family, center_point"
    ).not_.is_("center_point", "null").execute()

    cultures = []
    for culture in cultures_result.data:
        accounts_query = client.table("accounts").select(
            "id, summary, year_min, year_max, year_certainty, interpretive_tradition, "
            "myths(id, title)"
        ).eq("culture_id", culture["id"])

        if year_start is not None:
            accounts_query = accounts_query.gte("year_max", year_start)
        if year_end is not None:
            accounts_query = accounts_query.lte("year_min", year_end)

        accounts_result = accounts_query.execute()

        point = culture.get("center_point")
        lat, lng = None, None
        if point and isinstance(point, dict) and "coordinates" in point:
            lng, lat = point["coordinates"]
        elif point and isinstance(point, str):
            import re
            match = re.search(r"POINT\(([^ ]+) ([^ ]+)\)", point)
            if match:
                lng, lat = float(match.group(1)), float(match.group(2))

        if lat is not None and lng is not None:
            cultures.append({
                "id": culture["id"],
                "name": culture["name"],
                "lat": lat,
                "lng": lng,
                "period_start": culture["period_start"],
                "period_end": culture["period_end"],
                "language_family": culture["language_family"],
                "accounts": accounts_result.data,
            })

    return {"cultures": cultures}
