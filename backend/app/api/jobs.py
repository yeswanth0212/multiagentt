from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
from ..db.mongodb import db
from pydantic import BaseModel, Field
from bson import ObjectId

router = APIRouter()

class JobPost(BaseModel):
    title: str
    description: str
    requirements: List[str]
    skills: List[str] = []
    experience: str = ""
    salary_range: str
    location: str
    hiring_type: str = "Full-time"
    interview_rounds: int = 3
    priority_level: str = "Normal"
    ai_evaluation_criteria: List[str] = []
    status: str = "active"

@router.post("/")
async def create_job(job: JobPost):
    result = await db.db.jobs.insert_one(job.dict())
    return {"id": str(result.inserted_id), **job.dict()}

@router.get("/")
async def get_jobs():
    jobs = []
    cursor = db.db.jobs.find()
    async for document in cursor:
        document["id"] = str(document.pop("_id"))
        jobs.append(document)
    return jobs

@router.put("/{job_id}")
async def update_job(job_id: str, job: JobPost):
    result = await db.db.jobs.update_one({"_id": ObjectId(job_id)}, {"$set": job.dict()})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Job not found or no changes made")
    return {"message": "Job updated successfully", "id": job_id}

@router.delete("/{job_id}")
async def delete_job(job_id: str):
    result = await db.db.jobs.delete_one({"_id": ObjectId(job_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"message": "Job deleted successfully"}

@router.patch("/{job_id}/status")
async def update_job_status(job_id: str, status: str):
    if status not in ["active", "inactive"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    result = await db.db.jobs.update_one({"_id": ObjectId(job_id)}, {"$set": {"status": status}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Job not found or status unchanged")
    return {"message": f"Job status updated to {status}"}

@router.get("/{job_id}/applicants")
async def get_job_applicants(job_id: str):
    applicants = []
    cursor = db.db.candidates.find({"job_id": job_id})
    async for document in cursor:
        document["id"] = str(document.pop("_id"))
        applicants.append(document)
    return applicants
