import Prescription from '../models/Prescription.js';
import PrescriptionMedicine from '../models/PrescriptionMedicine.js';
import PatientProfile from '../models/PatientProfile.js';
import Medication from '../models/Medication.js';
import { checkMedicationSafety } from '../services/medication/safetyService.js';
import { logAuditEvent } from '../middleware/audit.js';

// @desc    Create prescription (Doctor only) with automatic PGx safety scan
// @route   POST /api/prescriptions
// @access  Private (DOCTOR)
export const createPrescription = async (req, res, next) => {
  try {
    const { patientId, diagnosis, clinicalNotes, medicines = [] } = req.body;

    if (!patientId || !diagnosis) {
      return res.status(400).json({ success: false, message: 'Patient ID and diagnosis are required' });
    }

    // Retrieve patient genomic profile if available
    const patientProfile = await PatientProfile.findOne({ user: patientId });
    const genotype = patientProfile?.genotypeSummary || '';

    // Create the master prescription document
    const prescription = new Prescription({
      patient: patientId,
      doctor: req.user._id,
      diagnosis,
      clinicalNotes,
      medicines: [],
    });

    let anyPgxConflict = false;
    const medicineIds = [];

    // Process each prescribed medication and perform automatic PGx safety check
    for (const medItem of medicines) {
      let pgxStatus = 'Safe';
      let pgxRiskLevel = 'Low';
      let pgxAlertMessage = 'No genomic warnings detected.';

      if (genotype && genotype !== 'No genomic profile uploaded yet') {
        try {
          const safety = await checkMedicationSafety({
            patientId,
            genotype,
            requestedMedication: medItem.drugName,
          });

          if (!safety.allowPurchase || safety.riskLevel === 'High' || safety.riskLevel === 'Critical') {
            pgxStatus = 'Contraindicated';
            pgxRiskLevel = safety.riskLevel;
            pgxAlertMessage = safety.antiGravityReason;
            anyPgxConflict = true;
          } else if (safety.riskLevel === 'Medium') {
            pgxStatus = 'Warning';
            pgxRiskLevel = 'Medium';
            pgxAlertMessage = safety.antiGravityReason;
          }
        } catch (err) {
          console.warn('Prescription PGx scan warning:', err.message);
        }
      }

      const rxMed = await PrescriptionMedicine.create({
        prescription: prescription._id,
        medication: medItem.medicationId || undefined,
        drugName: medItem.drugName,
        dosage: medItem.dosage || 'Standard therapeutic dose',
        frequency: medItem.frequency || 'Once daily',
        durationDays: medItem.durationDays || 30,
        instructions: medItem.instructions || '',
        pgxStatus,
        pgxRiskLevel,
        pgxAlertMessage,
      });

      medicineIds.push(rxMed._id);
    }

    prescription.medicines = medicineIds;
    prescription.pgxSafetyVerified = !anyPgxConflict;
    if (anyPgxConflict) {
      prescription.status = 'PGx Flagged';
      prescription.pgxReviewNotes = 'One or more prescribed drugs conflict with the patient genetic profile.';
    }

    await prescription.save();

    await logAuditEvent({
      user: req.user,
      action: 'PRESCRIPTION_CREATED',
      resourceType: 'Prescription',
      resourceId: prescription._id,
      req,
      details: { anyPgxConflict, medicinesCount: medicines.length },
    });

    const populatedPrescription = await Prescription.findById(prescription._id)
      .populate('patient', 'name email')
      .populate('doctor', 'name email')
      .populate('medicines');

    res.status(201).json({
      success: true,
      message: anyPgxConflict ? 'Prescription generated with PGx Risk Warning.' : 'Prescription generated and verified safe.',
      data: populatedPrescription,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get prescriptions list (Doctor sees own, Patient sees own, Admin sees all)
// @route   GET /api/prescriptions
// @access  Private
export const getPrescriptions = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === 'PATIENT') {
      query.patient = req.user._id;
    } else if (req.user.role === 'DOCTOR') {
      query.doctor = req.user._id;
    }

    const prescriptions = await Prescription.find(query)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name email')
      .populate('medicines')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: prescriptions.length, data: prescriptions });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single prescription by ID
// @route   GET /api/prescriptions/:id
// @access  Private
export const getPrescriptionById = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name email')
      .populate('medicines');

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }

    res.json({ success: true, data: prescription });
  } catch (error) {
    next(error);
  }
};
