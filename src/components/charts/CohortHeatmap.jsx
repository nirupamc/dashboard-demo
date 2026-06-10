import React, { useRef, useState } from 'react';
import * as d3 from 'd3';
import { useD3, useResizeObserver } from '../../hooks/useD3';

export default function CohortHeatmap({ cohorts = [] }) {
  const heatmapContainerRef = useRef(null);
  const curveContainerRef = useRef(null);
  
  const heatmapDimensions = useResizeObserver(heatmapContainerRef);
  const curveDimensions = useResizeObserver(curveContainerRef);

  const [tooltip, setTooltip] = useState({
    visible: false,
    x: 0,
    y: 0,
    cohort: '',
    week: 0,
    value: 0,
    size: 0,
    count: 0
  });

  // Calculate Average Retention across all cohorts for each week (0 to 11)
  const averageRetention = Array.from({ length: 12 }, (_, weekIdx) => {
    let sum = 0;
    let count = 0;
    cohorts.forEach(c => {
      if (c.retention[weekIdx] !== null && c.retention[weekIdx] !== undefined) {
        sum += c.retention[weekIdx];
        count++;
      }
    });
    return {
      week: weekIdx,
      value: count > 0 ? sum / count : null
    };
  }).filter(d => d.value !== null);

  // 1. Render Average Retention Curve
  const curveRef = useD3((svg) => {
    svg.selectAll('*').remove();
    if (averageRetention.length === 0) return;

    const margin = { top: 20, right: 30, bottom: 30, left: 50 };
    const width = (curveDimensions?.width || 800) - margin.left - margin.right;
    const height = 150 - margin.top - margin.bottom;

    svg
      .attr('viewBox', `0 0 ${curveDimensions?.width || 800} 150`)
      .attr('width', '100%')
      .attr('height', 150);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Scales
    const xScale = d3.scaleLinear()
      .domain([0, 11])
      .range([0, width]);

    const yScale = d3.scaleLinear()
      .domain([0, 100])
      .range([height, 0]);

    // Grid lines (horizontal)
    g.append('g')
      .attr('class', 'grid')
      .call(d3.axisLeft(yScale).ticks(3).tickSize(-width).tickFormat(''))
      .attr('color', 'var(--border)')
      .selectAll('.tick line')
      .attr('stroke-opacity', 0.15)
      .attr('stroke-dasharray', '2,2');

    // Axes
    const xAxis = d3.axisBottom(xScale).ticks(12).tickFormat(d => `W${d}`);
    const yAxis = d3.axisLeft(yScale).ticks(3).tickFormat(d => `${d}%`);

    g.append('g')
      .attr('transform', `translate(0, ${height})`)
      .call(xAxis)
      .attr('color', 'var(--text-muted)')
      .selectAll('text')
      .attr('class', 'font-sans text-[10px] fill-current');

    g.append('g')
      .call(yAxis)
      .attr('color', 'var(--text-muted)')
      .selectAll('text')
      .attr('class', 'font-mono text-[10px] fill-current');

    // Draw Industry Benchmark at 40% (dashed red/yellow line)
    g.append('line')
      .attr('x1', 0)
      .attr('y1', yScale(40))
      .attr('x2', width)
      .attr('y2', yScale(40))
      .attr('stroke', 'var(--text-muted)')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,4')
      .attr('opacity', 0.6);

    g.append('text')
      .attr('x', width - 5)
      .attr('y', yScale(40) - 5)
      .attr('text-anchor', 'end')
      .attr('class', 'font-sans text-[9px] fill-current')
      .attr('color', 'var(--text-secondary)')
      .text('Industry Benchmark (40%)');

    // Draw Average Retention Line
    const line = d3.line()
      .x(d => xScale(d.week))
      .y(d => yScale(d.value))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(averageRetention)
      .attr('fill', 'none')
      .attr('stroke', 'var(--accent)')
      .attr('stroke-width', 2.5)
      .attr('d', line);

    // Dots on points
    g.selectAll('.dot')
      .data(averageRetention)
      .enter()
      .append('circle')
      .attr('class', 'dot stroke-surface')
      .attr('cx', d => xScale(d.week))
      .attr('cy', d => yScale(d.value))
      .attr('r', 3.5)
      .attr('fill', 'var(--accent)')
      .attr('stroke-width', 1);

  }, [averageRetention, curveDimensions]);

  // 2. Render Cohort Heatmap
  const heatmapRef = useD3((svg) => {
    svg.selectAll('*').remove();
    if (cohorts.length === 0) return;

    // Define Stripes Pattern in svg defs
    const defs = svg.append('defs');
    const pattern = defs.append('pattern')
      .attr('id', 'striped-fill')
      .attr('width', 8)
      .attr('height', 8)
      .attr('patternUnits', 'userSpaceOnUse')
      .attr('patternTransform', 'rotate(45)');
    
    pattern.append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', 0)
      .attr('y2', 8)
      .attr('stroke', 'var(--border)')
      .attr('stroke-width', 1.5)
      .attr('opacity', 0.4);

    const margin = { top: 30, right: 10, bottom: 20, left: 80 };
    const width = (heatmapDimensions?.width || 800) - margin.left - margin.right;
    
    const rowHeight = 32;
    const height = (cohorts.length * rowHeight);

    svg
      .attr('viewBox', `0 0 ${heatmapDimensions?.width || 800} ${height + margin.top + margin.bottom}`)
      .attr('width', '100%')
      .attr('height', height + margin.top + margin.bottom);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Scales
    const cellWidth = width / 12;
    const yScale = d3.scaleBand()
      .domain(cohorts.map(c => c.label))
      .range([0, height]);

    // Color Scale: from #1a1d27 (surface) to #6366f1 (accent)
    const colorScale = d3.scaleLinear()
      .domain([0, 100])
      .range(['#1a1d27', '#6366f1']);

    // Draw Column Headers (Week Numbers)
    const headerG = g.append('g').attr('class', 'week-headers');
    for (let w = 0; w < 12; w++) {
      headerG.append('text')
        .attr('x', w * cellWidth + cellWidth / 2)
        .attr('y', -10)
        .attr('text-anchor', 'middle')
        .attr('class', 'font-sans text-[10px] font-medium fill-current')
        .attr('color', 'var(--text-secondary)')
        .text(`W${w}`);
    }

    // Draw Rows
    cohorts.forEach((cohort, rIdx) => {
      const rowG = g.append('g')
        .attr('class', `cohort-row row-group-${rIdx}`)
        .attr('transform', `translate(0, ${rIdx * rowHeight})`);

      // Row Label (Cohort Name e.g. "Jan 2024")
      rowG.append('text')
        .attr('x', -10)
        .attr('y', rowHeight / 2 + 4)
        .attr('text-anchor', 'end')
        .attr('class', 'font-sans text-xs font-semibold fill-current')
        .attr('color', 'var(--text-primary)')
        .text(cohort.label);

      // Draw Cells in Row
      cohort.retention.forEach((val, wIdx) => {
        const hasData = val !== null && val !== undefined;

        const cell = rowG.append('g')
          .attr('class', `cell-group col-group-${wIdx}`)
          .attr('transform', `translate(${wIdx * cellWidth}, 0)`);

        // Draw Cell Rect
        const rect = cell.append('rect')
          .attr('x', 1)
          .attr('y', 1)
          .attr('width', cellWidth - 2)
          .attr('height', rowHeight - 2)
          .attr('rx', 3)
          .attr('fill', hasData ? colorScale(val) : 'url(#striped-fill)')
          .attr('stroke', 'var(--border)')
          .attr('stroke-width', 0.5)
          .style('opacity', 0) // Start transparent for fade-in animation
          
          // Hover interactions
          .on('mouseover', function(event) {
            d3.select(this)
              .attr('stroke', '#6366f1')
              .attr('stroke-width', 1.5)
              .style('filter', 'brightness(1.2)');

            // Highlight full row text
            d3.select(`.row-group-${rIdx} text`).attr('color', 'var(--accent)');
            
            // Subtle highlight of the row and column lines
            // We can draw overlays or just increase opacity
          })
          .on('mousemove', function(event) {
            const [mx, my] = d3.pointer(event);
            const size = cohort.size;
            const count = hasData ? Math.round((val / 100) * size) : 0;
            
            setTooltip({
              visible: true,
              x: mx + margin.left + wIdx * cellWidth,
              y: my + margin.top + rIdx * rowHeight,
              cohort: cohort.label,
              week: wIdx,
              value: val,
              size,
              count
            });
          })
          .on('mouseout', function() {
            d3.select(this)
              .attr('stroke', 'var(--border)')
              .attr('stroke-width', 0.5)
              .style('filter', 'none');

            d3.select(`.row-group-${rIdx} text`).attr('color', 'var(--text-primary)');

            setTooltip(prev => ({ ...prev, visible: false }));
          });

        // Staggered Fade-in Animation by Column
        rect.transition()
          .delay(wIdx * 60 + rIdx * 20)
          .duration(400)
          .style('opacity', 1);

        // Draw Text inside Cell (if data exists)
        if (hasData) {
          cell.append('text')
            .attr('x', cellWidth / 2)
            .attr('y', rowHeight / 2 + 4)
            .attr('text-anchor', 'middle')
            .attr('class', 'font-mono text-[10px] font-bold pointer-events-none fill-current')
            .attr('color', val > 50 ? '#ffffff' : 'var(--text-secondary)')
            .text(`${val}%`)
            .style('opacity', 0)
            .transition()
            .delay(wIdx * 60 + rIdx * 20 + 100)
            .duration(300)
            .style('opacity', 1);
        }
      });
    });

  }, [cohorts, heatmapDimensions]);

  return (
    <div className="w-full space-y-6">
      {/* Curve chart */}
      <div ref={curveContainerRef} className="bg-surface border border-border p-4 rounded-lg">
        <h3 className="text-sm font-semibold text-text-primary mb-1">Average Retention Curve</h3>
        <p className="text-xs text-text-secondary mb-4">Average customer cohort retention rate over 12 weeks</p>
        <div className="h-[150px] w-full">
          <svg ref={curveRef} className="w-full h-full" />
        </div>
      </div>

      {/* Heatmap */}
      <div ref={heatmapContainerRef} className="bg-surface border border-border p-4 rounded-lg relative overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Cohort Retention Heatmap</h3>
            <p className="text-xs text-text-secondary">Weekly active retention rates for 2024 cohorts</p>
          </div>
          <div className="flex items-center space-x-3 text-xs font-mono">
            <span className="text-[10px] text-text-secondary">0%</span>
            <div className="w-24 h-2 rounded bg-gradient-to-r from-[#1a1d27] to-[#6366f1]"></div>
            <span className="text-[10px] text-text-secondary">100%</span>
          </div>
        </div>

        <div className="w-full min-w-[640px]">
          <svg ref={heatmapRef} className="w-full h-full" />
        </div>

        {/* HTML Tooltip */}
        {tooltip.visible && (
          <div
            className="absolute z-20 bg-surface-elevated border border-border px-3 py-2 rounded shadow-lg pointer-events-none text-xs flex flex-col space-y-1 font-sans transition-all duration-75"
            style={{
              left: `${tooltip.x + 15}px`,
              top: `${tooltip.y + 15}px`,
            }}
          >
            <div className="font-semibold text-text-primary border-b border-border pb-0.5 mb-0.5">
              {tooltip.cohort} Cohort
            </div>
            {tooltip.value !== null ? (
              <>
                <div className="text-text-secondary">
                  Week: <span className="font-mono text-text-primary font-semibold">W{tooltip.week}</span>
                </div>
                <div className="text-text-secondary">
                  Retention: <span className="font-mono text-accent font-semibold">{tooltip.value}%</span>
                </div>
                <div className="text-text-secondary">
                  Users: <span className="font-mono text-text-primary font-semibold">{tooltip.count}</span> <span className="text-[10px] text-text-muted">/ {tooltip.size} total</span>
                </div>
              </>
            ) : (
              <div className="text-text-muted italic">No data (future week)</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
