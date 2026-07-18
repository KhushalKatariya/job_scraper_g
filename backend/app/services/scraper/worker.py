import logging
import re
from typing import List, Dict, Any, Optional
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import Company, Job
from app.schemas.job import JobCreate
from app.crud.job import upsert_jobs
from app.crud.company import update_company_scraped_time
from app.services.scraper.bs4_scraper import BS4Scraper
from app.services.scraper.playwright_scraper import PlaywrightScraper

logger = logging.getLogger(__name__)

# Predefined keywords representing common software engineering roles and technologies
KEYWORDS_LIST = [
    "python", "fastapi", "django", "flask", "react", "vue", "angular", "svelte",
    "typescript", "javascript", "golang", "go", "rust", "java", "c++", "c#", ".net",
    "php", "laravel", "ruby", "rails", "node", "nodejs", "docker", "kubernetes",
    "aws", "gcp", "azure", "sql", "postgresql", "mysql", "mongodb", "redis",
    "graphql", "machine learning", "deep learning", "nlp", "artificial intelligence",
    "ai", "data engineering", "devops", "ci/cd", "terraform", "html", "css",
    "tailwind", "sass", "nextjs", "nuxt", "nestjs", "express", "backend", "frontend",
    "fullstack", "mobile", "ios", "android", "flutter", "react native", "swift", "kotlin"
]

def detect_keywords(title: str, description: str) -> List[str]:
    combined_text = f"{title} {description}".lower()
    detected = []
    
    for kw in KEYWORDS_LIST:
        # Avoid matching short words like "go" inside other words (e.g. "government")
        # Special character handling for languages like C++, C#, .NET
        if kw in ["c++", "c#", ".net"]:
            pattern = re.escape(kw)
        else:
            pattern = rf"\b{re.escape(kw)}\b"
            
        if re.search(pattern, combined_text):
            detected.append(kw)
            
    return sorted(list(set(detected)))

class ScraperWorker:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.bs4_scraper = BS4Scraper()
        self.playwright_scraper = PlaywrightScraper()

    async def scrape_company(self, company: Company) -> List[Job]:
        logger.info(f"Worker: Starting scraping process for {company.name}")
        
        # Decide which scraper to use
        scraper = self.bs4_scraper
        if company.scraper_type.lower() == "playwright":
            scraper = self.playwright_scraper
            
        # Perform Scraping
        scraped_jobs_raw = await scraper.scrape(company)
        
        if not scraped_jobs_raw:
            logger.warning(f"Worker: No jobs extracted for {company.name}")
            # Update last_scraped_at even if empty (marks attempt)
            await update_company_scraped_time(self.db, company.id)
            return []
            
        logger.info(f"Worker: Extracted {len(scraped_jobs_raw)} raw jobs. Starting keyword detection and database upload.")
        
        # Prepare job schema objects
        jobs_to_upsert = []
        for job_raw in scraped_jobs_raw:
            title = job_raw.get("title", "Untitled Position")
            desc = job_raw.get("description", "")
            
            # Detect keywords
            keywords = detect_keywords(title, desc)
            
            job_in = JobCreate(
                company_id=company.id,
                title=title,
                department=job_raw.get("department"),
                location=job_raw.get("location") or "Remote / Unspecified",
                description=desc,
                application_url=job_raw["application_url"],
                detected_keywords=keywords
            )
            jobs_to_upsert.append(job_in)
            
        # Bulk upsert and update metadata timestamps
        upserted = await upsert_jobs(self.db, jobs_to_upsert)
        await update_company_scraped_time(self.db, company.id)
        
        logger.info(f"Worker: Successfully upserted/updated {len(upserted)} jobs for {company.name}.")
        return upserted
