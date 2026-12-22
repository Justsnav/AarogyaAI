import React from 'react';

const TEAL = '#0d9488';
const PALE = '#d5efe9';
const CORAL = '#f9704d';

const SHAPES = {
  Tablet: (
    <>
      <circle cx="24" cy="24" r="15" fill={PALE} stroke={TEAL} strokeWidth="2.5" />
      <path d="M14 30 34 18" stroke={TEAL} strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  Capsule: (
    <g transform="rotate(-40 24 24)">
      <path d="M24 15H15a9 9 0 0 0 0 18h9Z" fill={CORAL} />
      <path d="M24 15h9a9 9 0 0 1 0 18h-9Z" fill={PALE} />
      <rect x="6" y="15" width="36" height="18" rx="9" fill="none" stroke={TEAL} strokeWidth="2.5" />
    </g>
  ),
  Injection: (
    <>
      <path d="M17 14h14v4l3 5v15a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V23l3-5Z" fill="#fff" stroke={TEAL} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M15.3 28h17.4v9.5a2 2 0 0 1-2 2H17.3a2 2 0 0 1-2-2Z" fill={PALE} />
      <rect x="16" y="7" width="16" height="7" rx="2" fill={CORAL} />
    </>
  ),
  Inhaler: (
    <>
      <rect x="21" y="5" width="13" height="17" rx="3" fill={CORAL} />
      <path d="M18 16h19v20a3 3 0 0 1-3 3H11a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h7Z" fill={PALE} stroke={TEAL} strokeWidth="2.5" strokeLinejoin="round" />
    </>
  ),
};

export const DosageFormIcon = ({ form, className = 'h-12 w-12' }) => (
  <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
    {SHAPES[form] || SHAPES.Tablet}
  </svg>
);
