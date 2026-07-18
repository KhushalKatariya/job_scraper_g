from typing import List, Optional, Tuple
from sqlalchemy import select, func, update, delete
from sqlalchemy.orm import joinedload
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.models import Job, Company
from app.schemas.job import JobCreate, JobUpdate

async def get_job(db: AsyncSession, job_id: int) -> Optional[Job]:
    result = await db.execute(
        select(Job)
        .options(joinedload(Job.company))
        .where(Job.id == job_id)
    )
    return result.scalars().first()

async def get_jobs(
    db: AsyncSession,
    search: Optional[str] = None,
    company_id: Optional[int] = None,
    location: Optional[str] = None,
    keyword: Optional[str] = None,
    skip: int = 0,
    limit: int = 100
) -> Tuple[List[Job], int]:
    # Build query with eager loading for Company
    query = select(Job).options(joinedload(Job.company))
    count_query = select(func.count(Job.id))
    
    filters = []
    
    if company_id is not None:
        filters.append(Job.company_id == company_id)
        
    if location:
        filters.append(Job.location.ilike(f"%{location}%"))
        
    if keyword:
        # Check if the keyword exists in the array
        filters.append(Job.detected_keywords.any(keyword))
        
    if search:
        # PostgreSQL Full-Text Search on search_vector
        filters.append(Job.search_vector.op("@@")(func.websearch_to_tsquery("english", search)))
        
    if filters:
        query = query.where(*filters)
        count_query = count_query.where(*filters)
        
    # Order by creation date descending
    query = query.order_by(Job.created_at.desc()).offset(skip).limit(limit)
    
    # Execute both queries
    jobs_result = await db.execute(query)
    count_result = await db.execute(count_query)
    
    return list(jobs_result.scalars().all()), count_result.scalar() or 0

async def upsert_jobs(db: AsyncSession, jobs_in: List[JobCreate]) -> List[Job]:
    if not jobs_in:
        return []
        
    inserted_jobs = []
    for job_in in jobs_in:
        # Use postgres specific insert for upsert logic
        stmt = pg_insert(Job).values(
            company_id=job_in.company_id,
            title=job_in.title,
            department=job_in.department,
            location=job_in.location,
            description=job_in.description,
            application_url=job_in.application_url,
            detected_keywords=job_in.detected_keywords,
        )
        
        # On conflict of application_url, update all mutable columns
        stmt = stmt.on_conflict_do_update(
            index_elements=['application_url'],
            set_={
                'title': stmt.excluded.title,
                'department': stmt.excluded.department,
                'location': stmt.excluded.location,
                'description': stmt.excluded.description,
                'detected_keywords': stmt.excluded.detected_keywords,
                'updated_at': func.now()
            }
        ).returning(Job)
        
        result = await db.execute(stmt)
        inserted_jobs.append(result.scalars().first())
        
    await db.commit()
    return inserted_jobs

async def delete_job(db: AsyncSession, job_id: int) -> bool:
    result = await db.execute(delete(Job).where(Job.id == job_id))
    await db.commit()
    return result.rowcount > 0
