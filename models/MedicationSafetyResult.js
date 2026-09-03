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
    enum: ['CPIC Rule Matrix', 'Gemini AI', 'Hybrid PGx Engine'],
    default: 'Hybrid PGx Engine',
  },
}, {
  timestamps: true,
});

export default mongoose.models.MedicationSafetyResult || mongoose.model('MedicationSafetyResult', MedicationSafetyResultSchema);
