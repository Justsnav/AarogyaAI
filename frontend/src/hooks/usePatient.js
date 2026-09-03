import { useState, useEffect, useCallback } from 'react';
import { patientService } from '../services/patientService';
import { useToast } from '../context/ToastContext';

export const usePatient = () => {
  const [profile, setProfile] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [safetyHistory, setSafetyHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showToast } = useToast();

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await patientService.getProfile();
      setProfile(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProfile = async (data) => {
    setLoading(true);
    try {
      const res = await patientService.updateProfile(data);
      setProfile(res.data);
      showToast('Profile updated successfully', 'success');
      return res.data;
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const fetchPrescriptions = useCallback(async () => {
    try {
      const res = await patientService.getPrescriptions();
      setPrescriptions(res.data || []);
    } catch (err) {
      console.warn('Could not fetch prescriptions:', err.message);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await patientService.getOrders();
      setOrders(res.data || []);
    } catch (err) {
      console.warn('Could not fetch orders:', err.message);
    }
  }, []);

  const fetchSafetyHistory = useCallback(async () => {
    try {
      const res = await patientService.getSafetyHistory();
      setSafetyHistory(res.data || []);
    } catch (err) {
      console.warn('Could not fetch safety history:', err.message);
    }
  }, []);

  return {
    profile,
    prescriptions,
    orders,
    safetyHistory,
    loading,
    error,
    fetchProfile,
    updateProfile,
    fetchPrescriptions,
    fetchOrders,
    fetchSafetyHistory,
  };
};
