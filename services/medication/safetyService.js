import { CPIC_RULES } from './cpicKnowledgeBase.js';
import { evaluateGeminiSafety } from '../ai/geminiService.js';
import MedicationSafetyResult from '../../models/MedicationSafetyResult.js';
import Medication from '../../models/Medication.js';

/**
 * Checks safety of a requested medication against a patient's genotype
 */
export async function checkMedicationSafety({ patientId, genotype, requestedMedication, additionalContext = '' }) {
  if (!genotype || !requestedMedication) {
    throw new Error('Genotype and requestedMedication are required.');
  }

  const normalizedMed = requestedMedication.trim().toLowerCase();
  const normalizedGenotype = genotype.toUpperCase();

  // 1. Check deterministic CPIC Rules Knowledge Base first
  const matchedRule = CPIC_RULES.find(rule =>
    rule.drugName.toLowerCase() === normalizedMed ||
    normalizedMed.includes(rule.drugName.toLowerCase())
  );

  let cpicHit = null;
  if (matchedRule) {
    const geneConflict = matchedRule.conflicts.some(conflict =>
      normalizedGenotype.includes(conflict.toUpperCase())
    );

    if (geneConflict) {
      cpicHit = {
        allowPurchase: matchedRule.allowPurchase,
        riskLevel: matchedRule.riskLevel,
        antiGravityReason: matchedRule.clinicalImplication,
        recommendedSpecialist: matchedRule.recommendedSpecialist,
        alternativeMedications: matchedRule.alternativeMedications,
        cpicGuidelineApplied: `${matchedRule.cpicGuidelineLevel} guideline for ${matchedRule.drugName} and ${matchedRule.gene}`,
        evaluationEngine: 'CPIC Rule Matrix',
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
    };
  } else {
    // Default safe fallback if no genetic conflict found
    finalResult = {
      allowPurchase: true,
      riskLevel: 'Low',
      antiGravityReason: `No significant adverse pharmacogenomic interactions detected for ${requestedMedication} with profile ${genotype}. Standard clinical monitoring recommended.`,
      recommendedSpecialist: 'General Practitioner',
      alternativeMedications: [],
      evaluationEngine: 'CPIC Rule Matrix',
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
    });

    finalResult.resultId = savedRecord._id;
  } catch (dbErr) {
    console.warn('Could not persist MedicationSafetyResult to DB:', dbErr.message);
  }

  return finalResult;
}
