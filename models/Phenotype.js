import mongoose from 'mongoose';

const PhenotypeSchema = new mongoose.Schema({
  gene: {
    type: String,
    required: true,
    uppercase: true,
  },
  phenotypeName: {
    type: String,
    required: true, // e.g. "Poor Metabolizer", "Intermediate Metabolizer", "Normal Metabolizer", "Rapid Metabolizer", "Ultrarapid Metabolizer"
  },
  code: {
    type: String, // e.g. "PM", "IM", "NM", "RM", "UM"
  },
  activityScoreRange: {
    min: Number,
    max: Number,
  },
  clinicalDescription: {
    type: String,
  },
  metabolicCapacityPercentage: {
    type: Number, // e.g. 0-20% for PM, 50% for IM, 100% for NM, >150% for UM
  },
}, {
  timestamps: true,
});

export default mongoose.models.Phenotype || mongoose.model('Phenotype', PhenotypeSchema);
