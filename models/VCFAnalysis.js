import mongoose from 'mongoose';

const VCFAnalysisSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  fileName: {
    type: String,
    required: true,
  },
  fileSize: {
    type: Number,
  },
  genomeAssembly: {
    type: String,
    default: 'GRCh38 / hg38',
  },
  status: {
    type: String,
    enum: ['Uploaded', 'Processing', 'Analyzed', 'Failed'],
    default: 'Uploaded',
  },
  variantsCount: {
    type: Number,
    default: 0,
  },
  genotypeSummary: {
    type: String,
    default: '',
  },
  clinicalImpactSummary: {
    type: String,
    default: '',
  },
  detectedGenes: [{
    type: String,
  }],
  variants: [{
    gene: String,
    starAllele: String,
    rsId: String,
    chromosome: String,
    position: Number,
    ref: String,
    alt: String,
    zygosity: String,
    impact: String,
  }],
  diplotypes: [{
    gene: String,
    diplotype: String,
    phenotype: String,
    activityScore: Number,
    clinicalRecommendation: String,
  }],
  rawSnippet: {
    type: String,
  },
}, {
  timestamps: true,
});

export default mongoose.models.VCFAnalysis || mongoose.model('VCFAnalysis', VCFAnalysisSchema);
