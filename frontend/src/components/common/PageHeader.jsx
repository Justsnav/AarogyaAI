import React from 'react';

export const PageHeader = ({ title, description, action }) => (
  <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
      <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-slate-600">{description}</p>
    </div>
    {action && <div className="flex-shrink-0">{action}</div>}
  </div>
);
