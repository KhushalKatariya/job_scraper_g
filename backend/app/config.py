from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Job Aggregator API"
    API_V1_STR: str = "/api"
    
    # Database
    # Standard local PostgreSQL default matching the docker-compose setup
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgrespassword@localhost:5432/job_aggregator"
    
    # Scraper Settings
    USER_AGENT: str = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36"
    SCRAPER_TIMEOUT_SEC: int = 30
    
    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()
