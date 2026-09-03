import { useState, useCallback } from 'react';
import { genomicService } from '../services/genomicService';
import { useToast } from '../context/ToastContext';

export const useGenomicAnalysis = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showToast } = useToast();

  const fetchMyGenomicProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await genomicService.getMyProfile();
      setAnalysis(res.data);
      return res.data;
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadVcfFile = async (file) => {
    setLoading(true);
    setError(null);
    try {
      const res = await genomicService.uploadVcfFile(file);
      showToast('Genomic VCF successfully parsed & analyzed!', 'success');
      setAnalysis(res.data || res.profile);
      return res;
    } catch (err) {
      const msg = err.message || 'Failed to upload and parse VCF';
      setError(msg);
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const uploadVcfText = async (vcfText, fileName) => {
    setLoading(true);
    setError(null);
    try {
      const res = await genomicService.uploadVcfText(vcfText, fileName);
      showToast('Genomic data successfully analyzed!', 'success');
      setAnalysis(res.data || res.profile);
      return res;
    } catch (err) {
      const msg = err.message || 'Failed to analyze VCF text';
      setError(msg);
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    analysis,
    loading,
    error,
    fetchMyGenomicProfile,
    uploadVcfFile,
    uploadVcfText,
  };
};
