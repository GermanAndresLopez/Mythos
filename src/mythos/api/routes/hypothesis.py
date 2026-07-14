from fastapi import APIRouter, HTTPException

from mythos.db import get_supabase_client
from mythos.services.hypothesis_service import calculate_hypothesis

router = APIRouter()


@router.get("/hypothesis/{myth_id}")
def get_hypothesis(myth_id: str):
    client = get_supabase_client()

    existing = client.table("hypotheses").select("*").eq("myth_id", myth_id).execute()
    if existing.data:
        hypothesis = existing.data[0]
        accounts = client.table("accounts").select(
            "id, culture_id, year_min, year_max, cultures(id, name, center_point)"
        ).eq("myth_id", myth_id).execute()

        result = calculate_hypothesis(myth_id)
        return result

    myth = client.table("myths").select("id").eq("id", myth_id).execute()
    if not myth.data:
        raise HTTPException(status_code=404, detail="Myth not found")

    result = calculate_hypothesis(myth_id)
    return result
