import React, { useEffect, useState } from 'react';
import { Database, Users, ShieldAlert, FileText, RefreshCw, CheckCircle2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await adminService.getStats();
      setStats(res.data);
    } catch (err) {
      console.warn('Failed to load admin stats:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerSeed = async () => {
    setSeeding(true);
    try {
      const res = await adminService.triggerSeed();
      showToast(res.message || 'Database seeded successfully!', 'success');
      await loadStats();
    } catch (err) {
      showToast(err.message || 'Database seed failed', 'error');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100">
              <Database className="w-7 h-7" />
            </div>
            System Administration & PGx Controls
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            System-level health metrics, user account management, and database seed controls.
          </p>
        </div>
        <Button variant="primary" loading={seeding} onClick={handleTriggerSeed} icon={RefreshCw}>
          Seed Database & CPIC Rules
        </Button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card hover>
          <CardContent className="p-6">
            <span className="text-xs font-bold uppercase text-slate-500">Total Users</span>
            <p className="text-3xl font-black text-slate-900 mt-2">{stats?.totalUsers || 3}</p>
          </CardContent>
        </Card>

        <Card hover>
          <CardContent className="p-6">
            <span className="text-xs font-bold uppercase text-slate-500">VCF Analyses</span>
            <p className="text-3xl font-black text-teal-700 mt-2">{stats?.totalVcfAnalyses || 1}</p>
          </CardContent>
        </Card>

        <Card hover>
          <CardContent className="p-6">
            <span className="text-xs font-bold uppercase text-slate-500">Safety Checks</span>
            <p className="text-3xl font-black text-slate-900 mt-2">{stats?.safetyChecksCount || 0}</p>
          </CardContent>
        </Card>

        <Card hover>
          <CardContent className="p-6">
            <span className="text-xs font-bold uppercase text-slate-500">Blocked Intercepts</span>
            <p className="text-3xl font-black text-rose-600 mt-2">{stats?.blockedInteractionsCount || 0}</p>
          </CardContent>
        </Card>
      </div>

      {/* Admin Quick Action Card */}
      <Card>
        <CardHeader title="CPIC Knowledge Base Controls" subtitle="Manage default system rules & sample data" />
        <CardContent className="p-6">
          <p className="text-sm text-slate-600 leading-relaxed mb-4">
            Clicking <strong>Seed Database</strong> populates MongoDB with initial CPIC guidelines for CYP2C19, CYP2D6, SLCO1B1, CYP2C9, TPMT, DPYD, standard medications, and default test accounts.
          </p>
          <Button variant="secondary" loading={seeding} onClick={handleTriggerSeed} icon={CheckCircle2}>
            Re-run Seed Pipeline
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
