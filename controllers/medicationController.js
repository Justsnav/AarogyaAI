import Medication from '../models/Medication.js';
import DrugGeneInteraction from '../models/DrugGeneInteraction.js';
import { MEDICATIONS as DEFAULT_MEDICATIONS } from '../data/medications.js';

// @desc    Get all active medications with optional search & category filter
// @route   GET /api/medications
// @access  Public / Authenticated
export const getMedications = async (req, res, next) => {
  try {
    const { category, search } = req.query;

    // Check count and auto-seed if empty
    try {
      const count = await Medication.countDocuments();
      if (count === 0) {
        await Medication.insertMany(DEFAULT_MEDICATIONS);
      }
    } catch (seedErr) {
      console.warn('Auto-seed check notice:', seedErr.message);
    }

    const query = { isActive: true };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { genericName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    let medications = [];
    try {
      medications = await Medication.find(query).sort({ name: 1 });
    } catch (dbErr) {
      console.warn('DB query fallback to default list:', dbErr.message);
    }

    // If still empty (e.g. during initial DB connection), filter from DEFAULT_MEDICATIONS
    if (!medications || medications.length === 0) {
      let filtered = DEFAULT_MEDICATIONS;
      if (category && category !== 'All') {
        filtered = filtered.filter(m => m.category === category);
      }
      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(m =>
          m.name.toLowerCase().includes(s) ||
          m.genericName.toLowerCase().includes(s) ||
          m.description.toLowerCase().includes(s)
        );
      }
      medications = filtered;
    }

    res.json({ success: true, count: medications.length, data: medications });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single medication by ID or name
// @route   GET /api/medications/:id
// @access  Public / Authenticated
export const getMedicationById = async (req, res, next) => {
  try {
    let medication = null;
    try {
      medication = await Medication.findById(req.params.id);
    } catch (err) {
      // If not valid ObjectId, lookup by name
      medication = await Medication.findOne({ name: { $regex: new RegExp(`^${req.params.id}$`, 'i') } });
    }

    if (!medication) {
      medication = DEFAULT_MEDICATIONS.find(m =>
        m.name.toLowerCase() === req.params.id.toLowerCase()
      );
    }

    if (!medication) {
      return res.status(404).json({ success: false, message: 'Medication not found' });
    }

    const interactions = await DrugGeneInteraction.find({
      drugName: { $regex: new RegExp(`^${medication.name}$`, 'i') },
    }).catch(() => []);

    res.json({
      success: true,
      data: {
        medication,
        interactions,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new medication (Admin only)
// @route   POST /api/medications
// @access  Private (ADMIN)
export const createMedication = async (req, res, next) => {
  try {
    const medication = await Medication.create(req.body);
    res.status(201).json({ success: true, data: medication });
  } catch (error) {
    next(error);
  }
};
