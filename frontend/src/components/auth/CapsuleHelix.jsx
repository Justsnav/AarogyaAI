import React, { useEffect, useState } from 'react';

// A DNA double helix whose base pairs are medicine capsules.
const AMPLITUDE = 118;
const HEIGHT = 1100;
const RUNG_GAP = 50;
const RUNG_COUNT = HEIGHT / RUNG_GAP + 1;
const RADIUS = 13;
const TWIST = 0.0092; // radians per unit of height
const SPEED = 0.00032; // radians per millisecond
const SAMPLE = 10;

// One half of a capsule: flat at the centre line, rounded at the outer end.
const halfCapsule = (x) => {
  const dir = x < 0 ? -1 : 1;
  const straight = Math.max(Math.abs(x) - RADIUS, 0) * dir;
  return `M0 ${-RADIUS} H${straight} A${RADIUS} ${RADIUS} 0 0 ${dir > 0 ? 1 : 0} ${straight} ${RADIUS} H0 Z`;
};

const buildStrands = (rotation) => {
  let front = '';
  let back = '';
  for (let y = 0; y < HEIGHT; y += SAMPLE) {
    const a = y * TWIST + rotation;
    const b = (y + SAMPLE) * TWIST + rotation;
    for (const side of [1, -1]) {
      const segment = `M${(side * AMPLITUDE * Math.cos(a)).toFixed(1)} ${y}L${(side * AMPLITUDE * Math.cos(b)).toFixed(1)} ${y + SAMPLE}`;
      if (side * Math.sin((a + b) / 2) > 0) front += segment;
      else back += segment;
    }
  }
  return { front, back };
};

export const CapsuleHelix = ({ className = '' }) => {
  const [rotation, setRotation] = useState(0.5);

  useEffect(() => {
    // Skip the animation on small screens (helix hidden) and for reduced motion.
    const motion = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    let frame;
    let last;
    const tick = (now) => {
      if (last !== undefined) {
        const delta = Math.min(now - last, 50);
        setRotation((r) => (r + delta * SPEED) % (Math.PI * 2));
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = undefined;
      if (motion.matches) frame = requestAnimationFrame(tick);
    };
    sync();
    motion.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', sync);
    };
  }, []);

  const { front, back } = buildStrands(rotation);

  return (
    <svg viewBox={`-150 0 300 ${HEIGHT}`} className={className} aria-hidden="true">
      <defs>
        <linearGradient id="capsule-ivory" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#e6f2ee" />
          <stop offset="1" stopColor="#9fc4bb" />
        </linearGradient>
        <linearGradient id="capsule-teal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5eead4" />
          <stop offset="0.5" stopColor="#14b8a6" />
          <stop offset="1" stopColor="#0b6f66" />
        </linearGradient>
        <linearGradient id="capsule-coral" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb59e" />
          <stop offset="0.5" stopColor="#f9704d" />
          <stop offset="1" stopColor="#b8401f" />
        </linearGradient>
      </defs>

      <path d={back} fill="none" stroke="#17645d" strokeWidth="7" strokeLinecap="round" />

      {Array.from({ length: RUNG_COUNT }, (_, i) => {
        const y = i * RUNG_GAP;
        const x = AMPLITUDE * Math.cos(y * TWIST + rotation);
        const reach = Math.max(Math.abs(x) - RADIUS, 0);
        return (
          <g key={i} transform={`translate(0 ${y})`}>
            <path d={halfCapsule(x)} fill={i % 4 === 1 ? 'url(#capsule-coral)' : 'url(#capsule-teal)'} />
            <path d={halfCapsule(-x)} fill="url(#capsule-ivory)" />
            <line x1={-reach} x2={reach} y1={-6} y2={-6} stroke="#fff" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      })}

      <path d={front} fill="none" stroke="#a7e8dc" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
};
