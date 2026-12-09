import { checkMedicationSafety } from '../services/medication/safetyService.js';
import MedicationSafetyResult from '../models/MedicationSafetyResult.js';
import PatientProfile from '../models/PatientProfile.js';
import VCFAnalysis from '../models/VCFAnalysis.js';
import { logAuditEvent } from '../middleware/audit.js';

// @desc    Evaluate medication pharmacogenomic safety
// @route   POST /api/safety/check (and legacy POST /api/check-safety)
// @access  Public / Authenticated
export const evaluateSafety = async (req, res, next) => {
  try {
    let { genotype, requestedMedication, additionalContext, patientId } = req.body;

    // If user is authenticated and genotype not explicitly provided in body, load from patient profile
    let pharmcatAnalysis = null;
    if (req.user) {
      const profile = await PatientProfile.findOne({ user: req.user._id });
      if (profile && profile.genotypeSummary && profile.genotypeSummary !== 'No genomic profile uploaded yet') {
        if (profile.activeVcfAnalysis) {
          pharmcatAnalysis = await VCFAnalysis.findById(profile.activeVcfAnalysis).lean();
        }
        if (!genotype || pharmcatAnalysis?.pharmcatStatus === 'Complete') genotype = profile.genotypeSummary;
      }
    }

    if (!requestedMedication) {
      return res.status(400).json({
        success: false,
        error: 'requestedMedication is required.',
        message: 'requestedMedication is required.',
      });
    }

    if (!genotype) {
      return res.status(400).json({
        success: false,
        error: 'Genotype is required. Please upload your VCF profile first.',
        message: 'Genotype is required. Please upload your VCF profile first.',
      });
    }

    const safetyResult = await checkMedicationSafety({
      patientId: patientId || req.user?._id,
      genotype,
      requestedMedication,
      additionalContext,
      pharmcatAnalysis,
    });

    if (req.user) {
      await logAuditEvent({
        user: req.user,
        action: 'SAFETY_EVALUATION',
        resourceType: 'MedicationSafetyResult',
        resourceId: safetyResult.resultId,
        req,
        details: {
          drug: requestedMedication,
          allowPurchase: safetyResult.allowPurchase,
          riskLevel: safetyResult.riskLevel,
        },
        status: safetyResult.allowPurchase ? 'SUCCESS' : 'SECURITY_BLOCK',
      });
    }

    // Return both legacy shape and standardized REST shape
    res.json({
      success: true,
      allowPurchase: safetyResult.allowPurchase,
      riskLevel: safetyResult.riskLevel,
      antiGravityReason: safetyResult.antiGravityReason,
      recommendedSpecialist: safetyResult.recommendedSpecialist,
      alternativeMedications: safetyResult.alternativeMedications || [],
      cpicGuidelineApplied: safetyResult.cpicGuidelineApplied,
      safetyColor: safetyResult.safetyColor,
      data: safetyResult,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get safety verification logs
// @route   GET /api/safety/history
// @access  Private
export const getSafetyHistory = async (req, res, next) => {
  try {
    const query = req.user.role === 'ADMIN' ? {} : { patient: req.user._id };
    const logs = await MedicationSafetyResult.find(query)
      .populate('patient', 'name email')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
};
