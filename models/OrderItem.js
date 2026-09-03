import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
  },
  medication: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medication',
  },
  drugName: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    default: 1,
    min: 1,
  },
  unitPrice: {
    type: Number,
    required: true,
  },
  totalPrice: {
    type: Number,
    required: true,
  },
  pgxSafetyClearance: {
    type: Boolean,
    default: true,
  },
  safetyCheckId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MedicationSafetyResult',
  },
}, {
  timestamps: true,
});

export default mongoose.models.OrderItem || mongoose.model('OrderItem', OrderItemSchema);
