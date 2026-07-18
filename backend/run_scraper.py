import asyncio
import argparse
import sys
import os
import logging
from sqlalchemy import select

# Ensure backend folder is in path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.db.session import SessionLocal
from app.db.models import Company
from app.services.scraper.worker import ScraperWorker

# Configure Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger("run_scraper")

async def run_scraper(company_id: Optional[int] = None):
    async with SessionLocal() as db:
        worker = ScraperWorker(db)
        
        if company_id:
            # Query specific company
            result = await db.execute(select(Company).where(Company.id == company_id))
            company = result.scalars().first()
            if not company:
                logger.error(f"Company with ID {company_id} not found in database.")
                return
            companies = [company]
        else:
            # Query all registered companies
            result = await db.execute(select(Company))
            companies = list(result.scalars().all())
            if not companies:
                logger.warning("No companies found in database to scrape. Register companies first via the API.")
                return
                
        logger.info(f"Starting scraping workflow for {len(companies)} companies...")
        for company in companies:
            try:
                logger.info(f"Initiating scrape for company: '{company.name}' ({company.jobs_page_url})...")
                jobs = await worker.scrape_company(company)
                logger.info(f"Finished scraping '{company.name}'. Found/Updated {len(jobs)} jobs in database.")
            except Exception as e:
                logger.error(f"Scraper worker encountered an unhandled exception for '{company.name}': {e}", exc_info=True)

if __name__ == "__main__":
    # Handle optional command line arguments
    parser = argparse.ArgumentParser(description="Standalone CLI to run the background job scraping worker.")
    parser.add_argument("--company-id", type=int, help="Optional database ID of a specific company to scrape. Scrapes all companies if omitted.")
    args = parser.parse_args()
    
    # Import Optional here since it's only needed for type hinting the function signature
    from typing import Optional
    
    asyncio.run(run_scraper(company_id=args.company_id))
