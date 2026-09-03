import mongoose from 'mongoose';

const PrescriptionSchema = new mongoose.Schema({
  prescriptionNumber: {
    type: String,
    required: true,
    unique: true,
    default: () => `RX-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  diagnosis: {
    type: String,
    required: true,
  },
  clinicalNotes: {
    type: String,
  },
  medicines: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PrescriptionMedicine',
  }],
  status: {
    type: String,
    enum: ['Active', 'Dispensed', 'Cancelled', 'Expired', 'PGx Flagged'],
    default: 'Active',
  },
  pgxSafetyVerified: {
    type: Boolean,
    default: false,
  },
  pgxReviewNotes: {
    type: String,
  },
  validUntil: {
    type: Date,
    default: () => new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
  },
}, {
  timestamps: true,
});

export default mongoose.models.Prescription || mongoose.model('Prescription', PrescriptionSchema);
