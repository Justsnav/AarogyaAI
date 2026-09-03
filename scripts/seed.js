import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import PatientProfile from '../models/PatientProfile.js';
import DoctorProfile from '../models/DoctorProfile.js';
import Pharmacogene from '../models/Pharmacogene.js';
import Phenotype from '../models/Phenotype.js';
import Diplotype from '../models/Diplotype.js';
import Medication from '../models/Medication.js';
import DrugGeneInteraction from '../models/DrugGeneInteraction.js';
import VCFAnalysis from '../models/VCFAnalysis.js';
import GenomicVariant from '../models/GenomicVariant.js';
import { CPIC_RULES } from '../services/medication/cpicKnowledgeBase.js';

dotenv.config();

export async function seedDatabase() {
  console.log('🌱 Starting Database Seeding...');

  // 1. Seed Pharmacogenes
  const pharmacogenesData = [
    { symbol: 'CYP2C19', name: 'Cytochrome P450 2C19', chromosome: '10q23.33', functionCategory: 'Phase I Enzyme', description: 'Metabolizes ~10% of commonly prescribed drugs including clopidogrel, PPIs, and certain antidepressants.' },
    { symbol: 'CYP2D6', name: 'Cytochrome P450 2D6', chromosome: '22q13.2', functionCategory: 'Phase I Enzyme', description: 'Responsible for metabolism of ~25% of clinical drugs including codeine, tamoxifen, beta-blockers, and antiarrhythmics.' },
    { symbol: 'CYP2C9', name: 'Cytochrome P450 2C9', chromosome: '10q23.33', functionCategory: 'Phase I Enzyme', description: 'Key enzyme clearing narrow-therapeutic-index drugs like warfarin and phenytoin.' },
    { symbol: 'SLCO1B1', name: 'Solute Carrier Organic Anion Transporter 1B1', chromosome: '12p12.1', functionCategory: 'Transporter', description: 'Mediates hepatic uptake of statins (simvastatin, atorvastatin).' },
    { symbol: 'TPMT', name: 'Thiopurine S-Methyltransferase', chromosome: '6p22.3', functionCategory: 'Phase II Enzyme', description: 'Catalyzes S-methylation of thiopurine antimetabolites (azathioprine, 6-mercaptopurine).' },
    { symbol: 'DPYD', name: 'Dihydropyrimidine Dehydrogenase', chromosome: '1p21.3', functionCategory: 'Phase I Enzyme', description: 'Initial and rate-limiting enzyme in fluoropyrimidine catabolism (5-FU, capecitabine).' },
    { symbol: 'VKORC1', name: 'Vitamin K Epoxide Reductase Complex Subunit 1', chromosome: '16p11.2', functionCategory: 'Target Receptor', description: 'Target enzyme inhibited by warfarin anticoagulation therapy.' },
  ];

  for (const gene of pharmacogenesData) {
    await Pharmacogene.findOneAndUpdate({ symbol: gene.symbol }, gene, { upsert: true, new: true });
  }

  // 2. Seed Medications
  const medicationsData = [
    { name: 'Clopidogrel', genericName: 'Clopidogrel Bisulfate', category: 'Cardiology', description: 'Antiplatelet prodrug requiring CYP2C19 bioactivation to prevent arterial thrombosis and ischemic stroke.', price: 24.99, dosageForm: 'Tablet', standardStrength: '75mg', primaryGenes: ['CYP2C19'], rxRequired: true },
    { name: 'Codeine', genericName: 'Codeine Phosphate', category: 'Pain Management', description: 'Opioid prodrug metabolized by CYP2D6 into active morphine for moderate-to-severe pain.', price: 15.50, dosageForm: 'Tablet', standardStrength: '30mg', primaryGenes: ['CYP2D6'], rxRequired: true },
    { name: 'Simvastatin', genericName: 'Simvastatin', category: 'Cardiology', description: 'HMG-CoA reductase inhibitor for dyslipidemia; hepatic uptake mediated by SLCO1B1.', price: 32.00, dosageForm: 'Tablet', standardStrength: '20mg', primaryGenes: ['SLCO1B1'], rxRequired: true },
    { name: 'Warfarin', genericName: 'Warfarin Sodium', category: 'Cardiology', description: 'Vitamin K antagonist oral anticoagulant with tight therapeutic index regulated by CYP2C9 and VKORC1.', price: 18.50, dosageForm: 'Tablet', standardStrength: '5mg', primaryGenes: ['CYP2C9', 'VKORC1'], rxRequired: true },
    { name: 'Azathioprine', genericName: 'Azathioprine', category: 'Immunology', description: 'Immunosuppressive thiopurine prodrug metabolized by TPMT and NUDT15.', price: 45.00, dosageForm: 'Tablet', standardStrength: '50mg', primaryGenes: ['TPMT'], rxRequired: true },
    { name: 'Fluorouracil', genericName: '5-Fluorouracil (5-FU)', category: 'Oncology', description: 'Antimetabolite chemotherapy agent degraded primarily by the DPYD enzyme.', price: 120.00, dosageForm: 'Injection', standardStrength: '500mg/10mL', primaryGenes: ['DPYD'], rxRequired: true },
    { name: 'Omeprazole', genericName: 'Omeprazole Magnesium', category: 'Gastroenterology', description: 'Proton pump inhibitor for gastroesophageal reflux disease and peptic ulcers, cleared by CYP2C19.', price: 22.00, dosageForm: 'Capsule', standardStrength: '20mg', primaryGenes: ['CYP2C19'], rxRequired: false },
    { name: 'Aspirin', genericName: 'Acetylsalicylic Acid', category: 'Cardiology', description: 'Cyclooxygenase inhibitor used for pain, inflammation, and cardioprotection.', price: 8.99, dosageForm: 'Tablet', standardStrength: '81mg', primaryGenes: [], rxRequired: false },
    { name: 'Amoxicillin', genericName: 'Amoxicillin Trihydrate', category: 'Infectious Disease', description: 'Broad-spectrum penicillin antibiotic used for bacterial infections.', price: 12.00, dosageForm: 'Capsule', standardStrength: '500mg', primaryGenes: [], rxRequired: true },
    { name: 'Metformin', genericName: 'Metformin Hydrochloride', category: 'Endocrinology', description: 'First-line biguanide oral antihyperglycemic agent for type 2 diabetes.', price: 10.25, dosageForm: 'Tablet', standardStrength: '500mg', primaryGenes: [], rxRequired: true },
    { name: 'Lisinopril', genericName: 'Lisinopril', category: 'Cardiology', description: 'ACE inhibitor used to treat hypertension and congestive heart failure.', price: 18.50, dosageForm: 'Tablet', standardStrength: '10mg', primaryGenes: [], rxRequired: true },
    { name: 'Levothyroxine', genericName: 'Levothyroxine Sodium', category: 'Endocrinology', description: 'Synthetic thyroid hormone replacement for hypothyroidism.', price: 14.99, dosageForm: 'Tablet', standardStrength: '50mcg', primaryGenes: [], rxRequired: true },
    { name: 'Albuterol', genericName: 'Albuterol Sulfate', category: 'Pulmonology', description: 'Short-acting beta2-adrenergic agonist bronchodilator for asthma relief.', price: 28.00, dosageForm: 'Inhaler', standardStrength: '90mcg/actuation', primaryGenes: [], rxRequired: true },
  ];

  for (const med of medicationsData) {
    await Medication.findOneAndUpdate({ name: med.name }, med, { upsert: true, new: true });
  }

  // 3. Seed CPIC Drug-Gene Interactions
  for (const rule of CPIC_RULES) {
    const medDoc = await Medication.findOne({ name: rule.drugName });
    await DrugGeneInteraction.findOneAndUpdate(
      { drugName: rule.drugName, gene: rule.gene },
      {
        medication: medDoc?._id,
        drugName: rule.drugName,
        gene: rule.gene,
        phenotype: rule.conflicts[0],
        riskLevel: rule.riskLevel,
        allowPurchase: rule.allowPurchase,
        cpicGuidelineLevel: rule.cpicGuidelineLevel,
        clinicalImplication: rule.clinicalImplication,
        dosingRecommendation: rule.dosingRecommendation,
        alternativeMedications: rule.alternativeMedications,
        recommendedSpecialist: rule.recommendedSpecialist,
      },
      { upsert: true, new: true }
    );
  }

  // 4. Seed Standard Users
  // Patient User
  let patientUser = await User.findOne({ email: 'patient@aarogya.ai' });
  if (!patientUser) {
    patientUser = await User.create({
      name: 'Aarav Sharma',
      email: 'patient@aarogya.ai',
      password: 'password123',
      role: 'PATIENT',
      phone: '+91 98765 43210',
    });
  }

  // Doctor User
  let doctorUser = await User.findOne({ email: 'doctor@aarogya.ai' });
  if (!doctorUser) {
    doctorUser = await User.create({
      name: 'Dr. Priya Mukherjee, MD',
      email: 'doctor@aarogya.ai',
      password: 'password123',
      role: 'DOCTOR',
      phone: '+91 98111 22334',
    });
  }

  // Admin User
  let adminUser = await User.findOne({ email: 'admin@aarogya.ai' });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@aarogya.ai',
      password: 'password123',
      role: 'ADMIN',
      phone: '+91 99999 00000',
    });
  }

  // 5. Seed Doctor Profile
  await DoctorProfile.findOneAndUpdate(
    { user: doctorUser._id },
    {
      user: doctorUser._id,
      specialization: 'Cardiovascular Pharmacogenetics & Precision Medicine',
      licenseNumber: 'MCI-884920-IND',
      hospitalAffiliation: 'Apollo Institute of Genomics & Health Sciences',
      department: 'Clinical Genetics & Molecular Medicine',
      experienceYears: 12,
      consultationFee: 75,
      isAvailable: true,
      availableDays: ['Monday', 'Wednesday', 'Thursday', 'Friday'],
    },
    { upsert: true, new: true }
  );

  // 6. Seed Sample VCF Analysis for Patient
  const sampleGenotypeSummary = 'CYP2C19 *2/*2, CYP2D6 *4/*4, SLCO1B1 *5/*5';
  const sampleVcf = await VCFAnalysis.findOneAndUpdate(
    { patient: patientUser._id },
    {
      patient: patientUser._id,
      fileName: 'patient_highrisk_pgx_panel.vcf',
      fileSize: 18450,
      status: 'Analyzed',
      variantsCount: 3,
      genotypeSummary: sampleGenotypeSummary,
      clinicalImpactSummary: 'Detected 3 high-impact loss-of-function variants across CYP2C19, CYP2D6, and SLCO1B1 affecting antiplatelet, opioid, and statin metabolism.',
      detectedGenes: ['CYP2C19', 'CYP2D6', 'SLCO1B1'],
      variants: [
        { gene: 'CYP2C19', starAllele: '*2/*2', rsId: 'rs4244285', chromosome: 'chr10', position: 94781859, ref: 'G', alt: 'A', zygosity: 'Homozygous Alternate', impact: 'Loss of function splice defect' },
        { gene: 'CYP2D6', starAllele: '*4/*4', rsId: 'rs3892097', chromosome: 'chr22', position: 42128945, ref: 'C', alt: 'T', zygosity: 'Homozygous Alternate', impact: 'Splicing defect leading to nonfunctional enzyme' },
        { gene: 'SLCO1B1', starAllele: '*5/*5', rsId: 'rs4149056', chromosome: 'chr12', position: 21178615, ref: 'T', alt: 'C', zygosity: 'Homozygous Alternate', impact: 'Substantial decrease in hepatic uptake transport' },
      ],
      diplotypes: [
        { gene: 'CYP2C19', diplotype: '*2/*2', phenotype: 'Poor Metabolizer', activityScore: 0.0, clinicalRecommendation: 'Clopidogrel is contraindicated. High risk of cardiovascular events.' },
        { gene: 'CYP2D6', diplotype: '*4/*4', phenotype: 'Poor Metabolizer', activityScore: 0.0, clinicalRecommendation: 'Codeine and tramadol lack efficacy. Use non-CYP2D6 analgesics.' },
        { gene: 'SLCO1B1', diplotype: '*5/*5', phenotype: 'Poor Function', activityScore: 0.0, clinicalRecommendation: 'High risk of simvastatin-induced myopathy. Switch to rosuvastatin.' },
      ],
    },
    { upsert: true, new: true }
  );

  // Seed Patient Profile with linked VCF
  await PatientProfile.findOneAndUpdate(
    { user: patientUser._id },
    {
      user: patientUser._id,
      dateOfBirth: new Date('1994-06-15'),
      gender: 'Male',
      bloodGroup: 'B+',
      allergies: ['Penicillin', 'Sulfa drugs'],
      chronicConditions: ['Hypertension', 'Dyslipidemia'],
      primaryDoctor: doctorUser._id,
      activeVcfAnalysis: sampleVcf._id,
      genotypeSummary: sampleGenotypeSummary,
      metabolizerProfile: {
        CYP2C19: 'Poor Metabolizer',
        CYP2D6: 'Poor Metabolizer',
        SLCO1B1: 'Poor Function',
      },
    },
    { upsert: true, new: true }
  );

  console.log('✅ Database seeding finished successfully!');
}

// Auto-run if executed directly via CLI
if (process.argv[1]?.includes('seed.js')) {
  mongoose.connect(process.env.MONGO_URL)
    .then(() => seedDatabase())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seeder Error:', err);
      process.exit(1);
    });
}
