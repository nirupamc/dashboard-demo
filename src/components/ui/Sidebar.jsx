import React from 'react';
import * as Lucide from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';
import Badge from './Badge';

export default function Sidebar() {
  const activePage = useDashboardStore(state => state.activePage);
  const setActivePage = useDashboardStore(state => state.setActivePage);

  const navItems = [
    { id: 'overview', label: 'Overview', iconName: 'LayoutDashboard' },
    { id: 'users', label: 'Users', iconName: 'Users' },
    { id: 'revenue', label: 'Revenue', iconName: 'DollarSign' },
    { id: 'retention', label: 'Retention', iconName: 'TrendingUp' },
    { id: 'funnel', label: 'Funnel', iconName: 'Filter' }
  ];

  // Dynamic Lucide icon renderer
  const renderIcon = (name, className) => {
    const IconComponent = Lucide[name] || Lucide.HelpCircle;
    return <IconComponent className={className} />;
  };

  return (
    <>
      {/* Desktop / Tablet Sidebar */}
      <aside className="hidden md:flex flex-col justify-between fixed top-0 left-0 h-screen bg-surface border-r border-border z-30 transition-all duration-200 xl:w-[240px] md:w-[64px]">
        {/* Top Logo and Nav */}
        <div className="flex flex-col">
          {/* Logo Section */}
          <div className="flex items-center space-x-3 p-4 xl:justify-start justify-center h-16 border-b border-border/50">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center shrink-0 shadow-sm shadow-accent/20">
              <Lucide.Terminal className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-text-primary text-lg tracking-tight xl:block hidden">
              Flowdash
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 mt-4">
            {navItems.map(item => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-semibold transition-all relative group xl:justify-start justify-center ${
                    isActive
                      ? 'bg-accent text-white shadow-sm shadow-accent/10'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'
                  }`}
                >
                  {/* Subtle left border hover indicator */}
                  {!isActive && (
                    <span className="absolute left-0 top-1/4 bottom-1/4 w-0.5 bg-accent rounded-r scale-y-0 group-hover:scale-y-100 transition-transform duration-150" />
                  )}
                  {renderIcon(item.iconName, `w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-text-secondary'}`)}
                  <span className="xl:block hidden">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User profile & Footer */}
        <div className="flex flex-col border-t border-border/50 bg-background/30">
          {/* User profile */}
          <div className="flex items-center space-x-3 p-4 xl:justify-start justify-center">
            <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/30 text-accent font-bold flex items-center justify-center text-xs shrink-0 select-none">
              DU
            </div>
            <div className="xl:flex flex-col space-y-0.5 hidden overflow-hidden">
              <span className="text-xs font-semibold text-text-primary leading-none truncate">Demo User</span>
              <div className="flex leading-none pt-0.5">
                <Badge type="plan" value="Free" />
              </div>
            </div>
          </div>

          {/* Footer Text */}
          <div className="p-3 text-[10px] text-text-muted font-medium text-center border-t border-border/30 xl:block hidden">
            Flowdash &copy; 2024 &middot; Demo Data
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-border flex justify-around items-center z-40 px-2 shadow-2xl">
        {navItems.map(item => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 rounded-md transition-colors ${
                isActive ? 'text-accent' : 'text-text-secondary'
              }`}
            >
              {renderIcon(item.iconName, 'w-5 h-5 mb-1')}
              <span className="text-[9px] font-semibold tracking-tight leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
