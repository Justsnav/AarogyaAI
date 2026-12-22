import React from 'react';
import { CapsuleHelix } from '../auth/CapsuleHelix';

export const HeroBanner = ({ title, description, children }) => (
  <section className="relative overflow-hidden rounded-xl bg-[#0b3d3a] text-white">
    <CapsuleHelix className="absolute right-[8%] top-1/2 hidden h-[760px] -translate-y-1/2 rotate-[38deg] lg:block" />
    <div className="relative p-6 sm:p-10 lg:max-w-[60%]">
      <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-teal-50/80">{description}</p>
      {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
    </div>
  </section>
);
