import React from 'react';

export default function Badge({ type = 'plan', value = '' }) {
  const normVal = value.toLowerCase().trim();

  if (type === 'plan') {
    let classes = 'px-2 py-0.5 text-xs font-semibold rounded-md border font-mono ';
    switch (normVal) {
      case 'enterprise':
        classes += 'bg-green/10 text-green border-green/25';
        break;
      case 'pro':
        classes += 'bg-accent/10 text-accent border-accent/25';
        break;
      case 'trial':
        classes += 'bg-yellow/10 text-yellow border-yellow/25';
        break;
      case 'free':
      default:
        classes += 'bg-surface-elevated text-text-secondary border-border';
        break;
    }
    return <span className={classes}>{value}</span>;
  }

  if (type === 'status') {
    let classes = 'inline-flex items-center text-xs font-semibold ';
    let dotColor = 'bg-text-muted';

    switch (normVal) {
      case 'active':
        classes += 'text-green';
        dotColor = 'bg-green';
        break;
      case 'churned':
        classes += 'text-red';
        dotColor = 'bg-red';
        break;
      case 'trial':
        classes += 'text-yellow';
        dotColor = 'bg-yellow';
        break;
      case 'paused':
        classes += 'text-text-secondary';
        dotColor = 'bg-text-secondary/50';
        break;
      default:
        classes += 'text-text-muted';
        dotColor = 'bg-text-muted';
        break;
    }

    return (
      <span className={classes}>
        <span className={`w-1.5 h-1.5 rounded-full ${dotColor} mr-1.5`} />
        {value.charAt(0).toUpperCase() + value.slice(1)}
      </span>
    );
  }

  return <span className="px-2 py-0.5 text-xs bg-surface-elevated text-text-secondary border border-border rounded">{value}</span>;
}
