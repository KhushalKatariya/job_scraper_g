import React, { useState, useEffect, useCallback } from 'react';
import { Search, MapPin, Building2, Tag, SlidersHorizontal, RefreshCw, X, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { api } from '../services/api';
import type { Job, Company } from '../services/api';
import { JobCard } from '../components/JobCard';
import { JobSkeleton } from '../components/JobSkeleton';

export const Dashboard: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [totalJobs, setTotalJobs] = useState(0);
  
  // Search & Filter State
  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | undefined>(undefined);
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedKeyword, setSelectedKeyword] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const jobsPerPage = 6;

  // Loading & Error States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Popular Quick Filter Keywords
  const popularKeywords = ['python', 'react', 'typescript', 'golang', 'devops', 'aws', 'machine learning'];

  // Fetch Companies on mount
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const data = await api.getCompanies();
        setCompanies(data);
      } catch (err) {
        console.error('Error fetching companies', err);
      }
    };
    fetchCompanies();
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText);
    }, 450);
    return () => clearTimeout(timer);
  }, [searchText]);

  // Fetch Jobs based on filters
  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const skip = (currentPage - 1) * jobsPerPage;
      const data = await api.getJobs({
        search: debouncedSearch || undefined,
        company_id: selectedCompanyId,
        location: selectedLocation || undefined,
        keyword: selectedKeyword || undefined,
        skip,
        limit: jobsPerPage,
      });
      setJobs(data.items);
      setTotalJobs(data.total);
    } catch (err) {
      setError('Failed to fetch job opportunities. Make sure the backend server is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedCompanyId, selectedLocation, selectedKeyword, currentPage]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Reset all filters
  const handleResetFilters = () => {
    setSearchText('');
    setSelectedCompanyId(undefined);
    setSelectedLocation('');
    setSelectedKeyword('');
    setCurrentPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalPages = Math.ceil(totalJobs / jobsPerPage);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Hero Header */}
      <div className="text-center mb-10 max-w-2xl mx-auto">
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-indigo-400">
          Discover Tech Opportunities
        </h1>
        <p className="mt-3 text-slate-400 text-sm sm:text-base leading-relaxed">
          Aggregating and scanning target career boards for developers, engineers, and specialists. Real-time updates and smart indexing.
        </p>
      </div>

      {/* Main Grid: Search & Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glassmorphism rounded-2xl p-5 border border-white/5 shadow-xl">
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-white/5">
              <span className="font-extrabold text-sm text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
                Filters
              </span>
              <button
                onClick={handleResetFilters}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1 cursor-pointer"
              >
                Clear All
              </button>
            </div>

            <div className="space-y-4">
              {/* Location Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={selectedLocation}
                    onChange={(e) => {
                      setSelectedLocation(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="e.g. Remote, NY, London"
                    className="w-full bg-slate-900 border border-white/5 focus:border-indigo-500/50 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Company Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Company</label>
                <div className="relative">
                  <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                  <select
                    value={selectedCompanyId || ''}
                    onChange={(e) => {
                      setSelectedCompanyId(e.target.value ? Number(e.target.value) : undefined);
                      setCurrentPage(1);
                    }}
                    className="w-full bg-slate-900 border border-white/5 focus:border-indigo-500/50 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-300 focus:outline-none appearance-none transition-colors cursor-pointer"
                  >
                    <option value="">All Companies</option>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Tag/Keyword select */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Keyword Tag</label>
                <div className="relative">
                  <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                  <select
                    value={selectedKeyword}
                    onChange={(e) => {
                      setSelectedKeyword(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full bg-slate-900 border border-white/5 focus:border-indigo-500/50 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-300 focus:outline-none appearance-none transition-colors cursor-pointer"
                  >
                    <option value="">All Keywords</option>
                    {popularKeywords.map((kw) => (
                      <option key={kw} value={kw}>
                        {kw.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Filter Chips */}
          <div className="glassmorphism rounded-2xl p-5 border border-white/5 shadow-xl">
            <span className="block font-bold text-xs text-slate-400 uppercase tracking-wider mb-3">
              Popular Tags
            </span>
            <div className="flex flex-wrap gap-1.5">
              {popularKeywords.map((kw) => {
                const isActive = selectedKeyword === kw;
                return (
                  <button
                    key={kw}
                    onClick={() => {
                      setSelectedKeyword(isActive ? '' : kw);
                      setCurrentPage(1);
                    }}
                    className={`text-xs px-3 py-1 rounded-lg font-semibold border transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/20'
                        : 'bg-slate-900 border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/10'
                    }`}
                  >
                    {kw}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Content Area (Jobs Search bar & List) */}
        <div className="lg:col-span-3 space-y-6">
          {/* Main Search Bar */}
          <div className="glassmorphism rounded-2xl p-3 border border-white/5 shadow-xl flex items-center gap-3">
            <div className="bg-indigo-500/10 p-2.5 rounded-xl text-indigo-400 shrink-0">
              <Search className="w-5 h-5" />
            </div>
            <div className="relative flex-1">
              <input
                type="text"
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search jobs by title, details, or keywords..."
                className="w-full bg-transparent text-white font-medium text-sm placeholder-slate-500 focus:outline-none"
              />
              {searchText && (
                <button
                  onClick={() => {
                    setSearchText('');
                    setCurrentPage(1);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              onClick={fetchJobs}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-md transition-colors shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/25 rounded-2xl p-4 text-red-400 text-sm font-semibold flex items-center gap-2.5">
              <Inbox className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          {/* Job listings Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {Array.from({ length: jobsPerPage }).map((_, i) => (
                <JobSkeleton key={i} />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            /* Empty State */
            <div className="glassmorphism rounded-2xl p-12 text-center border border-white/5 shadow-xl max-w-md mx-auto">
              <div className="bg-slate-900 p-4 rounded-full w-fit mx-auto text-slate-500 mb-4 border border-white/5">
                <Inbox className="w-8 h-8" />
              </div>
              <h3 className="font-extrabold text-white text-base mb-1.5">No Job Postings Found</h3>
              <p className="text-slate-400 text-xs leading-relaxed mb-6">
                We couldn't find any job listing matches for your selected search filters. Try clearing your queries.
              </p>
              <button
                onClick={handleResetFilters}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-md cursor-pointer"
              >
                Clear Search Filters
              </button>
            </div>
          ) : (
            <>
              {/* Job count info */}
              <div className="flex justify-between items-center text-xs font-semibold text-slate-400 px-1">
                <span>
                  Showing <span className="text-slate-200">{jobs.length}</span> of{' '}
                  <span className="text-slate-200">{totalJobs}</span> available jobs
                </span>
                <span>
                  Page <span className="text-slate-200">{currentPage}</span> of{' '}
                  <span className="text-slate-200">{totalPages || 1}</span>
                </span>
              </div>

              {/* Grid listings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2.5 pt-6">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                    className="p-2.5 rounded-xl bg-slate-900 border border-white/5 hover:border-indigo-500/30 text-slate-400 hover:text-indigo-400 disabled:opacity-30 disabled:pointer-events-none transition-all duration-300 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    const isActive = pageNum === currentPage;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-9.5 h-9.5 font-bold text-xs rounded-xl border transition-all duration-300 cursor-pointer ${
                          isActive
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/20'
                            : 'bg-slate-900 border-white/5 text-slate-400 hover:text-slate-200 hover:border-indigo-500/20'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                    className="p-2.5 rounded-xl bg-slate-900 border border-white/5 hover:border-indigo-500/30 text-slate-400 hover:text-indigo-400 disabled:opacity-30 disabled:pointer-events-none transition-all duration-300 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
