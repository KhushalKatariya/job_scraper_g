import httpx
from bs4 import BeautifulSoup
from urllib.parse import urljoin
from typing import List, Dict, Any, Optional
import logging
import asyncio

from app.db.models import Company
from app.services.scraper.base import BaseScraper
from app.config import settings

logger = logging.getLogger(__name__)

class BS4Scraper(BaseScraper):
    def __init__(self):
        self.headers = {"User-Agent": settings.USER_AGENT}
        self.timeout = settings.SCRAPER_TIMEOUT_SEC

    async def scrape(self, company: Company) -> List[Dict[str, Any]]:
        logger.info(f"BS4 Scraper: Scraping {company.name} at {company.jobs_page_url}")
        
        async with httpx.AsyncClient(headers=self.headers, timeout=self.timeout, follow_redirects=True) as client:
            try:
                response = await client.get(company.jobs_page_url)
                response.raise_for_status()
                html = response.text
            except Exception as e:
                logger.error(f"BS4 Scraper: Failed to fetch {company.jobs_page_url} for {company.name} - {str(e)}")
                return []
            
            soup = BeautifulSoup(html, "html.parser")
            jobs = []

            # 1. Custom CSS Selector Parsing
            if company.job_list_selector:
                jobs = self._parse_with_selectors(soup, company)
            # 2. Heuristic-based Parsing (Fallback)
            else:
                jobs = self._parse_with_heuristics(soup, company)

            # 3. Fetch description for each job if description_selector is configured
            if company.description_selector and jobs:
                # Scrape descriptions in parallel with limited concurrency
                sem = asyncio.Semaphore(5)
                
                async def fetch_desc(job: Dict[str, Any]):
                    async with sem:
                        try:
                            res = await client.get(job["application_url"])
                            if res.status_code == 200:
                                detail_soup = BeautifulSoup(res.text, "html.parser")
                                desc_el = detail_soup.select_one(company.description_selector)
                                if desc_el:
                                    job["description"] = desc_el.get_text(separator="\n").strip()
                        except Exception as e:
                            logger.warning(f"Failed to fetch description for {job['application_url']}: {e}")

                await asyncio.gather(*(fetch_desc(job) for job in jobs))

            # Fill in description defaults if empty
            for job in jobs:
                if not job.get("description"):
                    job["description"] = f"Job listing for {job['title']} at {company.name}. Learn more and apply on their careers page."

            return jobs

    def _parse_with_selectors(self, soup: BeautifulSoup, company: Company) -> List[Dict[str, Any]]:
        jobs = []
        containers = soup.select(company.job_list_selector)
        
        for container in containers:
            try:
                # Title
                title = "Untitled Position"
                if company.title_selector:
                    title_el = container.select_one(company.title_selector)
                    if title_el:
                        title = title_el.get_text().strip()
                
                # Link
                url = None
                if company.link_selector:
                    link_el = container.select_one(company.link_selector)
                    if link_el:
                        if link_el.name == 'a' and link_el.has_attr("href"):
                            url = urljoin(company.base_url, link_el["href"])
                        else:
                            # If it's a child element, check if the element contains a link
                            a_tag = link_el if link_el.name == 'a' else link_el.find('a')
                            if a_tag and a_tag.has_attr("href"):
                                url = urljoin(company.base_url, a_tag["href"])
                
                # Fallback to finding first 'a' tag in container if url is still None
                if not url:
                    a_el = container.find("a") if container.name != 'a' else container
                    if a_el and a_el.has_attr("href"):
                        url = urljoin(company.base_url, a_el["href"])
                
                if not url:
                    continue  # Skip jobs without application urls
                
                # Location
                location = None
                if company.location_selector:
                    loc_el = container.select_one(company.location_selector)
                    if loc_el:
                        location = loc_el.get_text().strip()
                
                # Department
                department = None
                if company.department_selector:
                    dept_el = container.select_one(company.department_selector)
                    if dept_el:
                        department = dept_el.get_text().strip()

                jobs.append({
                    "title": title,
                    "department": department,
                    "location": location,
                    "description": "",  # Will be populated via description_selector later
                    "application_url": url
                })
            except Exception as e:
                logger.error(f"Error parsing job container for {company.name}: {e}")
                
        return jobs

    def _parse_with_heuristics(self, soup: BeautifulSoup, company: Company) -> List[Dict[str, Any]]:
        jobs = []
        links = soup.find_all("a")
        
        # Heuristic keywords indicating a job posting link
        job_keywords = ["/job", "/career", "/vacancy", "/opening", "/position", "/apply"]
        role_keywords = ["engineer", "developer", "manager", "designer", "analyst", "specialist", "intern", "lead", "architect", "support", "sales"]

        for link in links:
            href = link.get("href", "")
            if not href or href.startswith("#") or href.startswith("javascript:"):
                continue
            
            full_url = urljoin(company.base_url, href)
            text = link.get_text().strip()
            
            # Match heuristics
            is_job_link = any(kw in href.lower() for kw in job_keywords)
            has_role_text = any(kw in text.lower() for kw in role_keywords)
            
            if (is_job_link and len(text) > 4) or (has_role_text and len(text) > 4):
                title = text.replace("\n", " ").strip()
                # Clean extra whitespace
                title = " ".join(title.split())
                
                # Truncate title if heuristic got too much text
                if len(title) > 100:
                    continue
                
                location = None
                department = None
                
                # Look up parent tree (up to 3 levels) to identify location / department labels
                parent = link.parent
                levels = 0
                while parent and levels < 3:
                    for child in parent.find_all(True, recursive=False):
                        if child == link:
                            continue
                        classes = child.get("class", [])
                        class_str = " ".join(classes).lower() if isinstance(classes, list) else str(classes).lower()
                        
                        if "location" in class_str or "loc" in class_str:
                            location = child.get_text().strip()
                        elif "department" in class_str or "dept" in class_str or "team" in class_str:
                            department = child.get_text().strip()
                    
                    if location or department:
                        break
                    parent = parent.parent
                    levels += 1
                
                jobs.append({
                    "title": title,
                    "department": department,
                    "location": location,
                    "description": "",
                    "application_url": full_url
                })
                
        # Deduplicate results based on URL
        seen_urls = set()
        dedup_jobs = []
        for job in jobs:
            url = job["application_url"]
            if url not in seen_urls:
                seen_urls.add(url)
                dedup_jobs.append(job)
                
        return dedup_jobs
