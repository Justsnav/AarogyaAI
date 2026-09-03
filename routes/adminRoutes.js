import express from 'express';
import {
  getAdminStats,
  getUsersList,
  updateUserStatus,
  getAuditLogs,
  triggerSeed,
} from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';

const router = express.Router();

router.use(protect);
router.use(authorize('ADMIN'));

router.get('/stats', getAdminStats);
router.get('/users', getUsersList);
router.put('/users/:id', updateUserStatus);
router.get('/audit-logs', getAuditLogs);
router.post('/seed', triggerSeed);

export default router;
