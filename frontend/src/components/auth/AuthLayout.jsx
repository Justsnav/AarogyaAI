import React from 'react';
import { Dna } from 'lucide-react';
import { CapsuleHelix } from './CapsuleHelix';

// Mirrors the gene-drug pairs in services/medication/cpicKnowledgeBase.js
const GENE_DRUG_PAIRS = [
  ['CYP2C19', 'Clopidogrel'],
  ['CYP2D6', 'Codeine'],
  ['SLCO1B1', 'Simvastatin'],
  ['CYP2C9', 'Warfarin'],
  ['TPMT', 'Azathioprine'],
  ['DPYD', 'Fluorouracil'],
];

const Brand = () => (
  <div className="flex items-center gap-3">
    <div className="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center">
      <Dna className="w-6 h-6" />
    </div>
    <span className="text-xl font-extrabold tracking-tight text-white">
      Aarogya<span className="text-teal-300">AI</span>
    </span>
  </div>
);

export const AuthLayout = ({ title, subtitle, children }) => (
  <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1.2fr_1fr]">
    <aside className="relative overflow-hidden bg-[#062f2d] text-white lg:sticky lg:top-0 lg:h-screen">
      <div
        className="absolute inset-0 hidden lg:block"
        style={{ background: 'radial-gradient(circle at 78% 42%, #0f5b55 0%, rgba(6,47,45,0) 58%)' }}
      />
      <CapsuleHelix className="absolute hidden lg:block h-[124%] -top-[12%] right-[-24%] xl:right-[-9%] 2xl:right-[-2%] rotate-[18deg]" />

      <div className="relative flex h-full flex-col justify-between gap-10 px-6 py-5 lg:p-12 xl:p-16">
        <Brand />

        <div className="hidden lg:block max-w-[22rem] xl:max-w-[29rem]">
          <p className="text-4xl xl:text-[3.25rem] font-bold leading-[1.08] tracking-tight text-balance">
            The right medicine starts with your genes.
          </p>
          <p className="mt-5 max-w-[22rem] xl:max-w-[24rem] text-base leading-relaxed text-teal-50/80">
            AarogyaAI reads your genomic report and checks each prescription
            against how your body processes it.
          </p>
        </div>

        <div className="hidden lg:block max-w-[18rem] 2xl:max-w-[24rem]">
          <p className="text-sm font-semibold text-teal-200">Gene and drug pairs we check</p>
          <dl className="mt-3 grid grid-cols-2 gap-x-6">
            {GENE_DRUG_PAIRS.map(([gene, drug]) => (
              <div key={gene} className="border-t border-white/15 py-2.5">
                <dt className="font-mono text-xs text-teal-300">{gene}</dt>
                <dd className="text-sm font-medium text-white">{drug}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </aside>

    <main className="flex items-center justify-center px-6 py-10 sm:px-10 lg:min-h-screen">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>
    </main>
  </div>
);
