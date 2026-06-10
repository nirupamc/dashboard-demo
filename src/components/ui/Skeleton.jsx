import React from 'react';

// General wrapper for the pulse color
const Shimmer = ({ className }) => (
  <div className={`animate-pulse bg-border/40 rounded-md ${className}`} />
);

export function StatCardSkeleton() {
  return (
    <div className="bg-surface border border-border p-4 rounded-lg flex flex-col space-y-3 h-32">
      <div className="flex justify-between items-start">
        <div className="space-y-2 flex-1">
          <Shimmer className="h-3.5 w-24" />
          <Shimmer className="h-8 w-32" />
        </div>
        <Shimmer className="w-8 h-8 rounded-full" />
      </div>
      <div className="flex justify-between items-end">
        <Shimmer className="h-3 w-16" />
        <Shimmer className="h-6 w-20" />
      </div>
    </div>
  );
}

export function ChartSkeleton({ height = '320px' }) {
  return (
    <div 
      className="bg-surface border border-border p-4 rounded-lg flex flex-col space-y-4 w-full"
      style={{ height }}
    >
      <div className="space-y-2">
        <Shimmer className="h-4 w-48" />
        <Shimmer className="h-3.5 w-80" />
      </div>
      <div className="flex-1 flex items-end space-x-4 pt-4">
        {/* Simulate bar chart shimmers */}
        {Array.from({ length: 12 }).map((_, i) => {
          const heights = ['h-1/3', 'h-1/2', 'h-2/3', 'h-3/4', 'h-2/5', 'h-1/2', 'h-3/5', 'h-4/5', 'h-1/3', 'h-2/3', 'h-1/2', 'h-full'];
          return (
            <Shimmer 
              key={i} 
              className={`flex-1 ${heights[i % heights.length]} rounded-t-sm`} 
            />
          );
        })}
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="bg-surface border border-border rounded-lg p-4 w-full space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <Shimmer className="h-5 w-36" />
        <div className="flex space-x-2">
          <Shimmer className="h-8 w-24" />
          <Shimmer className="h-8 w-24" />
        </div>
      </div>
      <div className="space-y-3">
        {/* Header row */}
        <div className="flex space-x-4 border-b border-border/50 pb-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Shimmer key={i} className="h-3.5 flex-1" />
          ))}
        </div>
        {/* Body rows */}
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="flex space-x-4 py-2 items-center">
            <div className="flex items-center space-x-2 flex-1">
              <Shimmer className="w-8 h-8 rounded-full" />
              <div className="space-y-1.5 flex-1">
                <Shimmer className="h-3 w-24" />
                <Shimmer className="h-2.5 w-32" />
              </div>
            </div>
            <Shimmer className="h-3.5 flex-1" />
            <Shimmer className="h-5 w-16" />
            <Shimmer className="h-3.5 flex-1" />
            <Shimmer className="h-3.5 w-12" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Skeleton({ type = 'card', count = 1, height }) {
  const items = Array.from({ length: count });

  if (type === 'card') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {items.map((_, i) => <StatCardSkeleton key={i} />)}
      </div>
    );
  }

  if (type === 'chart') {
    return (
      <div className="space-y-4 w-full">
        {items.map((_, i) => <ChartSkeleton key={i} height={height} />)}
      </div>
    );
  }

  if (type === 'table') {
    return <TableSkeleton rows={count} />;
  }

  return <Shimmer className="h-32 w-full" />;
}
