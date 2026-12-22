import React, { useState, useEffect } from 'react';
import {
  Brain,
  Sparkles,
  Activity,
  Dna,
  Percent,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Scale,
  Zap,
  UserCheck,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';
import { mlService } from '../../services/mlService';
import { useMedicines } from '../../hooks/useMedicines';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Tabs } from '../../components/common/Tabs';

export const MlPrecisionLab = () => {
  const { profile, user } = useAuth();
  const { medicines } = useMedicines();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('adr');

  // ADR Risk Estimator State
  const [adrForm, setAdrForm] = useState({
    requestedMedication: 'Clopidogrel',
    genotype: profile?.genotypeSummary || 'CYP2C19 *2/*2, CYP2D6 *4/*4, SLCO1B1 *5/*5',
    age: 62,
    weight: 68,
    gender: 'Male',
  });
  const [adrResult, setAdrResult] = useState(null);
  const [touchedGenotype, setTouchedGenotype] = useState(false);
  const [adrLoading, setAdrLoading] = useState(false);

  // Warfarin Dose Regressor State
  const [doseForm, setDoseForm] = useState({
    ageYears: 65,
    heightCm: 168,
    weightKg: 64,
    vkorc1Genotype: 'A/A',
    cyp2c9Genotype: '*2/*3',
    takingAmiodarone: false,
    takingInducers: false,
  });
  const [doseResult, setDoseResult] = useState(null);
  const [doseLoading, setDoseLoading] = useState(false);

  useEffect(() => {
    handleRunDosePrediction();
  }, []);

  // The profile arrives after the first render, so fill the genotype in once it does.
  useEffect(() => {
    const summary = profile?.genotypeSummary;
    if (!summary || touchedGenotype) return;
    const form = { ...adrForm, genotype: summary };
    setAdrForm(form);
    handleRunAdrPrediction(form);
  }, [profile?.genotypeSummary]);

  const handleRunAdrPrediction = async (customForm) => {
    const payload = customForm || adrForm;
    setAdrLoading(true);
    try {
      const res = await mlService.predictAdrRisk(payload);
      setAdrResult(res.data);
    } catch (err) {
      showToast(err.message || 'ADR prediction failed', 'error');
    } finally {
      setAdrLoading(false);
    }
  };

  const handleRunDosePrediction = async (customDose) => {
    const payload = customDose || doseForm;
    setDoseLoading(true);
    try {
      const res = await mlService.predictDose(payload);
      setDoseResult(res.data);
    } catch (err) {
      showToast(err.message || 'Dosage calculation failed', 'error');
    } finally {
      setDoseLoading(false);
    }
  };

  // 1-Click Quick Preset Scenarios (No Genetic Knowledge Required)
  const handleQuickScenario = (type) => {
    if (type === 'high_risk') {
      const updated = {
        requestedMedication: 'Clopidogrel',
        genotype: 'CYP2C19 *2/*2, CYP2D6 *1/*1',
        age: 68,
        weight: 62,
        gender: 'Male',
      };
      setAdrForm(updated);
      handleRunAdrPrediction(updated);
      showToast('Example loaded: high risk', 'info');
    } else if (type === 'safe') {
      const updated = {
        requestedMedication: 'Omeprazole',
        genotype: 'CYP2C19 *1/*1, CYP2D6 *1/*1',
        age: 38,
        weight: 75,
        gender: 'Female',
      };
      setAdrForm(updated);
      handleRunAdrPrediction(updated);
      showToast('Example loaded: normal genes', 'success');
    } else if (type === 'statin_risk') {
      const updated = {
        requestedMedication: 'Simvastatin',
        genotype: 'SLCO1B1 *5/*5, CYP2C19 *1/*1',
        age: 72,
        weight: 60,
        gender: 'Male',
      };
      setAdrForm(updated);
      handleRunAdrPrediction(updated);
      showToast('Example loaded: statin muscle risk', 'warning');
    } else if (type === 'my_profile') {
      const updated = {
        requestedMedication: 'Clopidogrel',
        genotype: profile?.genotypeSummary || 'CYP2C19 *2/*2, CYP2D6 *4/*4',
        age: 55,
        weight: 70,
        gender: profile?.gender || 'Male',
      };
      setAdrForm(updated);
      handleRunAdrPrediction(updated);
      showToast('Your own DNA profile loaded', 'success');
    }
  };

  const handleQuickDoseScenario = (type) => {
    if (type === 'sensitive') {
      const updated = {
        ageYears: 68,
        heightCm: 165,
        weightKg: 62,
        vkorc1Genotype: 'A/A',
        cyp2c9Genotype: '*2/*3',
        takingAmiodarone: true,
        takingInducers: false,
      };
      setDoseForm(updated);
      handleRunDosePrediction(updated);
      showToast('Loaded Scenario: Sensitive Patient (Requires 74% Dose Cut)', 'info');
    } else {
      const updated = {
        ageYears: 48,
        heightCm: 176,
        weightKg: 80,
        vkorc1Genotype: 'G/G',
        cyp2c9Genotype: '*1/*1',
        takingAmiodarone: false,
        takingInducers: false,
      };
      setDoseForm(updated);
      handleRunDosePrediction(updated);
      showToast('Loaded Scenario: Normal Metabolism (Standard 5-6mg/day)', 'success');
    }
  };

  const tabs = [
    { id: 'adr', label: 'Medicine risk', icon: Brain },
    { id: 'dose', label: 'Warfarin dose', icon: Scale },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="Risk and dose lab"
        description="Try a medicine with a DNA profile to see the predicted risk, or estimate a warfarin dose."
      />

      {/* Tabs Navigation */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: 1-Click Drug Safety Scanner */}
      {activeTab === 'adr' && (
        <div className="space-y-6">
          {/* Quick 1-Click Scenario Buttons */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <Zap className="w-4 h-4 text-amber-500" />
              Try an example
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => handleQuickScenario('high_risk')}
                className="p-3.5 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100/70 text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-900">High risk</span>
                  <ArrowRight className="w-3.5 h-3.5 text-rose-500 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="text-sm text-rose-700 mt-1">Clopidogrel with CYP2C19 *2/*2</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickScenario('safe')}
                className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100/70 text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900">Normal genes</span>
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-500 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="text-sm text-emerald-700 mt-1">Omeprazole with normal genes</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickScenario('statin_risk')}
                className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/50 hover:bg-amber-100/70 text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900">Statin muscle risk</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-500 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="text-sm text-amber-700 mt-1">Simvastatin with SLCO1B1 *5/*5</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickScenario('my_profile')}
                className="p-3.5 rounded-xl border border-teal-200 bg-teal-50/50 hover:bg-teal-100/70 text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-teal-900">My DNA</span>
                  <ArrowRight className="w-3.5 h-3.5 text-teal-500 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="text-sm text-teal-700 mt-1">From your DNA report</p>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Form Controls */}
            <div className="lg:col-span-5">
              <Card className="shadow-md">
                <CardHeader
                  title="Test inputs"
                  subtitle="Pick any medicine from the catalogue"
                />
                <CardContent className="p-6">
                  <form onSubmit={(e) => { e.preventDefault(); handleRunAdrPrediction(); }} className="space-y-4">
                    <Select
                      label="Medicine"
                      value={adrForm.requestedMedication}
                      onChange={(e) => setAdrForm({ ...adrForm, requestedMedication: e.target.value })}
                    >
                      {medicines.map((med) => (
                        <option key={med._id} value={med.name}>
                          {med.name} {med.standardStrength}
                          {med.primaryGenes?.length > 0 ? ` — ${med.primaryGenes.join(', ')}` : ''}
                        </option>
                      ))}
                    </Select>

                    <Input
                      label="DNA profile"
                      value={adrForm.genotype}
                      onChange={(e) => {
                        setTouchedGenotype(true);
                        setAdrForm({ ...adrForm, genotype: e.target.value });
                      }}
                      helperText="Taken from your DNA report. Edit it to try another profile."
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="Age"
                        type="number"
                        value={adrForm.age}
                        onChange={(e) => setAdrForm({ ...adrForm, age: parseInt(e.target.value, 10) || 0 })}
                      />
                      <Input
                        label="Weight (kg)"
                        type="number"
                        value={adrForm.weight}
                        onChange={(e) => setAdrForm({ ...adrForm, weight: parseFloat(e.target.value) || 0 })}
                      />
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      loading={adrLoading}
                      className="w-full shadow-md mt-2"
                      icon={Brain}
                    >
                      Check this medicine
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Results & Plain-English Explanation */}
            <div className="lg:col-span-7 space-y-6">
              {adrResult && (
                <>
                  {/* Score & Gauge Card */}
                  <Card className="border-teal-100 shadow-md">
                    <CardHeader
                      title="Result"
                      subtitle={adrResult.model}
                      action={
                        adrResult.covered ? (
                          <Badge variant="teal" size="sm">
                            Model Accuracy: {adrResult.modelAccuracy}
                          </Badge>
                        ) : null
                      }
                    />
                    <CardContent className="p-6 sm:p-8 space-y-6">
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-100">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            Chance of a bad reaction
                          </span>
                          <div className="text-5xl font-black text-slate-900 mt-1 flex items-baseline gap-2">
                            {adrResult.covered ? `${adrResult.adrProbability}%` : 'Not known'}
                          </div>
                        </div>

                        <div className="text-center sm:text-right">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                            Result
                          </span>
                          <Badge variant={adrResult.badgeVariant} size="lg" dot>
                            {adrResult.covered ? `${adrResult.riskTier} risk` : 'No gene guidance'}
                          </Badge>
                        </div>
                      </div>

                      {/* Plain-English Meaning Card for Patients & Non-Technical Evaluators */}
                      <div
                        className={`p-5 rounded-2xl border ${
                          !adrResult.covered
                            ? 'bg-slate-50 border-slate-200 text-slate-900'
                            : adrResult.riskTier === 'Critical' || adrResult.riskTier === 'High'
                            ? 'bg-rose-50/70 border-rose-200 text-rose-950'
                            : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-bold text-sm mb-1">
                          {!adrResult.covered ? (
                            <HelpCircle className="w-5 h-5 text-slate-500" />
                          ) : adrResult.riskTier === 'Critical' || adrResult.riskTier === 'High' ? (
                            <ShieldAlert className="w-5 h-5 text-rose-600" />
                          ) : (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          )}
                          What this means
                        </div>
                        <p className="text-sm leading-relaxed font-medium mt-1">
                          {!adrResult.covered
                            ? `${adrResult.recommendation} This is not a safety clearance.`
                            : adrResult.riskTier === 'Critical' || adrResult.riskTier === 'High'
                            ? `This DNA profile does not process ${adrForm.requestedMedication} normally, so a standard dose carries a real risk. Ask a doctor about alternatives.`
                            : /normal metabolizer|no gene/i.test(adrResult.primaryDriver || '')
                            ? `This DNA profile processes ${adrForm.requestedMedication} normally. No gene conflict was found.`
                            : `This DNA profile does not handle ${adrForm.requestedMedication} in the usual way (${adrResult.primaryDriver}). It can usually still be taken, but a doctor may want to watch the response or adjust the dose.`}
                        </p>
                      </div>

                      {/* Clinical AI Guidance */}
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="text-sm font-bold uppercase tracking-wider text-slate-500">
                          Advice
                        </span>
                        <p className="text-sm text-slate-800 font-medium mt-0.5 leading-relaxed">
                          {adrResult.recommendation}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Feature Importance Attribution Breakdown */}
                  <Card>
                    <CardHeader
                      title="What the genes showed"
                      subtitle="Each gene checked for this medicine"
                    />
                    <CardContent className="p-6 space-y-3">
                      {adrResult.featureContributions?.map((f, i) => (
                        <div key={i} className="flex justify-between items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-sm">
                          <span className="font-semibold text-slate-800">{f.feature}</span>
                          <span className="flex-shrink-0 font-mono font-bold text-teal-700 bg-white px-2.5 py-1 rounded-md border border-slate-200">
                            {f.impact}
                          </span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Warfarin Dosage Regressor */}
      {activeTab === 'dose' && (
        <div className="space-y-6">
          {/* Quick Scenario Buttons for Dosage */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <Zap className="w-4 h-4 text-amber-500" />
              Try an example
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleQuickDoseScenario('sensitive')}
                className="p-4 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100/70 text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-900">Sensitive Patient (High Bleeding Risk)</span>
                  <ArrowRight className="w-4 h-4 text-rose-500 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="text-xs text-rose-700 mt-1">
                  DNA requires a <strong>74% dose reduction</strong> (1.3 mg/day instead of 5 mg) to prevent internal bleeding.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDoseScenario('normal')}
                className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100/70 text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900">Normal Clearance Patient</span>
                  <ArrowRight className="w-4 h-4 text-emerald-500 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="text-xs text-emerald-700 mt-1">
                  Normal DNA metabolism — standard therapeutic maintenance dose of <strong>5 to 6.4 mg/day</strong> is safe.
                </p>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <Card className="shadow-md">
                <CardHeader
                  title="Warfarin Dosage Parameters"
                  subtitle="IWPC Genetic Multiple Linear Regression Algorithm"
                />
                <CardContent className="p-6">
                  <form onSubmit={(e) => { e.preventDefault(); handleRunDosePrediction(); }} className="space-y-4">
                    <Select
                      label="VKORC1 Sensitivity Gene"
                      value={doseForm.vkorc1Genotype}
                      onChange={(e) => setDoseForm({ ...doseForm, vkorc1Genotype: e.target.value })}
                    >
                      <option value="G/G">G/G (Normal Warfarin Sensitivity)</option>
                      <option value="G/A">G/A (Moderate Sensitivity)</option>
                      <option value="A/A">A/A (High Warfarin Sensitivity - Marked Reduction)</option>
                    </Select>

                    <Select
                      label="CYP2C9 Clearance Gene"
                      value={doseForm.cyp2c9Genotype}
                      onChange={(e) => setDoseForm({ ...doseForm, cyp2c9Genotype: e.target.value })}
                    >
                      <option value="*1/*1">*1/*1 (Normal Clearance)</option>
                      <option value="*1/*2">*1/*2 (Moderate Slow Clearance)</option>
                      <option value="*1/*3">*1/*3 (Slow Clearance)</option>
                      <option value="*2/*2">*2/*2 (Poor Clearance)</option>
                      <option value="*2/*3">*2/*3 (Severe Slow Clearance)</option>
                      <option value="*3/*3">*3/*3 (Extreme Bleeding Hazard)</option>
                    </Select>

                    <div className="grid grid-cols-3 gap-3">
                      <Input
                        label="Age (Yrs)"
                        type="number"
                        value={doseForm.ageYears}
                        onChange={(e) => setDoseForm({ ...doseForm, ageYears: parseInt(e.target.value, 10) || 0 })}
                      />
                      <Input
                        label="Height (cm)"
                        type="number"
                        value={doseForm.heightCm}
                        onChange={(e) => setDoseForm({ ...doseForm, heightCm: parseFloat(e.target.value) || 0 })}
                      />
                      <Input
                        label="Weight (kg)"
                        type="number"
                        value={doseForm.weightKg}
                        onChange={(e) => setDoseForm({ ...doseForm, weightKg: parseFloat(e.target.value) || 0 })}
                      />
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      loading={doseLoading}
                      className="w-full shadow-md mt-3"
                      icon={Scale}
                    >
                      Calculate Precise Dosage
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-7 space-y-6">
              {doseResult && (
                <Card className="border-teal-100 shadow-md">
                  <CardHeader
                    title="Calculated Patient Dosage"
                    subtitle="Derived via International Warfarin Pharmacogenetics Equation"
                    action={
                      <Badge variant="teal" size="sm">
                        Model Variance R² = {doseResult.varianceExplainedR2}
                      </Badge>
                    }
                  />
                  <CardContent className="p-6 sm:p-8 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="p-5 rounded-2xl bg-teal-50/60 border border-teal-100 text-center sm:text-left">
                        <span className="text-xs font-bold uppercase tracking-wider text-teal-800">
                          Recommended Daily Dose
                        </span>
                        <div className="text-4xl font-black text-teal-950 mt-1">
                          {doseResult.predictedDailyDoseMg} <span className="text-lg font-bold">mg/day</span>
                        </div>
                        <p className="text-xs text-teal-700 mt-1">Target daily pill amount</p>
                      </div>

                      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center sm:text-left">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Total Weekly Target
                        </span>
                        <div className="text-4xl font-black text-slate-900 mt-1">
                          {doseResult.predictedWeeklyDoseMg} <span className="text-lg font-bold">mg/wk</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Weekly cumulative dose</p>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Adjustment vs Standard Normal Dose (5mg)
                        </span>
                        <span
                          className={`text-sm font-extrabold font-mono ${
                            doseResult.doseAdjustmentPercent < 0 ? 'text-rose-600' : 'text-teal-700'
                          }`}
                        >
                          {doseResult.doseAdjustmentPercent > 0 ? `+${doseResult.doseAdjustmentPercent}%` : `${doseResult.doseAdjustmentPercent}%`}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium pt-1">
                        {doseResult.recommendation}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      )}


    </div>
  );
};
