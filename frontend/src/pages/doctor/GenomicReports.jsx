import React, { useState } from 'react';
import { Activity, FileText, CheckCircle2, Download } from 'lucide-react';
import { reportService } from '../../services/reportService';
import { useToast } from '../../context/ToastContext';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const GenomicReports = () => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const { showToast } = useToast();

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      const res = await reportService.generateReport({
        title: 'Comprehensive PGx Clinical Report',
        reportType: 'Comprehensive PGx Consultation',
      });
      setReport(res.data);
      showToast('Comprehensive PGx Clinical Report compiled successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Report compilation failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100">
              <Activity className="w-7 h-7" />
            </div>
            Clinical Genomic Reports
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Generate and review structured CPIC-guided PGx clinical reports.
          </p>
        </div>
        <Button variant="primary" loading={loading} onClick={handleGenerateReport} icon={FileText}>
          Generate Comprehensive Report
        </Button>
      </div>

      {report && (
        <Card className="shadow-lg border-teal-100">
          <CardHeader
            title={report.title}
            subtitle={`Report ID: ${report.reportNumber}`}
            action={
              <Badge variant="safe" size="md">
                Verified Signed Report
              </Badge>
            }
          />
          <CardContent className="p-6 sm:p-8 space-y-6">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Executive Summary</h4>
              <p className="text-sm text-slate-800 leading-relaxed font-medium">{report.executiveSummary}</p>
            </div>

            {/* Actionable Drug Alerts Table */}
            {report.actionableDrugAlerts?.length > 0 && (
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 mb-3">Actionable High-Risk Drug Alerts</h4>
                <div className="space-y-3">
                  {report.actionableDrugAlerts.map((alert, i) => (
                    <div key={i} className="p-4 rounded-xl border border-rose-200 bg-rose-50/40 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold text-base text-rose-950">{alert.drug} ({alert.gene})</span>
                        <Badge variant="critical" size="sm">{alert.risk} Risk</Badge>
                      </div>
                      <p className="text-xs text-rose-900 leading-relaxed font-medium">{alert.recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
