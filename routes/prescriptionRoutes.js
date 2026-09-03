import express from 'express';
import { createPrescription, getPrescriptions, getPrescriptionById } from '../controllers/prescriptionController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('DOCTOR', 'ADMIN'), createPrescription);
router.get('/', getPrescriptions);
router.get('/:id', getPrescriptionById);

export default router;
