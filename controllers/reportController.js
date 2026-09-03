import Report from '../models/Report.js';
import { generatePatientPGxReport } from '../services/reports/reportService.js';
import { logAuditEvent } from '../middleware/audit.js';

// @desc    Generate PGx Clinical Report
// @route   POST /api/reports/generate
// @access  Private
export const generateReport = async (req, res, next) => {
  try {
    const patientId = req.body.patientId || req.user._id;
    const doctorId = req.user.role === 'DOCTOR' ? req.user._id : undefined;

    const report = await generatePatientPGxReport({
      patientId,
      doctorId,
      title: req.body.title,
      reportType: req.body.reportType,
    });

    await logAuditEvent({
      user: req.user,
      action: 'REPORT_GENERATED',
      resourceType: 'Report',
      resourceId: report._id,
      req,
    });

    const populatedReport = await Report.findById(report._id)
      .populate('patient', 'name email phone')
      .populate('signedByDoctor', 'name email')
      .populate('vcfAnalysis');

    res.status(201).json({
      success: true,
      message: 'PGx Clinical Report successfully compiled.',
      data: populatedReport,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reports (Patient sees own, Doctor sees assigned/all, Admin sees all)
// @route   GET /api/reports
// @access  Private
export const getReports = async (req, res, next) => {
  try {
    const query = req.user.role === 'PATIENT' ? { patient: req.user._id } : {};
    const reports = await Report.find(query)
      .populate('patient', 'name email')
      .populate('signedByDoctor', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: reports.length, data: reports });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single report by ID
// @route   GET /api/reports/:id
// @access  Private
export const getReportById = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('patient', 'name email phone')
      .populate('signedByDoctor', 'name email')
      .populate('vcfAnalysis');

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    res.json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
};
