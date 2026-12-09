import { predictAdrRisk, predictWarfarinDose, MODEL_METRICS } from '../services/ml/mlService.js';
import PatientProfile from '../models/PatientProfile.js';
import { logAuditEvent } from '../middleware/audit.js';

// @desc    Predict Adverse Drug Reaction (ADR) Risk via ML Classifier
// @route   POST /api/ml/predict-adr
// @access  Public / Authenticated
export const predictAdr = async (req, res, next) => {
  try {
    let { genotype, requestedMedication, age, weight, gender } = req.body;

    // Auto-fetch genotype if authenticated patient
    if (!genotype && req.user) {
      const profile = await PatientProfile.findOne({ user: req.user._id });
      if (profile && profile.genotypeSummary && profile.genotypeSummary !== 'No genomic profile uploaded yet') {
        genotype = profile.genotypeSummary;
      }
    }

    if (!requestedMedication) {
      return res.status(400).json({ success: false, message: 'requestedMedication is required.' });
    }

    const prediction = predictAdrRisk({
      genotype: genotype || 'CYP2C19 *1/*1',
      requestedMedication,
      age: age || 52,
      weight: weight || 70,
      gender: gender || 'Male',
    });

    if (req.user) {
      await logAuditEvent({
        user: req.user,
        action: 'ML_ADR_PREDICTION',
        resourceType: 'MLModel',
        req,
        details: {
          medication: requestedMedication,
          probability: prediction.adrProbability,
          riskTier: prediction.riskTier,
        },
      });
    }

    res.json({
      success: true,
      message: 'ML Prediction computed successfully.',
      data: prediction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Predict Personalized Warfarin / DOAC Therapeutic Dose via IWPC Regressor
// @route   POST /api/ml/predict-dose
// @access  Public / Authenticated
export const predictDose = async (req, res, next) => {
  try {
    const { ageYears, heightCm, weightKg, vkorc1Genotype, cyp2c9Genotype, isAsian, isBlack, takingAmiodarone, takingInducers } = req.body;

    const dosage = predictWarfarinDose({
      ageYears: ageYears || 60,
      heightCm: heightCm || 170,
      weightKg: weightKg || 70,
      vkorc1Genotype: vkorc1Genotype || 'G/A',
      cyp2c9Genotype: cyp2c9Genotype || '*1/*1',
      isAsian: Boolean(isAsian),
      isBlack: Boolean(isBlack),
      takingAmiodarone: Boolean(takingAmiodarone),
      takingInducers: Boolean(takingInducers),
    });

    res.json({
      success: true,
      message: 'Personalized genomic dosage calculated successfully.',
      data: dosage,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get ML Model Metrics, Architecture, Confusion Matrix & Feature Importances
// @route   GET /api/ml/metrics
// @access  Public / Authenticated
export const getModelInfo = async (req, res) => {
  res.json({
    success: true,
    data: MODEL_METRICS,
  });
};
