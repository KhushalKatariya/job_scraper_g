import React, { useState } from 'react';
import { Play, Trash2, Calendar, Link2, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import type { Company } from '../services/api';

interface CompanyTableProps {
  companies: Company[];
  onRefresh: () => void;
}

export const CompanyTable: React.FC<CompanyTableProps> = ({ companies, onRefresh }) => {
  const [scrapingIds, setScrapingIds] = useState<number[]>([]);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const formatLastScraped = (dateStr?: string) => {
    if (!dateStr) return 'Never Scraped';
    try {
      const date = new Date(dateStr);
      return date.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Unknown';
    }
  };

  const handleTriggerScrape = async (companyId: number) => {
    setScrapingIds((prev) => [...prev, companyId]);
    try {
      await api.triggerScrape(companyId);
      // Give a slight visual duration and refresh
      setTimeout(() => {
        setScrapingIds((prev) => prev.filter((id) => id !== companyId));
        onRefresh();
      }, 2000);
    } catch (err) {
      console.error(err);
      setScrapingIds((prev) => prev.filter((id) => id !== companyId));
    }
  };

  const handleDeleteCompany = async (companyId: number) => {
    try {
      await api.deleteCompany(companyId);
      setDeleteConfirmId(null);
      onRefresh();
    } catch (err) {
      console.error('Failed to delete company', err);
    }
  };

  return (
    <div className="glassmorphism rounded-2xl overflow-hidden border border-white/5 shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/60 border-b border-white/5">
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Company</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Scraper Engine</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Last Run</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {companies.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-medium">
                  No company boards registered yet. Add one to start scraping!
                </td>
              </tr>
            ) : (
              companies.map((company) => {
                const isScraping = scrapingIds.includes(company.id);
                return (
                  <tr key={company.id} className="hover:bg-white/[0.02] transition-colors duration-300">
                    {/* Company Info */}
                    <td className="px-6 py-4">
                      <div className="font-bold text-white text-sm">{company.name}</div>
                      <div className="flex gap-4 mt-1 text-[11px] text-slate-400 font-medium">
                        <a
                          href={company.base_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 hover:text-indigo-400 transition-colors"
                        >
                          <Link2 className="w-3 h-3" />
                          Website
                        </a>
                        <a
                          href={company.jobs_page_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 hover:text-indigo-400 transition-colors"
                        >
                          <Link2 className="w-3 h-3" />
                          Job Board
                        </a>
                      </div>
                    </td>

                    {/* Scraper engine */}
                    <td className="px-6 py-4">
                      <span
                        className={`text-[10px] font-bold tracking-wide uppercase px-2.5 py-0.5 rounded-full border ${
                          company.scraper_type === 'playwright'
                            ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                            : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        }`}
                      >
                        {company.scraper_type === 'playwright' ? 'Playwright' : 'BeautifulSoup'}
                      </span>
                    </td>

                    {/* Last Scraped timestamp */}
                    <td className="px-6 py-4 text-xs font-semibold text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {formatLastScraped(company.last_scraped_at)}
                      </div>
                    </td>

                    {/* Action buttons */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        {/* Run scrape action */}
                        <button
                          disabled={isScraping}
                          onClick={() => handleTriggerScrape(company.id)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 cursor-pointer ${
                            isScraping
                              ? 'bg-slate-900 border border-indigo-500/20 text-indigo-400'
                              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/10'
                          }`}
                        >
                          {isScraping ? (
                            <>
                              <Loader2 className="w-3 h-3 animate-spin text-indigo-400" />
                              Running
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 fill-current" />
                              Scrape Board
                            </>
                          )}
                        </button>

                        {/* Delete company actions */}
                        {deleteConfirmId === company.id ? (
                          <div className="flex items-center gap-1 bg-red-950/40 p-0.5 rounded-lg border border-red-500/20">
                            <button
                              onClick={() => handleDeleteCompany(company.id)}
                              className="px-2 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-bold text-[10px] uppercase cursor-pointer"
                            >
                              Yes
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-1 rounded hover:bg-white/5 text-slate-400 font-semibold text-[10px] uppercase cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(company.id)}
                            className="bg-slate-900 border border-white/5 hover:border-red-500/20 text-slate-400 hover:text-red-400 p-1.5 rounded-lg transition-colors cursor-pointer"
                            title="Delete Company Board"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
