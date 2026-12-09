import express from 'express';
import { predictAdr, predictDose, getModelInfo } from '../controllers/mlController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

router.post('/predict-adr', optionalAuth, predictAdr);
router.post('/predict-dose', optionalAuth, predictDose);
router.get('/metrics', getModelInfo);

export default router;
