import mongoose from 'mongoose';

const PrescriptionMedicineSchema = new mongoose.Schema({
  prescription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Prescription',
    required: true,
  },
  medication: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medication',
  },
  drugName: {
    type: String,
    required: true,
  },
  dosage: {
    type: String,
    required: true, // e.g. "75mg"
  },
  frequency: {
    type: String,
    required: true, // e.g. "Once daily after food"
  },
  durationDays: {
    type: Number,
    required: true,
    default: 30,
  },
  instructions: {
    type: String,
  },
  pgxStatus: {
    type: String,
    enum: ['Safe', 'Warning', 'Contraindicated', 'Pending Check', 'Unknown'],
    default: 'Pending Check',
  },
  pgxRiskLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical', 'Unassessed'],
    default: 'Unassessed',
  },
  pgxAlertMessage: {
    type: String,
  },
}, {
  timestamps: true,
});

export default mongoose.models.PrescriptionMedicine || mongoose.model('PrescriptionMedicine', PrescriptionMedicineSchema);
