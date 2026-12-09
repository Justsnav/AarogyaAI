import React, { useEffect } from 'react';
import { ShieldCheck, ShieldAlert, History } from 'lucide-react';
import { usePatient } from '../../hooks/usePatient';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

export const SafetyHistoryPage = () => {
  const { safetyHistory, fetchSafetyHistory } = usePatient();

  useEffect(() => {
    fetchSafetyHistory();
  }, [fetchSafetyHistory]);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100">
            <History className="w-7 h-7" />
          </div>
          Genomic Safety Audit History
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Complete audit log of all drug-gene interaction evaluations run for your profile.
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          {safetyHistory.length > 0 ? (
            <div className="space-y-4">
              {safetyHistory.map((log) => (
                <div
                  key={log._id || log.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3 shadow-xs hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {log.allowPurchase ? (
                        <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                      ) : (
                        <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                          <ShieldAlert className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <h4 className="font-extrabold text-base text-slate-900">{log.requestedMedication}</h4>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">Input: {log.genotypeInput}</p>
                      </div>
                    </div>

                    <Badge
                      variant={log.safetyColor === 'red' ? 'critical' : log.safetyColor === 'yellow' ? 'warning' : log.safetyColor === 'green' ? 'safe' : 'neutral'}
                      size="md"
                      dot
                    >
                      {(log.safetyColor || 'unknown').toUpperCase()} PGx
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed font-medium">
                    {log.antiGravityReason}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>Engine: {log.evaluationEngine || 'Hybrid PGx Engine'}</span>
                    <span>{new Date(log.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <History className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-semibold">No safety evaluations logged yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
