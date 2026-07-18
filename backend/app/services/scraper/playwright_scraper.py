import logging
from typing import List, Dict, Any
from bs4 import BeautifulSoup
import asyncio

from app.db.models import Company
from app.services.scraper.base import BaseScraper
from app.services.scraper.bs4_scraper import BS4Scraper

logger = logging.getLogger(__name__)

class PlaywrightScraper(BaseScraper):
    def __init__(self):
        self.bs4_scraper = BS4Scraper()

    async def scrape(self, company: Company) -> List[Dict[str, Any]]:
        logger.info(f"Playwright Scraper: Scraping {company.name} at {company.jobs_page_url}")
        
        try:
            from playwright.async_api import async_playwright
        except ImportError:
            logger.warning("Playwright package is not installed. Falling back to BeautifulSoup scraper.")
            return await self.bs4_scraper.scrape(company)

        try:
            async with async_playwright() as p:
                # Launch headless browser
                browser = await p.chromium.launch(headless=True)
                context = await browser.new_context(
                    user_agent=self.bs4_scraper.headers["User-Agent"]
                )
                page = await context.new_page()
                
                # Navigate to the job board
                await page.goto(company.jobs_page_url, wait_until="networkidle", timeout=30000)
                
                # Wait for the list selector if configured
                if company.job_list_selector:
                    try:
                        await page.wait_for_selector(company.job_list_selector, timeout=8000)
                    except Exception:
                        logger.warning(f"Selector '{company.job_list_selector}' did not load in time, parsing current page state.")

                # Get DOM source html
                content = await page.content()
                await browser.close()
                
                # Parse DOM using BeautifulSoup
                soup = BeautifulSoup(content, "html.parser")
                if company.job_list_selector:
                    jobs = self.bs4_scraper._parse_with_selectors(soup, company)
                else:
                    jobs = self.bs4_scraper._parse_with_heuristics(soup, company)
                
                # Grab detail descriptions
                if company.description_selector and jobs:
                    import httpx
                    async with httpx.AsyncClient(headers=self.bs4_scraper.headers, timeout=self.bs4_scraper.timeout, follow_redirects=True) as client:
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

                # Fill default descriptions
                for job in jobs:
                    if not job.get("description"):
                        job["description"] = f"Job listing for {job['title']} at {company.name}. Learn more and apply on their careers page."

                return jobs

        except Exception as e:
            logger.error(f"Playwright Scraper error for {company.name}: {e}. Falling back to BeautifulSoup scraper.")
            return await self.bs4_scraper.scrape(company)
