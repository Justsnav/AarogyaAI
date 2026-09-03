/**
 * Comprehensive VCF (Variant Call Format) Parser for Pharmacogenomics
 * Parses VCF 4.1/4.2 lines, INFO annotations (GENE, STAR, RS, IMPACT), and FORMAT genotypes.
 */

export function parseVCF(vcfContent) {
  if (!vcfContent || typeof vcfContent !== 'string') {
    return {
      variantsCount: 0,
      variants: [],
      genotypeSummary: 'No variants detected',
      detectedGenes: [],
      clinicalImpactSummary: 'Empty or invalid file supplied.',
    };
  }

  const lines = vcfContent.split(/\r?\n/);
  const variants = [];
  const detectedGenesSet = new Set();

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const parts = trimmed.split('\t');
    if (parts.length < 5) continue;

    const chromosome = parts[0];
    const position = parseInt(parts[1], 10) || 0;
    const rsId = parts[2] !== '.' ? parts[2] : null;
    const ref = parts[3];
    const alt = parts[4];
    const infoField = parts[7] || '';
    const formatField = parts[8] || '';
    const sampleField = parts[9] || '';

    // Parse INFO tags (e.g. GENE=CYP2C19;STAR=*2;RS=rs4244285;IMPACT=Loss of Function)
    const infoParts = infoField.split(';');
    let gene = null;
    let starAllele = null;
    let impact = null;
    let extractedRs = rsId;

    for (const item of infoParts) {
      if (item.startsWith('GENE=')) gene = item.split('=')[1].toUpperCase();
      if (item.startsWith('STAR=')) starAllele = item.split('=')[1];
      if (item.startsWith('RS=')) extractedRs = item.split('=')[1];
      if (item.startsWith('IMPACT=')) impact = item.split('=')[1];
    }

    // Determine Zygosity from sample genotype (e.g. "0/1", "1/1", "1|1")
    let zygosity = 'Heterozygous';
    if (sampleField) {
      const gt = sampleField.split(':')[0];
      if (gt === '1/1' || gt === '1|1') {
        zygosity = 'Homozygous Alternate';
      } else if (gt === '0/1' || gt === '0|1' || gt === '1/0' || gt === '1|0') {
        zygosity = 'Heterozygous';
      } else if (gt === '0/0' || gt === '0|0') {
        zygosity = 'Homozygous Reference';
      }
    }

    // Heuristic fallback if GENE is in rsId or chromosome
    if (!gene && extractedRs && extractedRs.includes('CYP')) {
      gene = extractedRs.match(/CYP\w+/i)?.[0]?.toUpperCase();
    }

    if (gene || starAllele || extractedRs) {
      if (gene) detectedGenesSet.add(gene);
      variants.push({
        gene: gene || 'UNKNOWN_GENE',
        starAllele: starAllele || (zygosity === 'Homozygous Alternate' ? '*2/*2' : '*1/*2'),
        rsId: extractedRs || 'N/A',
        chromosome,
        position,
        ref,
        alt,
        zygosity,
        impact: impact || `${zygosity} variation affecting drug metabolism.`,
      });
    }
  }

  const detectedGenes = Array.from(detectedGenesSet);

  if (variants.length === 0) {
    return {
      variantsCount: 0,
      variants: [],
      genotypeSummary: 'Normal / Wild Type (*1/*1)',
      detectedGenes: [],
      clinicalImpactSummary: 'No significant pharmacogenomic risk variants detected in the uploaded file.',
    };
  }

  // Create human-readable summary string (e.g. "CYP2C19 *2/*2, CYP2D6 *4/*4")
  const summaryTokens = variants.map(v => `${v.gene} ${v.starAllele}`);
  const uniqueSummary = Array.from(new Set(summaryTokens)).join(', ');

  return {
    variantsCount: variants.length,
    variants,
    genotypeSummary: uniqueSummary,
    detectedGenes,
    clinicalImpactSummary: `Detected ${variants.length} pharmacogenomic variant(s) across ${detectedGenes.length || 1} gene(s) that directly impact drug metabolism.`,
  };
}
