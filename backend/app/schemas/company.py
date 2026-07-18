from pydantic import BaseModel, HttpUrl, Field
from typing import Optional
from datetime import datetime

class CompanyBase(BaseModel):
    name: str = Field(..., description="Unique name of the company")
    base_url: str = Field(..., description="Root URL of the company website")
    jobs_page_url: str = Field(..., description="Direct URL to the company's job openings page")
    
    # CSS Selectors for Scraping (Optional, enables modular scraper)
    job_list_selector: Optional[str] = Field(None, description="CSS selector for the list of job cards/elements")
    title_selector: Optional[str] = Field(None, description="CSS selector for the job title inside a card")
    department_selector: Optional[str] = Field(None, description="CSS selector for the job department/category")
    location_selector: Optional[str] = Field(None, description="CSS selector for the job location")
    link_selector: Optional[str] = Field(None, description="CSS selector for the job detail/application link")
    description_selector: Optional[str] = Field(None, description="CSS selector for the job description text on details page")
    
    scraper_type: str = Field("bs4", description="Scraper engine: 'bs4' or 'playwright'")

class CompanyCreate(CompanyBase):
    pass

class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    base_url: Optional[str] = None
    jobs_page_url: Optional[str] = None
    job_list_selector: Optional[str] = None
    title_selector: Optional[str] = None
    department_selector: Optional[str] = None
    location_selector: Optional[str] = None
    link_selector: Optional[str] = None
    description_selector: Optional[str] = None
    scraper_type: Optional[str] = None

class CompanyInDBBase(CompanyBase):
    id: int
    last_scraped_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class CompanyResponse(CompanyInDBBase):
    pass
