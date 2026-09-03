import React from 'react';

export const Table = ({ headers = [], children, className = '' }) => {
  return (
    <div className={`overflow-x-auto rounded-xl border border-slate-200 ${className}`}>
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        {headers.length > 0 && (
          <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              {headers.map((h, i) => (
                <th key={i} className="px-4 py-3.5 first:pl-6 last:pr-6">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody className="divide-y divide-slate-100 bg-white">{children}</tbody>
      </table>
    </div>
  );
};

export const TableRow = ({ children, className = '', hover = true }) => {
  return (
    <tr className={`${hover ? 'hover:bg-slate-50/80 transition-colors' : ''} ${className}`}>
      {children}
    </tr>
  );
};

export const TableCell = ({ children, className = '' }) => {
  return (
    <td className={`px-4 py-3.5 first:pl-6 last:pr-6 text-slate-700 whitespace-nowrap ${className}`}>
      {children}
    </td>
  );
};
