import React from 'react';
import { summarizeGenotype } from '../../utils/genomics';

// Shows the genes that carry variants and counts the rest, instead of the full genotype string.
export const GenotypeSummary = ({ summary, className = '' }) => {
  const { genes, variant, reference, noCall } = summarizeGenotype(summary);
  if (genes.length === 0) {
    return <p className={`text-sm text-slate-500 ${className}`}>{summary || 'No genotype recorded'}</p>;
  }

  const rest = [
    reference.length > 0 && `${reference.length} at reference`,
    noCall.length > 0 && `${noCall.length} not called`,
  ].filter(Boolean);

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} title={summary}>
      {variant.map(({ gene, diplotype }, i) => (
        <span key={`${gene}-${i}`} className="rounded-md bg-teal-50 px-2 py-1 font-mono text-xs font-semibold text-teal-900">
          {gene} {diplotype}
        </span>
      ))}
      {rest.length > 0 && <span className="text-sm text-slate-500">{rest.join(', ')}</span>}
    </div>
  );
};
