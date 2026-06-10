import React, { useRef, useState } from 'react';
import * as d3 from 'd3';
import { useD3, useResizeObserver } from '../../hooks/useD3';

export default function SignupsBarChart({ users = [] }) {
  const containerRef = useRef(null);
  const dimensions = useResizeObserver(containerRef);

  const [tooltip, setTooltip] = useState({
    visible: false,
    x: 0,
    y: 0,
    channel: '',
    count: 0,
    percentage: 0
  });

  const ref = useD3((svg) => {
    svg.selectAll('*').remove();

    if (!users) return;

    // 1. Process data: count signups by channel
    const channelCounts = users.reduce((acc, u) => {
      acc[u.channel] = (acc[u.channel] || 0) + 1;
      return acc;
    }, {});

    const totalSignups = users.length;

    // Channel metadata mapping
    const channelMeta = {
      organic: { label: 'Organic', color: '#10b981' },
      paid_search: { label: 'Paid Search', color: '#6366f1' },
      referral: { label: 'Referral', color: '#f59e0b' },
      product_hunt: { label: 'Product Hunt', color: '#ef4444' },
      direct: { label: 'Direct', color: '#94a3b8' }
    };

    const data = Object.keys(channelMeta).map(key => {
      const count = channelCounts[key] || 0;
      return {
        key,
        label: channelMeta[key].label,
        color: channelMeta[key].color,
        count,
        percentage: totalSignups > 0 ? (count / totalSignups) * 100 : 0
      };
    }).sort((a, b) => b.count - a.count); // Show top channels first

    // 2. Setup margins and sizing
    const margin = { top: 10, right: 50, bottom: 20, left: 90 };
    const width = (dimensions?.width || 400) - margin.left - margin.right;
    const height = 220 - margin.top - margin.bottom;

    svg
      .attr('viewBox', `0 0 ${dimensions?.width || 400} 220`)
      .attr('width', '100%')
      .attr('height', 220);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // 3. Setup scales
    const yScale = d3.scaleBand()
      .domain(data.map(d => d.label))
      .range([0, height])
      .padding(0.25);

    const maxCount = d3.max(data, d => d.count) || 10;
    const xScale = d3.scaleLinear()
      .domain([0, maxCount * 1.1]) // add some padding for label fitting
      .range([0, width]);

    // 4. Draw Axes
    // Y Axis (Channels)
    g.append('g')
      .attr('class', 'y-axis')
      .call(d3.axisLeft(yScale).tickSize(0))
      .attr('color', 'transparent') // Hide tick lines
      .selectAll('text')
      .attr('class', 'font-sans text-xs fill-current')
      .attr('color', 'var(--text-secondary)');

    // X Axis (Count - invisible but clean grid)
    g.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(0, ${height})`)
      .call(d3.axisBottom(xScale).ticks(4).tickSize(-height).tickFormat(''))
      .attr('color', 'var(--border)')
      .selectAll('.tick line')
      .attr('stroke-opacity', 0.15)
      .attr('stroke-dasharray', '2,2');

    // 5. Draw Bars
    const bars = g.selectAll('.channel-bar')
      .data(data, d => d.key);

    // Enter + Update
    bars.enter()
      .append('rect')
      .attr('class', 'channel-bar cursor-pointer')
      .attr('y', d => yScale(d.label))
      .attr('x', 0)
      .attr('height', yScale.bandwidth())
      .attr('fill', d => d.color)
      .attr('rx', 4)
      .attr('width', 0) // Start at 0 for growth animation
      .on('mousemove', (event, d) => {
        const [mx, my] = d3.pointer(event);
        setTooltip({
          visible: true,
          x: mx + margin.left,
          y: my + margin.top + yScale(d.label),
          channel: d.label,
          count: d.count,
          percentage: d.percentage
        });
      })
      .on('mouseleave', () => {
        setTooltip(prev => ({ ...prev, visible: false }));
      })
      .transition()
      .duration(750)
      .ease(d3.easeQuadInOut)
      .attr('width', d => xScale(d.count));

    // Update widths for existing elements
    bars.transition()
      .duration(750)
      .ease(d3.easeQuadInOut)
      .attr('y', d => yScale(d.label))
      .attr('height', yScale.bandwidth())
      .attr('width', d => xScale(d.count));

    // 6. Value Labels on the right of each bar
    const labels = g.selectAll('.bar-label')
      .data(data, d => d.key);

    labels.enter()
      .append('text')
      .attr('class', 'bar-label font-mono text-xs fill-current')
      .attr('color', 'var(--text-secondary)')
      .attr('y', d => yScale(d.label) + yScale.bandwidth() / 2 + 4)
      .attr('x', 0)
      .style('opacity', 0)
      .transition()
      .duration(750)
      .ease(d3.easeQuadInOut)
      .attr('x', d => xScale(d.count) + 8)
      .style('opacity', 1)
      .text(d => d.count.toLocaleString());

    labels.transition()
      .duration(750)
      .ease(d3.easeQuadInOut)
      .attr('y', d => yScale(d.label) + yScale.bandwidth() / 2 + 4)
      .attr('x', d => xScale(d.count) + 8)
      .text(d => d.count.toLocaleString());

  }, [users, dimensions]);

  return (
    <div ref={containerRef} className="w-full relative bg-surface border border-border p-4 rounded-lg h-[280px]">
      <div className="mb-2">
        <h3 className="text-sm font-semibold text-text-primary">Signups by Channel</h3>
        <p className="text-xs text-text-secondary">Distribution of user signups by channel</p>
      </div>

      <div className="h-[220px] w-full">
        <svg ref={ref} className="w-full h-full" />
      </div>

      {tooltip.visible && (
        <div
          className="absolute z-20 bg-surface-elevated border border-border px-2.5 py-1.5 rounded shadow-lg pointer-events-none text-xs flex flex-col space-y-0.5 font-sans transition-all duration-75"
          style={{
            left: `${tooltip.x + 10}px`,
            top: `${tooltip.y - 10}px`,
            transform: 'translate(0, -100%)',
          }}
        >
          <div className="font-semibold text-text-primary">{tooltip.channel}</div>
          <div className="text-text-secondary">
            Signups: <span className="font-mono text-text-primary font-semibold">{tooltip.count}</span>
          </div>
          <div className="text-text-secondary">
            Share: <span className="font-mono text-text-primary font-semibold">{tooltip.percentage.toFixed(1)}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
