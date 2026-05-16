from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import omium
from .core.config import settings
from dotenv import load_dotenv
import os

load_dotenv()
# Override settings with env vars if they are missing
# Initialize Omium optionally
OMIUM_KEY = os.getenv("OMIUM_API_KEY", "omium_clZDkQponaxOwS1vUwNaxB2IrTp1ovGt3q3IwVryVqc")
OMIUM_NAME = "yeswanths"
if OMIUM_KEY and OMIUM_KEY != "disabled":
    try:
        print(f"Initializing Omium Tracing for project: {OMIUM_NAME}...")
        omium.init(api_key=OMIUM_KEY, project=OMIUM_NAME)
    except Exception as e:
        print(f"Omium Initialization skipped: {e}")
else:
    print("Omium Tracing is disabled.")

from .db.mongodb import connect_to_mongo, close_mongo_connection
from .api import auth, jobs, resumes, websockets

app = FastAPI(title=settings.PROJECT_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pathlib import Path

app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(jobs.router, prefix="/jobs", tags=["Jobs"])
app.include_router(resumes.router, prefix="/resumes", tags=["Resumes"])
app.include_router(websockets.router, prefix="/ws", tags=["WebSockets"])

# Path to the built frontend
frontend_path = Path(__file__).parent.parent.parent / "frontend" / "dist"

if frontend_path.exists():
    app.mount("/assets", StaticFiles(directory=str(frontend_path / "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        # If the path looks like a file, try to serve it from dist
        file_path = frontend_path / full_path
        if file_path.is_file():
            return FileResponse(file_path)
        # Otherwise, serve index.html for React Router
        return FileResponse(frontend_path / "index.html")

@app.on_event("startup")
async def startup_db_client():
    await connect_to_mongo()

@app.on_event("shutdown")
async def shutdown_db_client():
    await close_mongo_connection()

@app.get("/api/health")
async def health():
    return {"status": "healthy"}
