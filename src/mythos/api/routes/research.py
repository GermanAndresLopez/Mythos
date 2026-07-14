from fastapi import APIRouter, BackgroundTasks, HTTPException
from pydantic import BaseModel, Field

from mythos.db import get_supabase_client
from mythos.services.research_pipeline import create_research_job, execute_research_job, execute_expand_culture

router = APIRouter()


class ResearchRequest(BaseModel):
    topic: str = Field(..., min_length=2)


class ExpandCultureRequest(BaseModel):
    myth_id: str
    culture_name: str


@router.post("/research")
def trigger_research(req: ResearchRequest, background_tasks: BackgroundTasks):
    job_id = create_research_job(req.topic)
    background_tasks.add_task(execute_research_job, job_id, req.topic)
    return {"job_id": job_id, "status": "pending"}


@router.post("/research/expand")
def expand_culture(req: ExpandCultureRequest, background_tasks: BackgroundTasks):
    client = get_supabase_client()
    myth = client.table("myths").select("title").eq("id", req.myth_id).execute()
    if not myth.data:
        raise HTTPException(status_code=404, detail="Mito no encontrado")

    myth_title = myth.data[0]["title"]
    topic = f"{myth_title} — expansión de {req.culture_name}"
    job_id = create_research_job(topic)
    background_tasks.add_task(execute_expand_culture, job_id, myth_title, req.culture_name, req.myth_id)
    return {"job_id": job_id, "status": "pending", "myth_id": req.myth_id}


@router.get("/research/{job_id}")
def get_research_status(job_id: str):
    client = get_supabase_client()
    result = client.table("research_jobs").select("*").eq("id", job_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Job not found")
    return result.data[0]
