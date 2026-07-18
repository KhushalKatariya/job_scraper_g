from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from app.schemas.company import CompanyResponse

class JobBase(BaseModel):
    title: str = Field(..., description="Job title")
    department: Optional[str] = Field(None, description="Department/Team offering the job")
    location: Optional[str] = Field(None, description="Job location")
    description: Optional[str] = Field(None, description="Detailed job description")
    application_url: str = Field(..., description="Direct link to the job page or application page")
    detected_keywords: List[str] = Field(default=[], description="Keywords identified in the job title/description")

class JobCreate(JobBase):
    company_id: int

class JobUpdate(BaseModel):
    title: Optional[str] = None
    department: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    application_url: Optional[str] = None
    detected_keywords: Optional[List[str]] = None

class JobInDBBase(JobBase):
    id: int
    company_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class JobResponse(JobInDBBase):
    company: Optional[CompanyResponse] = None

class PaginatedJobs(BaseModel):
    total: int
    items: List[JobResponse]
    limit: int
    offset: int
