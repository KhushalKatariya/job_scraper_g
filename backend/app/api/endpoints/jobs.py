from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from app.db.session import get_db
from app.schemas.job import JobResponse, PaginatedJobs
from app.crud import job as crud_job

router = APIRouter()

@router.get("/", response_model=PaginatedJobs)
async def read_jobs(
    search: Optional[str] = None,
    company_id: Optional[int] = None,
    location: Optional[str] = None,
    keyword: Optional[str] = None,
    skip: int = 0,
    limit: int = 20,
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve jobs with filtering and pagination.
    Supports PostgreSQL Full-Text Search on 'search' using a GIN index on title and description.
    """
    items, total = await crud_job.get_jobs(
        db,
        search=search,
        company_id=company_id,
        location=location,
        keyword=keyword,
        skip=skip,
        limit=limit
    )
    return PaginatedJobs(
        total=total,
        items=items,
        limit=limit,
        offset=skip
    )

@router.get("/{job_id}", response_model=JobResponse)
async def read_job(
    job_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Retrieve details for a single job opening."""
    job = await crud_job.get_job(db, job_id=job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_job(
    job_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Remove a job opening by its ID."""
    success = await crud_job.delete_job(db, job_id=job_id)
    if not success:
        raise HTTPException(status_code=404, detail="Job not found")
    return None
