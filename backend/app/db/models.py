from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Index, Computed
from sqlalchemy.dialects.postgresql import ARRAY, TSVECTOR
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base import Base

class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True, index=True)
    base_url = Column(String, nullable=False)
    jobs_page_url = Column(String, nullable=False)
    
    # Scraper config CSS selectors
    job_list_selector = Column(String, nullable=True)
    title_selector = Column(String, nullable=True)
    department_selector = Column(String, nullable=True)
    location_selector = Column(String, nullable=True)
    link_selector = Column(String, nullable=True)
    description_selector = Column(String, nullable=True)
    scraper_type = Column(String, default="bs4", nullable=False) # 'bs4' or 'playwright'

    last_scraped_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    jobs = relationship("Job", back_populates="company", cascade="all, delete-orphan")

class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    department = Column(String, nullable=True)
    location = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    application_url = Column(String, nullable=False, unique=True, index=True)
    detected_keywords = Column(ARRAY(String), default=[], nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    company = relationship("Company", back_populates="jobs")

    # PostgreSQL Full-Text Search Vector
    # Combines title and description into a stored tsvector
    search_vector = Column(
        TSVECTOR,
        Computed(
            "to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, ''))",
            persisted=True
        )
    )

# GIN Index for rapid full text searches
Index("ix_jobs_search_vector", Job.search_vector, postgresql_using="gin")
