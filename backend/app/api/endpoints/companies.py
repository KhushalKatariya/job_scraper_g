from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
import logging

from app.db.session import get_db, SessionLocal
from app.schemas.company import CompanyCreate, CompanyResponse, CompanyUpdate
from app.crud import company as crud_company
from app.services.scraper.worker import ScraperWorker

logger = logging.getLogger(__name__)
router = APIRouter()

async def run_scraper_background(company_id: int):
    """Background task function that instantiates its own database session."""
    async with SessionLocal() as db:
        try:
            company = await crud_company.get_company(db, company_id)
            if not company:
                logger.error(f"Background Scraper: Company {company_id} not found in database.")
                return
            worker = ScraperWorker(db)
            await worker.scrape_company(company)
        except Exception as e:
            logger.error(f"Background Scraper: Error scraping company {company_id} - {e}", exc_info=True)

@router.get("/", response_model=List[CompanyResponse])
async def read_companies(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db)
):
    """List all registered companies."""
    return await crud_company.get_companies(db, skip=skip, limit=limit)

@router.post("/", response_model=CompanyResponse, status_code=status.HTTP_201_CREATED)
async def create_company(
    company_in: CompanyCreate,
    db: AsyncSession = Depends(get_db)
):
    """Register a new target company with scraper configurations."""
    db_company = await crud_company.get_company_by_name(db, name=company_in.name)
    if db_company:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A company with this name is already registered."
        )
    return await crud_company.create_company(db, obj_in=company_in)

@router.get("/{company_id}", response_model=CompanyResponse)
async def read_company(
    company_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get a single company details by ID."""
    company = await crud_company.get_company(db, company_id=company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company

@router.put("/{company_id}", response_model=CompanyResponse)
async def update_company(
    company_id: int,
    company_in: CompanyUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update configurations or details of an existing company."""
    company = await crud_company.get_company(db, company_id=company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return await crud_company.update_company(db, db_obj=company, obj_in=company_in)

@router.delete("/{company_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_company(
    company_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Delete a company and all its associated jobs (via cascade cascade)."""
    success = await crud_company.delete_company(db, company_id=company_id)
    if not success:
        raise HTTPException(status_code=404, detail="Company not found")
    return None

@router.post("/{company_id}/scrape", status_code=status.HTTP_202_ACCEPTED)
async def trigger_scrape(
    company_id: int,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    """Asynchronously triggers a scrape workflow for the specified company."""
    company = await crud_company.get_company(db, company_id=company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
        
    background_tasks.add_task(run_scraper_background, company.id)
    return {
        "message": f"Scrape job for '{company.name}' queued successfully. Processing in background.",
        "company_id": company.id
    }
