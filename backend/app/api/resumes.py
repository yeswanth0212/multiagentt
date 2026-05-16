from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from bson import ObjectId
from ..tasks.worker import process_recruitment_workflow
from ..agents.crew import RecruitmentCrew
from ..db.mongodb import db
import shutil
import os

router = APIRouter()

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

import omium

async def run_background_workflow(candidate_id: str, job_id: str):
    try:
        crew = RecruitmentCrew(job_requirements=f"Job ID: {job_id}", resume_data="Sample Resume Content", candidate_id=candidate_id)
        agent_result = await crew.run()
        
        # Store execution history in DB
        await db.db.candidates.update_one(
            {"_id": ObjectId(candidate_id)},
            {"$set": {"status": "completed", "agent_result": str(agent_result)}}
        )
    finally:
        # Explicitly flush Omium traces to ensure "Completed" status is sent to dashboard
        try:
            omium.flush()
        except:
            pass

@router.post("/upload")
async def upload_resume(job_id: str, candidate_email: str, background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    if not file.filename.endswith((".pdf", ".docx", ".txt")):
        raise HTTPException(status_code=400, detail="Invalid file type")

    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Store initial record
    candidate = {
        "email": candidate_email,
        "job_id": job_id,
        "resume_path": file_path,
        "status": "processing",
        "execution_history": []
    }
    result = await db.db.candidates.insert_one(candidate)
    candidate_id = str(result.inserted_id)
    
    # Dispatch workflow to background task queue for reliable long-running execution
    background_tasks.add_task(run_background_workflow, candidate_id, job_id)
    
    return {"message": "Resume uploaded and workflow dispatched", "candidate_id": candidate_id}


@router.get("/{candidate_id}/status")
async def get_status(candidate_id: str):
    candidate = await db.db.candidates.find_one({"_id": ObjectId(candidate_id)})
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    candidate["id"] = str(candidate.pop("_id"))
    return candidate
