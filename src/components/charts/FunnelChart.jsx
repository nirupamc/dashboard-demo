import React, { useRef, useState } from 'react';
import * as d3 from 'd3';
import { useD3, useResizeObserver } from '../../hooks/useD3';

// Inner component for drawing a single funnel shape
function FunnelDrawing({ data = [], width = 500, height = 300, isSmall = false }) {
  const containerRef = useRef(null);
  const dimensions = useResizeObserver(containerRef);

  const ref = useD3((svg) => {
    svg.selectAll('*').remove();
    if (!data || data.length === 0) return;

    const chartWidth = dimensions?.width || width;
    const chartHeight = height;

    const margin = isSmall 
      ? { top: 10, right: 60, bottom: 10, left: 60 }
      : { top: 20, right: 100, bottom: 20, left: 100 };
    
    const w = chartWidth - margin.left - margin.right;
    const h = chartHeight - margin.top - margin.bottom;

    svg
      .attr('viewBox', `0 0 ${chartWidth} ${chartHeight}`)
      .attr('width', '100%')
      .attr('height', chartHeight);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const N = data.length;
    const padding = isSmall ? 4 : 8;
    const itemHeight = (h - (N - 1) * padding) / N;

    // Scale counts to widths (Visitors is max)
    const maxVal = data[0].count;
    const widthScale = d3.scaleLinear()
      .domain([0, maxVal])
      .range([isSmall ? 25 : 45, w]);

    const colorScale = d3.scaleLinear()
      .domain([0, N - 1])
      .range(['#6366f1', '#10b981']); // Indigo to Green

    const cx = w / 2;

    // Draw trapezoid stages
    data.forEach((d, i) => {
      const y0 = i * (itemHeight + padding);
      const y1 = y0 + itemHeight;

      // Top and bottom widths
      const wTop = widthScale(d.count);
      // Next stage count or taper slightly for last stage
      const nextCount = (i < N - 1) ? data[i + 1].count : d.count * 0.8;
      const wBottom = widthScale(nextCount);

      // Trapezoid path coordinates
      const pTopLeft = [cx - wTop / 2, y0];
      const pTopRight = [cx + wTop / 2, y0];
      const pBottomRight = [cx + wBottom / 2, y1];
      const pBottomLeft = [cx - wBottom / 2, y1];

      const pathData = `M ${pTopLeft[0]} ${pTopLeft[1]} L ${pTopRight[0]} ${pTopRight[1]} L ${pBottomRight[0]} ${pBottomRight[1]} L ${pBottomLeft[0]} ${pBottomLeft[1]} Z`;

      const stageColor = colorScale(i);

      const stageG = g.append('g')
        .attr('class', `funnel-stage stage-${i}`);

      // Draw the trapezoid
      stageG.append('path')
        .attr('d', pathData)
        .attr('fill', stageColor)
        .attr('opacity', 0.95)
        .attr('stroke', 'var(--bg)')
        .attr('stroke-width', 1)
        .attr('transform', 'translate(0, -100)') // Initial state for drop animation
        .style('opacity', 0)
        .transition()
        .delay(i * 100)
        .duration(600)
        .ease(d3.easeBackOut)
        .attr('transform', 'translate(0,0)')
        .style('opacity', 0.9);

      // Interaction effect on hover
      stageG.select('path')
        .on('mouseover', function() {
          d3.select(this).style('opacity', 1).attr('stroke', 'white');
        })
        .on('mouseout', function() {
          d3.select(this).style('opacity', 0.9).attr('stroke', 'var(--bg)');
        });

      // Label on the left
      stageG.append('text')
        .attr('x', -10)
        .attr('y', y0 + itemHeight / 2 + 4)
        .attr('text-anchor', 'end')
        .attr('class', `font-sans ${isSmall ? 'text-[10px]' : 'text-xs'} font-semibold fill-current`)
        .attr('color', 'var(--text-primary)')
        .style('opacity', 0)
        .text(d.stage)
        .transition()
        .delay(i * 100 + 300)
        .style('opacity', 1);

      // Value label on the right
      stageG.append('text')
        .attr('x', w + 10)
        .attr('y', y0 + itemHeight / 2 + 4)
        .attr('text-anchor', 'start')
        .attr('class', `font-mono ${isSmall ? 'text-[10px]' : 'text-xs'} font-bold fill-current`)
        .attr('color', 'var(--text-secondary)')
        .style('opacity', 0)
        .text(d.count.toLocaleString())
        .transition()
        .delay(i * 100 + 300)
        .style('opacity', 1);

      // Conversion rate label inside the trapezoid (if conversion > 0)
      if (d.conversion !== undefined) {
        const pctLabel = i === 0 ? '100%' : `-${(100 - d.conversion).toFixed(1)}%`;
        stageG.append('text')
          .attr('x', cx)
          .attr('y', y0 + itemHeight / 2 + 4)
          .attr('text-anchor', 'middle')
          .attr('class', `font-mono ${isSmall ? 'text-[9px]' : 'text-xs'} font-bold pointer-events-none fill-white`)
          .style('opacity', 0)
          .text(i === 0 ? 'Start' : `${d.conversion.toFixed(1)}%`)
          .transition()
          .delay(i * 100 + 400)
          .style('opacity', 1);
      }
    });

  }, [data, dimensions]);

  return (
    <div ref={containerRef} className="w-full flex justify-center">
      <svg ref={ref} className="overflow-visible" />
    </div>
  );
}

export default function FunnelChart({ funnelData }) {
  const [hoveredStage, setHoveredStage] = useState(null);

  if (!funnelData) return null;

  const current = funnelData.current || [];
  const previous = funnelData.previous || [];

  return (
    <div className="space-y-8">
      {/* Main Large Funnel */}
      <div className="bg-surface border border-border p-6 rounded-lg">
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-text-primary">Current Conversion Funnel</h3>
          <p className="text-xs text-text-secondary">Track visitor drop-offs and step conversion efficiency</p>
        </div>

        <div className="max-w-[700px] mx-auto">
          <FunnelDrawing data={current} height={320} />
        </div>
      </div>

      {/* Funnel Comparison (Side by Side) */}
      <div className="bg-surface border border-border p-6 rounded-lg">
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-text-primary">Funnel Comparison</h3>
          <p className="text-xs text-text-secondary">Comparing current period conversion vs. previous baseline</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
          {/* Current Period Funnel */}
          <div className="flex flex-col items-center border-b md:border-b-0 md:border-r border-border pb-6 md:pb-0 md:pr-4">
            <h4 className="text-xs font-semibold text-accent mb-4 px-2 py-1 bg-accent/10 rounded-full font-mono">
              Current Period
            </h4>
            <div className="w-full max-w-[400px]">
              <FunnelDrawing data={current} height={240} isSmall={true} />
            </div>
          </div>

          {/* Previous Period Funnel */}
          <div className="flex flex-col items-center">
            <h4 className="text-xs font-semibold text-text-secondary mb-4 px-2 py-1 bg-surface-elevated border border-border rounded-full font-mono">
              Previous Period
            </h4>
            <div className="w-full max-w-[400px]">
              <FunnelDrawing data={previous} height={240} isSmall={true} />
            </div>
          </div>
        </div>

        {/* Delta Badges Row */}
        <div className="mt-6 border-t border-border pt-6">
          <h4 className="text-xs font-semibold text-text-primary mb-3">Conversion Rates Comparison</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {current.map((stage, idx) => {
              const prevStage = previous[idx];
              const pctDiff = stage.conversion - (prevStage ? prevStage.conversion : 0);
              const isPositive = pctDiff >= 0;

              return (
                <div key={stage.stage} className="bg-surface-elevated border border-border p-2.5 rounded-lg flex flex-col space-y-1">
                  <div className="text-[10px] text-text-secondary font-semibold">{stage.stage}</div>
                  <div className="text-xs font-mono font-bold text-text-primary flex items-baseline space-x-1">
                    <span>{stage.conversion.toFixed(1)}%</span>
                    <span className="text-[9px] text-text-muted">vs {prevStage?.conversion.toFixed(1)}%</span>
                  </div>
                  {idx > 0 && (
                    <div className={`text-[10px] font-mono font-bold ${isPositive ? 'text-green' : 'text-red'}`}>
                      {isPositive ? '+' : ''}{pctDiff.toFixed(1)}% {isPositive ? '▲' : '▼'}
                    </div>
                  )}
                  {idx === 0 && (
                    <div className="text-[10px] font-mono text-text-muted">Baseline</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
