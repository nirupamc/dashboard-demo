import React from 'react';
import * as Lucide from 'lucide-react';
import { useFilteredData } from '../hooks/useFilteredData';
import StatCard from '../components/ui/StatCard';
import MRRLineChart from '../components/charts/MRRLineChart';
import SignupsBarChart from '../components/charts/SignupsBarChart';
import Skeleton from '../components/ui/Skeleton';

export default function Overview({ isLoading }) {
  const { filteredMRR, filteredUsers, kpis, rawEvents } = useFilteredData();

  if (isLoading) {
    return (
      <div className="space-y-6 fade-in-page">
        {/* Shimmer state */}
        <Skeleton type="card" count={4} />
        <Skeleton type="chart" height="320px" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton type="chart" height="280px" />
          <Skeleton type="chart" height="280px" />
        </div>
      </div>
    );
  }

  // 1. Prepare Sparkline data (last 12 points)
  const mrrSparkline = filteredMRR.map(d => d.mrr);
  
  // Active users count MoM
  const usersSparkline = filteredMRR.map(d => d.customers);
  
  // Churn Sparkline (using absolute churn MRR)
  const churnSparkline = filteredMRR.map(d => Math.abs(d.churn_mrr));

  // NRR monthly trend: NRR = 100 + (expansion + contraction + churn)/mrr * 100
  const nrrSparkline = filteredMRR.map(d => {
    const changes = d.expansion_mrr + d.contraction_mrr + d.churn_mrr;
    const base = d.mrr - d.net_new_mrr;
    return base > 0 ? 100 + (changes / base) * 100 : 104;
  });

  // 2. Feature usage setup
  const features = rawEvents.features || [];
  
  // Lucide helper
  const renderFeatureIcon = (iconName) => {
    const Icon = Lucide[iconName] || Lucide.HelpCircle;
    return <Icon className="w-4 h-4 text-text-secondary" />;
  };

  return (
    <div className="space-y-6 fade-in-page">
      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Monthly Recurring Revenue"
          value={kpis.mrr}
          change={kpis.mrrChange}
          isCurrency={true}
          iconName="DollarSign"
          sparklineData={mrrSparkline}
          iconColorClass="text-accent bg-accent/10 border-accent/20"
        />
        <StatCard
          title="Active Users"
          value={kpis.activeUsers}
          change={kpis.activeUsersChange}
          iconName="Users"
          sparklineData={usersSparkline}
          iconColorClass="text-green bg-green/10 border-green/20"
        />
        <StatCard
          title="Average Churn Rate"
          value={kpis.churnRate}
          change={kpis.churnRateChange}
          isPercent={true}
          precision={1}
          iconName="TrendingDown"
          sparklineData={churnSparkline}
          iconColorClass="text-red bg-red/10 border-red/20"
        />
        <StatCard
          title="Net Revenue Retention"
          value={kpis.nrr}
          change={kpis.nrrChange}
          isPercent={true}
          precision={1}
          iconName="TrendingUp"
          sparklineData={nrrSparkline}
          iconColorClass="text-yellow bg-yellow/10 border-yellow/20"
        />
      </div>

      {/* MRR Line Chart */}
      <div className="w-full">
        <MRRLineChart data={filteredMRR} />
      </div>

      {/* Channels Chart and Feature Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
        {/* Acquisition Channel D3 chart */}
        <SignupsBarChart users={filteredUsers} />

        {/* Feature Usage progress panel */}
        <div className="bg-surface border border-border p-4 rounded-lg flex flex-col justify-between h-[280px]">
          <div className="mb-2">
            <h3 className="text-sm font-semibold text-text-primary">Feature Adoption &amp; Usage</h3>
            <p className="text-xs text-text-secondary">Weekly active usage and adoption rate across core modules</p>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 mt-2">
            {features.map((feat) => (
              <div 
                key={feat.name} 
                className="flex items-center justify-between text-xs py-1.5 border-b border-border/20 hover:bg-surface-elevated/45 px-2 rounded transition-colors"
              >
                <div className="flex items-center space-x-2.5">
                  {renderFeatureIcon(feat.icon)}
                  <span className="font-semibold text-text-primary">{feat.name}</span>
                </div>
                <div className="flex items-center space-x-3 w-40 sm:w-48">
                  <div className="flex-1 bg-background h-2 rounded-full overflow-hidden border border-border/30">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ 
                        width: `${feat.adoption_rate}%`,
                        backgroundImage: `linear-gradient(to right, #6366f1, #10b981)` 
                      }} 
                    />
                  </div>
                  <span className="font-mono font-bold text-text-primary w-8 text-right shrink-0">
                    {feat.adoption_rate}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
