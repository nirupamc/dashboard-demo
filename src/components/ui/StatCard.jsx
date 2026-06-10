import React, { useEffect, useState, useRef } from 'react';
import * as Lucide from 'lucide-react';
import Sparkline from '../charts/Sparkline';

// Custom component to handle requestAnimationFrame count animations
function AnimatedCounter({ value = 0, isCurrency = false, isPercent = false, precision = 0 }) {
  const [displayValue, setDisplayValue] = useState(value);
  const valueRef = useRef(value);
  const startValueRef = useRef(0);
  const startTimeRef = useRef(null);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    // Start animation from whatever we are currently showing to the new target
    startValueRef.current = displayValue;
    valueRef.current = value;
    startTimeRef.current = null;

    const duration = 750; // duration of D3 transitions

    const step = (timestamp) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);
      
      // Easing function: easeQuadInOut
      const ease = progress < 0.5 
        ? 2 * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      const current = startValueRef.current + (valueRef.current - startValueRef.current) * ease;
      setDisplayValue(current);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(step);
      }
    };

    animationFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [value]);

  const format = (val) => {
    if (isCurrency) {
      return `$${Math.round(val).toLocaleString()}`;
    }
    if (isPercent) {
      return `${val.toFixed(precision)}%`;
    }
    return Math.round(val).toLocaleString();
  };

  return <span className="font-mono">{format(displayValue)}</span>;
}

export default function StatCard({ 
  title, 
  value, 
  change, 
  changeLabel = 'vs last period', 
  iconName, 
  sparklineData = [], 
  isCurrency = false, 
  isPercent = false,
  precision = 0,
  iconColorClass = 'text-accent bg-accent/10 border-accent/20'
}) {
  
  // Dynamic icon selector
  const Icon = Lucide[iconName] || Lucide.HelpCircle;
  const isPositiveChange = change >= 0;

  return (
    <div className="bg-surface border border-border p-4 rounded-lg flex flex-col justify-between h-36 relative card-hover-effect select-none">
      {/* Top row */}
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">{title}</span>
          <div className="text-2xl font-bold text-text-primary">
            <AnimatedCounter 
              value={value} 
              isCurrency={isCurrency} 
              isPercent={isPercent} 
              precision={precision}
            />
          </div>
        </div>
        <div className={`p-2 rounded-lg border ${iconColorClass}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {/* Bottom row */}
      <div className="flex justify-between items-end mt-2 pt-2 border-t border-border/50">
        <div className="flex flex-col">
          <span className={`text-xs font-mono font-bold flex items-center ${isPositiveChange ? 'text-green' : 'text-red'}`}>
            {isPositiveChange ? '+' : ''}{change.toFixed(1)}%
            {isPositiveChange ? (
              <Lucide.ArrowUpRight className="w-3 h-3 ml-0.5" />
            ) : (
              <Lucide.ArrowDownRight className="w-3 h-3 ml-0.5" />
            )}
          </span>
          <span className="text-[10px] text-text-muted">{changeLabel}</span>
        </div>
        
        {/* D3 Sparkline */}
        {sparklineData.length > 0 && (
          <Sparkline data={sparklineData} />
        )}
      </div>
    </div>
  );
}
