import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

let aiClient = null;

try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== 'dummy_key_to_prevent_crash') {
    aiClient = new GoogleGenAI({ apiKey });
  }
} catch (error) {
  console.warn('⚠️ GoogleGenAI client initialization warning:', error.message);
}

/**
 * Evaluates pharmacogenomic safety using Google Gemini 2.5 Flash
 */
export async function evaluateGeminiSafety({ genotype, requestedMedication, additionalContext = '' }) {
  if (!aiClient) {
    return null; // Fallback to deterministic CPIC rule engine
  }

  const prompt = `
    A patient with the following genotype profile is attempting to purchase/take a medication.
    Genotype Profile: ${genotype}
    Requested Medication: ${requestedMedication}
    ${additionalContext ? `Additional Clinical Context: ${additionalContext}` : ''}

    Evaluate the pharmacogenomic safety of this combination according to CPIC and PharmGKB clinical guidelines. 
    Provide a biologically accurate assessment of whether this drug is safe to use given their genotype.
    Determine the risk level ('Low', 'Medium', 'High', 'Critical') and recommend a clinical medical specialist if the purchase or prescription should not proceed or requires careful monitoring.
  `;

  try {
    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            allowPurchase: {
              type: Type.BOOLEAN,
              description: 'True if the medication is safe for this genotype, false otherwise.',
            },
            riskLevel: {
              type: Type.STRING,
              enum: ['Low', 'Medium', 'High', 'Critical'],
              description: 'The level of risk associated with this drug-gene interaction.',
            },
            antiGravityReason: {
              type: Type.STRING,
              description: 'Clear biological explanation of the drug-gene conflict context or safety confirmation.',
            },
            recommendedSpecialist: {
              type: Type.STRING,
              description: "Type of medical doctor to consult, e.g., 'Cardiologist', 'Pharmacogeneticist', 'General Practitioner'.",
            },
            alternativeMedications: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of safer alternative medications for this indication given the genotype.',
            },
          },
          required: ['allowPurchase', 'riskLevel', 'antiGravityReason', 'recommendedSpecialist'],
        },
      },
    });

    if (response?.text) {
      return JSON.parse(response.text);
    }
    return null;
  } catch (error) {
    console.error('Gemini Safety Evaluation API Error:', error.message);
    return null; // Graceful fallback
  }
}
