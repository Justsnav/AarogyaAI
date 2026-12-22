import { CPIC_RULES } from './cpicKnowledgeBase.js';
import { evaluateGeminiSafety } from '../ai/geminiService.js';
import MedicationSafetyResult from '../../models/MedicationSafetyResult.js';
import Medication from '../../models/Medication.js';
import { findPharmCATMedicationRecommendation } from '../genomic/pharmcatService.js';
import { readGene } from '../ml/geneRisk.js';

/**
 * Checks safety of a requested medication against a patient's genotype
 */
export async function checkMedicationSafety({ patientId, genotype, requestedMedication, additionalContext = '', pharmcatAnalysis = null }) {
  if (!genotype || !requestedMedication) {
    throw new Error('Genotype and requestedMedication are required.');
  }

  const normalizedMed = requestedMedication.trim().toLowerCase();
  const normalizedGenotype = genotype.toUpperCase();

  const pharmcatRecommendation = pharmcatAnalysis?.pharmcatStatus === 'Complete'
    ? findPharmCATMedicationRecommendation({ recommendations: pharmcatAnalysis.pharmcatRecommendations }, requestedMedication)
    : null;

  // When PharmCAT has an applicable drug guideline, preserve it as the source of truth.
  if (pharmcatRecommendation) {
    const safetyColor = pharmcatRecommendation.safetyColor;
    const recommendationText = pharmcatRecommendation.recommendation || 'No specific prescribing recommendation was returned.';
    const implicationText = (pharmcatRecommendation.implications || []).join(' ');
    const finalResult = {
      allowPurchase: safetyColor === 'green',
      riskLevel: safetyColor === 'red' ? 'Critical' : safetyColor === 'green' ? 'Low' : 'Medium',
      safetyColor,
      antiGravityReason: [recommendationText, implicationText].filter(Boolean).join(' '),
      recommendedSpecialist: 'Prescribing clinician / clinical pharmacist',
      alternativeMedications: [],
      cpicGuidelineApplied: `${pharmcatRecommendation.source}: ${pharmcatRecommendation.guideline || 'PharmCAT guideline'}${pharmcatRecommendation.guidelineVersion ? ` (${pharmcatRecommendation.guidelineVersion})` : ''}`,
      evaluationEngine: 'PharmCAT',
    };

    try {
      const savedRecord = await MedicationSafetyResult.create({
        patient: patientId || undefined,
        requestedMedication,
        genotypeInput: genotype,
        allowPurchase: finalResult.allowPurchase,
        riskLevel: finalResult.riskLevel,
        safetyColor,
        antiGravityReason: finalResult.antiGravityReason,
        recommendedSpecialist: finalResult.recommendedSpecialist,
        cpicGuidelineApplied: finalResult.cpicGuidelineApplied,
        alternativeMedications: [],
        evaluationEngine: 'PharmCAT',
      });
      finalResult.resultId = savedRecord._id;
    } catch (dbErr) {
      console.warn('Could not persist MedicationSafetyResult to DB:', dbErr.message);
    }
    return finalResult;
  }

  // 1. Check deterministic CPIC Rules Knowledge Base first
  const matchedRule = CPIC_RULES.find(rule =>
    rule.drugName.toLowerCase() === normalizedMed ||
    normalizedMed.includes(rule.drugName.toLowerCase())
  );

  let cpicHit = null;
  if (matchedRule) {
    // Match the conflict against the diplotype of the rule's own gene only. Scanning the
    // whole genotype string would let an unrelated gene's "*2/*2" trigger this rule.
    const geneCall = (readGene(normalizedGenotype, matchedRule.gene) || '').toUpperCase();
    const geneConflict = geneCall
      ? matchedRule.conflicts.some(conflict => geneCall.includes(conflict.toUpperCase()))
      : false;

    if (geneConflict) {
      cpicHit = {
        allowPurchase: matchedRule.allowPurchase,
        riskLevel: matchedRule.riskLevel,
        antiGravityReason: matchedRule.clinicalImplication,
        recommendedSpecialist: matchedRule.recommendedSpecialist,
        alternativeMedications: matchedRule.alternativeMedications,
        cpicGuidelineApplied: `${matchedRule.cpicGuidelineLevel} guideline for ${matchedRule.drugName} and ${matchedRule.gene}`,
        evaluationEngine: 'CPIC Rule Matrix',
        safetyColor: matchedRule.riskLevel === 'Critical' || matchedRule.riskLevel === 'High' ? 'red' : 'yellow',
      };
    }
  }

  // 2. Query Gemini AI service
  let geminiResult = null;
  try {
    geminiResult = await evaluateGeminiSafety({
      genotype,
      requestedMedication,
      additionalContext: cpicHit ? `Deterministic CPIC Flag: ${cpicHit.antiGravityReason}` : '',
    });
  } catch (err) {
    console.warn('Gemini safety evaluation skipped:', err.message);
  }

  // 3. Synthesize final decision
  let finalResult = null;

  if (cpicHit) {
    // If CPIC flags high/critical risk, prioritize clinical safety
    finalResult = {
      ...cpicHit,
      antiGravityReason: geminiResult?.antiGravityReason || cpicHit.antiGravityReason,
      recommendedSpecialist: geminiResult?.recommendedSpecialist || cpicHit.recommendedSpecialist,
      alternativeMedications: geminiResult?.alternativeMedications?.length ? geminiResult.alternativeMedications : cpicHit.alternativeMedications,
      evaluationEngine: geminiResult ? 'Hybrid PGx Engine' : 'CPIC Rule Matrix',
    };
  } else if (geminiResult) {
    finalResult = {
      ...geminiResult,
      evaluationEngine: 'Gemini AI',
      safetyColor: 'unknown',
    };
  } else {
    // No PGx conclusion is available. Keep the established order flow permissive,
    // while clearly returning unknown rather than a green/safe interpretation.
    finalResult = {
      allowPurchase: true,
      riskLevel: 'Medium',
      antiGravityReason: `No applicable guideline recommendation was found for ${requestedMedication} in the available profile. This is an unknown PGx result, not a safety clearance.`,
      recommendedSpecialist: 'General Practitioner',
      alternativeMedications: [],
      evaluationEngine: 'CPIC Rule Matrix',
      safetyColor: 'unknown',
    };
  }

  // 4. Persist result in MongoDB if patientId is provided
  try {
    const savedRecord = await MedicationSafetyResult.create({
      patient: patientId || undefined,
      requestedMedication,
      genotypeInput: genotype,
      allowPurchase: finalResult.allowPurchase,
      riskLevel: finalResult.riskLevel,
      antiGravityReason: finalResult.antiGravityReason,
      recommendedSpecialist: finalResult.recommendedSpecialist,
      cpicGuidelineApplied: finalResult.cpicGuidelineApplied || 'CPIC Standard Evaluation',
      alternativeMedications: finalResult.alternativeMedications || [],
      evaluationEngine: finalResult.evaluationEngine,
      safetyColor: finalResult.safetyColor || 'unknown',
    });

    finalResult.resultId = savedRecord._id;
  } catch (dbErr) {
    console.warn('Could not persist MedicationSafetyResult to DB:', dbErr.message);
  }

  return finalResult;
}
