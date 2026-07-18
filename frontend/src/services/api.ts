import axios from 'axios';

// Backend base URL (FastAPI standard endpoint)
const API_BASE_URL = 'http://localhost:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Company {
  id: number;
  name: string;
  base_url: string;
  jobs_page_url: string;
  job_list_selector?: string;
  title_selector?: string;
  department_selector?: string;
  location_selector?: string;
  link_selector?: string;
  description_selector?: string;
  scraper_type: string;
  last_scraped_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CompanyCreate {
  name: string;
  base_url: string;
  jobs_page_url: string;
  job_list_selector?: string;
  title_selector?: string;
  department_selector?: string;
  location_selector?: string;
  link_selector?: string;
  description_selector?: string;
  scraper_type: string;
}

export interface Job {
  id: number;
  company_id: number;
  title: string;
  department?: string;
  location?: string;
  description?: string;
  application_url: string;
  detected_keywords: string[];
  created_at: string;
  updated_at: string;
  company?: Company;
}

export interface PaginatedJobs {
  total: number;
  items: Job[];
  limit: number;
  offset: number;
}

export interface SearchParams {
  search?: string;
  company_id?: number;
  location?: string;
  keyword?: string;
  skip?: number;
  limit?: number;
}

export const api = {
  // Jobs endpoints
  async getJobs(params: SearchParams): Promise<PaginatedJobs> {
    const response = await apiClient.get<PaginatedJobs>('/jobs/', { params });
    return response.data;
  },

  async getJob(id: number): Promise<Job> {
    const response = await apiClient.get<Job>(`/jobs/${id}`);
    return response.data;
  },

  // Companies endpoints
  async getCompanies(skip = 0, limit = 100): Promise<Company[]> {
    const response = await apiClient.get<Company[]>('/companies/', {
      params: { skip, limit },
    });
    return response.data;
  },

  async getCompany(id: number): Promise<Company> {
    const response = await apiClient.get<Company>(`/companies/${id}`);
    return response.data;
  },

  async createCompany(company: CompanyCreate): Promise<Company> {
    const response = await apiClient.post<Company>('/companies/', company);
    return response.data;
  },

  async updateCompany(id: number, company: Partial<CompanyCreate>): Promise<Company> {
    const response = await apiClient.put<Company>(`/companies/${id}`, company);
    return response.data;
  },

  async deleteCompany(id: number): Promise<void> {
    await apiClient.delete(`/companies/${id}`);
  },

  async triggerScrape(id: number): Promise<{ message: string; company_id: number }> {
    const response = await apiClient.post<{ message: string; company_id: number }>(
      `/companies/${id}/scrape`
    );
    return response.data;
  },
};
