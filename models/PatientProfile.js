import mongoose from 'mongoose';

const PatientProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  dateOfBirth: {
    type: Date,
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other', 'Prefer not to say'],
    default: 'Prefer not to say',
  },
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'],
    default: 'Unknown',
  },
  allergies: [{
    type: String,
  }],
  chronicConditions: [{
    type: String,
  }],
  currentMedications: [{
    name: String,
    dosage: String,
    frequency: String,
    startDate: Date,
  }],
  primaryDoctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  emergencyContact: {
    name: String,
    relation: String,
    phone: String,
  },
  activeVcfAnalysis: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'VCFAnalysis',
  },
  genotypeSummary: {
    type: String,
    default: 'No genomic profile uploaded yet',
  },
  metabolizerProfile: {
    type: Map,
    of: String, // e.g. { CYP2D6: 'Poor Metabolizer', CYP2C19: 'Intermediate Metabolizer' }
    default: {},
  },
}, {
  timestamps: true,
});

export default mongoose.models.PatientProfile || mongoose.model('PatientProfile', PatientProfileSchema);
