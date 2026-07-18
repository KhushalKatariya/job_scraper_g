from abc import ABC, abstractmethod
from typing import List, Dict, Any
from app.db.models import Company

class BaseScraper(ABC):
      @abstractmethod
      async def scrape(self, company: Company) -> List[Dict[str, Any]]:
          """
          Scrape a company's jobs_page_url and return a list of extracted job listings.
          
          Expected output format for each job:
          {
              "title": str,
              "department": Optional[str],
              "location": Optional[str],
              "description": Optional[str],
              "application_url": str
          }
          """
          pass
