import mongoose from 'mongoose';

const DrugGeneInteractionSchema = new mongoose.Schema({
  medication: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medication',
  },
  drugName: {
    type: String,
    required: true,
    index: true,
  },
  gene: {
    type: String,
    required: true,
    uppercase: true,
    index: true,
  },
  phenotype: {
    type: String,
    required: true, // e.g. "Poor Metabolizer", "Ultrarapid Metabolizer", "Intermediate Metabolizer"
    index: true,
  },
  riskLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    required: true,
    default: 'Low',
  },
  allowPurchase: {
    type: Boolean,
    required: true,
    default: true,
  },
  cpicGuidelineLevel: {
    type: String,
    enum: ['Level A', 'Level B', 'Level C', 'Level D'],
    default: 'Level A',
  },
  clinicalImplication: {
    type: String,
    required: true,
  },
  dosingRecommendation: {
    type: String,
    required: true,
  },
  alternativeMedications: [{
    type: String,
  }],
  recommendedSpecialist: {
    type: String,
    default: 'Pharmacogeneticist',
  },
  evidenceUrl: {
    type: String,
  },
}, {
  timestamps: true,
});

export default mongoose.models.DrugGeneInteraction || mongoose.model('DrugGeneInteraction', DrugGeneInteractionSchema);
