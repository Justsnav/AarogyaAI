import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const DEFAULT_TIMEOUT_MS = 120_000;
const DEFAULT_MAX_OUTPUT = 2 * 1024 * 1024;

function runDocker(args, timeoutMs) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.env.DOCKER_BIN || 'docker', args, { windowsHide: true });
    let stderr = '';
    let stdout = '';
    let settled = false;
    const timer = setTimeout(() => {
      child.kill();
      if (!settled) {
        settled = true;
        reject(new Error('PharmCAT run exceeded the configured time limit.'));
      }
    }, timeoutMs);

    child.stdout.on('data', chunk => { stdout = (stdout + chunk).slice(-DEFAULT_MAX_OUTPUT); });
    child.stderr.on('data', chunk => { stderr = (stderr + chunk).slice(-DEFAULT_MAX_OUTPUT); });
    child.on('error', error => {
      clearTimeout(timer);
      if (!settled) { settled = true; reject(error); }
    });
    child.on('close', code => {
      clearTimeout(timer);
      if (settled) return;
      settled = true;
      if (code !== 0) {
        reject(new Error(`PharmCAT exited with code ${code}: ${stderr.trim().slice(-1500) || stdout.trim().slice(-1500)}`));
      } else resolve({ stdout, stderr });
    });
  });
}

function normalizeReport(report) {
  const genes = Object.values(report.genes || {}).map(gene => {
    const call = (gene.recommendationDiplotypes || gene.sourceDiplotypes || [])[0];
    return {
      gene: gene.geneSymbol,
      diplotype: call?.label || null,
      phenotype: Array.isArray(call?.phenotypes) ? call.phenotypes.join(', ') : null,
      callSource: gene.callSource || 'UNKNOWN',
      hasUndocumentedVariations: Boolean(gene.hasUndocumentedVariations),
      warnings: [...(gene.messages || []).map(m => m.message), ...(gene.uncalledHaplotypes || [])].filter(Boolean),
    };
  }).filter(gene => gene.gene);

  // PharmCAT nests drugs by annotation source first ("CPIC Guideline Annotation",
  // "DPWG Guideline Annotation", ...), so descend one level before reading each drug.
  const drugEntries = Object.values(report.drugs || {})
    .flatMap(group => (group && typeof group === 'object' ? Object.values(group) : []));

  const recommendations = drugEntries.flatMap(drug =>
    // Keep the application scoped to CPIC even when PharmCAT's CLI emits all sources.
    // PharmCAT reports the source as "CPIC_GUIDELINE", not a bare "CPIC".
    (drug.guidelines || []).filter(guideline => String(guideline.source || '').toUpperCase().startsWith('CPIC')).flatMap(guideline =>
      (guideline.annotations || []).map(annotation => ({
        drug: drug.name || drug.drugName,
        source: guideline.source || drug.source || 'PharmCAT',
        guideline: guideline.name,
        guidelineVersion: guideline.version || drug.version || null,
        guidelineUrl: guideline.url || null,
        classification: annotation.classification || null,
        recommendation: annotation.drugRecommendation || null,
        implications: annotation.implications || [],
        alternateDrugAvailable: Boolean(annotation.alternateDrugAvailable),
        dosingInformation: Boolean(annotation.dosingInformation),
        otherPrescribingGuidance: Boolean(annotation.otherPrescribingGuidance),
        lookupKey: annotation.lookupKey || [],
        safetyColor: colorForPharmCATRecommendation({
          recommendation: annotation.drugRecommendation,
          implications: annotation.implications || [],
        }),
      }))
    )
  );

  return {
    version: report.pharmcatVersion || null,
    dataVersion: report.dataVersion || null,
    generatedAt: report.timestamp || new Date().toISOString(),
    genes,
    recommendations,
  };
}

function validatePharmCATInput(vcfContent) {
  const lines = vcfContent.split(/\r?\n/);
  const headerLine = lines.find(line => line.startsWith('#CHROM\t'));
  if (!headerLine) throw new Error('PharmCAT requires a standard VCF #CHROM header.');
  const header = headerLine.split('\t');
  if (header.length !== 10 || header[8] !== 'FORMAT' || !header[9]) {
    throw new Error('AarogyaAI accepts one-sample VCFs with FORMAT and a single sample column for PharmCAT.');
  }
  if (!/\b(GRCh38|hg38|b38)\b/i.test(lines.filter(line => line.startsWith('##')).join('\n'))
      && process.env.PHARMCAT_ASSUME_GRCH38 !== 'true') {
    throw new Error('The VCF header does not identify GRCh38. Confirm the source build and set PHARMCAT_ASSUME_GRCH38=true only when it is known to be GRCh38.');
  }
  const records = lines.filter(line => line && !line.startsWith('#'));
  if (records.some(line => {
    const columns = line.split('\t');
    if (columns.length < 10) return true;
    const genotypeIndex = columns[8].split(':').indexOf('GT');
    const genotype = genotypeIndex < 0 ? '' : (columns[9].split(':')[genotypeIndex] || '');
    return !genotype || genotype.includes('.');
  })) {
    throw new Error('Every PharmCAT VCF record must contain a non-missing genotype (FORMAT/GT).');
  }
}

/** Run PharmCAT in an isolated Docker container. Set PHARMCAT_DOCKER_IMAGE to a pinned release tag. */
export async function runPharmCAT(vcfContent) {
  const image = process.env.PHARMCAT_DOCKER_IMAGE;
  if (!image) return { status: 'NotConfigured', result: null };
  if (!/^pgkb\/pharmcat:v?\d+\.\d+\.\d+$/.test(image)) {
    throw new Error('PHARMCAT_DOCKER_IMAGE must be a pinned pgkb/pharmcat:<version> image.');
  }
  validatePharmCATInput(vcfContent);

  const workDir = await mkdtemp(path.join(os.tmpdir(), 'aarogya-pharmcat-'));
  const outputDir = path.join(workDir, 'output');
  const safeInput = path.join(workDir, 'input.vcf');
  try {
    await mkdir(outputDir);
    await writeFile(safeInput, vcfContent, { encoding: 'utf8', flag: 'wx' });

    // Docker receives only this per-run directory; container networking is disabled.
    await runDocker([
      'run', '--rm', '--network', 'none', '--memory', '2g', '--cpus', '2',
      '-v', `${workDir}:/pharmcat/data`, image,
      'pharmcat_pipeline', 'data/input.vcf', '-reporterJson',
      '-o', 'data/output', '-del',
    ], Number(process.env.PHARMCAT_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS);

    const reportPath = path.join(outputDir, 'input.report.json');
    const report = JSON.parse(await readFile(reportPath, 'utf8'));
    return { status: 'Complete', result: normalizeReport(report) };
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
}

const RED_PATTERNS = /\b(avoid|do not use|contraindicated|select an? alternative|strongly recommend.*alternative)\b/i;
const YELLOW_PATTERNS = /\b(consider|recommend.*(reduce|increase|adjust|alternative)|dose adjustment|monitor|titrate|start at a lower|lower starting|higher starting|individualized)\b/i;
const GREEN_PATTERNS = /\b(standard (starting )?dose|standard dosing|no dose adjustment|no modification|usual dose)\b/i;

/** Convert explicit PharmCAT recommendation language into display-only traffic-light status. */
export function colorForPharmCATRecommendation(recommendation) {
  if (!recommendation?.recommendation) return 'unknown';
  const text = [recommendation.recommendation, ...(recommendation.implications || [])].join(' ');
  if (RED_PATTERNS.test(text)) return 'red';
  if (YELLOW_PATTERNS.test(text)) return 'yellow';
  if (GREEN_PATTERNS.test(text)) return 'green';
  return 'unknown';
}

export function findPharmCATMedicationRecommendation(result, medication) {
  const target = String(medication || '').trim().toLowerCase();
  if (!target || !result?.recommendations?.length) return null;
  const matches = result.recommendations.filter(item => {
    const drug = String(item.drug || '').toLowerCase();
    const recommendation = String(item.recommendation || '').toLowerCase();
    const hasActionableGuidance = recommendation && item.classification !== 'No recommendation'
      && !recommendation.includes('does not provide a recommendation');
    return hasActionableGuidance && drug && (drug === target || target.includes(drug) || drug.includes(target));
  });
  if (!matches.length) return null;
  const ranked = matches.map(item => ({ ...item, safetyColor: colorForPharmCATRecommendation(item) }));
  const priority = { red: 0, yellow: 1, unknown: 2, green: 3 };
  return ranked.sort((a, b) => priority[a.safetyColor] - priority[b.safetyColor])[0];
}
