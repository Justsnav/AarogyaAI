import express from 'express';
import multer from 'multer';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

// Initialize Google Gen AI Client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || 'dummy_key_to_prevent_crash' });

// Set up Multer for handling file uploads (memory storage)
const upload = multer({ storage: multer.memoryStorage() });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Simple VCF Parser function to extract Genotype/Impact
function parseVCF(vcfContent) {
  const lines = vcfContent.split('\n');
  const variants = [];

  for (const line of lines) {
    if (line.trim() === '' || line.startsWith('#')) continue;
    
    const parts = line.split('\t');
    if (parts.length < 8) continue;

    const infoField = parts[7];
    const infoParts = infoField.split(';');
    
    let gene = null;
    let star = null;

    for (const info of infoParts) {
      if (info.startsWith('GENE=')) gene = info.split('=')[1];
      if (info.startsWith('STAR=')) star = info.split('=')[1];
    }

    if (gene && star) {
      variants.push(`${gene} ${star}`);
    }
  }

  if (variants.length === 0) {
    return {
      genotype: "Unknown",
      impact: "No significant variants detected in the uploaded file."
    };
  }

  return {
    genotype: variants.join(', '),
    impact: `Detected ${variants.length} variant(s) impacting drug metabolism.`
  };
}

// POST endpoint to handle VCF upload
app.post('/api/upload-vcf', upload.single('vcfFile'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const vcfContent = req.file.buffer.toString('utf-8');
    const profile = parseVCF(vcfContent);

    res.json({
      success: true,
      profile: profile
    });
  } catch (error) {
    console.error('Error processing VCF:', error);
    res.status(500).json({ success: false, error: 'Failed to process VCF file' });
  }
});

// POST endpoint to check safety using Gemini
app.post('/api/check-safety', async (req, res) => {
  const { genotype, requestedMedication } = req.body;

  if (!genotype || !requestedMedication) {
    return res.status(400).json({ error: 'Genotype and requestedMedication are required.' });
  }

  const prompt = `
    A patient with the following genotype profile is attempting to purchase a medication.
    Genotype: ${genotype}
    Requested Medication: ${requestedMedication}

    Evaluate the pharmacogenomic safety of this combination. 
    Provide a biologically accurate assessment of whether this drug is safe to use given their genotype.
    Determine the risk level and recommend a specialist if the purchase should not proceed.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            allowPurchase: { 
              type: Type.BOOLEAN,
              description: "True if the medication is safe for this genotype, false otherwise."
            },
            riskLevel: { 
              type: Type.STRING,
              enum: ["Low", "Medium", "High", "Critical"],
              description: "The level of risk associated with this drug-gene interaction."
            },
            antiGravityReason: { 
              type: Type.STRING,
              description: "Clear biological explanation of the drug-gene conflict context or safety confirmation."
            },
            recommendedSpecialist: { 
              type: Type.STRING,
              description: "Type of medical doctor to consult, e.g., 'Cardiologist', 'Pharmacogeneticist', 'General Practitioner'."
            }
          },
          required: ['allowPurchase', 'riskLevel', 'antiGravityReason', 'recommendedSpecialist']
        }
      }
    });

    const result = JSON.parse(response.text);
    res.json(result);

  } catch (error) {
    console.error('Error calling Gemini API:', error);
    res.status(500).json({ error: 'Failed to evaluate medication safety.' });
  }
});

app.listen(port, () => {
  console.log(`Pharmacogenomics Smart Pharmacy running on http://localhost:${port}`);
});
