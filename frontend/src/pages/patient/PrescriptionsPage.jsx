import React, { useEffect } from 'react';
import { FileText, ShieldCheck, ShieldAlert, UserCheck, Calendar, CheckCircle2 } from 'lucide-react';
import { usePatient } from '../../hooks/usePatient';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

export const PrescriptionsPage = () => {
  const { prescriptions, fetchPrescriptions, loading } = usePatient();

  useEffect(() => {
    fetchPrescriptions();
  }, [fetchPrescriptions]);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100">
            <FileText className="w-7 h-7" />
          </div>
          Clinical Prescriptions
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          View prescriptions issued by your attending physician, complete with PGx safety verification seals.
        </p>
      </div>

      <div className="space-y-6">
        {prescriptions.length > 0 ? (
          prescriptions.map((rx) => (
            <Card key={rx._id || rx.id} className="overflow-hidden">
              <CardHeader
                title={`Rx ${rx.prescriptionNumber || 'PR-0091'}`}
                subtitle={`Diagnosis: ${rx.diagnosis}`}
                action={
                  <Badge variant={rx.pgxSafetyVerified ? 'safe' : 'critical'} size="md" dot>
                    {rx.pgxSafetyVerified ? 'PGx Safety Clear' : 'PGx Flagged'}
                  </Badge>
                }
              />
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-4 text-xs text-slate-500 pb-3 border-b border-slate-100">
                  <span>Prescribed By: <strong className="text-slate-800">{rx.doctor?.name || 'Dr. Priya Mukherjee'}</strong></span>
                  <span>Issued: <strong className="text-slate-800">{new Date(rx.createdAt).toLocaleDateString()}</strong></span>
                </div>

                <div className="space-y-3">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Prescribed Medications
                  </h5>
                  {rx.medicines && rx.medicines.map((m, i) => (
                    <div key={i} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h6 className="font-bold text-sm text-slate-900">{m.drugName}</h6>
                          <span className="text-xs font-mono text-teal-700 font-semibold bg-teal-50 px-2 py-0.5 rounded">
                            {m.dosage}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{m.frequency} — {m.durationDays} Days</p>
                      </div>

                      <Badge variant={m.pgxStatus === 'Safe' ? 'safe' : 'critical'} size="sm">
                        {m.pgxStatus || 'Safe'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="p-12 text-center text-slate-400">
              <FileText className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-semibold">No prescriptions on record yet.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
