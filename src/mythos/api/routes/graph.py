from fastapi import APIRouter

from mythos.db import get_supabase_client

router = APIRouter()


@router.get("/graph")
def get_graph_data(
    period_start: int | None = None,
    period_end: int | None = None,
    tradition: str | None = None,
):
    client = get_supabase_client()

    query = client.table("accounts").select(
        "id, summary, year_min, year_max, interpretive_tradition, "
        "cultures(id, name, period_start, period_end, language_family), "
        "myths(id, title, description)"
    )

    if tradition:
        query = query.eq("interpretive_tradition", tradition)
    if period_start is not None:
        query = query.gte("year_max", period_start)
    if period_end is not None:
        query = query.lte("year_min", period_end)

    result = query.execute()

    cultures = {}
    myths = {}
    edges = []

    for account in result.data:
        culture = account["cultures"]
        myth = account["myths"]
        cultures[culture["id"]] = culture
        myths[myth["id"]] = myth
        edges.append({
            "source": culture["id"],
            "target": myth["id"],
            "account_id": account["id"],
            "summary": account["summary"],
            "tradition": account["interpretive_tradition"],
        })

    return {
        "nodes": {
            "cultures": list(cultures.values()),
            "myths": list(myths.values()),
        },
        "edges": edges,
    }
