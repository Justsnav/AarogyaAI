import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import PatientProfile from '../models/PatientProfile.js';
import DoctorProfile from '../models/DoctorProfile.js';
import { logAuditEvent } from '../middleware/audit.js';

const generateToken = (id) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be configured before issuing authentication tokens.');
  }
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// @desc    Register a new user (PATIENT, DOCTOR, ADMIN)
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, specialization, licenseNumber } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    const userExists = await User.findOne({ email: cleanEmail });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'An account already exists with this email address.' });
    }

    const assignedRole = (role && ['PATIENT', 'DOCTOR', 'ADMIN'].includes(role.toUpperCase()))
      ? role.toUpperCase()
      : 'PATIENT';

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password,
      role: assignedRole,
      phone: phone || '',
    });

    // Create corresponding profile
    try {
      if (assignedRole === 'PATIENT') {
        await PatientProfile.create({ user: user._id });
      } else if (assignedRole === 'DOCTOR') {
        await DoctorProfile.create({
          user: user._id,
          specialization: specialization || 'Clinical Pharmacogeneticist',
          licenseNumber: licenseNumber || `MED-${Math.floor(100000 + Math.random() * 900000)}`,
        });
      }
    } catch (profErr) {
      console.warn('Profile auto-creation note:', profErr.message);
    }

    const token = generateToken(user._id);

    try {
      await logAuditEvent({
        user,
        action: 'USER_REGISTER',
        resourceType: 'User',
        resourceId: user._id,
        req,
        details: { role: assignedRole },
      });
    } catch (auditErr) {
      console.warn('Audit log notice:', auditErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide an email and password' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    try {
      user.lastLogin = new Date();
      await user.save({ validateBeforeSave: false });
    } catch (saveErr) {
      console.warn('Could not update lastLogin timestamp:', saveErr.message);
    }

    const token = generateToken(user._id);

    // Fetch profile details safely
    let profile = null;
    try {
      if (user.role === 'PATIENT') {
        profile = await PatientProfile.findOne({ user: user._id }).populate('activeVcfAnalysis');
        if (!profile) {
          profile = await PatientProfile.create({ user: user._id });
        }
      } else if (user.role === 'DOCTOR') {
        profile = await DoctorProfile.findOne({ user: user._id });
        if (!profile) {
          profile = await DoctorProfile.create({ user: user._id, licenseNumber: 'MED-DEFAULT' });
        }
      }
    } catch (profileErr) {
      console.warn('Profile lookup note:', profileErr.message);
    }

    try {
      await logAuditEvent({
        user,
        action: 'USER_LOGIN',
        resourceType: 'User',
        resourceId: user._id,
        req,
      });
    } catch (auditErr) {
      console.warn('Audit log notice:', auditErr.message);
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
        },
        profile,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current authenticated user info
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let profile = null;
    try {
      if (user.role === 'PATIENT') {
        profile = await PatientProfile.findOne({ user: user._id }).populate('activeVcfAnalysis');
      } else if (user.role === 'DOCTOR') {
        profile = await DoctorProfile.findOne({ user: user._id });
      }
    } catch (profErr) {
      console.warn('Profile fetch notice in getMe:', profErr.message);
    }

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          createdAt: user.createdAt,
        },
        profile,
      },
    });
  } catch (error) {
    next(error);
  }
};
