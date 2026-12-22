import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, User, Phone, Stethoscope, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/Input';
import { AuthLayout } from '../../components/auth/AuthLayout';

export const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'PATIENT',
    phone: '',
    specialization: '',
    licenseNumber: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(formData);
      showToast('Registration successful! Welcome to AarogyaAI.', 'success');
      if (formData.role === 'DOCTOR') navigate('/doctor/dashboard');
      else if (formData.role === 'ADMIN') navigate('/admin/dashboard');
      else navigate('/dashboard');
    } catch (err) {
      showToast(err.message || 'Registration failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join the PGx precision healthcare network">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name"
          name="name"
          required
          value={formData.name}
          onChange={handleChange}
          icon={User}
          placeholder="Dr. John Doe / Jane Smith"
        />

        <Input
          label="Email Address"
          name="email"
          type="email"
          required
          value={formData.email}
          onChange={handleChange}
          icon={Mail}
          placeholder="you@example.com"
        />

        <Input
          label="Password"
          name="password"
          type="password"
          required
          value={formData.password}
          onChange={handleChange}
          icon={Lock}
          placeholder="At least 6 characters"
        />

        <Input
          label="Phone Number"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          icon={Phone}
          placeholder="+91 98765 43210"
        />

        <Select
          label="Account Role"
          name="role"
          value={formData.role}
          onChange={handleChange}
        >
          <option value="PATIENT">Patient (Upload VCF, Order Safe Meds)</option>
          <option value="DOCTOR">Doctor (Prescribe & Review PGx Intercepts)</option>
          <option value="ADMIN">System Administrator</option>
        </Select>

        {formData.role === 'DOCTOR' && (
          <>
            <Input
              label="Specialization"
              name="specialization"
              value={formData.specialization}
              onChange={handleChange}
              icon={Stethoscope}
              placeholder="e.g. Clinical Pharmacogenetics, Cardiology"
            />
            <Input
              label="Medical License Number"
              name="licenseNumber"
              value={formData.licenseNumber}
              onChange={handleChange}
              placeholder="e.g. MCI-994821"
            />
          </>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          className="w-full mt-2"
          icon={ArrowRight}
        >
          Create Account
        </Button>
      </form>

      <p className="mt-8 text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-teal-700 hover:text-teal-800 hover:underline">
          Sign In
        </Link>
      </p>
    </AuthLayout>
  );
};
