import React from 'react';
import * as Lucide from 'lucide-react';
import { useFilteredData } from '../hooks/useFilteredData';
import CohortHeatmap from '../components/charts/CohortHeatmap';
import Skeleton from '../components/ui/Skeleton';

export default function Retention({ isLoading }) {
  const { rawCohorts } = useFilteredData();

  if (isLoading) {
    return (
      <div className="space-y-6 fade-in-page">
        <Skeleton type="chart" height="150px" />
        <Skeleton type="chart" height="380px" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton type="card" count={4} />
        </div>
      </div>
    );
  }

  // Calculate summary stats dynamically
  const cohorts = rawCohorts || [];
  
  let bestCohort = { label: 'N/A', val: 0 };
  let worstCohort = { label: 'N/A', val: 100 };
  let avgWeek4 = 0;
  let avgWeek8 = 0;

  if (cohorts.length > 0) {
    // 1. Calculate Avg Week 4 & Week 8
    const w4Vals = cohorts.map(c => c.retention[4]).filter(v => v !== null && v !== undefined);
    avgWeek4 = w4Vals.length > 0 ? w4Vals.reduce((sum, v) => sum + v, 0) / w4Vals.length : 0;

    const w8Vals = cohorts.map(c => c.retention[8]).filter(v => v !== null && v !== undefined);
    avgWeek8 = w8Vals.length > 0 ? w8Vals.reduce((sum, v) => sum + v, 0) / w8Vals.length : 0;

    // 2. Find Best & Worst Cohort (determined by Week 4 retention percentage)
    const activeW4Cohorts = cohorts
      .map(c => ({ label: c.label, val: c.retention[4] }))
      .filter(c => c.val !== null && c.val !== undefined);

    if (activeW4Cohorts.length > 0) {
      activeW4Cohorts.sort((a, b) => b.val - a.val);
      bestCohort = activeW4Cohorts[0];
      worstCohort = activeW4Cohorts[activeW4Cohorts.length - 1];
    }
  }

  return (
    <div className="space-y-6 fade-in-page pb-8">
      {/* Charts section (Curve and Heatmap grid) */}
      <CohortHeatmap cohorts={cohorts} />

      {/* Summary stats below heatmap */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Best Cohort */}
        <div className="bg-surface border border-border p-4 rounded-lg flex items-center space-x-4 card-hover-effect">
          <div className="p-3 bg-green/10 text-green border border-green/20 rounded-lg">
            <Lucide.Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider">Best Cohort (W4)</div>
            <div className="text-lg font-bold text-text-primary font-mono">{bestCohort.label}</div>
            <div className="text-xs text-green font-mono font-medium">{bestCohort.val}% retained</div>
          </div>
        </div>

        {/* Worst Cohort */}
        <div className="bg-surface border border-border p-4 rounded-lg flex items-center space-x-4 card-hover-effect">
          <div className="p-3 bg-red/10 text-red border border-red/20 rounded-lg">
            <Lucide.AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider">Worst Cohort (W4)</div>
            <div className="text-lg font-bold text-text-primary font-mono">{worstCohort.label}</div>
            <div className="text-xs text-red font-mono font-medium">{worstCohort.val}% retained</div>
          </div>
        </div>

        {/* Average Week 4 Retention */}
        <div className="bg-surface border border-border p-4 rounded-lg flex items-center space-x-4 card-hover-effect">
          <div className="p-3 bg-accent/10 text-accent border border-accent/20 rounded-lg">
            <Lucide.TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider">Avg Week 4 Retention</div>
            <div className="text-lg font-bold text-text-primary font-mono">{avgWeek4.toFixed(1)}%</div>
            <div className="text-xs text-text-secondary">Benchmark: 40.0%</div>
          </div>
        </div>

        {/* Average Week 8 Retention */}
        <div className="bg-surface border border-border p-4 rounded-lg flex items-center space-x-4 card-hover-effect">
          <div className="p-3 bg-yellow/10 text-yellow border border-yellow/20 rounded-lg">
            <Lucide.Calendar className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider">Avg Week 8 Retention</div>
            <div className="text-lg font-bold text-text-primary font-mono">{avgWeek8.toFixed(1)}%</div>
            <div className="text-xs text-text-secondary">Long-term baseline</div>
          </div>
        </div>
      </div>
    </div>
  );
}
