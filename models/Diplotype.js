import mongoose from 'mongoose';

const DiplotypeSchema = new mongoose.Schema({
  gene: {
    type: String,
    required: true,
    uppercase: true,
    index: true,
  },
  diplotypeName: {
    type: String,
    required: true, // e.g. "*1/*2", "*2/*2", "*1/*4"
  },
  allele1: {
    type: String,
    required: true,
  },
  allele2: {
    type: String,
    required: true,
  },
  activityScore: {
    type: Number,
  },
  phenotype: {
    type: String,
    required: true, // e.g. "Poor Metabolizer", "Intermediate Metabolizer", "Normal Metabolizer", "Ultrarapid Metabolizer"
    index: true,
  },
  guidelineSource: {
    type: String,
    default: 'CPIC / PharmGKB',
  },
  consultationNote: {
    type: String,
  },
}, {
  timestamps: true,
});

export default mongoose.models.Diplotype || mongoose.model('Diplotype', DiplotypeSchema);
