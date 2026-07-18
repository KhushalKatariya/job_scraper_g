# Job Aggregator Backend

This is a clean, modular FastAPI backend built with PostgreSQL (async SQLAlchemy) for a job aggregator website. It scans target company websites for job openings based on keywords/roles and stores direct job page links.

## Key Features

1. **FastAPI Web API**: Fully asynchronous endpoints for managing companies and querying scraped jobs with pagination, filtering, and search.
2. **PostgreSQL Full-Text Search**: Uses a stored computed `TSVECTOR` column on job titles and descriptions combined with a GIN index for fast, advanced search (supporting Google-style search operators via `websearch_to_tsquery`).
3. **Modular Scraper Service**: 
   - **BeautifulSoup (HTTPX)**: Parses static HTML.
   - **Playwright**: Parses dynamic SPA/JavaScript-rendered sites.
   - **Dynamic Selection Config**: You can define CSS selectors per company directly in the database. If selectors are not specified, a smart fallback heuristics engine extracts jobs automatically by scanning links and tracing the DOM.
   - **Keyword Detection**: Automatically scans job posts for a predefined list of technologies (e.g., Python, C++, React, Devops, Docker, ML) and tags them.
   - **Transactional Upserts**: Prevents duplicate listings based on the unique `application_url` and updates listings on changes.

---

## Technical Stack
- **Framework**: FastAPI (Python 3.13)
- **Database Engine**: SQLAlchemy 2.0 (asyncio) + asyncpg
- **Database**: PostgreSQL 15+
- **Parsing**: BeautifulSoup4, Playwright (Headless Chromium)

---

## Directory Structure

```
backend/
├── app/
│   ├── api/
│   │   ├── endpoints/
│   │   │   ├── companies.py     # GET/POST/PUT/DELETE companies & trigger scrape
│   │   │   └── jobs.py          # GET jobs with FTS search, filters, pagination
│   │   └── router.py            # API V1 router registration
│   ├── crud/
│   │   ├── company.py           # DB logic for Company records
│   │   └── job.py               # DB logic for Job records (including PostgreSQL upserts & FTS)
│   ├── db/
│   │   ├── base.py              # DeclarativeBase class
│   │   ├── models.py            # SQLAlchemy schema models (GIN index, TSVECTOR computed columns)
│   │   └── session.py           # Engine creation & session dependencies
│   ├── schemas/
│   │   ├── company.py           # Pydantic validation schemas for Company
│   │   └── job.py               # Pydantic validation schemas for Job
│   ├── services/
│   │   └── scraper/
│   │       ├── base.py          # Abstract scraper class
│   │       ├── bs4_scraper.py   # BeautifulSoup implementation
│   │       ├── playwright_scraper.py # Playwright headless implementation
│   │       └── worker.py        # Coordinator, upsert wrapper, keyword detector
│   ├── config.py                # Pydantic Settings env loader
│   └── main.py                  # FastAPI Application start, lifespan & CORS
├── tests/
│   └── test_scraper.py          # Unit tests (Mock HTML and keyword checks)
├── run_scraper.py               # Standalone worker CLI tool
├── requirements.txt             # Python dependencies
├── .env.example                 # Example configuration
└── .env                         # Local configuration loaded by default
docker-compose.yml               # PostgreSQL & pgAdmin services (Root folder)
```

---

## Setup & Running Guide

### 1. Database Setup
You can run PostgreSQL locally or run it via Docker:
```bash
# Start PostgreSQL and pgAdmin (optional)
docker compose up -d
```
The database will be available at `localhost:5432` with username `postgres`, password `postgrespassword`, database `job_aggregator`.

### 2. Python Environment Setup
Navigate to the `backend/` directory, set up your virtual environment, and install dependencies:
```bash
cd backend
python -m venv venv
# On Windows
.\venv\Scripts\activate
# On Linux/macOS
source venv/bin/activate

# Install requirements
pip install -r requirements.txt

# (Optional) Install Playwright Chromium browser binaries for SPA parsing:
playwright install chromium
```

### 3. Running the Server
FastAPI automatically creates the required tables on startup.
```bash
# Run with Uvicorn
uvicorn app.main:app --reload
```
The documentation will be available at:
- **Interactive Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc API specs**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## Triggering Scrapes (Background Scraper)

You have two ways to execute scrapes:

### Option A: via API endpoint
Trigger a background task for a specific company by calling:
`POST /api/companies/{company_id}/scrape`
This returns immediately (HTTP 202 Accepted) and processes the scraping execution in the background using FastAPI's background task queue.

### Option B: via CLI Script (Cron Worker)
To run scrapes periodically as a separate process or serverless function:
```bash
# Scrape all registered companies
python run_scraper.py

# Scrape a specific company (ID = 1)
python run_scraper.py --company-id 1
```

---

## API Overview & Examples

### 1. Register a Company (`POST /api/companies`)
You can register a target company with custom selectors or leave them empty to use standard heuristics.
```json
{
  "name": "Acme Corp",
  "base_url": "https://acme.example.com",
  "jobs_page_url": "https://acme.example.com/careers",
  "job_list_selector": "div.job-post",
  "title_selector": "h3.title",
  "location_selector": "span.loc",
  "link_selector": "a.apply-link",
  "description_selector": "div.job-description-details",
  "scraper_type": "bs4"
}
```

### 2. Search Jobs (`GET /api/jobs`)
Retrieve jobs using pagination and full-text search query operators:
- `GET /api/jobs?limit=10&skip=0` - Standard page.
- `GET /api/jobs?search=python OR react` - Full-text search for either technology.
- `GET /api/jobs?search="Backend Engineer"` - Matches exact phrase.
- `GET /api/jobs?location=remote` - Filters by location.
