import mongoose from 'mongoose';

const ReportSchema = new mongoose.Schema({
  reportNumber: {
    type: String,
    required: true,
    unique: true,
    default: () => `RPT-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  title: {
    type: String,
    required: true,
    default: 'Comprehensive Pharmacogenomics Clinical Report',
  },
  reportType: {
    type: String,
    enum: ['Genomic Profile Summary', 'Drug-Gene Interaction Panel', 'Comprehensive PGx Consultation', 'Prescription Safety Clearance'],
    default: 'Comprehensive PGx Consultation',
  },
  vcfAnalysis: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'VCFAnalysis',
  },
  executiveSummary: {
    type: String,
    required: true,
  },
  metabolizerStatusTable: [{
    gene: String,
    diplotype: String,
    phenotype: String,
    implication: String,
  }],
  actionableDrugAlerts: [{
    drug: String,
    gene: String,
    risk: String,
    recommendation: String,
    alternatives: [String],
  }],
  safeMedicationRecommendations: [{
    category: String,
    safeDrugs: [String],
    notes: String,
  }],
  doctorReviewNotes: {
    type: String,
  },
  isSignedOff: {
    type: Boolean,
    default: false,
  },
  signedByDoctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  signedAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

export default mongoose.models.Report || mongoose.model('Report', ReportSchema);
