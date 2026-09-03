import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Dna,
  Pill,
  Calendar,
  FileText,
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Activity,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { usePatient } from '../../hooks/usePatient';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingSkeleton } from '../../components/common/Tabs';

export const PatientDashboard = () => {
  const { user, profile } = useAuth();
  const { prescriptions, orders, safetyHistory, fetchPrescriptions, fetchOrders, fetchSafetyHistory, loading } = usePatient();

  useEffect(() => {
    fetchPrescriptions();
    fetchOrders();
    fetchSafetyHistory();
  }, [fetchPrescriptions, fetchOrders, fetchSafetyHistory]);

  const genotype = profile?.genotypeSummary || 'No genomic profile uploaded yet';
  const hasVcf = genotype && genotype !== 'No genomic profile uploaded yet';

  const flaggedInterceptions = safetyHistory.filter((s) => !s.allowPurchase);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl shadow-teal-900/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-200 text-xs font-semibold backdrop-blur-sm border border-teal-400/30 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Pharmacogenomics Safety Net
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Hello, {user?.name || 'Patient'}
          </h1>
          <p className="text-teal-100/90 text-sm sm:text-base mt-2 leading-relaxed">
            Your personalized precision healthcare hub. Every medication you request is automatically validated against your unique genomic profile before purchase or prescription.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/medicine-shopping">
              <Button variant="secondary" size="md" icon={Pill}>
                Browse Safe Medicines
              </Button>
            </Link>
            <Link to="/genomic-vault">
              <Button
                variant="outline"
                size="md"
                className="bg-transparent border-white/30 text-white hover:bg-white/10"
                icon={Dna}
              >
                {hasVcf ? 'View Genomic Vault' : 'Upload VCF Profile'}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Genomic Status */}
        <Card hover className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Genomic Profile
              </span>
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <Dna className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xl font-extrabold text-slate-900 truncate">
                {hasVcf ? 'Active & Protected' : 'Pending Upload'}
              </p>
              <Badge
                variant={hasVcf ? 'safe' : 'warning'}
                size="sm"
                className="mt-2"
                dot
              >
                {hasVcf ? '3 Genes Monitored' : 'Upload Required'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Intercepted Risks */}
        <Card hover>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Safety Intercepts
              </span>
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-3xl font-black text-slate-900">
                {flaggedInterceptions.length}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Adverse drug hazards intercepted
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Active Prescriptions */}
        <Card hover>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Prescriptions
              </span>
              <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-3xl font-black text-slate-900">
                {prescriptions.length}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Verified clinical orders
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card 4: Orders */}
        <Card hover>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Medicine Orders
              </span>
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Pill className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-3xl font-black text-slate-900">
                {orders.length}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                PGx-cleared deliveries
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Genomic Highlights & Recent Prescriptions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Active Genomic Profile & Intercept Alerts */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader
              title="Active Genomic Profile & Metabolizer Phenotypes"
              subtitle="Derived from clinical VCF variant calls"
              action={
                <Link to="/genomic-vault">
                  <Button variant="outline" size="sm" icon={ArrowRight}>
                    Full Vault
                  </Button>
                </Link>
              }
            />
            <CardContent className="p-6">
              {hasVcf ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-100 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-teal-950">Detected Genotype Signature</h4>
                      <p className="text-xs font-mono font-semibold text-teal-800 mt-1">
                        {genotype}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-sm text-slate-900">CYP2C19</span>
                        <Badge variant="critical" size="sm">Poor</Badge>
                      </div>
                      <p className="text-xs text-slate-500">
                        *2/*2 Loss of function. High cardiovascular risk with Clopidogrel.
                      </p>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-sm text-slate-900">CYP2D6</span>
                        <Badge variant="critical" size="sm">Poor</Badge>
                      </div>
                      <p className="text-xs text-slate-500">
                        *4/*4 Inactive. Lack of codeine/tramadol analgesic activation.
                      </p>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-sm text-slate-900">SLCO1B1</span>
                        <Badge variant="warning" size="sm">Poor Uptake</Badge>
                      </div>
                      <p className="text-xs text-slate-500">
                        *5/*5 Transport defect. Simvastatin myopathy / rhabdomyolysis risk.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Dna className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h4 className="text-base font-bold text-slate-700">No VCF Data Uploaded Yet</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                    Upload your genetic sequencing file (.vcf) to activate automated drug interaction screening.
                  </p>
                  <Link to="/genomic-vault">
                    <Button variant="primary" size="sm" icon={Dna}>
                      Upload VCF in Genomic Vault
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Safety Checks History */}
          <Card>
            <CardHeader
              title="Recent Genomic Safety Checks"
              subtitle="Real-time drug-gene interaction checks performed"
              action={
                <Link to="/safety-history">
                  <Button variant="ghost" size="sm" icon={ArrowRight}>
                    View All
                  </Button>
                </Link>
              }
            />
            <CardContent className="p-6">
              {safetyHistory.length > 0 ? (
                <div className="space-y-3">
                  {safetyHistory.slice(0, 3).map((item) => (
                    <div
                      key={item._id || item.id}
                      className="p-4 rounded-xl border border-slate-100 flex items-start justify-between gap-4 hover:bg-slate-50/80 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        {item.allowPurchase ? (
                          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 mt-0.5">
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                        ) : (
                          <div className="p-2 rounded-lg bg-rose-50 text-rose-600 mt-0.5">
                            <ShieldAlert className="w-4 h-4" />
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-bold text-sm text-slate-900">{item.requestedMedication}</h5>
                            <Badge variant={item.allowPurchase ? 'safe' : 'critical'} size="sm">
                              {item.allowPurchase ? 'Cleared Safe' : 'Intercepted'}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                            {item.antiGravityReason}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 text-center py-4">No safety checks logged yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Quick Consultation & Fast Actions */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white">
            <CardContent className="p-6 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-lg font-bold">Need a PGx Consultation?</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Have questions about an intercepted medication or your metabolizer phenotypes? Schedule a session with a certified clinical pharmacogeneticist.
                </p>
              </div>
              <Link to="/appointments" className="block pt-2">
                <Button variant="secondary" size="md" className="w-full">
                  Book Specialist
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Quick Help / CPIC Reference Info */}
          <Card>
            <CardHeader title="CPIC Guidelines Coverage" />
            <CardContent className="p-6 space-y-3 text-xs text-slate-600">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                <span className="font-semibold text-slate-800">Cardiology</span>
                <span className="text-teal-700 font-mono">CYP2C19, CYP2C9, VKORC1</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                <span className="font-semibold text-slate-800">Pain Relief</span>
                <span className="text-teal-700 font-mono">CYP2D6</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                <span className="font-semibold text-slate-800">Statins</span>
                <span className="text-teal-700 font-mono">SLCO1B1</span>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <span className="font-semibold text-slate-800">Oncology / Immun.</span>
                <span className="text-teal-700 font-mono">DPYD, TPMT</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
