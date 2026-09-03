import React from 'react';

export const Tabs = ({ tabs = [], activeTab, onChange, className = '' }) => {
  return (
    <div className={`flex flex-wrap gap-1 p-1 bg-slate-100/80 rounded-xl border border-slate-200/60 ${className}`}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              isActive
                ? 'bg-white text-teal-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            {Icon && <Icon className={`w-4 h-4 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  isActive ? 'bg-teal-100 text-teal-800' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export const LoadingSkeleton = ({ count = 3, height = 'h-12', className = '' }) => {
  return (
    <div className={`space-y-3 animate-pulse ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`bg-slate-200/70 rounded-xl w-full ${height}`} />
      ))}
    </div>
  );
};

export const EmptyState = ({
  icon: Icon,
  title = 'No items found',
  description,
  action,
  className = '',
}) => {
  return (
    <div className={`text-center py-12 px-4 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50 ${className}`}>
      {Icon && (
        <div className="mx-auto w-12 h-12 rounded-full bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 mb-3">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h4 className="text-base font-bold text-slate-800">{title}</h4>
      {description && <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-4">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
