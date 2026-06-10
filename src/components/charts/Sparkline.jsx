import React, { useRef } from 'react';
import * as d3 from 'd3';
import { useD3, useResizeObserver } from '../../hooks/useD3';

export default function Sparkline({ data = [] }) {
  const containerRef = useRef(null);
  const dimensions = useResizeObserver(containerRef);

  const ref = useD3((svg) => {
    svg.selectAll('*').remove();

    if (!data || data.length === 0) return;

    // Use dimensions if available, otherwise default
    const width = dimensions?.width || 96;
    const height = dimensions?.height || 40;

    svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('width', '100%')
      .attr('height', '100%');

    // Margin is minimal to cover the line stroke width
    const margin = { top: 4, right: 4, bottom: 4, left: 4 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Slice last 12 points as requested
    const points = data.slice(-12);
    if (points.length < 2) return;

    const xScale = d3.scaleLinear()
      .domain([0, points.length - 1])
      .range([0, chartWidth]);

    const yScale = d3.scaleLinear()
      .domain([d3.min(points), d3.max(points)])
      .range([chartHeight, 0]);

    // Trend determines color (positive/green or negative/red)
    const isPositive = points[points.length - 1] >= points[0];
    const strokeColor = isPositive ? 'var(--green)' : 'var(--red)';

    const line = d3.line()
      .x((d, i) => xScale(i))
      .y((d) => yScale(d))
      .curve(d3.curveMonotoneX); // Smooth curve

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Draw the sparkline path
    g.append('path')
      .datum(points)
      .attr('fill', 'none')
      .attr('stroke', strokeColor)
      .attr('stroke-width', 2)
      .attr('stroke-linecap', 'round')
      .attr('stroke-linejoin', 'round')
      .attr('d', line);
  }, [data, dimensions]);

  return (
    <div ref={containerRef} className="w-24 h-10 overflow-hidden">
      <svg ref={ref} className="overflow-hidden" />
    </div>
  );
}
