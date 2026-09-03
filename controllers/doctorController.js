import DoctorProfile from '../models/DoctorProfile.js';
import PatientProfile from '../models/PatientProfile.js';
import User from '../models/User.js';
import Prescription from '../models/Prescription.js';
import VCFAnalysis from '../models/VCFAnalysis.js';

// @desc    Get current doctor's profile
// @route   GET /api/doctors/profile
// @access  Private (DOCTOR)
export const getMyDoctorProfile = async (req, res, next) => {
  try {
    let profile = await DoctorProfile.findOne({ user: req.user._id }).populate('user', 'name email phone avatar');
    if (!profile) {
      profile = await DoctorProfile.create({ user: req.user._id, licenseNumber: 'MED-DEFAULT' });
    }
    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/profile
// @access  Private (DOCTOR)
export const updateDoctorProfile = async (req, res, next) => {
  try {
    const { specialization, hospitalAffiliation, department, experienceYears, consultationFee, isAvailable, availableDays } = req.body;
    let profile = await DoctorProfile.findOne({ user: req.user._id });

    if (!profile) {
      profile = new DoctorProfile({ user: req.user._id, licenseNumber: 'MED-DEFAULT' });
    }

    if (specialization) profile.specialization = specialization;
    if (hospitalAffiliation) profile.hospitalAffiliation = hospitalAffiliation;
    if (department) profile.department = department;
    if (experienceYears !== undefined) profile.experienceYears = experienceYears;
    if (consultationFee !== undefined) profile.consultationFee = consultationFee;
    if (isAvailable !== undefined) profile.isAvailable = isAvailable;
    if (availableDays) profile.availableDays = availableDays;

    await profile.save();
    res.json({ success: true, message: 'Doctor profile updated', data: profile });
  } catch (error) {
    next(error);
  }
};

// @desc    List all doctors (for booking / patient selection)
// @route   GET /api/doctors
// @access  Public / Authenticated
export const getDoctorsList = async (req, res, next) => {
  try {
    const doctors = await DoctorProfile.find({ isAvailable: true }).populate('user', 'name email phone avatar');
    res.json({ success: true, count: doctors.length, data: doctors });
  } catch (error) {
    next(error);
  }
};

// @desc    Get clinical dashboard stats for doctor
// @route   GET /api/doctors/dashboard
// @access  Private (DOCTOR)
export const getDoctorDashboard = async (req, res, next) => {
  try {
    const totalPatients = await User.countDocuments({ role: 'PATIENT' });
    const totalPrescriptions = await Prescription.countDocuments({ doctor: req.user._id });
    const flaggedPrescriptions = await Prescription.countDocuments({ doctor: req.user._id, status: 'PGx Flagged' });
    const recentAnalyses = await VCFAnalysis.find().populate('patient', 'name email').sort({ createdAt: -1 }).limit(5);

    res.json({
      success: true,
      data: {
        stats: {
          totalPatients,
          totalPrescriptions,
          flaggedPrescriptions,
        },
        recentAnalyses,
      },
    });
  } catch (error) {
    next(error);
  }
};
