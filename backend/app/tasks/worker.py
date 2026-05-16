from ..agents.crew import RecruitmentCrew

def process_recruitment_workflow(job_id, candidate_id, resume_text):
    # Synchronous execution for demo
    crew = RecruitmentCrew(job_requirements="Senior AI Engineer", resume_data=resume_text)
    result = crew.run()
    return str(result)
