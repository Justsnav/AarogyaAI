import Order from '../models/Order.js';
import OrderItem from '../models/OrderItem.js';
import Medication from '../models/Medication.js';
import PatientProfile from '../models/PatientProfile.js';
import { checkMedicationSafety } from '../services/medication/safetyService.js';
import { logAuditEvent } from '../middleware/audit.js';

// @desc    Create new medicine order with pre-checkout PGx safety clearance
// @route   POST /api/orders
// @access  Private (PATIENT)
export const createOrder = async (req, res, next) => {
  try {
    const { items = [], shippingAddress } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in order' });
    }

    const patientProfile = await PatientProfile.findOne({ user: req.user._id });
    const genotype = patientProfile?.genotypeSummary || '';

    // Calculate total and perform pre-flight PGx check on each cart item
    let totalAmount = 0;
    let anyBlockedItem = false;
    let blockedReason = '';

    const order = new Order({
      patient: req.user._id,
      items: [],
      totalAmount: 0,
      shippingAddress: shippingAddress || {},
      status: 'Pending',
    });

    const orderItemDocs = [];

    for (const item of items) {
      const medication = await Medication.findById(item.medicationId || item.id);
      const drugName = medication ? medication.name : (item.name || item.drugName);
      const unitPrice = medication ? medication.price : item.price;
      if (!Number.isFinite(unitPrice)) {
        return res.status(400).json({ success: false, message: `No price available for ${drugName || 'this medicine'}` });
      }
      const quantity = item.quantity || 1;
      const itemTotal = unitPrice * quantity;
      totalAmount += itemTotal;

      let itemCleared = true;
      let safetyCheckResultId = null;

      // Run PGx check if genotype available
      if (genotype && genotype !== 'No genomic profile uploaded yet') {
        const safety = await checkMedicationSafety({
          patientId: req.user._id,
          genotype,
          requestedMedication: drugName,
        });

        safetyCheckResultId = safety.resultId;
        if (!safety.allowPurchase) {
          itemCleared = false;
          anyBlockedItem = true;
          blockedReason = safety.antiGravityReason;
        }
      }

      const orderItem = await OrderItem.create({
        order: order._id,
        medication: medication?._id,
        drugName,
        quantity,
        unitPrice,
        totalPrice: itemTotal,
        pgxSafetyClearance: itemCleared,
        safetyCheckId: safetyCheckResultId,
      });

      orderItemDocs.push(orderItem._id);
    }

    order.items = orderItemDocs;
    order.totalAmount = totalAmount;

    if (anyBlockedItem) {
      order.status = 'Safety Flagged';
      order.safetyStatus = 'Blocked';
    } else {
      order.status = 'Safety Verified';
      order.safetyStatus = 'Passed';
    }

    await order.save();

    await logAuditEvent({
      user: req.user,
      action: 'ORDER_PLACED',
      resourceType: 'Order',
      resourceId: order._id,
      req,
      details: {
        totalAmount,
        anyBlockedItem,
        status: order.status,
      },
      status: anyBlockedItem ? 'SECURITY_BLOCK' : 'SUCCESS',
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('patient', 'name email')
      .populate({
        path: 'items',
        populate: { path: 'medication' },
      });

    if (anyBlockedItem) {
      return res.status(403).json({
        success: false,
        message: 'Order blocked by AarogyaAI Genomic Safety Shield.',
        reason: blockedReason,
        data: populatedOrder,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Order successfully placed and genomic safety verified.',
      data: populatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get orders (Patient sees own, Admin sees all)
// @route   GET /api/orders
// @access  Private
export const getOrders = async (req, res, next) => {
  try {
    const query = req.user.role === 'ADMIN' ? {} : { patient: req.user._id };

    const orders = await Order.find(query)
      .populate('patient', 'name email phone')
      .populate({
        path: 'items',
        populate: { path: 'medication' },
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};
