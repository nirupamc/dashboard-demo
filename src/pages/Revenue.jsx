import React, { useRef, useState } from 'react';
import * as Lucide from 'lucide-react';
import * as d3 from 'd3';
import { useFilteredData } from '../hooks/useFilteredData';
import { useD3, useResizeObserver } from '../hooks/useD3';
import StatCard from '../components/ui/StatCard';
import Skeleton from '../components/ui/Skeleton';
import Badge from '../components/ui/Badge';

// 1. MRR Waterfall Chart Component (Grouped/Waterfall bar chart)
function WaterfallChart({ data = [] }) {
  const containerRef = useRef(null);
  const dimensions = useResizeObserver(containerRef);
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, content: '' });

  const ref = useD3((svg) => {
    svg.selectAll('*').remove();
    if (!data || data.length === 0) return;

    const margin = { top: 20, right: 20, bottom: 40, left: 50 };
    const width = (dimensions?.width || 800) - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    svg
      .attr('viewBox', `0 0 ${dimensions?.width || 800} 300`)
      .attr('width', '100%')
      .attr('height', 300);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Months (X0 Scale)
    const x0Scale = d3.scaleBand()
      .domain(data.map(d => d.month))
      .range([0, width])
      .padding(0.2);

    // Categories (X1 Scale)
    const categories = ['new_mrr', 'expansion_mrr', 'contraction_mrr', 'churn_mrr'];
    const x1Scale = d3.scaleBand()
      .domain(categories)
      .range([0, x0Scale.bandwidth()])
      .padding(0.08);

    // Y Scale: span positive and negative values
    const maxVal = d3.max(data, d => Math.max(d.new_mrr, d.expansion_mrr)) || 10000;
    const minVal = d3.min(data, d => Math.min(d.contraction_mrr, d.churn_mrr)) || -10000;
    
    const yScale = d3.scaleLinear()
      .domain([minVal * 1.15, maxVal * 1.15])
      .range([height, 0]);

    // Color mapper
    const colors = {
      new_mrr: '#6366f1',      // indigo
      expansion_mrr: '#10b981', // green
      contraction_mrr: '#f59e0b', // yellow
      churn_mrr: '#ef4444'     // red
    };

    const categoryLabels = {
      new_mrr: 'New MRR',
      expansion_mrr: 'Expansion',
      contraction_mrr: 'Contraction',
      churn_mrr: 'Churn'
    };

    // Draw grid lines
    g.append('g')
      .attr('class', 'grid')
      .call(d3.axisLeft(yScale).ticks(6).tickSize(-width).tickFormat(''))
      .attr('color', 'var(--border)')
      .selectAll('.tick line')
      .attr('stroke-opacity', 0.15)
      .attr('stroke-dasharray', '2,2');

    // Axes
    const xAxis = d3.axisBottom(x0Scale)
      .tickFormat((d) => {
        const parts = d.split('-');
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        return `${monthNames[parseInt(parts[1]) - 1]} '${parts[0].slice(-2)}`;
      });

    const tickCount = width < 500 ? 4 : width < 800 ? 8 : 12;
    const allMonths = x0Scale.domain();
    const tickValues = allMonths.filter((d, i) => i % Math.ceil(allMonths.length / tickCount) === 0);
    xAxis.tickValues(tickValues);

    g.append('g')
      .attr('transform', `translate(0, ${height})`)
      .call(xAxis)
      .attr('color', 'var(--text-muted)')
      .selectAll('text')
      .attr('class', 'font-sans text-[10px] fill-current')
      .attr('dy', '1em');

    g.append('g')
      .call(d3.axisLeft(yScale).ticks(6).tickFormat(d => `$${d / 1000}k`))
      .attr('color', 'var(--text-muted)')
      .selectAll('text')
      .attr('class', 'font-mono text-[10px] fill-current');

    // Zero Line Reference
    g.append('line')
      .attr('x1', 0)
      .attr('y1', yScale(0))
      .attr('x2', width)
      .attr('y2', yScale(0))
      .attr('stroke', 'var(--text-muted)')
      .attr('stroke-width', 1)
      .attr('opacity', 0.5);

    // Draw Bars
    const monthGroups = g.selectAll('.month-group')
      .data(data)
      .enter()
      .append('g')
      .attr('class', 'month-group')
      .attr('transform', d => `translate(${x0Scale(d.month)}, 0)`);

    monthGroups.selectAll('rect')
      .data(d => categories.map(cat => ({ category: cat, value: d[cat], month: d.month })))
      .enter()
      .append('rect')
      .attr('x', d => x1Scale(d.category))
      .attr('y', yScale(0)) // start from 0 line
      .attr('width', x1Scale.bandwidth())
      .attr('height', 0)
      .attr('fill', d => colors[d.category])
      .attr('rx', 2.5)
      .on('mousemove', (event, d) => {
        const [mx, my] = d3.pointer(event);
        const formatMonth = (ym) => {
          const p = ym.split('-');
          return new Date(p[0], parseInt(p[1]) - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        };
        setTooltip({
          visible: true,
          x: mx + margin.left + x0Scale(d.month) + x1Scale(d.category),
          y: (d.value >= 0 ? yScale(d.value) : yScale(0)) + margin.top,
          content: `${formatMonth(d.month)} — ${categoryLabels[d.category]}: ${d.value >= 0 ? '+' : ''}$${d.value.toLocaleString()}`
        });
      })
      .on('mouseleave', () => {
        setTooltip(prev => ({ ...prev, visible: false }));
      })
      .transition()
      .duration(750)
      .ease(d3.easeQuadInOut)
      .attr('y', d => d.value >= 0 ? yScale(d.value) : yScale(0))
      .attr('height', d => Math.abs(yScale(d.value) - yScale(0)));

  }, [data, dimensions]);

  return (
    <div ref={containerRef} className="bg-surface border border-border p-4 rounded-lg relative">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">MRR Waterfall Components</h3>
          <p className="text-xs text-text-secondary">Track New MRR, Expansion, Contraction, and Churn monthly dynamics</p>
        </div>
        
        {/* Colors Legend */}
        <div className="flex items-center space-x-3 text-[10px] font-mono shrink-0">
          <div className="flex items-center"><span className="w-2.5 h-2.5 bg-[#6366f1] rounded-sm mr-1"></span>New</div>
          <div className="flex items-center"><span className="w-2.5 h-2.5 bg-[#10b981] rounded-sm mr-1"></span>Expansion</div>
          <div className="flex items-center"><span className="w-2.5 h-2.5 bg-[#f59e0b] rounded-sm mr-1"></span>Contraction</div>
          <div className="flex items-center"><span className="w-2.5 h-2.5 bg-[#ef4444] rounded-sm mr-1"></span>Churn</div>
        </div>
      </div>

      <div className="h-[300px] w-full">
        <svg ref={ref} className="w-full h-full" />
      </div>

      {tooltip.visible && (
        <div
          className="absolute z-20 bg-surface-elevated border border-border px-2.5 py-1.5 rounded shadow-lg pointer-events-none text-xs font-semibold text-text-primary font-sans transition-all duration-75"
          style={{
            left: `${tooltip.x + 10}px`,
            top: `${tooltip.y - 10}px`,
            transform: 'translate(0, -100%)',
          }}
        >
          {tooltip.content}
        </div>
      )}
    </div>
  );
}

// 2. Revenue By Plan Stacked Area Component
function RevenueByPlanChart({ data = [] }) {
  const containerRef = useRef(null);
  const dimensions = useResizeObserver(containerRef);
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, month: '', pro: 0, enterprise: 0 });

  const ref = useD3((svg) => {
    svg.selectAll('*').remove();
    if (!data || data.length === 0) return;

    const margin = { top: 20, right: 20, bottom: 40, left: 50 };
    const width = (dimensions?.width || 800) - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    svg
      .attr('viewBox', `0 0 ${dimensions?.width || 800} 300`)
      .attr('width', '100%')
      .attr('height', 300);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Stack configuration
    const stack = d3.stack().keys(['Pro', 'Enterprise']);
    const stackedData = stack(data);

    // Scales
    const xScale = d3.scalePoint()
      .domain(data.map(d => d.month))
      .range([0, width]);

    const maxVal = d3.max(data, d => d.Pro + d.Enterprise) || 120000;
    const yScale = d3.scaleLinear()
      .domain([0, maxVal * 1.05])
      .range([height, 0]);

    const colors = {
      Pro: '#6366f1',       // Indigo
      Enterprise: '#10b981' // Green
    };

    // Draw Grid Lines
    g.append('g')
      .attr('class', 'grid')
      .call(d3.axisLeft(yScale).ticks(6).tickSize(-width).tickFormat(''))
      .attr('color', 'var(--border)')
      .selectAll('.tick line')
      .attr('stroke-opacity', 0.15)
      .attr('stroke-dasharray', '2,2');

    // Axes
    const xAxis = d3.axisBottom(xScale)
      .tickFormat((d) => {
        const parts = d.split('-');
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        return `${monthNames[parseInt(parts[1]) - 1]} '${parts[0].slice(-2)}`;
      });

    const tickCount = width < 500 ? 4 : width < 800 ? 8 : 12;
    const allMonths = xScale.domain();
    const tickValues = allMonths.filter((d, i) => i % Math.ceil(allMonths.length / tickCount) === 0);
    xAxis.tickValues(tickValues);

    g.append('g')
      .attr('transform', `translate(0, ${height})`)
      .call(xAxis)
      .attr('color', 'var(--text-muted)')
      .selectAll('text')
      .attr('class', 'font-sans text-[10px] fill-current')
      .attr('dy', '1em');

    g.append('g')
      .call(d3.axisLeft(yScale).ticks(6).tickFormat(d => `$${d / 1000}k`))
      .attr('color', 'var(--text-muted)')
      .selectAll('text')
      .attr('class', 'font-mono text-[10px] fill-current');

    // Area generator
    const area = d3.area()
      .x(d => xScale(d.data.month))
      .y0(d => yScale(d[0]))
      .y1(d => yScale(d[1]))
      .curve(d3.curveMonotoneX); // Smooth curve

    // Draw Stacked Areas
    const layer = g.selectAll('.layer')
      .data(stackedData)
      .enter()
      .append('g')
      .attr('class', 'layer');

    layer.append('path')
      .attr('fill', d => colors[d.key])
      .attr('opacity', 0.8) // 80% opacity as requested
      .attr('d', area)
      .attr('transform', 'scale(1, 0)') // Initial scaling animation
      .attr('transform-origin', 'bottom')
      .transition()
      .duration(750)
      .ease(d3.easeQuadInOut)
      .attr('transform', 'scale(1, 1)');

    // Hover tooltip catcher
    const hoverLine = g.append('line')
      .attr('stroke', 'var(--text-primary)')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3,3')
      .attr('y1', 0)
      .attr('y2', height)
      .style('opacity', 0);

    svg.append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('transform', `translate(${margin.left}, ${margin.top})`)
      .attr('fill', 'transparent')
      .on('mousemove', (event) => {
        const xPos = d3.pointer(event)[0];
        const domain = xScale.domain();
        const range = xScale.range();
        const step = (range[1] - range[0]) / (domain.length - 1 || 1);
        const idx = Math.max(0, Math.min(domain.length - 1, Math.round(xPos / step)));
        
        const d = data[idx];
        const cx = xScale(d.month);

        hoverLine.attr('x1', cx).attr('x2', cx).style('opacity', 1);

        setTooltip({
          visible: true,
          x: cx + margin.left,
          y: yScale(d.Pro + d.Enterprise) + margin.top,
          month: d.month,
          pro: d.Pro,
          enterprise: d.Enterprise
        });
      })
      .on('mouseleave', () => {
        hoverLine.style('opacity', 0);
        setTooltip(prev => ({ ...prev, visible: false }));
      });

  }, [data, dimensions]);

  const formatMonth = (ym) => {
    if (!ym) return '';
    const p = ym.split('-');
    return new Date(p[0], parseInt(p[1]) - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div ref={containerRef} className="bg-surface border border-border p-4 rounded-lg relative">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Revenue by Pricing Plan</h3>
          <p className="text-xs text-text-secondary">Stacked area breakdown of MRR between Pro and Enterprise tiers</p>
        </div>
        {/* Colors Legend */}
        <div className="flex items-center space-x-3 text-[10px] font-mono shrink-0">
          <div className="flex items-center"><span className="w-2.5 h-2.5 bg-[#6366f1] rounded-sm mr-1"></span>Pro</div>
          <div className="flex items-center"><span className="w-2.5 h-2.5 bg-[#10b981] rounded-sm mr-1"></span>Enterprise</div>
        </div>
      </div>

      <div className="h-[300px] w-full">
        <svg ref={ref} className="w-full h-full" />
      </div>

      {tooltip.visible && (
        <div
          className="absolute z-20 bg-surface-elevated border border-border px-3 py-2 rounded shadow-lg pointer-events-none text-xs flex flex-col space-y-1 font-sans transition-all duration-75"
          style={{
            left: `${tooltip.x + 15}px`,
            top: `${tooltip.y - 70}px`,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <div className="font-semibold text-text-primary border-b border-border pb-1 mb-1">
            {formatMonth(tooltip.month)}
          </div>
          <div className="flex justify-between items-center space-x-6">
            <span className="text-text-secondary">Enterprise:</span>
            <span className="font-mono text-green font-bold">
              ${tooltip.enterprise.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center space-x-6">
            <span className="text-text-secondary">Pro:</span>
            <span className="font-mono text-accent font-bold">
              ${tooltip.pro.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center space-x-6 border-t border-border pt-1 mt-1">
            <span className="text-text-primary font-semibold">Total MRR:</span>
            <span className="font-mono text-text-primary font-bold">
              ${(tooltip.pro + tooltip.enterprise).toLocaleString()}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// 3. MAIN REVENUE PAGE COMPONENT
export default function Revenue({ isLoading }) {
  const { filteredMRR, filteredUsers, kpis } = useFilteredData();

  if (isLoading) {
    return (
      <div className="space-y-6 fade-in-page">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton type="card" count={3} />
        </div>
        <Skeleton type="chart" height="300px" />
        <Skeleton type="chart" height="300px" />
        <Skeleton type="table" count={5} />
      </div>
    );
  }

  // Calculate Plan revenue over time dynamically from users.json
  const monthlyPlanMRR = filteredMRR.map(m => {
    const monthStr = m.month; // "2024-03"
    let proSum = 0;
    let entSum = 0;
    
    filteredUsers.forEach(u => {
      const signupMonth = u.signup_date.slice(0, 7);
      if (signupMonth > monthStr) return; // not signed up yet
      
      if (u.status === 'churned') {
        const churnMonth = u.last_active.slice(0, 7);
        if (churnMonth < monthStr) return; // already churned
      }
      
      if (u.plan === 'Pro') proSum += u.mrr;
      if (u.plan === 'Enterprise') entSum += u.mrr;
    });
    
    // Scale it to match the macro-MRR values in mrr.json
    const totalCalculated = proSum + entSum;
    const scale = totalCalculated > 0 ? m.mrr / totalCalculated : 1;

    return {
      month: monthStr,
      Pro: Math.round(proSum * scale),
      Enterprise: Math.round(entSum * scale)
    };
  });

  // Calculate Stat Cards
  const totalARR = kpis.mrr * 12;

  // Active paying users count in the current filtered range
  const payingUsers = filteredUsers.filter(u => u.status === 'active' && u.mrr > 0);
  const totalPayingCount = payingUsers.length;
  
  // ARPU
  const arpu = totalPayingCount > 0 ? kpis.mrr / totalPayingCount : 0;
  
  // Churn Rate
  const churnCount = filteredUsers.filter(u => u.status === 'churned').length;
  const totalCount = filteredUsers.length;
  const churnRate = totalCount > 0 ? churnCount / totalCount : 0.03; // fallback 3%
  
  // LTV Estimate
  const ltv = churnRate > 0 ? arpu / churnRate : arpu * 33; // If 0 churn, estimate 33 months

  // Top Customers (Top 10 sorted by MRR desc)
  const topCustomers = [...filteredUsers]
    .filter(u => u.mrr > 0)
    .sort((a, b) => b.mrr - a.mrr)
    .slice(0, 10);

  // Sparkline data
  const arrSparkline = filteredMRR.map(d => d.arr);
  const arpuSparkline = filteredMRR.map(d => {
    // Map arpu over time
    return d.mrr / Math.max(10, Math.round(d.customers * 0.7));
  });
  const ltvSparkline = filteredMRR.map((d, i) => {
    const currentArpu = d.mrr / Math.max(10, Math.round(d.customers * 0.7));
    const churn = Math.abs(d.churn_mrr) / d.mrr;
    return churn > 0 ? currentArpu / churn : currentArpu * 33;
  });

  return (
    <div className="space-y-6 fade-in-page pb-8">
      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard
          title="Annual Recurring Revenue (ARR)"
          value={totalARR}
          change={kpis.mrrChange}
          isCurrency={true}
          iconName="Layers"
          sparklineData={arrSparkline}
          iconColorClass="text-accent bg-accent/10 border-accent/20"
        />
        <StatCard
          title="Avg Revenue Per User (ARPU)"
          value={arpu}
          change={1.4}
          isCurrency={true}
          iconName="DollarSign"
          sparklineData={arpuSparkline}
          iconColorClass="text-green bg-green/10 border-green/20"
        />
        <StatCard
          title="Customer Lifetime Value (LTV)"
          value={ltv}
          change={2.1}
          isCurrency={true}
          iconName="Heart"
          sparklineData={ltvSparkline}
          iconColorClass="text-yellow bg-yellow/10 border-yellow/20"
        />
      </div>

      {/* Waterfall & Stacked Area Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <WaterfallChart data={filteredMRR} />
        <RevenueByPlanChart data={monthlyPlanMRR} />
      </div>

      {/* Top Customers Table */}
      <div className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="text-sm font-semibold text-text-primary">Top 10 Customers</h3>
          <p className="text-xs text-text-secondary">Ranked by monthly recurring revenue contribution</p>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-background/50 text-text-secondary text-xs uppercase font-semibold">
                <th className="p-4">Customer</th>
                <th className="p-4">Company</th>
                <th className="p-4">Plan</th>
                <th className="p-4">MRR</th>
                <th className="p-4">Seats</th>
                <th className="p-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/45">
              {topCustomers.map((user, idx) => (
                <tr key={user.id} className="hover:bg-surface-elevated/40 transition-colors text-xs text-text-secondary">
                  <td className="p-4 flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-accent/15 text-accent border border-accent/25 flex items-center justify-center font-mono font-bold text-xs select-none">
                      {idx + 1}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-semibold text-text-primary">{user.name}</span>
                      <span className="text-[10px] text-text-muted font-mono">{user.email}</span>
                    </div>
                  </td>
                  <td className="p-4 font-semibold text-text-primary">{user.company}</td>
                  <td className="p-4">
                    <Badge type="plan" value={user.plan} />
                  </td>
                  <td className="p-4 font-mono font-bold text-text-primary">${user.mrr.toLocaleString()}</td>
                  <td className="p-4 font-mono text-text-primary">{user.seats}</td>
                  <td className="p-4 font-mono">{user.signup_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
