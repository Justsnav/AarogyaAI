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
  pharmcatStatus: {
    type: String,
    enum: ['NotConfigured', 'Complete', 'Failed'],
    default: 'NotConfigured',
  },
  pharmcatVersion: String,
  pharmcatDataVersion: String,
  pharmcatGeneratedAt: Date,
  pharmcatGenes: [{
    gene: String,
    diplotype: String,
    phenotype: String,
    callSource: String,
    hasUndocumentedVariations: Boolean,
    warnings: [String],
  }],
  pharmcatRecommendations: [{
    drug: String,
    source: String,
    guideline: String,
    guidelineVersion: String,
    guidelineUrl: String,
    classification: String,
    recommendation: String,
    implications: [String],
    alternateDrugAvailable: Boolean,
    dosingInformation: Boolean,
    otherPrescribingGuidance: Boolean,
    lookupKey: [mongoose.Schema.Types.Mixed],
    safetyColor: { type: String, enum: ['red', 'yellow', 'green', 'unknown'], default: 'unknown' },
  }],
  pharmcatError: String,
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
