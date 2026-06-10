import React, { useState, useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import confetti from 'canvas-confetti';
import { useDashboardStore } from './store/dashboardStore';
import { useFilteredData } from './hooks/useFilteredData';

// UI Layout Components
import Sidebar from './components/ui/Sidebar';
import Topbar from './components/ui/Topbar';

// Page Views
import Overview from './pages/Overview';
import Users from './pages/Users';
import Revenue from './pages/Revenue';
import Retention from './pages/Retention';
import Funnel from './pages/Funnel';

// Keyboard Shortcuts and Helpers
const NAV_PAGES = ['overview', 'users', 'revenue', 'retention', 'funnel'];

export default function App() {
  const activePage = useDashboardStore(state => state.activePage);
  const setActivePage = useDashboardStore(state => state.setActivePage);
  const theme = useDashboardStore(state => state.theme);
  const setTheme = useDashboardStore(state => state.setTheme);
  
  const { kpis } = useFilteredData();

  // App loading states
  const [isLoading, setIsLoading] = useState(true);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [paletteSearch, setPaletteSearch] = useState('');

  // 1. Initial 1200ms load simulation
  useEffect(() => {
    // Initial theme set
    document.documentElement.setAttribute('data-theme', theme);
    
    const timer = setTimeout(() => {
      setIsLoading(false);
      toast.success('Flowdash Analytics loaded successfully.', {
        description: 'Welcome to your project management analytics dashboard.',
      });
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  // 2. Confetti Burst Easter Egg when NRR > 120%
  useEffect(() => {
    if (!isLoading && kpis.nrr > 120) {
      // Fire confetti burst!
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#10b981', '#f59e0b', '#3b82f6']
      });
      toast.info('Easter Egg Triggered! 🥳', {
        description: `Net Revenue Retention is at an outstanding ${kpis.nrr.toFixed(1)}%!`,
        duration: 4000
      });
    }
  }, [kpis.nrr, isLoading]);

  // 3. Global keyboard listeners (Arrow navigation + CMD+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // CMD+K or Ctrl+K Command Palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
        setPaletteSearch('');
        return;
      }

      // Close command palette on Escape
      if (e.key === 'Escape') {
        setIsCommandPaletteOpen(false);
        return;
      }

      // Ignore arrow keys if user is typing in inputs or select boxes
      if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'SELECT') {
        return;
      }

      // Arrow navigation between pages
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const currentIdx = NAV_PAGES.indexOf(activePage);
        const nextIdx = (currentIdx + 1) % NAV_PAGES.length;
        setActivePage(NAV_PAGES[nextIdx]);
        toast.message(`Navigated to ${NAV_PAGES[nextIdx]}`, {
          duration: 1000
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const currentIdx = NAV_PAGES.indexOf(activePage);
        const nextIdx = (currentIdx - 1 + NAV_PAGES.length) % NAV_PAGES.length;
        setActivePage(NAV_PAGES[nextIdx]);
        toast.message(`Navigated to ${NAV_PAGES[nextIdx]}`, {
          duration: 1000
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePage, setActivePage]);

  // Command palette page filter
  const filteredPalettePages = NAV_PAGES.filter(p => 
    p.toLowerCase().includes(paletteSearch.toLowerCase())
  );

  // Router matching
  const renderActivePage = () => {
    switch (activePage) {
      case 'overview':
        return <Overview isLoading={isLoading} />;
      case 'users':
        return <Users isLoading={isLoading} />;
      case 'revenue':
        return <Revenue isLoading={isLoading} />;
      case 'retention':
        return <Retention isLoading={isLoading} />;
      case 'funnel':
        return <Funnel isLoading={isLoading} />;
      default:
        return <Overview isLoading={isLoading} />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-text-primary flex">
      {/* Toast Notification Provider */}
      <Toaster 
        theme={theme} 
        richColors 
        position="bottom-right" 
        toastOptions={{
          style: {
            background: 'var(--surface-elevated)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
          }
        }}
      />

      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col md:pl-[64px] xl:pl-[240px] pb-16 md:pb-0 min-w-0">
        <Topbar />

        <main className="p-4 sm:p-6 overflow-y-auto flex-1 max-w-[1600px] w-full mx-auto">
          {renderActivePage()}
        </main>
      </div>

      {/* Command Palette Overlay Modal */}
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center pt-24 px-4">
          <div className="bg-surface border border-border rounded-lg shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-100">
            {/* Search Input */}
            <div className="p-3 border-b border-border flex items-center space-x-2.5">
              <Lucide.Search className="w-5 h-5 text-text-secondary" />
              <input
                type="text"
                autoFocus
                placeholder="Type a page name to navigate... (e.g. Users, Revenue)"
                value={paletteSearch}
                onChange={(e) => setPaletteSearch(e.target.value)}
                className="w-full bg-transparent text-sm text-text-primary focus:outline-none placeholder:text-text-muted"
              />
              <span className="text-[10px] bg-surface-elevated px-1.5 py-0.5 border border-border text-text-muted rounded font-semibold uppercase">ESC</span>
            </div>

            {/* List of results */}
            <div className="p-2 max-h-60 overflow-y-auto space-y-0.5">
              {filteredPalettePages.length > 0 ? (
                filteredPalettePages.map(page => (
                  <button
                    key={page}
                    onClick={() => {
                      setActivePage(page);
                      setIsCommandPaletteOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs transition-colors ${
                      activePage === page 
                        ? 'bg-accent text-white font-semibold' 
                        : 'text-text-secondary hover:bg-surface-elevated hover:text-text-primary'
                    }`}
                  >
                    <span className="capitalize">{page}</span>
                    <Lucide.CornerDownLeft className="w-3.5 h-3.5 opacity-55" />
                  </button>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-text-secondary italic">
                  No matching pages found
                </div>
              )}
            </div>

            {/* Hint footer */}
            <div className="bg-background/50 border-t border-border px-3 py-2 text-[10px] text-text-muted flex justify-between">
              <span>Use arrows &amp; enter to navigate</span>
              <span>Shortcut: <span className="font-mono bg-surface border border-border px-1 rounded">Ctrl+K</span></span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
