import VCFAnalysis from '../models/VCFAnalysis.js';
import GenomicVariant from '../models/GenomicVariant.js';
import PatientProfile from '../models/PatientProfile.js';
import Pharmacogene from '../models/Pharmacogene.js';
import { parseVCF } from '../services/genomic/vcfParser.js';
import { inferDiplotypes } from '../services/genomic/diplotypeEngine.js';
import { logAuditEvent } from '../middleware/audit.js';

// @desc    Upload and analyze VCF file
// @route   POST /api/genomics/upload-vcf
// @access  Public (with fallback) / Private
export const uploadVcf = async (req, res, next) => {
  try {
    let vcfContent = '';
    let fileName = 'genomic_data.vcf';
    let fileSize = 0;

    if (req.file) {
      vcfContent = req.file.buffer.toString('utf-8');
      fileName = req.file.originalname;
      fileSize = req.file.size;
    } else if (req.body.vcfText) {
      vcfContent = req.body.vcfText;
      fileName = req.body.fileName || 'manual_input.vcf';
      fileSize = Buffer.byteLength(vcfContent, 'utf8');
    } else {
      return res.status(400).json({ success: false, message: 'No VCF file or text provided' });
    }

    // 1. Parse VCF
    const parsedData = parseVCF(vcfContent);

    // 2. Infer Diplotypes & Phenotypes
    const { diplotypes, metabolizerProfile } = inferDiplotypes(parsedData.variants);

    const patientId = req.user?._id;

    // 3. Save to MongoDB if authenticated
    let savedAnalysis = null;
    if (patientId) {
      savedAnalysis = await VCFAnalysis.create({
        patient: patientId,
        fileName,
        fileSize,
        status: 'Analyzed',
        variantsCount: parsedData.variantsCount,
        genotypeSummary: parsedData.genotypeSummary,
        clinicalImpactSummary: parsedData.clinicalImpactSummary,
        detectedGenes: parsedData.detectedGenes,
        variants: parsedData.variants,
        diplotypes,
        rawSnippet: vcfContent.substring(0, 1000),
      });

      // Save individual variants for granular querying
      if (parsedData.variants.length > 0) {
        const variantDocs = parsedData.variants.map(v => ({
          vcfAnalysis: savedAnalysis._id,
          patient: patientId,
          gene: v.gene,
          starAllele: v.starAllele,
          rsId: v.rsId,
          chromosome: v.chromosome,
          position: v.position,
          refAllele: v.ref,
          altAllele: v.alt,
          zygosity: v.zygosity,
          functionalImpact: v.impact,
        }));
        await GenomicVariant.insertMany(variantDocs);
      }

      // Update PatientProfile
      await PatientProfile.findOneAndUpdate(
        { user: patientId },
        {
          activeVcfAnalysis: savedAnalysis._id,
          genotypeSummary: parsedData.genotypeSummary,
          metabolizerProfile,
        },
        { upsert: true, new: true }
      );

      await logAuditEvent({
        user: req.user,
        action: 'VCF_UPLOAD_ANALYZED',
        resourceType: 'VCFAnalysis',
        resourceId: savedAnalysis._id,
        req,
        details: { variantsCount: parsedData.variantsCount, detectedGenes: parsedData.detectedGenes },
      });
    }

    // Return structured payload matching both legacy frontend and new standard API
    res.json({
      success: true,
      message: 'VCF file successfully processed and analyzed.',
      profile: {
        genotype: parsedData.genotypeSummary,
        impact: parsedData.clinicalImpactSummary,
      },
      data: {
        analysisId: savedAnalysis?._id,
        genotypeSummary: parsedData.genotypeSummary,
        clinicalImpactSummary: parsedData.clinicalImpactSummary,
        variantsCount: parsedData.variantsCount,
        detectedGenes: parsedData.detectedGenes,
        variants: parsedData.variants,
        diplotypes,
        metabolizerProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get latest genomic profile of current user
// @route   GET /api/genomics/my-profile
// @access  Private
export const getMyGenomicProfile = async (req, res, next) => {
  try {
    const analysis = await VCFAnalysis.findOne({ patient: req.user._id }).sort({ createdAt: -1 });

    if (!analysis) {
      return res.json({
        success: true,
        data: null,
        message: 'No genomic data uploaded yet.',
      });
    }

    res.json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reference list of pharmacogenes
// @route   GET /api/genomics/pharmacogenes
// @access  Public / Authenticated
export const getPharmacogenes = async (req, res, next) => {
  try {
    const genes = await Pharmacogene.find().sort({ symbol: 1 });
    res.json({ success: true, count: genes.length, data: genes });
  } catch (error) {
    next(error);
  }
};
