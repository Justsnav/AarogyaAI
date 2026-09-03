import mongoose from 'mongoose';

const DoctorProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  specialization: {
    type: String,
    required: [true, 'Please provide doctor specialization'],
    default: 'General Pharmacogenomics',
  },
  licenseNumber: {
    type: String,
    required: [true, 'Please provide medical license number'],
  },
  hospitalAffiliation: {
    type: String,
    default: 'Aarogya Health Network',
  },
  department: {
    type: String,
    default: 'Clinical Genetics & Pharmacology',
  },
  experienceYears: {
    type: Number,
    default: 5,
  },
  consultationFee: {
    type: Number,
    default: 50,
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  availableDays: [{
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  }],
  timeSlots: [{
    startTime: String,
    endTime: String,
  }],
}, {
  timestamps: true,
});

export default mongoose.models.DoctorProfile || mongoose.model('DoctorProfile', DoctorProfileSchema);
