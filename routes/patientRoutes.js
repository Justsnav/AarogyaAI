import express from 'express';
import {
  getMyPatientProfile,
  updatePatientProfile,
  getMyPrescriptions,
  getMyOrders,
  getMySafetyHistory,
  getPatientById,
} from '../controllers/patientController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';

const router = express.Router();

router.use(protect);

router.get('/profile', getMyPatientProfile);
router.put('/profile', updatePatientProfile);
router.get('/prescriptions', getMyPrescriptions);
router.get('/orders', getMyOrders);
router.get('/safety-history', getMySafetyHistory);
router.get('/:id', authorize('DOCTOR', 'ADMIN'), getPatientById);

export default router;
