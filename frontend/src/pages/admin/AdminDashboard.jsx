import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useFetch } from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';

const loadStats = () => adminService.getStats().then((res) => res.data);

const CARDS = [
  { key: 'totalUsers', label: 'Users', to: '/admin/users', link: 'Manage users' },
  { key: 'safetyChecksCount', label: 'Medicine checks', to: '/admin/audit-logs', link: 'See activity' },
  { key: 'blockedInteractionsCount', label: 'Medicines blocked', to: '/admin/pgx-database', link: 'See gene rules' },
];
const TOTALS = [
  ['totalPatients', 'Patients'],
  ['totalDoctors', 'Doctors'],
  ['totalMedications', 'Medicines in catalogue'],
  ['totalOrders', 'Orders'],
  ['totalPrescriptions', 'Prescriptions'],
  ['totalVcfAnalyses', 'DNA files read'],
];

export const AdminDashboard = () => {
  const { data: stats, setData: setStats, error } = useFetch(loadStats, null);
  const [seeding, setSeeding] = useState(false);
  const { showToast } = useToast();
  const show = (key) => stats?.[key] ?? '–';

  const handleSeed = async () => {
    if (!window.confirm("Reload sample data? This replaces the demo patient's DNA report and resets medicine details to their defaults.")) return;
    setSeeding(true);
    try {
      await adminService.triggerSeed();
      showToast('Sample data reloaded.', 'success');
      setStats(await loadStats());
    } catch (err) {
      showToast(err.message || 'Sample data could not be reloaded.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader title="Admin home" description="Activity across AarogyaAI." />
      {error && <p className="text-base text-rose-700">Figures could not be loaded: {error}</p>}

      <div className="grid gap-4 md:grid-cols-3">
        {CARDS.map(({ key, label, to, link }) => (
          <Link key={key} to={to} className="group rounded-xl border border-slate-200 bg-white p-5 hover:border-teal-700">
            <p className="text-base font-medium text-slate-700">{label}</p>
            <p className="mt-1 text-4xl font-bold tabular-nums text-slate-900">{show(key)}</p>
            <p className="mt-3 text-base font-semibold text-teal-700 group-hover:underline">{link}</p>
          </Link>
        ))}
      </div>

      <dl className="grid grid-cols-1 gap-x-10 rounded-xl border border-slate-200 bg-white px-5 py-2 sm:grid-cols-2">
        {TOTALS.map(([key, label]) => (
          <div key={key} className="flex justify-between border-b border-slate-100 py-3 text-base">
            <dt className="text-slate-700">{label}</dt>
            <dd className="font-semibold tabular-nums text-slate-900">{show(key)}</dd>
          </div>
        ))}
      </dl>

      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Sample data</h2>
          <p className="mt-1 text-sm text-slate-600">
            Reloads the default genes, medicines and demo accounts. The demo patient&apos;s DNA report is replaced.
          </p>
        </div>
        <Button variant="outline" loading={seeding} onClick={handleSeed} icon={RefreshCw} className="flex-shrink-0">
          Reload sample data
        </Button>
      </section>
    </div>
  );
};
