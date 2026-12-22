// Updates price and pack details of existing medicines only. Unlike seed.js, it does not touch users or profiles.
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Medication from '../models/Medication.js';
import { MEDICATIONS } from '../data/medications.js';

dotenv.config();

try {
  await mongoose.connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 8000 });
  for (const { name, price, packSize, dosageForm, standardStrength } of MEDICATIONS) {
    const before = await Medication.findOneAndUpdate({ name }, { price, packSize, dosageForm, standardStrength });
    console.log(before ? `${name}: ${before.price} -> ₹${price} (${packSize})` : `${name}: not in database, skipped`);
  }
} catch (err) {
  console.error('Price update failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
