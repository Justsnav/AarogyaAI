import { useState } from 'react';
import { medicationService } from '../services/medicationService';
import { useToast } from '../context/ToastContext';

export const useMedicationSafety = () => {
  const [checkingSafety, setCheckingSafety] = useState(false);
  const [safetyResult, setSafetyResult] = useState(null);
  const [interceptModalOpen, setInterceptModalOpen] = useState(false);
  const { showToast } = useToast();

  const evaluateMedication = async ({ genotype, requestedMedication }) => {
    setCheckingSafety(true);
    try {
      const res = await medicationService.checkSafety({
        genotype,
        requestedMedication,
      });

      const result = res.data || res;
      setSafetyResult(result);

      if (result.safetyColor === 'green' && result.allowPurchase) {
        showToast(`${requestedMedication} has a green PGx guideline result.`, 'success');
      } else if (result.allowPurchase) {
        showToast(`${requestedMedication} has no green PGx clearance; the order request will continue without a pharmacogenomic recommendation.`, 'warning');
      } else {
        setInterceptModalOpen(true);
      }

      return result;
    } catch (err) {
      showToast(err.message || 'Error checking medication safety.', 'error');
      throw err;
    } finally {
      setCheckingSafety(false);
    }
  };

  const closeInterceptModal = () => {
    setInterceptModalOpen(false);
  };

  return {
    checkingSafety,
    safetyResult,
    interceptModalOpen,
    evaluateMedication,
    closeInterceptModal,
  };
};
