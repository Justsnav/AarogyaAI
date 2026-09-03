import express from 'express';
import { evaluateSafety, getSafetyHistory } from '../controllers/safetyController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

router.post('/check', optionalAuth, evaluateSafety);
router.get('/history', protect, getSafetyHistory);

export default router;
