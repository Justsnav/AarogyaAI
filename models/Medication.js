import mongoose from 'mongoose';

const MedicationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide medication name'],
    unique: true,
    trim: true,
  },
  genericName: {
    type: String,
  },
  brandNames: [{
    type: String,
  }],
  category: {
    type: String,
    required: true,
    enum: ['Cardiology', 'Pain Management', 'Oncology', 'Psychiatry', 'Infectious Disease', 'Gastroenterology', 'Endocrinology', 'Pulmonology', 'Immunology', 'General'],
    default: 'General',
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number, // INR, for one pack
    required: true,
    min: 0,
  },
  packSize: {
    type: String, // e.g. 'Strip of 15 tablets'
  },
  dosageForm: {
    type: String,
    enum: ['Tablet', 'Capsule', 'Injection', 'Syrup', 'Inhaler', 'Topical', 'Other'],
    default: 'Tablet',
  },
  standardStrength: {
    type: String,
    default: '75mg',
  },
  primaryGenes: [{
    type: String, // e.g. ['CYP2C19', 'CYP2D6']
  }],
  rxRequired: {
    type: Boolean,
    default: true,
  },
  stock: {
    type: Number,
    default: 100,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

export default mongoose.models.Medication || mongoose.model('Medication', MedicationSchema);
