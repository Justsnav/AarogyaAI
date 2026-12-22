import React from 'react';

export const FilterPills = ({ label, options, value, onChange }) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-2">
    {options.map((option) => (
      <button
        key={option.id}
        type="button"
        aria-pressed={option.id === value}
        onClick={() => onChange(option.id)}
        className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
          option.id === value
            ? 'border-teal-700 bg-teal-700 text-white'
            : 'border-slate-300 bg-white text-slate-700 hover:border-teal-700 hover:text-teal-800'
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);
