import React from 'react';

export const Badge = ({
  children,
  variant = 'neutral',
  size = 'md',
  dot = false,
  className = '',
}) => {
  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5 font-medium',
    md: 'text-xs px-2.5 py-1 font-semibold',
    lg: 'text-sm px-3 py-1.5 font-semibold',
  };

  const variantStyles = {
    // Traffic Light PGx status styles
    safe: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
    low: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200/80',
    medium: 'bg-amber-50 text-amber-700 border border-amber-200/80',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200/80',
    high: 'bg-rose-50 text-rose-700 border border-rose-200/80',
    critical: 'bg-red-100 text-red-800 border border-red-300 font-bold',
    contraindicated: 'bg-red-100 text-red-800 border border-red-300 font-bold',
    
    // UI roles & neutral
    teal: 'bg-teal-50 text-teal-700 border border-teal-200',
    info: 'bg-sky-50 text-sky-700 border border-sky-200',
    neutral: 'bg-slate-100 text-slate-700 border border-slate-200',
    patient: 'bg-blue-50 text-blue-700 border border-blue-200',
    doctor: 'bg-teal-50 text-teal-700 border border-teal-200',
    admin: 'bg-purple-50 text-purple-700 border border-purple-200',
  };

  const dotColors = {
    safe: 'bg-emerald-500',
    low: 'bg-emerald-500',
    warning: 'bg-amber-500',
    medium: 'bg-amber-500',
    danger: 'bg-rose-500',
    high: 'bg-rose-500',
    critical: 'bg-red-600',
    contraindicated: 'bg-red-600',
    teal: 'bg-teal-500',
    info: 'bg-sky-500',
    neutral: 'bg-slate-400',
    patient: 'bg-blue-500',
    doctor: 'bg-teal-500',
    admin: 'bg-purple-500',
  };

  const selectedVariant = variant.toLowerCase();
  const appliedStyle = variantStyles[selectedVariant] || variantStyles.neutral;
  const appliedDotColor = dotColors[selectedVariant] || 'bg-slate-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full ${sizeStyles[size]} ${appliedStyle} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${appliedDotColor}`} />}
      {children}
    </span>
  );
};
