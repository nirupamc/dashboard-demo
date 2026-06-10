import React from 'react';
import * as Lucide from 'lucide-react';
import { useFilteredData } from '../hooks/useFilteredData';
import FunnelChart from '../components/charts/FunnelChart';
import Skeleton from '../components/ui/Skeleton';

export default function Funnel({ isLoading }) {
  const { rawFunnel } = useFilteredData();

  if (isLoading) {
    return (
      <div className="space-y-6 fade-in-page">
        <Skeleton type="chart" height="320px" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton type="card" count={3} />
        </div>
        <Skeleton type="chart" height="280px" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in-page pb-8">
      {/* Funnel chart and comparisons */}
      <FunnelChart funnelData={rawFunnel} />

      {/* 3 Insight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Biggest Drop-off */}
        <div className="bg-surface border border-border p-4 rounded-lg flex flex-col justify-between h-36 card-hover-effect">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-red/10 text-red border border-red/20 rounded">
              <Lucide.AlertTriangle className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-text-primary uppercase tracking-wider">Biggest Drop-off</span>
          </div>
          <div className="mt-2 flex-1">
            <h4 className="text-xs font-bold text-text-primary">Visitors &rarr; Signups</h4>
            <p className="text-[11px] text-text-secondary mt-1 leading-relaxed">
              We experience a <span className="font-mono text-red font-bold">92% drop</span> between home visitors and signups. Consider implementing A/B testing on our primary Hero call-to-actions.
            </p>
          </div>
          <div className="text-[10px] text-text-muted font-semibold">Stage Conversion: 8.0%</div>
        </div>

        {/* Best Conversion */}
        <div className="bg-surface border border-border p-4 rounded-lg flex flex-col justify-between h-36 card-hover-effect">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-green/10 text-green border border-green/20 rounded">
              <Lucide.CheckCircle className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-text-primary uppercase tracking-wider">Best Conversion</span>
          </div>
          <div className="mt-2 flex-1">
            <h4 className="text-xs font-bold text-text-primary">Trial &rarr; Paid Tiers</h4>
            <p className="text-[11px] text-text-secondary mt-1 leading-relaxed">
              At <span className="font-mono text-green font-bold">40.1%</span>, our trial-to-paid rate remains strong. This is significantly above the standard B2B SaaS industry benchmark of 25%.
            </p>
          </div>
          <div className="text-[10px] text-text-muted font-semibold">Stage Conversion: 40.1%</div>
        </div>

        {/* Optimization Opportunity */}
        <div className="bg-surface border border-border p-4 rounded-lg flex flex-col justify-between h-36 card-hover-effect">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-yellow/10 text-yellow border border-yellow/20 rounded">
              <Lucide.Sparkles className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-text-primary uppercase tracking-wider">Optimization Opportunity</span>
          </div>
          <div className="mt-2 flex-1">
            <h4 className="text-xs font-bold text-text-primary">Activated &rarr; Start Trial</h4>
            <p className="text-[11px] text-text-secondary mt-1 leading-relaxed">
              A <span className="font-mono text-yellow font-bold">41.7% drop</span> occurs when users activate but fail to start a trial. Introducing a contextual onboarding flows would drive trial triggers.
            </p>
          </div>
          <div className="text-[10px] text-text-muted font-semibold">Stage Conversion: 58.3%</div>
        </div>
      </div>
    </div>
  );
}
