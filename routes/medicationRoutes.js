import express from 'express';
import { getMedications, getMedicationById, createMedication } from '../controllers/medicationController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';

const router = express.Router();

router.get('/', getMedications);
router.get('/:id', getMedicationById);
router.post('/', protect, authorize('ADMIN'), createMedication);

export default router;
