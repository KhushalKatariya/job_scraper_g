import unittest
import sys
import os

# Ensure backend folder is in path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.scraper.worker import detect_keywords
from app.db.models import Company
from app.services.scraper.bs4_scraper import BS4Scraper
from bs4 import BeautifulSoup

class TestJobScraper(unittest.TestCase):
    
    def test_keyword_detection(self):
        # Basic tech detection
        self.assertEqual(detect_keywords("Python Developer", "Looking for Python and FastAPI skills."), ["fastapi", "python"])
        
        # Word boundary tests (avoid false matches)
        self.assertEqual(detect_keywords("Negotiable salary", "Going to start tomorrow."), [])
        
        # Tech with special characters
        self.assertEqual(set(detect_keywords("C# and C++ Developer", "Needs C++ and .NET skills.")), {".net", "c#", "c++"})
        
        # Case insensitivity
        self.assertEqual(detect_keywords("REACT DEV", "VUE and ANGULAR experience."), ["angular", "react", "vue"])
        
        # Multi-word technology
        self.assertEqual(set(detect_keywords("Machine Learning Engineer", "Must know Machine Learning")), {"machine learning"})

    def test_bs4_heuristics_parsing(self):
        # Mock HTML content for testing heuristics
        html = """
        <html>
            <body>
                <div>
                    <h2>Careers Page</h2>
                    <div>
                        <a href="/jobs/python-dev">Python Software Engineer</a>
                        <span class="location">San Francisco, CA</span>
                        <span class="dept">Engineering</span>
                    </div>
                    <div>
                        <a href="/jobs/react-lead">Lead React Developer</a>
                        <span class="location">Remote</span>
                        <span class="dept">Frontend</span>
                    </div>
                </div>
            </body>
        </html>
        """
        soup = BeautifulSoup(html, "html.parser")
        company = Company(
            name="TestCorp",
            base_url="https://testcorp.com",
            jobs_page_url="https://testcorp.com/careers"
        )
        
        scraper = BS4Scraper()
        jobs = scraper._parse_with_heuristics(soup, company)
        
        # We expect it to extract 2 jobs
        self.assertEqual(len(jobs), 2)
        
        self.assertEqual(jobs[0]["title"], "Python Software Engineer")
        self.assertEqual(jobs[0]["application_url"], "https://testcorp.com/jobs/python-dev")
        self.assertEqual(jobs[0]["location"], "San Francisco, CA")
        self.assertEqual(jobs[0]["department"], "Engineering")
        
        self.assertEqual(jobs[1]["title"], "Lead React Developer")
        self.assertEqual(jobs[1]["application_url"], "https://testcorp.com/jobs/react-lead")
        self.assertEqual(jobs[1]["location"], "Remote")
        self.assertEqual(jobs[1]["department"], "Frontend")

    def test_bs4_selectors_parsing(self):
        # Mock HTML with structured divs
        html = """
        <html>
            <body>
                <div class="job-card">
                    <h3 class="job-title">Backend Python Dev</h3>
                    <div class="job-team">Operations</div>
                    <span class="job-loc">New York</span>
                    <a class="apply-btn" href="/careers/apply/102">Apply</a>
                </div>
            </body>
        </html>
        """
        soup = BeautifulSoup(html, "html.parser")
        company = Company(
            name="TestCorp",
            base_url="https://testcorp.com",
            jobs_page_url="https://testcorp.com/careers",
            job_list_selector=".job-card",
            title_selector=".job-title",
            department_selector=".job-team",
            location_selector=".job-loc",
            link_selector=".apply-btn"
        )
        
        scraper = BS4Scraper()
        jobs = scraper._parse_with_selectors(soup, company)
        
        self.assertEqual(len(jobs), 1)
        self.assertEqual(jobs[0]["title"], "Backend Python Dev")
        self.assertEqual(jobs[0]["application_url"], "https://testcorp.com/careers/apply/102")
        self.assertEqual(jobs[0]["location"], "New York")
        self.assertEqual(jobs[0]["department"], "Operations")

if __name__ == "__main__":
    unittest.main()
