import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Plus, Trash2, ShieldCheck, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { usePrescription } from '../../hooks/usePrescription';
import { useToast } from '../../context/ToastContext';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';

export const RxCreator = () => {
  const [patientId, setPatientId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [medicines, setMedicines] = useState([
    { drugName: 'Clopidogrel', dosage: '75mg', frequency: 'Once daily', durationDays: 30 },
  ]);

  const { createPrescription, loading } = usePrescription();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleAddMedicine = () => {
    setMedicines((prev) => [
      ...prev,
      { drugName: '', dosage: '50mg', frequency: 'Once daily', durationDays: 30 },
    ]);
  };

  const handleRemoveMedicine = (index) => {
    setMedicines((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMedChange = (index, field, value) => {
    setMedicines((prev) => {
      const updated = [...prev];
      updated[index][field] = value;
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!diagnosis || medicines.length === 0) {
      showToast('Diagnosis and at least one medication are required.', 'warning');
      return;
    }

    try {
      await createPrescription({
        patientId: patientId || undefined,
        diagnosis,
        clinicalNotes,
        medicines,
      });
      navigate('/doctor/dashboard');
    } catch (err) {
      console.warn('Prescription generation failed:', err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100">
            <Stethoscope className="w-7 h-7" />
          </div>
          PGx Clinical Prescription Writer
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Generate digital prescriptions. All entered medications undergo automatic genomic safety screening against the patient's VCF profile.
        </p>
      </div>

      <Card className="shadow-lg">
        <CardContent className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Input
                label="Diagnosis"
                required
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="e.g. Post-Percutaneous Coronary Intervention (PCI)"
              />
              <Input
                label="Patient ID / Email (Optional)"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="Leave blank for default patient"
              />
            </div>

            {/* Prescribed Medicines Builder */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
                  Prescribed Medications
                </h4>
                <Button type="button" variant="secondary" size="sm" icon={Plus} onClick={handleAddMedicine}>
                  Add Medication
                </Button>
              </div>

              {medicines.map((med, index) => (
                <div key={index} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3 relative">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-bold text-teal-800">Drug #{index + 1}</span>
                    {medicines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMedicine(index)}
                        className="text-rose-500 hover:text-rose-700 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <Input
                      label="Drug Name"
                      required
                      value={med.drugName}
                      onChange={(e) => handleMedChange(index, 'drugName', e.target.value)}
                      placeholder="e.g. Clopidogrel, Codeine"
                    />
                    <Input
                      label="Dosage Strength"
                      value={med.dosage}
                      onChange={(e) => handleMedChange(index, 'dosage', e.target.value)}
                      placeholder="e.g. 75mg"
                    />
                    <Input
                      label="Frequency"
                      value={med.frequency}
                      onChange={(e) => handleMedChange(index, 'frequency', e.target.value)}
                      placeholder="e.g. Once daily"
                    />
                    <Input
                      label="Duration (Days)"
                      type="number"
                      value={med.durationDays}
                      onChange={(e) => handleMedChange(index, 'durationDays', parseInt(e.target.value, 10))}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Clinical Consultation Notes
              </label>
              <textarea
                rows={3}
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                placeholder="Include dosing rationale or alternative recommendations..."
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full shadow-md"
              icon={CheckCircle2}
            >
              Verify PGx Safety & Issue Digital Prescription
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
