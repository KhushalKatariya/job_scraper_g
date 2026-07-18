import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './views/Dashboard';
import { ManageCompanies } from './views/ManageCompanies';
import { Heart } from 'lucide-react';

function App() {
  const [currentView, setView] = useState<'dashboard' | 'companies'>('dashboard');

  return (
    <div className="flex flex-col min-h-screen bg-[#070b15] text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Navigation Header */}
      <Navbar currentView={currentView} setView={setView} />

      {/* Main View Area */}
      <main className="flex-grow">
        {currentView === 'dashboard' ? <Dashboard /> : <ManageCompanies />}
      </main>

      {/* Simple Premium Footer */}
      <footer className="border-t border-white/5 bg-slate-950/60 py-6 text-center text-xs text-slate-500 font-medium">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div>
            &copy; {new Date().getFullYear()} JobScout Aggregator. All rights reserved.
          </div>
          <div className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-indigo-500 fill-current" /> for developers
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
