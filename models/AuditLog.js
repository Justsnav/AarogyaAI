import mongoose from 'mongoose';

const AuditLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  userEmail: {
    type: String,
  },
  userRole: {
    type: String,
    enum: ['PATIENT', 'DOCTOR', 'ADMIN', 'SYSTEM'],
    default: 'SYSTEM',
  },
  action: {
    type: String,
    required: true, // e.g. "VCF_UPLOAD", "SAFETY_CHECK", "PRESCRIPTION_CREATED", "ORDER_PLACED", "LOGIN", "GENOMIC_EXPORT"
    index: true,
  },
  resourceType: {
    type: String, // e.g. "VCFAnalysis", "Prescription", "Order", "User"
  },
  resourceId: {
    type: String,
  },
  ipAddress: {
    type: String,
  },
  userAgent: {
    type: String,
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILURE', 'WARNING', 'SECURITY_BLOCK'],
    default: 'SUCCESS',
  },
}, {
  timestamps: true,
});

export default mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);
