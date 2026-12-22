import { Bug, Droplets, HeartPulse, Pill, Ribbon, ShieldPlus, Wind, Zap } from 'lucide-react';
import { StomachIcon } from '../components/common/StomachIcon';

// Everyday names for the medical categories stored in the database
export const CATEGORIES = [
  { id: 'Cardiology', label: 'Heart care', icon: HeartPulse },
  { id: 'Endocrinology', label: 'Diabetes and thyroid', icon: Droplets },
  { id: 'Pain Management', label: 'Pain relief', icon: Zap },
  { id: 'Gastroenterology', label: 'Stomach care', icon: StomachIcon },
  { id: 'Pulmonology', label: 'Breathing', icon: Wind },
  { id: 'Infectious Disease', label: 'Infections', icon: Bug },
  { id: 'Immunology', label: 'Immunity', icon: ShieldPlus },
  { id: 'Oncology', label: 'Cancer care', icon: Ribbon },
];

export const getCategory = (id) => CATEGORIES.find((c) => c.id === id) || { id, label: id, icon: Pill };
