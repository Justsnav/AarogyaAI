import { useState, useCallback } from 'react';
import { prescriptionService } from '../services/prescriptionService';
import { orderService } from '../services/orderService';
import { useToast } from '../context/ToastContext';

export const usePrescription = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const fetchPrescriptions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await prescriptionService.getPrescriptions();
      setPrescriptions(res.data || []);
    } catch (err) {
      console.warn('Error loading prescriptions:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createPrescription = async (data) => {
    setLoading(true);
    try {
      const res = await prescriptionService.createPrescription(data);
      showToast(res.message || 'Prescription created successfully', 'success');
      await fetchPrescriptions();
      return res.data;
    } catch (err) {
      showToast(err.message || 'Failed to generate prescription', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    prescriptions,
    loading,
    fetchPrescriptions,
    createPrescription,
  };
};

export const useOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await orderService.getOrders();
      setOrders(res.data || []);
    } catch (err) {
      console.warn('Error loading orders:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const placeOrder = async (orderData) => {
    setLoading(true);
    try {
      const res = await orderService.createOrder(orderData);
      showToast('Order placed successfully!', 'success');
      await fetchOrders();
      return res.data;
    } catch (err) {
      showToast(err.message || 'Order could not be placed.', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    orders,
    loading,
    fetchOrders,
    placeOrder,
  };
};
