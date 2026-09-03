import express from 'express';
import {
  getMyDoctorProfile,
  updateDoctorProfile,
  getDoctorsList,
  getDoctorDashboard,
} from '../controllers/doctorController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';

const router = express.Router();

router.get('/public-list', getDoctorsList);

router.use(protect);
router.get('/profile', authorize('DOCTOR'), getMyDoctorProfile);
router.put('/profile', authorize('DOCTOR'), updateDoctorProfile);
router.get('/dashboard', authorize('DOCTOR', 'ADMIN'), getDoctorDashboard);
router.get('/', getDoctorsList);

export default router;
