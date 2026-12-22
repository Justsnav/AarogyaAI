import React from 'react';

export const StomachIcon = ({ strokeWidth = 2, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M9 2v5c0 2-1 3-1 5 0 1.700-1.200 2.500-2.500 3C4 15.600 3 17 3 19v3h3v-2c0-1 .600-1.500 1.500-1.200C13.500 21 21 18 21 11c0-3-1.800-5-4.200-5C15 6 13.800 7 13 8V2" />
  </svg>
);
