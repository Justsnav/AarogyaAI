import User from '../models/User.js';
import PatientProfile from '../models/PatientProfile.js';
import DoctorProfile from '../models/DoctorProfile.js';
import VCFAnalysis from '../models/VCFAnalysis.js';
import Prescription from '../models/Prescription.js';
import Order from '../models/Order.js';
import AuditLog from '../models/AuditLog.js';
import MedicationSafetyResult from '../models/MedicationSafetyResult.js';
import Medication from '../models/Medication.js';
import { seedDatabase } from '../scripts/seed.js';

// @desc    Get admin platform analytics & health metrics
// @route   GET /api/admin/stats
// @access  Private (ADMIN)
export const getAdminStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPatients = await User.countDocuments({ role: 'PATIENT' });
    const totalDoctors = await User.countDocuments({ role: 'DOCTOR' });
    const totalVcfAnalyses = await VCFAnalysis.countDocuments();
    const totalPrescriptions = await Prescription.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalMedications = await Medication.countDocuments();
    const safetyChecksCount = await MedicationSafetyResult.countDocuments();
    const blockedInteractionsCount = await MedicationSafetyResult.countDocuments({ allowPurchase: false });

    res.json({
      success: true,
      data: {
        totalUsers,
        totalPatients,
        totalDoctors,
        totalVcfAnalyses,
        totalPrescriptions,
        totalOrders,
        totalMedications,
        safetyChecksCount,
        blockedInteractionsCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users with search & role filter
// @route   GET /api/admin/users
// @access  Private (ADMIN)
export const getUsersList = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const query = {};

    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user active status or change role
// @route   PUT /api/admin/users/:id
// @access  Private (ADMIN)
export const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive, role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (isActive !== undefined) user.isActive = isActive;
    if (role && ['PATIENT', 'DOCTOR', 'ADMIN'].includes(role)) user.role = role;

    await user.save();
    res.json({ success: true, message: 'User updated successfully', data: user });
  } catch (error) {
    next(error);
  }
};

// @desc    Get audit logs with filtering
// @route   GET /api/admin/audit-logs
// @access  Private (ADMIN)
export const getAuditLogs = async (req, res, next) => {
  try {
    const { action, status, limit = 50 } = req.query;
    const query = {};

    if (action) query.action = action;
    if (status) query.status = status;

    const logs = await AuditLog.find(query)
      .populate('user', 'name email role')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit, 10));

    res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
};

// @desc    Trigger database seed
// @route   POST /api/admin/seed
// @access  Private (ADMIN)
export const triggerSeed = async (req, res, next) => {
  try {
    await seedDatabase();
    res.json({ success: true, message: 'Database successfully seeded with default PGx data, users, and CPIC rules.' });
  } catch (error) {
    next(error);
  }
};
