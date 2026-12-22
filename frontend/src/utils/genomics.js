// "CYP2C19 *2/*2, TPMT *1/*1" -> [{ gene, diplotype }]
export const parseGenotype = (summary = '') =>
  summary
    .split(/,\s*/)
    .map((entry) => entry.trim().match(/^(\S+)\s+(.+)$/))
    .filter(Boolean)
    .map(([, gene, diplotype]) => ({ gene, diplotype }));

const isNoCall = (diplotype) => /unknown/i.test(diplotype);
const isReference = (diplotype) =>
  diplotype.split('/').every((allele) => /^\*1$/.test(allele.trim()) || /reference/i.test(allele));

export const summarizeGenotype = (summary) => {
  const genes = parseGenotype(summary);
  const noCall = genes.filter((g) => isNoCall(g.diplotype));
  const reference = genes.filter((g) => !isNoCall(g.diplotype) && isReference(g.diplotype));
  const variant = genes.filter((g) => !noCall.includes(g) && !reference.includes(g));
  return { genes, variant, reference, noCall };
};

// Badge colour for a phenotype. Anything not clearly normal or altered stays neutral, never green.
export const phenotypeVariant = (phenotype = '') => {
  if (/poor/i.test(phenotype)) return 'critical';
  if (/intermediate|decreased|rapid/i.test(phenotype)) return 'warning';
  if (/^normal/i.test(phenotype)) return 'safe';
  return 'neutral';
};

// Badge for a stored safety check. "Unknown" is not a safety clearance.
export const safetyBadge = ({ safetyColor, allowPurchase }) => {
  if (safetyColor === 'red') return { variant: 'critical', label: 'Avoid' };
  if (safetyColor === 'yellow') return { variant: 'warning', label: 'Caution' };
  if (safetyColor === 'green') return { variant: 'safe', label: 'Compatible' };
  return allowPurchase === false
    ? { variant: 'critical', label: 'Blocked' }
    : { variant: 'neutral', label: 'No gene guidance' };
};
