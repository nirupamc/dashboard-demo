import React, { useRef, useState } from 'react';
import * as d3 from 'd3';
import { useD3, useResizeObserver } from '../../hooks/useD3';

export default function MRRLineChart({ data = [] }) {
  const containerRef = useRef(null);
  const dimensions = useResizeObserver(containerRef);
  
  // Local state for tooltip data
  const [tooltip, setTooltip] = useState({
    visible: false,
    x: 0,
    y: 0,
    month: '',
    mrr: 0,
    netNew: 0,
    change: 0,
  });

  const ref = useD3((svg) => {
    // 1. Clear previous drawings
    svg.selectAll('*').remove();

    if (!data || data.length === 0) return;

    // 2. Setup Dimensions
    const margin = { top: 20, right: 20, bottom: 40, left: 60 };
    const width = (dimensions?.width || 800) - margin.left - margin.right;
    const height = 320 - margin.top - margin.bottom;

    // Set SVG attributes for scaling
    svg
      .attr('viewBox', `0 0 ${dimensions?.width || 800} 320`)
      .attr('width', '100%')
      .attr('height', 320);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // 3. Setup Scales
    const xScale = d3.scalePoint()
      .domain(data.map(d => d.month))
      .range([0, width]);

    const mrrMax = d3.max(data, d => d.mrr) || 100000;
    const yScaleMRR = d3.scaleLinear()
      .domain([0, Math.max(120000, mrrMax * 1.1)])
      .range([height, 0]);

    // Net New MRR Scale (for bars)
    const netNewMax = d3.max(data, d => Math.abs(d.net_new_mrr)) || 10000;
    const yScaleNetNew = d3.scaleLinear()
      .domain([-netNewMax * 1.2, netNewMax * 1.2])
      .range([height, height * 0.4]); // Put bars in lower portion

    // 4. Draw Gradients & Filters
    const defs = svg.append('defs');
    
    // Area Gradient
    const areaGradient = defs.append('linearGradient')
      .attr('id', 'mrr-area-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    areaGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#6366f1')
      .attr('stop-opacity', 0.25);

    areaGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#6366f1')
      .attr('stop-opacity', 0.0);

    // 5. Draw Axes
    // X Axis
    const xAxis = d3.axisBottom(xScale)
      .tickFormat((d) => {
        // Format YYYY-MM to MMM YY (e.g. "2023-01" to "Jan 23")
        const parts = d.split('-');
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const year = parts[0].slice(-2);
        const monthIdx = parseInt(parts[1]) - 1;
        return `${monthNames[monthIdx]} '${year}`;
      });

    // Limit ticks based on container width
    const tickCount = width < 500 ? 4 : width < 800 ? 8 : 12;
    const allMonths = xScale.domain();
    const tickValues = allMonths.filter((d, i) => i % Math.ceil(allMonths.length / tickCount) === 0);
    xAxis.tickValues(tickValues);

    g.append('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0, ${height})`)
      .call(xAxis)
      .attr('color', 'var(--text-muted)')
      .selectAll('text')
      .attr('class', 'font-sans text-xs fill-current')
      .attr('dy', '1em');

    // Y Axis (MRR)
    const yAxis = d3.axisLeft(yScaleMRR)
      .ticks(6)
      .tickFormat(d => `$${d / 1000}k`);

    g.append('g')
      .attr('class', 'y-axis')
      .call(yAxis)
      .attr('color', 'var(--text-muted)')
      .selectAll('text')
      .attr('class', 'font-mono text-xs fill-current');

    // Grid lines (horizontal only)
    g.append('g')
      .attr('class', 'grid')
      .call(d3.axisLeft(yScaleMRR)
        .ticks(6)
        .tickSize(-width)
        .tickFormat('')
      )
      .attr('color', 'var(--border)')
      .selectAll('.tick line')
      .attr('stroke-opacity', 0.25)
      .attr('stroke-dasharray', '3,3');

    // 6. Draw Bars (Net New MRR) in background
    const barWidth = Math.max(4, Math.min(24, (width / data.length) * 0.4));
    
    const barsG = g.append('g').attr('class', 'net-new-bars');
    
    barsG.selectAll('.mrr-bar')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'mrr-bar transition-all')
      .attr('x', d => xScale(d.month) - barWidth / 2)
      .attr('y', yScaleNetNew(0)) // Animate from 0 line
      .attr('width', barWidth)
      .attr('height', 0)
      .attr('rx', 2)
      .attr('fill', d => d.net_new_mrr >= 0 ? 'var(--green)' : 'var(--red)')
      .attr('opacity', 0.35)
      // Grow animation
      .transition()
      .duration(750)
      .ease(d3.easeQuadInOut)
      .attr('y', d => d.net_new_mrr >= 0 ? yScaleNetNew(d.net_new_mrr) : yScaleNetNew(0))
      .attr('height', d => Math.abs(yScaleNetNew(d.net_new_mrr) - yScaleNetNew(0)));

    // 7. Draw MRR Line & Area
    const line = d3.line()
      .x(d => xScale(d.month))
      .y(d => yScaleMRR(d.mrr))
      .curve(d3.curveCatmullRom.alpha(0.5));

    const area = d3.area()
      .x(d => xScale(d.month))
      .y0(height)
      .y1(d => yScaleMRR(d.mrr))
      .curve(d3.curveCatmullRom.alpha(0.5));

    // Area path
    const areaPath = g.append('path')
      .datum(data)
      .attr('fill', 'url(#mrr-area-gradient)')
      .attr('d', area)
      .attr('opacity', 0);

    // Line path
    const linePath = g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#6366f1')
      .attr('stroke-width', 3)
      .attr('stroke-linecap', 'round')
      .attr('d', line);

    // Line drawing animation on mount
    const totalLength = linePath.node().getTotalLength();
    linePath
      .attr('stroke-dasharray', totalLength + ' ' + totalLength)
      .attr('stroke-dashoffset', totalLength)
      .transition()
      .duration(900)
      .ease(d3.easeQuadOut)
      .attr('stroke-dashoffset', 0)
      .on('end', () => {
        // Fade in area path
        areaPath.transition().duration(300).attr('opacity', 1);
      });

    // 8. Dots on key points (line vertices)
    const dotsG = g.append('g').attr('class', 'mrr-dots');
    
    dotsG.selectAll('.mrr-dot')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'mrr-dot stroke-background')
      .attr('cx', d => xScale(d.month))
      .attr('cy', d => yScaleMRR(d.mrr))
      .attr('r', 4)
      .attr('fill', '#6366f1')
      .attr('stroke-width', 1.5)
      .attr('opacity', 0)
      .transition()
      .delay((d, i) => 800 + i * 15)
      .duration(200)
      .attr('opacity', 1);

    // 9. Interactive Elements (Hover Crosshair + Tooltip catcher)
    const hoverLine = g.append('line')
      .attr('stroke', 'var(--accent)')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,4')
      .attr('y1', 0)
      .attr('y2', height)
      .style('opacity', 0);

    const hoverMarker = g.append('circle')
      .attr('r', 6)
      .attr('fill', '#6366f1')
      .attr('stroke', 'white')
      .attr('stroke-width', 2)
      .style('opacity', 0);

    // Overlay to capture mouse events
    svg.append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('transform', `translate(${margin.left}, ${margin.top})`)
      .attr('fill', 'transparent')
      .attr('class', 'cursor-crosshair')
      .on('mousemove', (event) => {
        const xPos = d3.pointer(event)[0];
        const domain = xScale.domain();
        const range = xScale.range();
        const step = (range[1] - range[0]) / (domain.length - 1 || 1);
        const idx = Math.max(0, Math.min(domain.length - 1, Math.round(xPos / step)));
        
        const d = data[idx];
        const cx = xScale(d.month);
        const cy = yScaleMRR(d.mrr);

        // Show line & marker
        hoverLine.attr('x1', cx).attr('x2', cx).style('opacity', 1);
        hoverMarker.attr('cx', cx).attr('cy', cy).style('opacity', 1);

        // Calculate MoM percentage change
        let change = 0;
        if (idx > 0) {
          const prevMRR = data[idx - 1].mrr;
          change = ((d.mrr - prevMRR) / prevMRR) * 100;
        }

        // Positioning tooltip relative to container
        const left = cx + margin.left;
        const top = cy + margin.top;

        setTooltip({
          visible: true,
          x: left,
          y: top,
          month: d.month,
          mrr: d.mrr,
          netNew: d.net_new_mrr,
          change: change
        });
      })
      .on('mouseleave', () => {
        hoverLine.style('opacity', 0);
        hoverMarker.style('opacity', 0);
        setTooltip(prev => ({ ...prev, visible: false }));
      });
  }, [data, dimensions]);

  // Format month to full name (e.g. "2024-03" -> "March 2024")
  const formatMonthName = (ym) => {
    if (!ym) return '';
    const parts = ym.split('-');
    const date = new Date(parts[0], parseInt(parts[1]) - 1, 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div ref={containerRef} className="w-full relative bg-surface border border-border p-4 rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">MRR Growth &amp; Net New MRR</h3>
          <p className="text-xs text-text-secondary">MRR (indigo line) plotted against Net New MRR components (bars)</p>
        </div>
        <div className="flex items-center space-x-4 text-xs font-mono">
          <div className="flex items-center">
            <span className="w-3 h-0.5 bg-accent inline-block mr-1"></span>
            <span className="text-text-secondary">MRR</span>
          </div>
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 bg-green opacity-40 inline-block mr-1 rounded-sm"></span>
            <span className="text-text-secondary">Net New (+)</span>
          </div>
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 bg-red opacity-40 inline-block mr-1 rounded-sm"></span>
            <span className="text-text-secondary">Net New (-)</span>
          </div>
        </div>
      </div>
      
      <div className="h-[320px] w-full">
        <svg ref={ref} className="w-full h-full" />
      </div>

      {/* Absolutely positioned HTML Tooltip */}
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
            {formatMonthName(tooltip.month)}
          </div>
          <div className="flex justify-between items-center space-x-6">
            <span className="text-text-secondary">MRR:</span>
            <span className="font-mono text-text-primary font-bold">
              ${tooltip.mrr.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center space-x-6">
            <span className="text-text-secondary">Net New:</span>
            <span className={`font-mono font-bold ${tooltip.netNew >= 0 ? 'text-green' : 'text-red'}`}>
              {tooltip.netNew >= 0 ? '+' : ''}${tooltip.netNew.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center space-x-6">
            <span className="text-text-secondary">MoM Change:</span>
            <span className={`font-mono font-bold ${tooltip.change >= 0 ? 'text-green' : 'text-red'}`}>
              {tooltip.change >= 0 ? '▲' : '▼'} {Math.abs(tooltip.change).toFixed(1)}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
