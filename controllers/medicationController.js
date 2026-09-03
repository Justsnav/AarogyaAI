import Medication from '../models/Medication.js';
import DrugGeneInteraction from '../models/DrugGeneInteraction.js';

export const DEFAULT_MEDICATIONS = [
  {
    name: 'Clopidogrel',
    genericName: 'Clopidogrel Bisulfate',
    category: 'Cardiology',
    description: 'Antiplatelet medication used to reduce the risk of heart disease and stroke. Bioactivated primarily by CYP2C19.',
    price: 24.99,
    dosageForm: 'Tablet',
    standardStrength: '75mg',
    primaryGenes: ['CYP2C19'],
    rxRequired: true,
    isActive: true,
  },
  {
    name: 'Codeine',
    genericName: 'Codeine Phosphate',
    category: 'Pain Management',
    description: 'Opioid prodrug metabolized by CYP2D6 into active morphine for moderate-to-severe pain relief.',
    price: 15.50,
    dosageForm: 'Tablet',
    standardStrength: '30mg',
    primaryGenes: ['CYP2D6'],
    rxRequired: true,
    isActive: true,
  },
  {
    name: 'Simvastatin',
    genericName: 'Simvastatin',
    category: 'Cardiology',
    description: 'Lipid-lowering HMG-CoA reductase inhibitor. Hepatic uptake mediated by the SLCO1B1 transporter.',
    price: 32.00,
    dosageForm: 'Tablet',
    standardStrength: '20mg',
    primaryGenes: ['SLCO1B1'],
    rxRequired: true,
    isActive: true,
  },
  {
    name: 'Warfarin',
    genericName: 'Warfarin Sodium',
    category: 'Cardiology',
    description: 'Vitamin K antagonist anticoagulant for prevention of thrombosis and embolism, regulated by CYP2C9 and VKORC1.',
    price: 18.50,
    dosageForm: 'Tablet',
    standardStrength: '5mg',
    primaryGenes: ['CYP2C9', 'VKORC1'],
    rxRequired: true,
    isActive: true,
  },
  {
    name: 'Azathioprine',
    genericName: 'Azathioprine',
    category: 'Immunology',
    description: 'Immunosuppressive thiopurine prodrug used in autoimmune conditions and organ transplants, metabolized by TPMT.',
    price: 45.00,
    dosageForm: 'Tablet',
    standardStrength: '50mg',
    primaryGenes: ['TPMT'],
    rxRequired: true,
    isActive: true,
  },
  {
    name: 'Fluorouracil',
    genericName: '5-Fluorouracil (5-FU)',
    category: 'Oncology',
    description: 'Antimetabolite chemotherapy drug degraded and cleared primarily by the DPYD enzyme.',
    price: 120.00,
    dosageForm: 'Injection',
    standardStrength: '500mg/10mL',
    primaryGenes: ['DPYD'],
    rxRequired: true,
    isActive: true,
  },
  {
    name: 'Omeprazole',
    genericName: 'Omeprazole Magnesium',
    category: 'Gastroenterology',
    description: 'Proton pump inhibitor used in the treatment of gastroesophageal reflux disease (GERD) and peptic ulcers.',
    price: 22.00,
    dosageForm: 'Capsule',
    standardStrength: '20mg',
    primaryGenes: ['CYP2C19'],
    rxRequired: false,
    isActive: true,
  },
  {
    name: 'Aspirin',
    genericName: 'Acetylsalicylic Acid',
    category: 'Cardiology',
    description: 'Medication used to reduce pain, fever, or inflammation and to prevent cardiovascular events.',
    price: 8.99,
    dosageForm: 'Tablet',
    standardStrength: '81mg',
    primaryGenes: [],
    rxRequired: false,
    isActive: true,
  },
  {
    name: 'Amoxicillin',
    genericName: 'Amoxicillin Trihydrate',
    category: 'Infectious Disease',
    description: 'Broad-spectrum beta-lactam antibiotic used to treat a wide variety of bacterial infections.',
    price: 12.00,
    dosageForm: 'Capsule',
    standardStrength: '500mg',
    primaryGenes: [],
    rxRequired: true,
    isActive: true,
  },
  {
    name: 'Metformin',
    genericName: 'Metformin Hydrochloride',
    category: 'Endocrinology',
    description: 'First-line oral medication for the management of type 2 diabetes mellitus.',
    price: 10.25,
    dosageForm: 'Tablet',
    standardStrength: '500mg',
    primaryGenes: [],
    rxRequired: true,
    isActive: true,
  },
  {
    name: 'Lisinopril',
    genericName: 'Lisinopril',
    category: 'Cardiology',
    description: 'Angiotensin-converting enzyme (ACE) inhibitor used for hypertension, heart failure, and post-myocardial infarction.',
    price: 18.50,
    dosageForm: 'Tablet',
    standardStrength: '10mg',
    primaryGenes: [],
    rxRequired: true,
    isActive: true,
  },
  {
    name: 'Levothyroxine',
    genericName: 'Levothyroxine Sodium',
    category: 'Endocrinology',
    description: 'Synthetic thyroid hormone replacement for the treatment of hypothyroidism.',
    price: 14.99,
    dosageForm: 'Tablet',
    standardStrength: '50mcg',
    primaryGenes: [],
    rxRequired: true,
    isActive: true,
  },
  {
    name: 'Albuterol',
    genericName: 'Albuterol Sulfate',
    category: 'Pulmonology',
    description: 'Short-acting beta2-adrenergic agonist bronchodilator for rapid relief of bronchospasm in asthma and COPD.',
    price: 28.00,
    dosageForm: 'Inhaler',
    standardStrength: '90mcg/actuation',
    primaryGenes: [],
    rxRequired: true,
    isActive: true,
  },
  {
    name: 'Tramadol',
    genericName: 'Tramadol Hydrochloride',
    category: 'Pain Management',
    description: 'Centrally acting analgesic converted by CYP2D6 into its active O-desmethyltramadol (M1) opioid metabolite.',
    price: 21.00,
    dosageForm: 'Tablet',
    standardStrength: '50mg',
    primaryGenes: ['CYP2D6'],
    rxRequired: true,
    isActive: true,
  },
];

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
