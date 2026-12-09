'use client';
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import config from '@/config';

export type Mood = 'idle' | 'happy' | 'excited' | 'thinking' | 'warning' | 'sleepy' | 'celebrate' | 'sad' | 'shy' | 'curious';
const LIME = '#B8F03C';

function Eyes({ mood, still }: { mood: Mood; still: boolean }) {
  const arc = (d: string, x: number) => <path key={x} d={d} transform={`translate(${x} 0)`} stroke={LIME} strokeWidth="4" strokeLinecap="round" fill="none" />;
  if (['happy', 'excited', 'celebrate', 'shy'].includes(mood)) return <>{arc('M-8 3Q0 -7 8 3', 76)}{arc('M-8 3Q0 -7 8 3', 124)}</>;
  if (mood === 'sad') return <>{arc('M-8 -2Q0 8 8 -2', 76)}{arc('M-8 -2Q0 8 8 -2', 124)}</>;
  if (mood === 'sleepy') return <>{arc('M-8 0H8', 76)}{arc('M-8 0H8', 124)}</>;
  const big = mood === 'curious' || mood === 'thinking';
  const blink = still ? {} : { scaleY: [1, 1, 0.1, 1], transition: { duration: 4, repeat: Infinity, times: [0, 0.9, 0.94, 1] } };
  return (
    <>
      <motion.rect x={69} y={-7} width={14} height={mood === 'warning' ? 18 : 14} rx={4} fill={LIME} animate={blink} style={{ originY: 0.5, transformBox: 'fill-box' }} />
      <motion.rect x={117} y={big ? -10 : -7} width={big ? 20 : 14} height={big ? 20 : 14} rx={4} fill={LIME} animate={blink} style={{ originY: 0.5, transformBox: 'fill-box' }} />
    </>
  );
}

const mouth: Record<Mood, string> = {
  idle: 'M90 20Q100 26 110 20', happy: 'M88 18Q100 32 112 18', excited: 'M86 16Q100 36 114 16Z', thinking: 'M92 22H108', warning: 'M90 24Q100 16 110 24',
  sleepy: 'M95 22Q100 26 105 22', celebrate: 'M86 16Q100 36 114 16Z', sad: 'M90 26Q100 16 110 26', shy: 'M94 22Q100 26 106 22', curious: 'M96 22Q100 18 104 22',
};

export function SporeBurst({ show }: { show: boolean }) {
  const reduced = useReducedMotion();
  if (reduced) return null;
  return (
    <AnimatePresence>
      {show && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center" aria-hidden>
          {Array.from({ length: 22 }).map((_, i) => {
            const a = (i / 22) * Math.PI * 2, r = 120 + (i % 4) * 50;
            return (
              <motion.span key={i} className="absolute h-3 w-3 rounded-full" style={{ background: i % 3 ? LIME : '#7A5230' }}
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r - 30, scale: [0, 1.3, 0.6], opacity: [1, 1, 0] }}
                transition={{ duration: 1.3, ease: 'easeOut' }} />
            );
          })}
        </div>
      )}
    </AnimatePresence>
  );
}

export function Sporo({ mood = 'idle', size = 160, message, onClick }: { mood?: Mood; size?: number; message?: string; onClick?: () => void }) {
  const reduced = useReducedMotion() && config.mascot.reducedMotionFallback;
  const [clicks, setClicks] = useState(0);
  const [egg, setEgg] = useState(false);
  const [bubble, setBubble] = useState<string | undefined>(undefined);
  const energetic = mood === 'excited' || mood === 'celebrate' || egg;

  const tap = () => {
    onClick?.();
    const n = clicks + 1;
    setClicks(n);
    if (config.mascot.enableEasterEgg && n >= 5) {
      setClicks(0); setEgg(true); setBubble('Sporo joget dulu~ 🍄💃');
      setTimeout(() => { setEgg(false); setBubble(undefined); }, 2600);
    }
  };
  const text = bubble ?? message;
  const bob = reduced ? {} : { y: energetic ? [0, -14, 0] : [0, -3, 0], scaleY: energetic ? [1, 1.04, 0.96, 1] : [1, 1.02, 1], rotate: egg ? [0, -12, 12, -12, 12, 0] : 0 };

  return (
    <div className="inline-flex flex-col items-center">
      <AnimatePresence mode="wait">
        {text && (
          <motion.p key={text} role="status" initial={{ opacity: 0, y: 8, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="relative mb-2 max-w-[17rem] rounded-cap border-2 border-mossdeep bg-sporelight px-4 py-2 text-center text-sm font-semibold">
            {text}
          </motion.p>
        )}
      </AnimatePresence>
      <motion.button type="button" onClick={tap} aria-label={`${config.mascot.name}, maskot lab`} whileHover={reduced ? undefined : { scale: 1.06, rotate: -2 }}
        whileTap={reduced ? undefined : { scale: 0.92 }} animate={bob} transition={{ duration: energetic ? 0.7 : 3.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ width: size, height: size * 1.1, background: 'none', border: 0, transformOrigin: '50% 100%' }}>
        <svg viewBox="0 0 200 220" width="100%" height="100%" role="img" aria-hidden>
          {/* antena spora */}
          <motion.g animate={reduced ? {} : { rotate: [-6, 6, -6] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }} style={{ transformOrigin: '100px 40px' }}>
            <line x1="100" y1="40" x2="100" y2="14" stroke="#16240F" strokeWidth="4" />
            <circle cx="100" cy="10" r="7" fill={LIME} stroke="#16240F" strokeWidth="3" />
          </motion.g>
          {/* tudung jamur */}
          <path d="M18 100C18 52 56 34 100 34s82 18 82 66z" fill={mood === 'warning' ? '#7A5230' : '#2F4A2B'} stroke="#16240F" strokeWidth="4" />
          <circle cx="58" cy="70" r="9" fill="#E8EDDA" /><circle cx="128" cy="62" r="7" fill="#E8EDDA" /><circle cx="152" cy="88" r="5" fill="#E8EDDA" />
          {/* badan robot */}
          <rect x="44" y="100" width="112" height="82" rx="18" fill="#C9D3B2" stroke="#16240F" strokeWidth="4" />
          <rect x="56" y="110" width="88" height="46" rx="12" fill="#16240F" />
          <g transform="translate(0 124)"><Eyes mood={mood} still={!!reduced} />
            <path d={mouth[mood]} transform="translate(0 6)" stroke={LIME} strokeWidth="3.5" strokeLinecap="round" fill={mood === 'excited' || mood === 'celebrate' ? LIME : 'none'} /></g>
          {mood === 'shy' && <><circle cx="64" cy="146" r="6" fill="#E9A23B" opacity=".7" /><circle cx="136" cy="146" r="6" fill="#E9A23B" opacity=".7" /></>}
          {mood === 'warning' && <text x="100" y="178" textAnchor="middle" fontSize="18" fontWeight="800" fill="#7A5230">!</text>}
          {/* kaki + lengan */}
          <rect x="62" y="182" width="22" height="22" rx="8" fill="#2F4A2B" stroke="#16240F" strokeWidth="4" />
          <rect x="116" y="182" width="22" height="22" rx="8" fill="#2F4A2B" stroke="#16240F" strokeWidth="4" />
          <motion.rect x="26" y="116" width="16" height="44" rx="8" fill="#C9D3B2" stroke="#16240F" strokeWidth="4" animate={energetic && !reduced ? { rotate: [0, -35, 0] } : {}} transition={{ duration: 0.6, repeat: Infinity }} style={{ transformOrigin: '34px 120px' }} />
          <motion.rect x="158" y="116" width="16" height="44" rx="8" fill="#C9D3B2" stroke="#16240F" strokeWidth="4" animate={energetic && !reduced ? { rotate: [0, 35, 0] } : {}} transition={{ duration: 0.6, repeat: Infinity }} style={{ transformOrigin: '166px 120px' }} />
        </svg>
        {!reduced && [0, 1, 2].map((i) => (
          <motion.span key={i} aria-hidden className="pointer-events-none absolute rounded-full bg-lime" style={{ width: 6, height: 6, left: `${30 + i * 20}%`, top: '10%' }}
            animate={{ y: [0, -40, -70], opacity: [0, 0.9, 0], x: [0, i % 2 ? 10 : -10, 0] }} transition={{ duration: 3.5, repeat: Infinity, delay: i * 1.1 }} />
        ))}
      </motion.button>
    </div>
  );
}
