import React from 'react';
import { Briefcase, Settings, Compass } from 'lucide-react';

interface NavbarProps {
  currentView: 'dashboard' | 'companies';
  setView: (view: 'dashboard' | 'companies') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setView }) => {
  return (
    <nav className="glassmorphism sticky top-0 z-50 px-6 py-4 shadow-lg border-b border-white/5">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Brand Logo */}
        <div 
          className="flex items-center gap-2.5 cursor-pointer group"
          onClick={() => setView('dashboard')}
        >
          <div className="bg-gradient-to-tr from-indigo-600 to-violet-500 p-2.5 rounded-xl shadow-md group-hover:scale-105 transition-transform duration-300">
            <Briefcase className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-xl bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-300 tracking-tight">
              JobScout
            </span>
            <span className="text-xs text-indigo-400 font-medium block -mt-1 tracking-wider uppercase">
              Aggregator
            </span>
          </div>
        </div>

        {/* Action Controls / Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView('dashboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 ${
              currentView === 'dashboard'
                ? 'bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 shadow-[0_0_15px_-3px_rgba(99,102,241,0.1)]'
                : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Compass className="w-4 h-4" />
            Browse Jobs
          </button>
          <button
            onClick={() => setView('companies')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 ${
              currentView === 'companies'
                ? 'bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 shadow-[0_0_15px_-3px_rgba(99,102,241,0.1)]'
                : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Settings className="w-4 h-4" />
            Manage Boards
          </button>
        </div>
      </div>
    </nav>
  );
};
