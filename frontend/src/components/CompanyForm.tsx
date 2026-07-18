import React, { useState } from 'react';
import { Plus, ChevronDown, ChevronUp, Layers, HelpCircle, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import type { CompanyCreate } from '../services/api';

interface CompanyFormProps {
  onSuccess: () => void;
}

export const CompanyForm: React.FC<CompanyFormProps> = ({ onSuccess }) => {
  const [name, setName] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [jobsPageUrl, setJobsPageUrl] = useState('');
  const [scraperType, setScraperType] = useState('bs4');
  
  // Scraper Custom Selectors
  const [jobListSelector, setJobListSelector] = useState('');
  const [titleSelector, setTitleSelector] = useState('');
  const [deptSelector, setDeptSelector] = useState('');
  const [locSelector, setLocSelector] = useState('');
  const [linkSelector, setLinkSelector] = useState('');
  const [descSelector, setDescSelector] = useState('');

  // UI state
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !baseUrl || !jobsPageUrl) {
      setError('Please fill in all core fields.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    const payload: CompanyCreate = {
      name,
      base_url: baseUrl,
      jobs_page_url: jobsPageUrl,
      scraper_type: scraperType,
      job_list_selector: jobListSelector || undefined,
      title_selector: titleSelector || undefined,
      department_selector: deptSelector || undefined,
      location_selector: locSelector || undefined,
      link_selector: linkSelector || undefined,
      description_selector: descSelector || undefined,
    };

    try {
      await api.createCompany(payload);
      setSuccess(true);
      
      // Clear fields
      setName('');
      setBaseUrl('');
      setJobsPageUrl('');
      setJobListSelector('');
      setTitleSelector('');
      setDeptSelector('');
      setLocSelector('');
      setLinkSelector('');
      setDescSelector('');
      setScraperType('bs4');
      setIsAdvancedOpen(false);
      
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to register the company.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glassmorphism rounded-2xl p-6 shadow-xl border border-white/5">
      <div className="flex items-center gap-2 mb-5">
        <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-400">
          <Layers className="w-5 h-5" />
        </div>
        <h2 className="font-extrabold text-lg text-white">Track New Company</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Core Inputs */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Company Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Google, Vercel, Microsoft"
              className="w-full bg-slate-900 border border-white/5 focus:border-indigo-500/50 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-colors duration-300"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Base Website URL <span className="text-red-400">*</span>
            </label>
            <input
              type="url"
              required
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full bg-slate-900 border border-white/5 focus:border-indigo-500/50 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-colors duration-300"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Careers/Jobs Page URL <span className="text-red-400">*</span>
            </label>
            <input
              type="url"
              required
              value={jobsPageUrl}
              onChange={(e) => setJobsPageUrl(e.target.value)}
              placeholder="https://example.com/careers"
              className="w-full bg-slate-900 border border-white/5 focus:border-indigo-500/50 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-colors duration-300"
            />
          </div>
        </div>

        {/* Toggle Advanced Configuration */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
            className="flex items-center justify-between w-full text-left text-xs font-bold text-slate-400 hover:text-slate-200 transition-colors"
          >
            <span>ADVANCED SCRAPER SETTINGS</span>
            {isAdvancedOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {isAdvancedOpen && (
            <div className="mt-4 space-y-4 pt-3 border-t border-white/5 animate-fadeIn">
              {/* Scraper Engine */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Scraper Engine
                </label>
                <div className="flex gap-2 bg-slate-900/60 p-1.5 rounded-xl border border-white/5">
                  <button
                    type="button"
                    onClick={() => setScraperType('bs4')}
                    className={`flex-1 text-center py-1.5 rounded-lg text-xs font-bold transition-all duration-300 ${
                      scraperType === 'bs4'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    BeautifulSoup (Fast)
                  </button>
                  <button
                    type="button"
                    onClick={() => setScraperType('playwright')}
                    className={`flex-1 text-center py-1.5 rounded-lg text-xs font-bold transition-all duration-300 ${
                      scraperType === 'playwright'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Playwright (JS Load)
                  </button>
                </div>
              </div>

              {/* Selector Guidelines Alert */}
              <div className="bg-slate-900/50 rounded-xl p-3 border border-white/5 text-[11px] text-slate-400 leading-relaxed flex gap-2">
                <HelpCircle className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>
                  Provide CSS selectors (like <code>div.job-row</code> or <code>.title-link</code>) to scan a custom website structure. If left empty, the crawler will fallback to automated link heuristics.
                </span>
              </div>

              {/* Selector Inputs Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    Job List Item Selector
                  </label>
                  <input
                    type="text"
                    value={jobListSelector}
                    onChange={(e) => setJobListSelector(e.target.value)}
                    placeholder="e.g. .job-card"
                    className="w-full bg-slate-900 border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    Title Selector
                  </label>
                  <input
                    type="text"
                    value={titleSelector}
                    onChange={(e) => setTitleSelector(e.target.value)}
                    placeholder="e.g. h3.title"
                    className="w-full bg-slate-900 border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    Department Selector
                  </label>
                  <input
                    type="text"
                    value={deptSelector}
                    onChange={(e) => setDeptSelector(e.target.value)}
                    placeholder="e.g. span.team"
                    className="w-full bg-slate-900 border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    Location Selector
                  </label>
                  <input
                    type="text"
                    value={locSelector}
                    onChange={(e) => setLocSelector(e.target.value)}
                    placeholder="e.g. .location"
                    className="w-full bg-slate-900 border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    Link/Href Selector
                  </label>
                  <input
                    type="text"
                    value={linkSelector}
                    onChange={(e) => setLinkSelector(e.target.value)}
                    placeholder="e.g. a.apply-btn"
                    className="w-full bg-slate-900 border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    Description Page Selector
                  </label>
                  <input
                    type="text"
                    value={descSelector}
                    onChange={(e) => setDescSelector(e.target.value)}
                    placeholder="e.g. .job-desc"
                    className="w-full bg-slate-900 border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Feedback alerts */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-2 rounded-xl">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-4 py-2 rounded-xl">
            Company registered successfully!
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold py-2.5 rounded-xl text-sm transition-all duration-300 shadow-[0_4px_15px_-3px_rgba(99,102,241,0.3)] disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Registering...
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              Track Company
            </>
          )}
        </button>
      </form>
    </div>
  );
};
