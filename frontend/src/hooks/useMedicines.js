import { useEffect, useState } from 'react';
import { medicationService } from '../services/medicationService';

export const useMedicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    medicationService
      .getMedications({})
      .then((res) => setMedicines(res.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { medicines, loading, error };
};
