import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useMedicationSafety } from '../../hooks/useMedicationSafety';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { parseGenotype } from '../../utils/genomics';
import { formatINR } from '../../utils/currency';
import { getCategory } from '../../utils/categories';
import { Button } from '../common/Button';
import { DosageFormIcon } from '../common/DosageFormIcon';
import { SafetyInterceptModal } from '../common/SafetyInterceptModal';
import { QuantityStepper } from './QuantityStepper';

export const MedicineGrid = ({ medicines }) => {
  const { profile } = useAuth();
  const { items, addItem } = useCart();
  const { showToast } = useToast();
  const { checkingSafety, safetyResult, interceptModalOpen, evaluateMedication, closeInterceptModal } = useMedicationSafety();
  const [checkingId, setCheckingId] = useState(null);
  const navigate = useNavigate();

  const handleAdd = async (med) => {
    const genotype = profile?.genotypeSummary;
    if (parseGenotype(genotype).length === 0 || /no genomic profile/i.test(genotype)) {
      addItem(med);
      showToast(`${med.name} added to cart without a gene check. Upload your DNA file to turn checks on.`, 'warning');
      return;
    }
    setCheckingId(med._id);
    try {
      const result = await evaluateMedication({ genotype, requestedMedication: med.name });
      if (result.allowPurchase) addItem(med);
    } catch {
      // useMedicationSafety has already shown the error
    } finally {
      setCheckingId(null);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {medicines.map((med) => (
          <article key={med._id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex h-28 items-center justify-center rounded-lg bg-slate-100">
              <DosageFormIcon form={med.dosageForm} className="h-20 w-20" />
            </div>
            <h3 className="mt-4 text-lg font-semibold leading-snug text-slate-900">
              {med.name} {med.standardStrength}
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">{med.packSize || med.dosageForm}</p>
            <p className="mt-2 text-sm text-slate-600">
              {getCategory(med.category).label}
              {med.rxRequired && ', prescription needed'}
            </p>
            {med.primaryGenes?.length > 0 && (
              <p className="mt-1 text-sm text-teal-800">Gene check: {med.primaryGenes.join(', ')}</p>
            )}
            <div className="mt-auto flex min-h-[3.75rem] items-end justify-between gap-2 pt-4">
              <p className="pb-1.5 text-xl font-bold tabular-nums text-slate-900">{formatINR(med.price)}</p>
              {items.some((i) => i.id === med._id) ? (
                <QuantityStepper id={med._id} name={med.name} />
              ) : (
                <Button loading={checkingId === med._id} disabled={checkingSafety} onClick={() => handleAdd(med)}>
                  {checkingId === med._id ? 'Checking' : 'Add'}
                </Button>
              )}
            </div>
          </article>
        ))}
      </div>

      <SafetyInterceptModal
        isOpen={interceptModalOpen}
        onClose={closeInterceptModal}
        data={safetyResult}
        onBookSpecialist={(specialist) => navigate(`/appointments?specialist=${encodeURIComponent(specialist)}`)}
      />
    </>
  );
};
