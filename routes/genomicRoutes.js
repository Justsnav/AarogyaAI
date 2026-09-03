import express from 'express';
import multer from 'multer';
import { uploadVcf, getMyGenomicProfile, getPharmacogenes } from '../controllers/genomicController.js';
import { protect } from '../middleware/auth.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB max
});

const router = express.Router();

// Optional auth wrapper: allows guests/demo usage while linking to user if JWT provided
const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

router.post('/upload-vcf', upload.single('vcfFile'), optionalAuth, uploadVcf);
router.get('/my-profile', protect, getMyGenomicProfile);
router.get('/pharmacogenes', getPharmacogenes);

export default router;
