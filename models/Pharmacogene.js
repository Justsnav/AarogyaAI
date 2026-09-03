import mongoose from 'mongoose';

const PharmacogeneSchema = new mongoose.Schema({
  symbol: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
  },
  chromosome: {
    type: String,
  },
  functionCategory: {
    type: String,
    enum: ['Phase I Enzyme', 'Phase II Enzyme', 'Transporter', 'Target Receptor', 'Immune Complex', 'Other'],
    default: 'Phase I Enzyme',
  },
  description: {
    type: String,
  },
  commonAlleles: [{
    allele: String,
    functionStatus: String, // e.g. Normal Function, Decreased Function, No Function, Increased Function
    activityScore: Number,
  }],
  clinicalSignificance: {
    type: String,
  },
}, {
  timestamps: true,
});

export default mongoose.models.Pharmacogene || mongoose.model('Pharmacogene', PharmacogeneSchema);
