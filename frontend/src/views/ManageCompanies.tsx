import React, { useState, useEffect } from 'react';
import { RefreshCw, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import type { Company } from '../services/api';
import { CompanyTable } from '../components/CompanyTable';
import { CompanyForm } from '../components/CompanyForm';

export const ManageCompanies: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompanies = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getCompanies();
      setCompanies(data);
    } catch (err) {
      setError('Failed to fetch the list of tracked companies. Check your backend status.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-white/5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">
            Manage Target Boards
          </h1>
          <p className="mt-1.5 text-slate-400 text-xs sm:text-sm">
            Add target company careers links, define parsing selectors, and trigger background scraping queues.
          </p>
        </div>
        
        <button
          onClick={fetchCompanies}
          className="bg-slate-900 border border-white/5 hover:border-indigo-500/30 text-slate-300 hover:text-indigo-400 font-semibold text-xs py-2 px-3.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Lists
        </button>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left/Middle Column - Company List Table */}
        <div className="lg:col-span-2 space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/25 rounded-2xl p-4 text-red-400 text-xs font-semibold">
              {error}
            </div>
          )}

          {loading && companies.length === 0 ? (
            <div className="glassmorphism rounded-2xl p-16 text-center border border-white/5 shadow-xl">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mx-auto mb-3.5" />
              <div className="text-sm font-semibold text-slate-300">Loading tracked career pages...</div>
            </div>
          ) : (
            <CompanyTable companies={companies} onRefresh={fetchCompanies} />
          )}
        </div>

        {/* Right Column - Track New Company Form */}
        <div className="lg:col-span-1">
          <CompanyForm onSuccess={fetchCompanies} />
        </div>
      </div>
    </div>
  );
};
