from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from app.config import settings
from app.api.router import api_router
from app.db.base import Base
from app.db.session import engine

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables on startup
    logger.info("Initializing database tables...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Database tables initialized successfully.")
    yield
    # Dispose connection pool on shutdown
    logger.info("Closing database connections...")
    await engine.dispose()

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Asynchronous FastAPI job aggregator backend with PostgreSQL full-text search and BeautifulSoup/Playwright scrapers.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Middleware configuration
# Allows standard React/Vite development server ports (3000, 5173) as well as wildcard fallbacks
origins = [
    "http://localhost",
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include main API router
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
async def root():
    return {
        "message": "Welcome to the Job Aggregator API",
        "docs_url": "/docs",
        "redoc_url": "/redoc",
        "status": "healthy"
    }
