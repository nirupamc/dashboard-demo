import React, { useState, useRef, useEffect } from 'react';
import * as Lucide from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';
import { subDays, subMonths, format, parseISO, isValid } from 'date-fns';

const ANCHOR_DATE = new Date('2024-12-31T23:59:59');

export default function DateRangePicker() {
  const dateRange = useDashboardStore(state => state.dateRange);
  const setDateRange = useDashboardStore(state => state.setDateRange);

  const [isOpen, setIsOpen] = useState(false);
  const [activePreset, setActivePreset] = useState('Last 12 months');
  
  // Custom inputs state
  const [customFrom, setCustomFrom] = useState(format(dateRange.from, 'yyyy-MM-dd'));
  const [customTo, setCustomTo] = useState(format(dateRange.to, 'yyyy-MM-dd'));

  const containerRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const presets = [
    { label: 'Last 7 days', getValue: () => ({ from: subDays(ANCHOR_DATE, 6), to: ANCHOR_DATE }) },
    { label: 'Last 30 days', getValue: () => ({ from: subDays(ANCHOR_DATE, 29), to: ANCHOR_DATE }) },
    { label: 'Last 90 days', getValue: () => ({ from: subDays(ANCHOR_DATE, 89), to: ANCHOR_DATE }) },
    { label: 'Last 12 months', getValue: () => ({ from: subMonths(ANCHOR_DATE, 11), to: ANCHOR_DATE }) },
    { label: 'All time', getValue: () => ({ from: new Date('2023-01-01T00:00:00'), to: ANCHOR_DATE }) }
  ];

  const handlePresetSelect = (preset) => {
    const range = preset.getValue();
    setDateRange(range);
    setActivePreset(preset.label);
    setCustomFrom(format(range.from, 'yyyy-MM-dd'));
    setCustomTo(format(range.to, 'yyyy-MM-dd'));
    setIsOpen(false);
  };

  const handleCustomApply = (e) => {
    e.preventDefault();
    const fromDate = parseISO(customFrom);
    const toDate = parseISO(customTo);

    if (isValid(fromDate) && isValid(toDate) && fromDate <= toDate) {
      setDateRange({ from: fromDate, to: toDate });
      setActivePreset('Custom');
      setIsOpen(false);
    }
  };

  // Format label for button
  const getButtonLabel = () => {
    if (activePreset !== 'Custom') {
      return activePreset;
    }
    return `${format(dateRange.from, 'MMM d, yyyy')} - ${format(dateRange.to, 'MMM d, yyyy')}`;
  };

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 bg-surface hover:bg-surface-elevated border border-border hover:border-accent rounded-md text-xs font-semibold text-text-primary transition-all active:scale-[0.98]"
        id="date-range-picker-btn"
      >
        <Lucide.Calendar className="w-4 h-4 text-text-secondary" />
        <span>{getButtonLabel()}</span>
        <Lucide.ChevronDown className="w-3.5 h-3.5 text-text-secondary" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-surface-elevated border border-border rounded-lg shadow-xl z-50 p-4 space-y-4">
          <div className="text-xs font-semibold text-text-secondary border-b border-border pb-2">
            Filter by Date Range
          </div>

          {/* Presets List */}
          <div className="flex flex-col space-y-1">
            {presets.map(p => (
              <button
                key={p.label}
                onClick={() => handlePresetSelect(p)}
                className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors flex justify-between items-center ${
                  activePreset === p.label 
                    ? 'bg-accent/15 text-accent font-semibold' 
                    : 'text-text-secondary hover:bg-surface hover:text-text-primary'
                }`}
              >
                <span>{p.label}</span>
                {activePreset === p.label && <Lucide.Check className="w-3.5 h-3.5" />}
              </button>
            ))}
          </div>

          <div className="border-t border-border pt-3">
            <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider block mb-2">Custom Range</span>
            
            <form onSubmit={handleCustomApply} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-text-secondary">Start Date</label>
                  <input
                    type="date"
                    value={customFrom}
                    min="2023-01-01"
                    max="2024-12-31"
                    onChange={(e) => setCustomFrom(e.target.value)}
                    className="w-full bg-surface border border-border px-2 py-1 rounded text-xs text-text-primary focus:outline-none focus:border-accent font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-secondary">End Date</label>
                  <input
                    type="date"
                    value={customTo}
                    min="2023-01-01"
                    max="2024-12-31"
                    onChange={(e) => setCustomTo(e.target.value)}
                    className="w-full bg-surface border border-border px-2 py-1 rounded text-xs text-text-primary focus:outline-none focus:border-accent font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-accent hover:bg-accent-hover text-white text-xs font-semibold py-1.5 rounded-md transition-colors active:scale-[0.98]"
              >
                Apply Range
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
