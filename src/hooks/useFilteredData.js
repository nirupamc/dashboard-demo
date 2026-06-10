import { useMemo } from 'react';
import { useDashboardStore } from '../store/dashboardStore';
import { startOfMonth, endOfMonth, isWithinInterval, parseISO, isValid } from 'date-fns';

import mrrData from '../data/mrr.json';
import usersData from '../data/users.json';
import cohortsData from '../data/cohorts.json';
import eventsData from '../data/events.json';
import funnelData from '../data/funnel.json';

export function useFilteredData() {
  const dateRange = useDashboardStore(state => state.dateRange);
  const selectedPlan = useDashboardStore(state => state.selectedPlan);
  const selectedStatus = useDashboardStore(state => state.selectedStatus);
  const selectedChannel = useDashboardStore(state => state.selectedChannel);
  const userSearch = useDashboardStore(state => state.userSearch);

  // 1. Memoized MRR Filter
  const filteredMRR = useMemo(() => {
    const { from, to } = dateRange;
    return mrrData.filter(d => {
      const date = parseISO(d.month + "-01");
      if (!isValid(date)) return false;
      return isWithinInterval(date, { start: startOfMonth(from), end: endOfMonth(to) });
    });
  }, [dateRange]);

  // 2. Memoized Users Filter
  const filteredUsers = useMemo(() => {
    const { from, to } = dateRange;
    return usersData.filter(u => {
      // Date Range check
      const signupDate = parseISO(u.signup_date);
      if (!isValid(signupDate)) return false;
      if (!isWithinInterval(signupDate, { start: from, end: to })) return false;

      // Plan check
      if (selectedPlan !== 'all' && u.plan.toLowerCase() !== selectedPlan.toLowerCase()) return false;

      // Status check
      if (selectedStatus !== 'all' && u.status.toLowerCase() !== selectedStatus.toLowerCase()) return false;

      // Channel check
      if (selectedChannel !== 'all' && u.channel.toLowerCase() !== selectedChannel.toLowerCase()) return false;

      // Search check
      if (userSearch.trim()) {
        const query = userSearch.toLowerCase();
        const matchesName = u.name.toLowerCase().includes(query);
        const matchesEmail = u.email.toLowerCase().includes(query);
        const matchesCompany = u.company.toLowerCase().includes(query);
        if (!matchesName && !matchesEmail && !matchesCompany) return false;
      }

      return true;
    });
  }, [dateRange, selectedPlan, selectedStatus, selectedChannel, userSearch]);

  // 3. Memoized KPI Calculations
  const kpis = useMemo(() => {
    // Current month MRR
    const currentMRRVal = filteredMRR.length > 0 ? filteredMRR[filteredMRR.length - 1].mrr : 0;
    const prevMRRVal = filteredMRR.length > 1 ? filteredMRR[filteredMRR.length - 2].mrr : currentMRRVal;
    const mrrChange = prevMRRVal > 0 ? ((currentMRRVal - prevMRRVal) / prevMRRVal) * 100 : 0;

    // Active users count
    const activeUsers = filteredUsers.filter(u => u.status === 'active').length;
    const activeUsersChange = 4.8; // baseline

    // Churn Rate
    const totalCount = filteredUsers.length;
    const churnCount = filteredUsers.filter(u => u.status === 'churned').length;
    const churnRate = totalCount > 0 ? (churnCount / totalCount) * 100 : 0;
    const churnRateChange = -0.5;

    // Net Revenue Retention
    let nrr = 104;
    if (filteredMRR.length > 0) {
      const startingMRR = filteredMRR[0].mrr - filteredMRR[0].net_new_mrr;
      const baseMRR = startingMRR > 0 ? startingMRR : filteredMRR[0].mrr;
      
      const totalExpansion = filteredMRR.reduce((sum, m) => sum + m.expansion_mrr, 0);
      const totalContraction = filteredMRR.reduce((sum, m) => sum + m.contraction_mrr, 0);
      const totalChurn = filteredMRR.reduce((sum, m) => sum + m.churn_mrr, 0);
      
      nrr = baseMRR > 0 ? ((baseMRR + totalExpansion + totalContraction + totalChurn) / baseMRR) * 100 : 100;
    }
    const nrrChange = 1.1;

    return {
      mrr: currentMRRVal,
      mrrChange,
      activeUsers,
      activeUsersChange,
      churnRate,
      churnRateChange,
      nrr,
      nrrChange
    };
  }, [filteredMRR, filteredUsers]);

  return {
    dateRange,
    selectedPlan,
    selectedStatus,
    selectedChannel,
    userSearch,
    filteredMRR,
    filteredUsers,
    kpis,
    rawCohorts: cohortsData.cohorts,
    rawEvents: eventsData,
    rawFunnel: funnelData,
  };
}
