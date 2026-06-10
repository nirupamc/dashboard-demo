import React from 'react';
import * as Lucide from 'lucide-react';
import { toast } from 'sonner';
import { useDashboardStore } from '../../store/dashboardStore';
import { useFilteredData } from '../../hooks/useFilteredData';
import { format } from 'date-fns';

export default function ExportButton() {
  const activePage = useDashboardStore(state => state.activePage);
  const rawCohorts = useDashboardStore(state => state.rawCohorts);
  const rawFunnel = useDashboardStore(state => state.rawFunnel);
  const { dateRange, filteredMRR, filteredUsers } = useFilteredData();

  const handleExport = () => {
    let exportData = [];
    let headers = [];
    let filename = `flowdash-${activePage}`;

    const dateRangeStr = `${format(dateRange.from, 'yyyyMMdd')}-to-${format(dateRange.to, 'yyyyMMdd')}`;
    filename += `-${dateRangeStr}.csv`;

    if (activePage === 'overview') {
      const data = filteredMRR;
      if (data.length === 0) {
        toast.warning('No overview data available to export in this date range.');
        return;
      }
      headers = ['Month', 'MRR ($)', 'New MRR ($)', 'Expansion MRR ($)', 'Contraction MRR ($)', 'Churn MRR ($)', 'Net New MRR ($)', 'ARR ($)', 'Customers'];
      exportData = data.map(d => [
        d.month,
        d.mrr,
        d.new_mrr,
        d.expansion_mrr,
        d.contraction_mrr,
        d.churn_mrr,
        d.net_new_mrr,
        d.arr,
        d.customers
      ]);
    } else if (activePage === 'users') {
      const data = filteredUsers;
      if (data.length === 0) {
        toast.warning('No users match current filters.');
        return;
      }
      headers = ['User ID', 'Name', 'Email', 'Company', 'Plan', 'Status', 'Country', 'Acquisition Channel', 'MRR ($)', 'Signup Date', 'Last Active', 'Seats', 'NPS Score'];
      exportData = data.map(u => [
        u.id,
        u.name,
        u.email,
        u.company,
        u.plan,
        u.status,
        u.country,
        u.channel,
        u.mrr,
        u.signup_date,
        u.last_active,
        u.seats,
        u.nps_score
      ]);
    } else if (activePage === 'revenue') {
      const data = filteredMRR;
      if (data.length === 0) {
        toast.warning('No revenue data available to export in this date range.');
        return;
      }
      headers = ['Month', 'MRR ($)', 'ARR ($)', 'New MRR ($)', 'Expansion MRR ($)', 'Contraction MRR ($)', 'Churn MRR ($)', 'Net New MRR ($)'];
      exportData = data.map(d => [
        d.month,
        d.mrr,
        d.arr,
        d.new_mrr,
        d.expansion_mrr,
        d.contraction_mrr,
        d.churn_mrr,
        d.net_new_mrr
      ]);
    } else if (activePage === 'retention') {
      // Export cohorts grid
      const data = rawCohorts || [];
      headers = ['Cohort Month', 'Cohort Size', 'Week 0 (%)', 'Week 1 (%)', 'Week 2 (%)', 'Week 3 (%)', 'Week 4 (%)', 'Week 5 (%)', 'Week 6 (%)', 'Week 7 (%)', 'Week 8 (%)', 'Week 9 (%)', 'Week 10 (%)', 'Week 11 (%)'];
      exportData = data.map(c => [
        c.label,
        c.size,
        ...c.retention.map(v => v === null ? '' : v)
      ]);
    } else if (activePage === 'funnel') {
      const data = rawFunnel.current || [];
      headers = ['Funnel Stage', 'User Count', 'Immediate Step Conversion (%)'];
      exportData = data.map(f => [
        f.stage,
        f.count,
        f.conversion
      ]);
    }

    // Generate CSV string
    const csvContent = [
      headers.join(','),
      ...exportData.map(row => row.map(val => {
        // Escape quotes if string contains comma
        const strVal = String(val);
        if (strVal.includes(',') || strVal.includes('"') || strVal.includes('\n')) {
          return `"${strVal.replace(/"/g, '""')}"`;
        }
        return strVal;
      }).join(','))
    ].join('\n');

    // Trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Toast notification
    toast.success(`Exported ${exportData.length} rows to ${filename}`);
  };

  return (
    <button
      onClick={handleExport}
      className="flex items-center space-x-1.5 px-3 py-2 bg-surface hover:bg-surface-elevated border border-border hover:border-accent rounded-md text-xs font-semibold text-text-primary transition-all active:scale-[0.98]"
      id="csv-export-btn"
      title="Export current view to CSV"
    >
      <Lucide.Download className="w-4 h-4 text-text-secondary" />
      <span className="hidden sm:inline">Export CSV</span>
    </button>
  );
}
