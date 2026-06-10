import { create } from 'zustand';
import { subMonths } from 'date-fns';

import cohortsData from '../data/cohorts.json';
import eventsData from '../data/events.json';
import funnelData from '../data/funnel.json';
import usersData from '../data/users.json';

// Anchor date for static demo stability
const DEFAULT_CURRENT_DATE = new Date('2024-12-31T23:59:59');

export const useDashboardStore = create((set, get) => ({
  // Date range
  dateRange: {
    from: subMonths(DEFAULT_CURRENT_DATE, 11), // Default 12 months: Jan 2024 to Dec 2024
    to: DEFAULT_CURRENT_DATE
  },
  setDateRange: (range) => set({ dateRange: range }),

  // Filters
  selectedPlan: 'all',
  setSelectedPlan: (plan) => set({ selectedPlan: plan }),

  selectedStatus: 'all',
  setSelectedStatus: (status) => set({ selectedStatus: status }),

  selectedChannel: 'all',
  setSelectedChannel: (channel) => set({ selectedChannel: channel }),

  // Search
  userSearch: '',
  setUserSearch: (q) => set({ userSearch: q }),

  // Active page
  activePage: 'overview',
  setActivePage: (page) => set({ activePage: page }),

  // Theme
  theme: localStorage.getItem('theme') || 'dark',
  toggleTheme: () => {
    const nextTheme = get().theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    set({ theme: nextTheme });
  },

  // Raw Static Data reference
  rawUsers: usersData,
  rawCohorts: cohortsData.cohorts,
  rawEvents: eventsData,
  rawFunnel: funnelData,
}));
