import React from 'react';
import { ShieldAlert, AlertTriangle, UserCheck, ArrowRight, X } from 'lucide-react';
import { Button } from './Button';
import { Badge } from './Badge';

export const SafetyInterceptModal = ({
  isOpen,
  onClose,
  data,
  onBookSpecialist,
}) => {
  if (!isOpen || !data) return null;

  const {
    requestedMedication,
    medication,
    riskLevel = 'Critical',
    antiGravityReason,
    recommendedSpecialist = 'Pharmacogeneticist',
    alternativeMedications = [],
    cpicGuidelineApplied,
    safetyColor = 'unknown',
  } = data;

  const drugName = requestedMedication || medication || 'Requested Medication';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-3xl shadow-2xl border border-rose-100 max-w-lg w-full overflow-hidden z-10 my-8 animate-bounce-in">
        {/* Intercept Header */}
        <div className="bg-rose-50 border-b border-rose-100 p-6 sm:p-8 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 rounded-full p-1 hover:bg-white/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-100/80 border border-rose-200 flex items-center justify-center text-rose-600 shadow-inner mb-3">
            <ShieldAlert className="w-9 h-9" />
          </div>
          <Badge variant={safetyColor === 'red' ? 'critical' : safetyColor === 'yellow' ? 'warning' : 'neutral'} size="lg" className="mb-2">
            {safetyColor.toUpperCase()} PGx GUIDANCE
          </Badge>
          <h3 className="text-2xl font-black text-rose-950 tracking-tight">
            Safety Shield Intercept
          </h3>
          <p className="text-xs sm:text-sm text-rose-700 font-medium mt-1">
            {safetyColor === 'red' ? 'High concern flagged by the pharmacogenomic guidance' : 'Review this pharmacogenomic recommendation with your clinician'}
          </p>
        </div>

        {/* Intercept Body */}
        <div className="p-6 sm:p-8 space-y-5">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Target Medication
            </span>
            <div className="text-xl font-extrabold text-slate-900 mt-0.5">{drugName}</div>
          </div>

          <div>
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Biological Conflict & Clinical Reason
            </span>
            <div className="mt-1.5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed font-medium">
              {antiGravityReason || 'Loss-of-function allele detected leading to severe adverse drug reactions or therapeutic failure.'}
            </div>
          </div>

          {cpicGuidelineApplied && (
            <div className="text-xs text-slate-500 font-mono bg-teal-50/50 p-2.5 rounded-lg border border-teal-100">
              <span className="font-semibold text-teal-800">Guideline source:</span> {cpicGuidelineApplied}
            </div>
          )}

          {alternativeMedications && alternativeMedications.length > 0 && (
            <div>
              <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                Safer PGx Alternatives
              </span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {alternativeMedications.map((alt, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200"
                  >
                    {alt}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
            >
              Cancel Order
            </Button>
            <Button
              variant="primary"
              className="flex-1 bg-rose-600 hover:bg-rose-700 focus:ring-rose-500"
              icon={UserCheck}
              onClick={() => {
                onClose();
                if (onBookSpecialist) onBookSpecialist(recommendedSpecialist);
              }}
            >
              Consult {recommendedSpecialist.split('/')[0]}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
