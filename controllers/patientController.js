import PatientProfile from '../models/PatientProfile.js';
import User from '../models/User.js';
import Prescription from '../models/Prescription.js';
import Order from '../models/Order.js';
import MedicationSafetyResult from '../models/MedicationSafetyResult.js';
import VCFAnalysis from '../models/VCFAnalysis.js';
import { logAuditEvent } from '../middleware/audit.js';

// @desc    Get current patient profile
// @route   GET /api/patients/profile
// @access  Private (PATIENT)
export const getMyPatientProfile = async (req, res, next) => {
  try {
    let profile = await PatientProfile.findOne({ user: req.user._id })
      .populate('user', 'name email phone avatar')
      .populate('primaryDoctor', 'name email')
      .populate('activeVcfAnalysis');

    if (!profile) {
      profile = await PatientProfile.create({ user: req.user._id });
    }

    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

// @desc    Update patient profile
// @route   PUT /api/patients/profile
// @access  Private (PATIENT)
export const updatePatientProfile = async (req, res, next) => {
  try {
    const { dateOfBirth, gender, bloodGroup, allergies, chronicConditions, currentMedications, emergencyContact, primaryDoctor } = req.body;

    let profile = await PatientProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = new PatientProfile({ user: req.user._id });
    }

    if (dateOfBirth) profile.dateOfBirth = dateOfBirth;
    if (gender) profile.gender = gender;
    if (bloodGroup) profile.bloodGroup = bloodGroup;
    if (allergies) profile.allergies = allergies;
    if (chronicConditions) profile.chronicConditions = chronicConditions;
    if (currentMedications) profile.currentMedications = currentMedications;
    if (emergencyContact) profile.emergencyContact = emergencyContact;
    if (primaryDoctor) profile.primaryDoctor = primaryDoctor;

    await profile.save();

    await logAuditEvent({
      user: req.user,
      action: 'PROFILE_UPDATE',
      resourceType: 'PatientProfile',
      resourceId: profile._id,
      req,
    });

    res.json({ success: true, message: 'Profile updated successfully', data: profile });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient prescriptions
// @route   GET /api/patients/prescriptions
// @access  Private (PATIENT)
export const getMyPrescriptions = async (req, res, next) => {
  try {
    const prescriptions = await Prescription.find({ patient: req.user._id })
      .populate('doctor', 'name email')
      .populate({
        path: 'medicines',
        populate: { path: 'medication' },
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: prescriptions.length, data: prescriptions });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient orders
// @route   GET /api/patients/orders
// @access  Private (PATIENT)
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ patient: req.user._id })
      .populate({
        path: 'items',
        populate: { path: 'medication' },
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient safety audit history
// @route   GET /api/patients/safety-history
// @access  Private (PATIENT)
export const getMySafetyHistory = async (req, res, next) => {
  try {
    const results = await MedicationSafetyResult.find({ patient: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: results.length, data: results });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient profile by ID (for Doctor & Admin)
// @route   GET /api/patients/:id
// @access  Private (DOCTOR, ADMIN)
export const getPatientById = async (req, res, next) => {
  try {
    const patientUser = await User.findById(req.params.id);
    if (!patientUser) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const profile = await PatientProfile.findOne({ user: patientUser._id })
      .populate('user', 'name email phone')
      .populate('activeVcfAnalysis');

    const prescriptions = await Prescription.find({ patient: patientUser._id })
      .populate('doctor', 'name')
      .populate('medicines');

    const vcfAnalyses = await VCFAnalysis.find({ patient: patientUser._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        patient: patientUser,
        profile,
        prescriptions,
        vcfAnalyses,
      },
    });
  } catch (error) {
    next(error);
  }
};
