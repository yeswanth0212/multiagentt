from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "PlacementPilot AI"
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "placement_pilot"
    SECRET_KEY: str = "SUPER_SECRET_KEY_REPLACE_ME"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    REDIS_URL: str = "redis://localhost:6379/0"
    
    SENDGRID_API_KEY: Optional[str] = None
    FROM_EMAIL: str = "noreply@placementpilot.ai"
    
    OPENAI_API_KEY: Optional[str] = None
    TAVILY_API_KEY: Optional[str] = None
    
    OMIUM_API_KEY: Optional[str] = None
    OMIUM_API_NAME: str = "PlacementPilotAI"

    class Config:
        env_file = ".env"

settings = Settings()
