import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight, UserRound, Stethoscope, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { AuthLayout } from '../../components/auth/AuthLayout';

const DEMO_ACCOUNTS = [
  { label: 'Patient', email: 'patient@aarogya.ai', icon: UserRound },
  { label: 'Doctor', email: 'doctor@aarogya.ai', icon: Stethoscope },
  { label: 'Admin', email: 'admin@aarogya.ai', icon: ShieldCheck },
];

export const Login = () => {
  const [email, setEmail] = useState('patient@aarogya.ai');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(email, password);
      showToast('Welcome back to AarogyaAI!', 'success');
      const role = res?.data?.user?.role;
      if (role === 'DOCTOR') navigate('/doctor/dashboard');
      else if (role === 'ADMIN') navigate('/admin/dashboard');
      else navigate('/dashboard');
    } catch (err) {
      showToast(err.message || 'Login failed. Please check credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
  };

  return (
    <AuthLayout title="Sign in" subtitle="Pharmacogenomics Smart Healthcare Platform">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          icon={Mail}
          placeholder="you@example.com"
        />

        <Input
          label="Password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          icon={Lock}
          placeholder="••••••••"
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          className="w-full"
          icon={ArrowRight}
        >
          Sign In
        </Button>
      </form>

      <div className="mt-8 border-t border-slate-200 pt-6">
        <p className="text-sm font-medium text-slate-600">Try a demo account</p>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {DEMO_ACCOUNTS.map(({ label, email: demoEmail, icon: Icon }) => {
            const selected = email === demoEmail;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={selected}
                onClick={() => handleQuickDemo(demoEmail)}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 ${
                  selected
                    ? 'border-teal-600 bg-teal-50 text-teal-800'
                    : 'border-slate-200 text-slate-600 hover:border-teal-300 hover:text-teal-800'
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-8 text-sm text-slate-600">
        Don't have an account?{' '}
        <Link to="/register" className="font-semibold text-teal-700 hover:text-teal-800 hover:underline">
          Register here
        </Link>
      </p>
    </AuthLayout>
  );
};
