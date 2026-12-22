/**
 * Gene-level risk lookup for the ADR model.
 *
 * The genotype arrives as text, e.g. "CYP2C19 *2/*2, SLCO1B1 *1/*1". Each rule is
 * matched against the diplotype of its own gene, so an unrelated gene named elsewhere
 * in the text can never trigger it.
 */

const ALLELES = {
  // diplotype -> how many working copies of the gene, where the rules count them
  '*1/*1': 2,
};

// Matches one gene's diplotype in the genotype text: "CYP2C19 *2/*2" or "VKORC1 rs9923231 reference (C)".
export function readGene(genotype, gene) {
  const found = String(genotype || '').match(new RegExp(`(?:^|,)\\s*${gene}\\s+([^,]+)`, 'i'));
  return found ? found[1].trim() : null;
}

const isNoCall = (diplotype) => !diplotype || /unknown|no result/i.test(diplotype);
const alleles = (diplotype) => diplotype.split('/').map((a) => a.trim());
// A reference ("*1") or wild-type allele works normally.
const isNormalAllele = (allele) => /^\*1(?:x\d+)?$/i.test(allele) || /reference|^g$|^c$/i.test(allele);
const countVariant = (diplotype) => alleles(diplotype).filter((a) => !isNormalAllele(a)).length;

// risk: [no variant allele, one, two]. Highest applicable rule wins.
export const GENE_RULES = [
  {
    drugs: ['clopidogrel'],
    gene: 'CYP2C19',
    lossOfFunction: /\*(2|3|4|5|6|7|8)\b/i,
    risk: [0, 0.4, 0.82],
    labels: ['CYP2C19 normal metabolizer', 'CYP2C19 intermediate metabolizer, reduced activation', 'CYP2C19 poor metabolizer, clopidogrel is not activated'],
    // *17 is a gain-of-function allele: more active metabolite, so a raised bleeding risk.
    extra: [{ match: /\*17\/\*17/, risk: 0.15, label: 'CYP2C19 ultrarapid metabolizer, more active drug and a higher bleeding risk' }],
  },
  {
    drugs: ['codeine', 'tramadol'],
    gene: 'CYP2D6',
    lossOfFunction: /\*(3|4|5|6)\b/i,
    risk: [0, 0.35, 0.78],
    labels: ['CYP2D6 normal metabolizer', 'CYP2D6 intermediate metabolizer', 'CYP2D6 poor metabolizer, no pain relief from codeine'],
    extra: [{ match: /x[2-9]\b/i, risk: 0.88, label: 'CYP2D6 ultrarapid metabolizer, risk of morphine toxicity' }],
  },
  {
    drugs: ['simvastatin'],
    gene: 'SLCO1B1',
    lossOfFunction: /\*(5|15|17)\b/i,
    risk: [0, 0.42, 0.84],
    labels: ['SLCO1B1 normal function', 'SLCO1B1 reduced function, raised muscle injury risk', 'SLCO1B1 poor function, high muscle injury risk'],
  },
  {
    drugs: ['warfarin'],
    gene: 'CYP2C9',
    lossOfFunction: /\*(2|3|5|6|8|11)\b/i,
    risk: [0, 0.45, 0.72],
    labels: ['CYP2C9 normal metabolizer', 'CYP2C9 intermediate metabolizer, lower dose needed', 'CYP2C9 poor metabolizer, much lower dose needed'],
  },
  {
    drugs: ['warfarin'],
    gene: 'VKORC1',
    // PharmCAT writes this gene as "rs9923231 variant (T)", CPIC style is "-1639A/A".
    lossOfFunction: /variant|(^|[^A-Z])A([^A-Z]|$)/,
    risk: [0, 0.2, 0.35],
    labels: ['VKORC1 usual sensitivity', 'VKORC1 raised sensitivity', 'VKORC1 high sensitivity, bleeding risk'],
  },
  {
    drugs: ['azathioprine', 'mercaptopurine'],
    gene: 'TPMT',
    lossOfFunction: /\*(2|3A|3B|3C|4)\b/i,
    risk: [0, 0.5, 0.91],
    labels: ['TPMT normal metabolizer', 'TPMT intermediate metabolizer, reduced dose needed', 'TPMT deficiency, risk of bone marrow failure'],
  },
  {
    drugs: ['azathioprine', 'mercaptopurine'],
    gene: 'NUDT15',
    lossOfFunction: /\*(2|3|4|5|6)\b/i,
    risk: [0, 0.5, 0.9],
    labels: ['NUDT15 normal metabolizer', 'NUDT15 intermediate metabolizer, reduced dose needed', 'NUDT15 deficiency, risk of bone marrow failure'],
  },
  {
    drugs: ['fluorouracil', '5-fu', 'capecitabine'],
    gene: 'DPYD',
    lossOfFunction: /(\*(2A|13)\b|rs67376798|1236|HapB3)/i,
    risk: [0, 0.6, 0.94],
    labels: ['DPYD normal metabolizer', 'DPYD partial deficiency, at least half dose', 'DPYD complete deficiency, do not give'],
  },
  {
    drugs: ['omeprazole', 'pantoprazole', 'lansoprazole'],
    gene: 'CYP2C19',
    lossOfFunction: /\*(2|3|4|5|6|7|8)\b/i,
    // Slow clearance raises exposure; this is a dose question, not a danger.
    risk: [0, 0.1, 0.2],
    labels: ['CYP2C19 normal metabolizer', 'CYP2C19 intermediate metabolizer, higher drug levels', 'CYP2C19 poor metabolizer, much higher drug levels'],
    // *17 clears the drug faster, so the usual dose may not control acid well enough.
    extra: [{ match: /\*17\/\*17/, risk: 0.3, label: 'CYP2C19 ultrarapid metabolizer, omeprazole may be cleared too fast to work' }],
  },
];

/**
 * Highest-risk gene finding for a medicine.
 * Returns null when no rule covers the drug, and noCall when the gene was not read.
 */
export function assessGenes(genotype, medication) {
  const drug = String(medication || '').toLowerCase();
  const rules = GENE_RULES.filter((rule) => rule.drugs.some((name) => drug.includes(name)));
  if (rules.length === 0) return null;

  const findings = rules.map((rule) => {
    const diplotype = readGene(genotype, rule.gene);
    if (isNoCall(diplotype)) return { gene: rule.gene, noCall: true, risk: 0, label: `${rule.gene} could not be read from the DNA file` };

    const special = rule.extra?.find((e) => e.match.test(diplotype));
    if (special) return { gene: rule.gene, diplotype, risk: special.risk, label: special.label };

    const count = Math.min(countVariant(diplotype), 2);
    const matches = rule.lossOfFunction.test(diplotype) ? count : 0;
    return { gene: rule.gene, diplotype, risk: rule.risk[matches], label: rule.labels[matches] };
  });

  const scored = findings.filter((f) => !f.noCall);
  const worst = scored.sort((a, b) => b.risk - a.risk)[0];
  return {
    risk: worst?.risk || 0,
    label: worst?.label,
    findings,
    anyNoCall: findings.some((f) => f.noCall),
    allNoCall: scored.length === 0,
  };
}

export const hasGeneRule = (medication) =>
  GENE_RULES.some((rule) => rule.drugs.some((name) => String(medication || '').toLowerCase().includes(name)));
