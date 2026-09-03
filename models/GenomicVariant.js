import mongoose from 'mongoose';

const GenomicVariantSchema = new mongoose.Schema({
  vcfAnalysis: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'VCFAnalysis',
    required: true,
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  gene: {
    type: String,
    required: true,
    index: true,
  },
  starAllele: {
    type: String,
  },
  rsId: {
    type: String,
    index: true,
  },
  chromosome: {
    type: String,
  },
  position: {
    type: Number,
  },
  refAllele: {
    type: String,
  },
  altAllele: {
    type: String,
  },
  zygosity: {
    type: String,
    enum: ['Heterozygous', 'Homozygous Alternate', 'Homozygous Reference', 'Unknown'],
    default: 'Heterozygous',
  },
  functionalImpact: {
    type: String,
    default: 'Altered enzyme activity',
  },
}, {
  timestamps: true,
});

export default mongoose.models.GenomicVariant || mongoose.model('GenomicVariant', GenomicVariantSchema);
