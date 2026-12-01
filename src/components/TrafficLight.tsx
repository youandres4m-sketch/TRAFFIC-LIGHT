import { motion } from 'motion/react';
import React from 'react';
import { TrafficLightStatus } from '../types';

interface TrafficLightProps {
  status: TrafficLightStatus;
  points?: number;
  size?: 'lg' | 'md';
}

interface LensConfig {
  id: TrafficLightStatus;
  label: string;
  activeBg: string;
  activeGlow: string;
  inactiveBg: string;
  visorTint: string;
}

const LENSES: LensConfig[] = [
  {
    id: 'red',
    label: 'Red',
    activeBg:
      'radial-gradient(circle at 38% 32%, #f87171 0%, #ef4444 38%, #dc2626 72%, #991b1b 100%)',
    activeGlow:
      '0 0 30px rgba(239, 68, 68, 0.78), 0 0 72px rgba(239, 68, 68, 0.38), inset 0 2px 6px rgba(255, 255, 255, 0.35)',
    inactiveBg:
      'radial-gradient(circle at 50% 45%, #2a181c 0%, #191318 65%, #110f14 100%)',
    visorTint: 'rgba(239, 68, 68, 0.14)',
  },
  {
    id: 'orange',
    label: 'Orange',
    activeBg:
      'radial-gradient(circle at 38% 32%, #fef08a 0%, #fb923c 38%, #ea580c 72%, #9a3412 100%)',
    activeGlow:
      '0 0 28px rgba(249, 115, 22, 0.72), 0 0 64px rgba(249, 115, 22, 0.34), inset 0 2px 6px rgba(255, 255, 255, 0.45)',
    inactiveBg:
      'radial-gradient(circle at 50% 45%, #2a2016 0%, #1a1612 65%, #111013 100%)',
    visorTint: 'rgba(249, 115, 22, 0.14)',
  },
  {
    id: 'green',
    label: 'Green',
    activeBg:
      'radial-gradient(circle at 38% 32%, #bbf7d0 0%, #22c55e 38%, #16a34a 72%, #14532d 100%)',
    activeGlow:
      '0 0 28px rgba(34, 197, 94, 0.72), 0 0 64px rgba(34, 197, 94, 0.34), inset 0 2px 6px rgba(255, 255, 255, 0.45)',
    inactiveBg:
      'radial-gradient(circle at 50% 45%, #14271f 0%, #111a18 65%, #0e1316 100%)',
    visorTint: 'rgba(34, 197, 94, 0.14)',
  },
];

export const TrafficLight: React.FC<TrafficLightProps> = ({
  status,
  points = 0,
  size = 'lg',
}) => {
  const isLarge = size === 'lg';
  const lensDim = isLarge ? 'w-24 h-24 sm:w-28 sm:h-28' : 'w-14 h-14';
  const housingPadding = isLarge ? 'px-5 py-6 sm:px-6 sm:py-7 gap-4 sm:gap-5' : 'px-3.5 py-4 gap-3';

  const ambientColor =
    status === 'green'
      ? 'rgba(34, 197, 94, 0.16)'
      : status === 'orange'
        ? 'rgba(249, 115, 22, 0.18)'
        : 'rgba(239, 68, 68, 0.22)';

  const numberSizeClass =
    points >= 1000
      ? 'text-2xl sm:text-3xl'
      : points >= 100
        ? 'text-3xl sm:text-4xl'
        : points >= 10
          ? 'text-4xl sm:text-[2.75rem]'
          : 'text-5xl sm:text-[3.5rem]';

  return (
    <div
      className="relative flex flex-col items-center select-none"
      role="img"
      aria-label={`Traffic light showing ${status} active${status === 'red' && points > 0 ? `, ${points} points` : ''}`}
    >
      {/* Subtle stage ambient glow behind housing */}
      <div
        className="pointer-events-none absolute -inset-6 rounded-full blur-2xl transition-colors duration-200"
        style={{ background: ambientColor }}
      />

      {/* Top mounting bracket cap */}
      <div className="relative z-10 h-2.5 w-14 rounded-t-md border border-b-0 border-slate-700/80 bg-gradient-to-b from-slate-700 to-slate-800 shadow-sm" />

      {/* Main anodized housing */}
      <div
        className={`relative z-10 flex flex-col items-center rounded-[2.25rem] border border-slate-700/75 bg-gradient-to-b from-[#1e2638] via-[#131927] to-[#0d121d] shadow-[0_24px_48px_-12px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.08)] ${housingPadding}`}
      >
        {LENSES.map((lens) => {
          const isActive = status === lens.id;
          const showRedNumber = lens.id === 'red' && isActive && points > 0;

          return (
            <div key={lens.id} className="relative flex items-center justify-center">
              {/* Recessed hood / bezel */}
              <div
                className="relative rounded-full p-1.5 shadow-[inset_0_4px_10px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.06)]"
                style={{
                  background: '#090d16',
                  border: `1px solid ${isActive ? lens.visorTint : 'rgba(51,65,85,0.35)'}`,
                }}
              >
                {/* Upper hood overhang accent */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2 top-0.5 h-3 rounded-t-full border-t border-slate-600/35"
                />

                {/* Circular lens */}
                <div
                  className={`relative flex items-center justify-center rounded-full transition-all duration-200 ease-out ${lensDim}`}
                  style={{
                    background: isActive ? lens.activeBg : lens.inactiveBg,
                    boxShadow: isActive
                      ? lens.activeGlow
                      : 'inset 0 4px 12px rgba(0, 0, 0, 0.85), inset 0 -1px 2px rgba(255, 255, 255, 0.04)',
                    transform: isActive ? 'scale(1.02)' : 'scale(0.98)',
                  }}
                >
                  {/* Subtle LED micro-grid texture */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full opacity-25"
                    style={{
                      backgroundImage:
                        'radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1px)',
                      backgroundSize: isLarge ? '6px 6px' : '4px 4px',
                    }}
                  />

                  {/* Specular glass reflection crescent */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-[18%] top-[12%] h-[26%] w-[46%] -rotate-12 rounded-full transition-opacity duration-200 ${
                      isActive ? 'opacity-45' : 'opacity-15'
                    }`}
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 100%)',
                    }}
                  />

                  {/* Centered white score inside active red lens */}
                  {showRedNumber && (
                    <motion.span
                      key={points}
                      initial={{ scale: 0.78, opacity: 0.5 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                      className={`relative z-10 font-display font-extrabold tracking-tight text-white tabular-nums leading-none drop-shadow-[0_2px_10px_rgba(69,10,10,0.92)] ${numberSizeClass}`}
                    >
                      {points}
                    </motion.span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom pole mount collar */}
      <div className="relative z-10 h-3 w-10 rounded-b-md border border-t-0 border-slate-800 bg-gradient-to-b from-slate-800 to-slate-900" />
    </div>
  );
};

interface MiniTrafficLightProps {
  status: TrafficLightStatus;
}

export const MiniTrafficLight: React.FC<MiniTrafficLightProps> = ({ status }) => {
  return (
    <div
      className="flex flex-col items-center gap-1 rounded-lg border border-slate-700/70 bg-[#0d1320] px-1.5 py-1.5 shadow-inner shrink-0"
      aria-hidden="true"
    >
      <span
        className={`h-2.5 w-2.5 rounded-full transition-all duration-150 ${
          status === 'red'
            ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.85)]'
            : 'bg-red-950/60 border border-red-900/30'
        }`}
      />
      <span
        className={`h-2.5 w-2.5 rounded-full transition-all duration-150 ${
          status === 'orange'
            ? 'bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.85)]'
            : 'bg-orange-950/60 border border-orange-900/30'
        }`}
      />
      <span
        className={`h-2.5 w-2.5 rounded-full transition-all duration-150 ${
          status === 'green'
            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]'
            : 'bg-emerald-950/60 border border-emerald-900/30'
        }`}
      />
    </div>
  );
};
