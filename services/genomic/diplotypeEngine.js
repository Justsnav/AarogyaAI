/**
 * Diplotype and Phenotype Interpretation Engine
 * Evaluates variants per gene to calculate diplotype calls and CPIC metabolizer status.
 */

const GENE_PHENOTYPE_RULES = {
  CYP2C19: {
    '*1/*1': { phenotype: 'Normal Metabolizer', activityScore: 2.0, implication: 'Normal activation of prodrugs like clopidogrel.' },
    '*1/*2': { phenotype: 'Intermediate Metabolizer', activityScore: 1.0, implication: 'Reduced activation of prodrugs; moderate antiplatelet response.' },
    '*1/*3': { phenotype: 'Intermediate Metabolizer', activityScore: 1.0, implication: 'Reduced activation of prodrugs.' },
    '*2/*2': { phenotype: 'Poor Metabolizer', activityScore: 0.0, implication: 'Significantly reduced active metabolite formation with clopidogrel; high risk of ischemic events.' },
    '*2/*3': { phenotype: 'Poor Metabolizer', activityScore: 0.0, implication: 'Loss of functional CYP2C19 enzyme activity.' },
    '*3/*3': { phenotype: 'Poor Metabolizer', activityScore: 0.0, implication: 'Loss of functional CYP2C19 enzyme activity.' },
    '*1/*17': { phenotype: 'Rapid Metabolizer', activityScore: 2.5, implication: 'Enhanced metabolism; increased active metabolite levels.' },
    '*17/*17': { phenotype: 'Ultrarapid Metabolizer', activityScore: 3.0, implication: 'Excessive activation or rapid clearance of substrate drugs.' },
  },
  CYP2D6: {
    '*1/*1': { phenotype: 'Normal Metabolizer', activityScore: 2.0, implication: 'Normal rate of drug metabolism.' },
    '*1/*4': { phenotype: 'Intermediate Metabolizer', activityScore: 1.0, implication: 'Reduced conversion of codeine to morphine; subtherapeutic analgesia.' },
    '*4/*4': { phenotype: 'Poor Metabolizer', activityScore: 0.0, implication: 'Complete lack of active CYP2D6 enzyme; severe risk of therapeutic failure with codeine/tamoxifen.' },
    '*1/*5': { phenotype: 'Intermediate Metabolizer', activityScore: 1.0, implication: 'Gene deletion causing decreased metabolism.' },
    '*1xN': { phenotype: 'Ultrarapid Metabolizer', activityScore: 3.0, implication: 'High risk of toxic morphine overdose from standard codeine doses.' },
  },
  CYP2C9: {
    '*1/*1': { phenotype: 'Normal Metabolizer', activityScore: 2.0, implication: 'Standard warfarin and NSAID clearance.' },
    '*1/*2': { phenotype: 'Intermediate Metabolizer', activityScore: 1.5, implication: 'Moderately decreased clearance of warfarin and phenytoin.' },
    '*1/*3': { phenotype: 'Intermediate Metabolizer', activityScore: 1.0, implication: 'Significantly reduced metabolism; requires lower initial warfarin dose.' },
    '*2/*2': { phenotype: 'Poor Metabolizer', activityScore: 1.0, implication: 'Requires 30-50% reduction in warfarin dosage to avoid bleeding.' },
    '*3/*3': { phenotype: 'Poor Metabolizer', activityScore: 0.0, implication: 'Severe impairment of S-warfarin clearance; high bleeding risk.' },
  },
  SLCO1B1: {
    '*1/*1': { phenotype: 'Normal Function', activityScore: 2.0, implication: 'Normal hepatic uptake of statins (simvastatin/atorvastatin).' },
    '*1/*5': { phenotype: 'Intermediate Function', activityScore: 1.0, implication: 'Decreased statin hepatic uptake; moderate risk of simvastatin-induced myopathy.' },
    '*5/*5': { phenotype: 'Poor Function', activityScore: 0.0, implication: 'High plasma simvastatin exposure; severe risk of rhabdomyolysis.' },
  },
  VKORC1: {
    '-1639G/G': { phenotype: 'Normal Warfarin Sensitivity', activityScore: 2.0, implication: 'Standard maintenance dosing for warfarin.' },
    '-1639G/A': { phenotype: 'Intermediate Warfarin Sensitivity', activityScore: 1.0, implication: 'Moderate sensitivity; moderate dose reduction indicated.' },
    '-1639A/A': { phenotype: 'High Warfarin Sensitivity', activityScore: 0.0, implication: 'High sensitivity to warfarin inhibition; marked dose reduction required.' },
  },
  TPMT: {
    '*1/*1': { phenotype: 'Normal Metabolizer', activityScore: 2.0, implication: 'Normal thiopurine metabolism (azathioprine/6-MP).' },
    '*1/*3A': { phenotype: 'Intermediate Metabolizer', activityScore: 1.0, implication: 'Requires 30-70% dose reduction of azathioprine to prevent myelosuppression.' },
    '*3A/*3A': { phenotype: 'Poor Metabolizer', activityScore: 0.0, implication: 'Substantial thiopurine accumulation; fatal bone marrow toxicity if unadjusted.' },
  },
  DPYD: {
    '*1/*1': { phenotype: 'Normal Metabolizer', activityScore: 2.0, implication: 'Standard dosing for fluorouracil and capecitabine.' },
    '*1/*2A': { phenotype: 'Intermediate Metabolizer', activityScore: 1.0, implication: '50% dose reduction of 5-FU required due to severe toxicity risk.' },
    '*2A/*2A': { phenotype: 'Poor Metabolizer', activityScore: 0.0, implication: 'Absolute contraindication for 5-fluorouracil due to lethal toxicity.' },
  },
};

/**
 * Infer Diplotype and Phenotype from parsed variants
 */
export function inferDiplotypes(variants = []) {
  const geneVariantsMap = {};

  variants.forEach((v) => {
    const gene = v.gene?.toUpperCase();
    if (!gene) return;
    if (!geneVariantsMap[gene]) geneVariantsMap[gene] = [];
    geneVariantsMap[gene].push(v);
  });

  const results = [];
  const metabolizerProfile = {};

  for (const [gene, gVars] of Object.entries(geneVariantsMap)) {
    const starList = gVars.map(v => v.starAllele).filter(Boolean);
    let diplotype = '*1/*1';

    if (starList.length > 0) {
      if (starList.some(s => s.includes('/'))) {
        diplotype = starList.find(s => s.includes('/'));
      } else if (starList.length === 1) {
        diplotype = gVars[0].zygosity === 'Homozygous Alternate'
          ? `${starList[0]}/${starList[0]}`
          : `*1/${starList[0]}`;
      } else {
        diplotype = `${starList[0]}/${starList[1]}`;
      }
    }

    const geneRules = GENE_PHENOTYPE_RULES[gene] || {};
    const matchedRule = geneRules[diplotype] || {
      phenotype: diplotype.includes('*1/*1') ? 'Normal Metabolizer' : 'Altered Metabolizer',
      activityScore: diplotype.includes('*1/*1') ? 2.0 : 1.0,
      implication: `Carrier of ${diplotype} variant in ${gene}.`,
    };

    metabolizerProfile[gene] = matchedRule.phenotype;

    results.push({
      gene,
      diplotype,
      phenotype: matchedRule.phenotype,
      activityScore: matchedRule.activityScore,
      clinicalRecommendation: matchedRule.implication,
    });
  }

  return { diplotypes: results, metabolizerProfile };
}
