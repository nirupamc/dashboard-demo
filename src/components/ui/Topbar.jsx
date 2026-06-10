import React from 'react';
import * as Lucide from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';
import DateRangePicker from './DateRangePicker';
import ExportButton from './ExportButton';

export default function Topbar() {
  const activePage = useDashboardStore(state => state.activePage);
  const theme = useDashboardStore(state => state.theme);
  const toggleTheme = useDashboardStore(state => state.toggleTheme);

  // Map page names to human-friendly titles
  const pageTitles = {
    overview: 'Executive Overview',
    users: 'User Directory',
    revenue: 'Revenue Insights',
    retention: 'Cohort Retention',
    funnel: 'Conversion Funnels'
  };

  return (
    <header className="h-16 border-b border-border/50 bg-surface flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20 select-none">
      {/* Page Title */}
      <div>
        <h1 className="text-base sm:text-lg font-bold text-text-primary capitalize tracking-tight">
          {pageTitles[activePage] || 'Dashboard'}
        </h1>
      </div>

      {/* Action Controls */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Global Date Filter */}
        <DateRangePicker />

        {/* CSV Exporter */}
        <ExportButton />

        {/* Dark / Light Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 bg-surface hover:bg-surface-elevated border border-border hover:border-accent text-text-secondary hover:text-text-primary rounded-md transition-all active:scale-[0.95]"
          aria-label="Toggle Light/Dark Theme"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? (
            <Lucide.Sun className="w-4 h-4 text-yellow" />
          ) : (
            <Lucide.Moon className="w-4 h-4 text-accent" />
          )}
        </button>
      </div>
    </header>
  );
}
