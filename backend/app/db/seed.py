import asyncio
import os
from dotenv import load_dotenv
from .mongodb import connect_to_mongo, close_mongo_connection, db

load_dotenv()

DEFAULT_JOBS = [
    {
        "title": "AI Engineer",
        "description": "Design and implement cutting-edge AI models for enterprise applications.",
        "requirements": ["Master's in CS or related", "Strong math background"],
        "skills": ["Python", "PyTorch", "TensorFlow", "NLP", "LLMs"],
        "experience": "3+ years",
        "salary_range": "$140,000 - $180,000",
        "location": "San Francisco, CA (Hybrid)",
        "hiring_type": "Full-time",
        "interview_rounds": 4,
        "priority_level": "High",
        "ai_evaluation_criteria": ["Deep learning knowledge", "Production ML experience", "Problem-solving"],
        "status": "active"
    },
    {
        "title": "Full Stack Developer",
        "description": "Build scalable web applications using modern JavaScript frameworks and robust backend APIs.",
        "requirements": ["Bachelor's in CS", "Proven track record of shipping products"],
        "skills": ["React", "Node.js", "TypeScript", "MongoDB", "AWS"],
        "experience": "4+ years",
        "salary_range": "$120,000 - $160,000",
        "location": "Remote",
        "hiring_type": "Full-time",
        "interview_rounds": 3,
        "priority_level": "Normal",
        "ai_evaluation_criteria": ["Frontend architecture", "API design", "Database optimization"],
        "status": "active"
    },
    {
        "title": "Data Scientist",
        "description": "Analyze complex datasets to extract actionable insights and build predictive models.",
        "requirements": ["Ph.D. or Master's in Statistics/CS", "Experience with large datasets"],
        "skills": ["Python", "R", "SQL", "Scikit-Learn", "Data Visualization"],
        "experience": "2+ years",
        "salary_range": "$130,000 - $170,000",
        "location": "New York, NY",
        "hiring_type": "Full-time",
        "interview_rounds": 3,
        "priority_level": "Normal",
        "ai_evaluation_criteria": ["Statistical modeling", "Data wrangling", "Business acumen"],
        "status": "active"
    },
    {
        "title": "Cloud Engineer",
        "description": "Design, deploy, and manage scalable cloud infrastructure.",
        "requirements": ["AWS/GCP Certification", "Infrastructure as Code expertise"],
        "skills": ["AWS", "Terraform", "Kubernetes", "Linux", "Networking"],
        "experience": "5+ years",
        "salary_range": "$150,000 - $190,000",
        "location": "Austin, TX",
        "hiring_type": "Full-time",
        "interview_rounds": 4,
        "priority_level": "High",
        "ai_evaluation_criteria": ["Cloud architecture", "Security best practices", "Automation"],
        "status": "active"
    },
    {
        "title": "DevOps Engineer",
        "description": "Streamline CI/CD pipelines and ensure high availability of production systems.",
        "requirements": ["Strong scripting skills", "Experience with microservices"],
        "skills": ["Docker", "Kubernetes", "Jenkins", "GitLab CI", "Python"],
        "experience": "3+ years",
        "salary_range": "$130,000 - $160,000",
        "location": "Remote",
        "hiring_type": "Full-time",
        "interview_rounds": 3,
        "priority_level": "Normal",
        "ai_evaluation_criteria": ["Pipeline creation", "System monitoring", "Troubleshooting"],
        "status": "active"
    },
    {
        "title": "Cybersecurity Analyst",
        "description": "Monitor networks, detect threats, and implement security protocols.",
        "requirements": ["CISSP or CEH certification", "Experience with SIEM tools"],
        "skills": ["Network Security", "Penetration Testing", "SIEM", "Incident Response"],
        "experience": "4+ years",
        "salary_range": "$110,000 - $150,000",
        "location": "Washington, D.C.",
        "hiring_type": "Full-time",
        "interview_rounds": 3,
        "priority_level": "High",
        "ai_evaluation_criteria": ["Threat intelligence", "Vulnerability assessment", "Security auditing"],
        "status": "active"
    },
    {
        "title": "AR/VR Developer",
        "description": "Create immersive augmented and virtual reality experiences.",
        "requirements": ["Experience with 3D math", "Portfolio of AR/VR projects"],
        "skills": ["Unity", "C#", "Unreal Engine", "C++", "3D Modeling"],
        "experience": "2+ years",
        "salary_range": "$120,000 - $160,000",
        "location": "Seattle, WA",
        "hiring_type": "Contract",
        "interview_rounds": 3,
        "priority_level": "Normal",
        "ai_evaluation_criteria": ["3D Graphics", "Performance optimization", "UX design for spatial computing"],
        "status": "active"
    },
    {
        "title": "Backend Python Developer",
        "description": "Build and maintain high-performance backend services and APIs.",
        "requirements": ["Deep understanding of Python", "Experience with ASGI/WSGI frameworks"],
        "skills": ["Python", "FastAPI", "Django", "PostgreSQL", "Redis"],
        "experience": "3+ years",
        "salary_range": "$125,000 - $165,000",
        "location": "Remote",
        "hiring_type": "Full-time",
        "interview_rounds": 3,
        "priority_level": "Normal",
        "ai_evaluation_criteria": ["System design", "Database architecture", "Async programming"],
        "status": "active"
    },
    {
        "title": "Frontend React Developer",
        "description": "Craft beautiful, responsive, and highly interactive user interfaces.",
        "requirements": ["Strong UI/UX sensibilities", "Experience with state management"],
        "skills": ["React", "JavaScript", "CSS/Tailwind", "Redux/Zustand", "Framer Motion"],
        "experience": "3+ years",
        "salary_range": "$115,000 - $155,000",
        "location": "Remote",
        "hiring_type": "Full-time",
        "interview_rounds": 2,
        "priority_level": "Normal",
        "ai_evaluation_criteria": ["Component design", "Performance optimization", "CSS mastery"],
        "status": "active"
    },
    {
        "title": "Machine Learning Engineer",
        "description": "Deploy and scale machine learning models in production environments.",
        "requirements": ["Experience with model deployment", "Strong software engineering skills"],
        "skills": ["Python", "MLOps", "Docker", "AWS SageMaker", "PyTorch"],
        "experience": "4+ years",
        "salary_range": "$145,000 - $185,000",
        "location": "Boston, MA",
        "hiring_type": "Full-time",
        "interview_rounds": 4,
        "priority_level": "High",
        "ai_evaluation_criteria": ["Model scaling", "Inference optimization", "Engineering best practices"],
        "status": "active"
    }
]

async def seed_db():
    print("Connecting to MongoDB...")
    await connect_to_mongo()
    
    print("Clearing existing jobs...")
    await db.db.jobs.delete_many({})
    
    print("Seeding 10 default jobs...")
    result = await db.db.jobs.insert_many(DEFAULT_JOBS)
    
    print(f"Successfully inserted {len(result.inserted_ids)} jobs.")
    await close_mongo_connection()

if __name__ == "__main__":
    asyncio.run(seed_db())
