from typing import List, Optional
from datetime import datetime
from sqlalchemy import select, update, delete
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.models import Company
from app.schemas.company import CompanyCreate, CompanyUpdate

async def get_company(db: AsyncSession, company_id: int) -> Optional[Company]:
    result = await db.execute(select(Company).where(Company.id == company_id))
    return result.scalars().first()

async def get_company_by_name(db: AsyncSession, name: str) -> Optional[Company]:
    result = await db.execute(select(Company).where(Company.name == name))
    return result.scalars().first()

async def get_companies(db: AsyncSession, skip: int = 0, limit: int = 100) -> List[Company]:
    result = await db.execute(select(Company).offset(skip).limit(limit))
    return list(result.scalars().all())

async def create_company(db: AsyncSession, obj_in: CompanyCreate) -> Company:
    db_obj = Company(
        name=obj_in.name,
        base_url=obj_in.base_url,
        jobs_page_url=obj_in.jobs_page_url,
        job_list_selector=obj_in.job_list_selector,
        title_selector=obj_in.title_selector,
        department_selector=obj_in.department_selector,
        location_selector=obj_in.location_selector,
        link_selector=obj_in.link_selector,
        description_selector=obj_in.description_selector,
        scraper_type=obj_in.scraper_type
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

async def update_company(db: AsyncSession, db_obj: Company, obj_in: CompanyUpdate) -> Company:
    update_data = obj_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_obj, field, value)
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

async def delete_company(db: AsyncSession, company_id: int) -> bool:
    result = await db.execute(delete(Company).where(Company.id == company_id))
    await db.commit()
    return result.rowcount > 0

async def update_company_scraped_time(db: AsyncSession, company_id: int) -> Optional[Company]:
    # Update timestamp
    stmt = (
        update(Company)
        .where(Company.id == company_id)
        .values(last_scraped_at=datetime.now())
        .returning(Company)
    )
    result = await db.execute(stmt)
    await db.commit()
    return result.scalars().first()
