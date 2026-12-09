import mongoose from 'mongoose';

const MedicationSafetyResultSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  requestedMedication: {
    type: String,
    required: true,
  },
  genotypeInput: {
    type: String,
    required: true,
  },
  allowPurchase: {
    type: Boolean,
    required: true,
  },
  riskLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    required: true,
  },
  safetyColor: {
    type: String,
    enum: ['red', 'yellow', 'green', 'unknown'],
    default: 'unknown',
  },
  antiGravityReason: {
    type: String,
    required: true,
  },
  recommendedSpecialist: {
    type: String,
    default: 'Pharmacogeneticist',
  },
  cpicGuidelineApplied: {
    type: String,
  },
  alternativeMedications: [{
    type: String,
  }],
  evaluationEngine: {
    type: String,
    enum: ['CPIC Rule Matrix', 'Gemini AI', 'Hybrid PGx Engine', 'PharmCAT'],
    default: 'Hybrid PGx Engine',
  },
}, {
  timestamps: true,
});

export default mongoose.models.MedicationSafetyResult || mongoose.model('MedicationSafetyResult', MedicationSafetyResultSchema);
