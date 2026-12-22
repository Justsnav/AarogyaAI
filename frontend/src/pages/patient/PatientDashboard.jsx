import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Dna, FileText, ShieldCheck, Stethoscope } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { usePatient } from '../../hooks/usePatient';
import { useMedicines } from '../../hooks/useMedicines';
import { CATEGORIES } from '../../utils/categories';
import { parseGenotype, phenotypeVariant, safetyBadge } from '../../utils/genomics';
import { Badge } from '../../components/common/Badge';
import { LoadingSkeleton } from '../../components/common/Tabs';
import { CapsuleHelix } from '../../components/auth/CapsuleHelix';
import { MedicineSearch } from '../../components/shop/MedicineSearch';
import { MedicineGrid } from '../../components/shop/MedicineGrid';

const SERVICES = [
  { to: '/genomic-vault', title: 'DNA report', text: 'Upload or view', icon: Dna, style: 'bg-emerald-100 text-emerald-800' },
  { to: '/appointments', title: 'Book a doctor', text: 'Choose a date', icon: Stethoscope, style: 'bg-violet-100 text-violet-800' },
  { to: '/prescriptions', title: 'Prescriptions', text: 'From your doctor', icon: FileText, style: 'bg-amber-100 text-amber-900' },
  { to: '/safety-history', title: 'Safety checks', text: 'Past results', icon: ShieldCheck, style: 'bg-rose-100 text-rose-800' },
];

// Example medicines whose guidelines depend on each gene
const GENE_MEDICINES = {
  CYP2C19: 'clopidogrel and omeprazole',
  CYP2D6: 'codeine and tramadol',
  CYP2C9: 'warfarin',
  VKORC1: 'warfarin',
  CYP2B6: 'efavirenz',
  SLCO1B1: 'simvastatin',
  TPMT: 'azathioprine',
  NUDT15: 'azathioprine',
  DPYD: 'fluorouracil and capecitabine',
  UGT1A1: 'atazanavir',
  NAT2: 'isoniazid',
};

const COMMON_MEDICINES = ['Aspirin', 'Metformin', 'Omeprazole', 'Clopidogrel'];

const SectionTitle = ({ children, to, linkText }) => (
  <div className="mb-4 flex items-baseline justify-between gap-4">
    <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">{children}</h2>
    {to && (
      <Link to={to} className="flex-shrink-0 text-base font-semibold text-teal-700 hover:underline">
        {linkText}
      </Link>
    )}
  </div>
);

export const PatientDashboard = () => {
  const { profile } = useAuth();
  const { safetyHistory, fetchSafetyHistory } = usePatient();
  const { medicines, loading } = useMedicines();

  useEffect(() => {
    fetchSafetyHistory();
  }, [fetchSafetyHistory]);

  const summary = profile?.genotypeSummary || '';
  const genes = /no genomic profile/i.test(summary)
    ? []
    : parseGenotype(summary).map((g) => ({ ...g, phenotype: profile?.metabolizerProfile?.[g.gene] || 'Unknown' }));
  const severity = { critical: 0, warning: 1 };
  const findings = genes
    .filter((g) => phenotypeVariant(g.phenotype) in severity)
    .sort((a, b) => severity[phenotypeVariant(a.phenotype)] - severity[phenotypeVariant(b.phenotype)]);
  const commonMedicines = COMMON_MEDICINES.map((name) => medicines.find((m) => m.name === name)).filter(Boolean);

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-xl bg-[#0b3d3a] px-5 py-10 sm:py-12">
        <CapsuleHelix className="absolute -left-10 top-1/2 hidden h-[560px] -translate-y-1/2 rotate-[24deg] lg:block" />
        <CapsuleHelix className="absolute -right-10 top-1/2 hidden h-[560px] -translate-y-1/2 -rotate-[24deg] lg:block" />
        <div className="relative mx-auto max-w-2xl text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">Buy medicines that suit your genes</h1>
          <div className="mt-6">
            <MedicineSearch large />
          </div>
        </div>
      </section>

      <section aria-label="Services" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map(({ to, title, text, icon: Icon, style }) => (
          <Link key={to} to={to} className={`flex items-center gap-4 rounded-xl p-4 transition-shadow hover:shadow-md ${style}`}>
            <Icon className="h-9 w-9 flex-shrink-0" strokeWidth={1.6} />
            <span className="flex-1">
              <span className="block text-lg font-semibold leading-tight text-slate-900">{title}</span>
              <span className="mt-0.5 block text-sm font-medium">{text}</span>
            </span>
            <ChevronRight className="h-5 w-5 text-slate-900" />
          </Link>
        ))}
      </section>

      <section>
        <SectionTitle>Browse by health condition</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {CATEGORIES.map(({ id, label, icon: Icon }) => (
            <Link
              key={id}
              to={`/medicine-shopping?category=${encodeURIComponent(id)}`}
              className="flex flex-col items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 hover:border-teal-700 sm:flex-row sm:items-center sm:gap-4"
            >
              <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-800 sm:h-16 sm:w-16">
                <Icon className="h-8 w-8" strokeWidth={1.6} fill="#fdba74" />
              </span>
              <span className="text-base font-medium text-slate-900">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle to="/medicine-shopping" linkText="View all">Common medicines</SectionTitle>
        {loading ? <LoadingSkeleton count={2} height="h-40" /> : <MedicineGrid medicines={commonMedicines} />}
      </section>

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <section>
          <SectionTitle to="/genomic-vault" linkText={genes.length > 0 ? 'Full report' : 'Upload file'}>
            Your DNA report
          </SectionTitle>
          <div className="rounded-xl border border-slate-200 bg-white">
            {genes.length === 0 ? (
              <p className="p-5 text-base text-slate-600">
                Upload your DNA file so medicines can be checked against your genes.
              </p>
            ) : findings.length === 0 ? (
              <p className="p-5 text-base text-slate-600">
                No altered medicine genes were found among the {genes.length} genes read.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {findings.map(({ gene, phenotype }, i) => (
                  <li key={`${gene}-${i}`} className="flex items-center justify-between gap-4 p-4">
                    <div>
                      <p className="text-base font-semibold text-slate-900">{gene}</p>
                      {GENE_MEDICINES[gene] && (
                        <p className="text-sm text-slate-600">Affects {GENE_MEDICINES[gene]}</p>
                      )}
                    </div>
                    <Badge variant={phenotypeVariant(phenotype)}>{phenotype}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section>
          <SectionTitle to="/safety-history" linkText="View all">Recent safety checks</SectionTitle>
          <div className="rounded-xl border border-slate-200 bg-white">
            {safetyHistory.length === 0 ? (
              <p className="p-5 text-base text-slate-600">Medicines you add to the cart are checked and listed here.</p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {safetyHistory.slice(0, 3).map((check) => (
                  <li key={check._id} className="flex items-center justify-between gap-4 p-4">
                    <div>
                      <p className="text-base font-semibold text-slate-900">{check.requestedMedication}</p>
                      <p className="text-sm text-slate-600">
                        {new Date(check.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <Badge variant={safetyBadge(check).variant}>{safetyBadge(check).label}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
