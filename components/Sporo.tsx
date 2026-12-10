'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import config from '@/config';

export type Mood = 'idle' | 'happy' | 'excited' | 'thinking' | 'warning' | 'sleepy' | 'celebrate' | 'sad' | 'shy' | 'curious';
export type Arms = 'auto' | 'rest' | 'up' | 'wave' | 'point' | 'present' | 'reach' | 'hold' | 'think' | 'stop' | 'limp' | 'cover';

const K = { cap: '#D8342B', capDark: '#A81F1A', spot: '#FFF8EA', body: '#F4E8D0', shade: '#DCC9A3', line: '#3A1D17', screen: '#14201B', led: '#B8F03C', shoe: '#5B3A2E', blush: '#FF8FA3', bulb: '#FFD54A' };

// Sudut putar tiap lengan (derajat). Array dengan banyak nilai = ayunan berulang, satu nilai = pose tahan (spring).
const POSES: Record<Exclude<Arms, 'auto'>, { l: number[]; r: number[]; t?: number }> = {
  rest: { l: [6, 14, 6], r: [-6, -14, -6], t: 3.4 },
  up: { l: [150, 164, 150], r: [-150, -164, -150], t: 0.5 },
  wave: { l: [8], r: [-125, -168, -125], t: 0.42 },
  point: { l: [8], r: [-96] },
  present: { l: [8], r: [-150, -160, -150], t: 1.5 },
  reach: { l: [-38], r: [38] },
  hold: { l: [-54], r: [54] },
  think: { l: [6], r: [118, 124, 118], t: 2.4 },
  stop: { l: [8], r: [-132, -148, -132], t: 0.4 },
  limp: { l: [3, 5, 3], r: [-3, -5, -3], t: 4.5 },
  cover: { l: [-108], r: [108] },
};
const MOOD_ARMS: Record<Mood, Exclude<Arms, 'auto'>> = { idle: 'rest', happy: 'rest', excited: 'up', thinking: 'think', warning: 'stop', sleepy: 'limp', celebrate: 'up', sad: 'limp', shy: 'cover', curious: 'rest' };
const CAP_TILT: Partial<Record<Mood, number>> = { sad: -5, shy: 5, curious: 6, thinking: -4, sleepy: -6 };
const MOUTH: Record<Mood, string> = {
  idle: 'M112 105Q120 111 128 105', happy: 'M108 102Q120 116 132 102', excited: 'M108 102Q120 118 132 102Z', thinking: 'M113 107H127', warning: 'M115 106a5 4 0 1 0 10 0a5 4 0 1 0-10 0',
  sleepy: 'M116 106Q120 109 124 106', celebrate: 'M108 102Q120 118 132 102Z', sad: 'M112 111Q120 103 128 111', shy: 'M114 105Q120 109 126 105', curious: 'M115 107Q120 103 125 107',
};
const STAR = 'M0-7L2-2L7 0L2 2L0 7L-2 2L-7 0L-2-2Z';

function Face({ m, reduced }: { m: Mood; reduced: boolean }) {
  const blink = reduced ? {} : { animate: { scaleY: [1, 1, 0.08, 1] }, transition: { duration: 4.2, repeat: Infinity, times: [0, 0.9, 0.94, 1] } };
  const stroke = { stroke: K.led, strokeWidth: 4.5, strokeLinecap: 'round' as const, fill: 'none' };
  const up = (cx: number) => <path d={`M${cx - 8} 95Q${cx} 83 ${cx + 8} 95`} {...stroke} />;
  const down = (cx: number) => <path d={`M${cx - 8} 88Q${cx} 98 ${cx + 8} 88`} {...stroke} />;
  const flat = (cx: number) => <path d={`M${cx - 8} 92H${cx + 8}`} {...stroke} />;
  const rect = (cx: number, w = 14, h = 18) => <motion.rect x={cx - w / 2} y={92 - h / 2} width={w} height={h} rx={w / 2.3} fill={K.led} {...blink} />;
  let eyes: ReactNode;
  if (m === 'happy' || m === 'excited' || m === 'celebrate' || m === 'shy') eyes = <>{up(100)}{up(140)}</>;
  else if (m === 'sad') eyes = <>{down(100)}{down(140)}</>;
  else if (m === 'sleepy') eyes = <>{flat(100)}{flat(140)}</>;
  else if (m === 'thinking') eyes = <>{rect(100, 14, 18)}{flat(140)}</>;
  else if (m === 'curious') eyes = <>{rect(100, 12, 15)}{rect(140, 18, 24)}</>;
  else if (m === 'warning') eyes = <>{rect(100, 16, 20)}{rect(140, 16, 20)}<path d="M90 78L110 82M150 78L130 82" {...stroke} strokeWidth={3} /></>;
  else eyes = <>{rect(100)}{rect(140)}</>;
  const open = m === 'excited' || m === 'celebrate';
  return (
    <>
      {eyes}
      <path d={MOUTH[m]} stroke={K.led} strokeWidth={3.5} strokeLinecap="round" fill={open ? K.led : 'none'} />
      {m === 'shy' && <><ellipse cx="82" cy="104" rx="7" ry="4" fill={K.blush} opacity=".8" /><ellipse cx="158" cy="104" rx="7" ry="4" fill={K.blush} opacity=".8" /></>}
      {m === 'sad' && <motion.circle cx="146" cy="99" r="2.6" fill="#7DD3FC" animate={reduced ? {} : { y: [0, 12], opacity: [1, 0] }} transition={{ duration: 1.8, repeat: Infinity }} />}
    </>
  );
}

export function SporeBurst({ show }: { show: boolean }) {
  const reduced = useReducedMotion();
  if (reduced) return null;
  const cols = [K.cap, K.led, K.spot, K.bulb];
  return (
    <AnimatePresence>
      {show && (
        <div className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center" aria-hidden>
          {Array.from({ length: 28 }).map((_, i) => {
            const a = (i / 28) * Math.PI * 2, r = 110 + (i % 5) * 48;
            return (
              <motion.span key={i} className="absolute h-3 w-3 rounded-full" style={{ background: cols[i % 4] }}
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r + 40, scale: [0, 1.3, 0.5], opacity: [1, 1, 0] }}
                transition={{ duration: 1.4, ease: 'easeOut' }} />
            );
          })}
        </div>
      )}
    </AnimatePresence>
  );
}

type Props = { mood?: Mood; size?: number; message?: string; arms?: Arms; walking?: boolean; flip?: boolean; held?: ReactNode; still?: boolean; bubble?: 'center' | 'right'; onClick?: () => void };

export function Sporo({ mood = 'idle', size = 160, message, arms = 'auto', walking = false, flip = false, held, still, bubble = 'center', onClick }: Props) {
  const rm = useReducedMotion();
  const reduced = !!(still || (rm && config.mascot.reducedMotionFallback));
  const [clicks, setClicks] = useState(0);
  const [egg, setEgg] = useState(false);
  const [poke, setPoke] = useState(false);
  const [line, setLine] = useState<string>();
  const ref = useRef<HTMLDivElement>(null);
  const sx = useMotionValue(0), sy = useMotionValue(0);
  const ex = useSpring(sx, { stiffness: 170, damping: 16 }), ey = useSpring(sy, { stiffness: 170, damping: 16 });

  useEffect(() => { // mata mengikuti kursor / jari
    if (reduced) return;
    const h = (e: PointerEvent) => {
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.4), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 200);
      sx.set((dx / d) * 5 * k * (flip ? -1 : 1)); sy.set((dy / d) * 3 * k);
    };
    window.addEventListener('pointermove', h, { passive: true });
    return () => window.removeEventListener('pointermove', h);
  }, [reduced, flip, sx, sy]);

  const m: Mood = egg || poke ? 'celebrate' : mood;
  const pose = POSES[arms === 'auto' ? MOOD_ARMS[m] : arms];
  const energetic = !walking && (m === 'excited' || m === 'celebrate');
  const tap = () => {
    onClick?.();
    setPoke(true); setTimeout(() => setPoke(false), 800);
    const n = clicks + 1; setClicks(n);
    if (config.mascot.enableEasterEgg && n >= 5) {
      setClicks(0); setEgg(true); setLine('Sporo joget dulu!');
      setTimeout(() => { setEgg(false); setLine(undefined); }, 3000);
    }
  };
  const text = line ?? message;
  const armT = (v: number[]) => (v.length > 1 && !reduced ? { duration: pose.t ?? 2, repeat: Infinity, repeatType: 'mirror' as const, ease: 'easeInOut' as const } : { type: 'spring' as const, stiffness: 110, damping: 9 });
  const dur = walking ? 0.42 : energetic ? 0.8 : m === 'sad' || m === 'sleepy' ? 4.2 : 3.2;
  const bob = reduced ? {} : walking ? { y: [0, -7, 0], rotate: [1.6, -1.6, 1.6] }
    : energetic ? { y: [0, -26, 0, 0], scaleY: [1, 1.06, 0.9, 1], scaleX: [1, 0.96, 1.07, 1] }
    : egg ? { rotate: [0, -9, 9, -9, 9, 0] } : { y: [0, -4, 0], scaleY: [1, 1.015, 1] };
  const times = energetic ? [0, 0.45, 0.82, 1] : undefined;
  const capSway = reduced ? {} : { rotate: [(CAP_TILT[m] ?? 0) - 1.5, (CAP_TILT[m] ?? 0) + 1.5, (CAP_TILT[m] ?? 0) - 1.5], scaleY: [1, 1.025, 1] };
  const legSwing = (a: number) => (reduced || !walking ? { rotate: 0 } : { rotate: [a, -a, a] });
  const H = size * (232 / 240);

  return (
    <div ref={ref} className="relative inline-block" style={{ width: size, height: H }}>
      <AnimatePresence mode="wait">
        {text && (
          <motion.p key={text} role="status" initial={{ opacity: 0, y: 10, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            className={`absolute bottom-full z-10 mb-1 w-max max-w-[15rem] rounded-cap border-2 border-edge bg-panel px-3 py-2 text-center text-sm font-semibold leading-snug text-ink ${bubble === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}>
            {text}
          </motion.p>
        )}
      </AnimatePresence>
      <motion.div aria-hidden className="absolute bottom-0 left-1/2 h-[5%] w-[56%] -translate-x-1/2 rounded-[50%] bg-black/25"
        animate={reduced ? {} : { scaleX: energetic ? [1, 0.7, 1, 1] : [1, 0.9, 1], opacity: energetic ? [0.5, 0.25, 0.5, 0.5] : [0.5, 0.4, 0.5] }} transition={{ duration: dur, repeat: Infinity, times }} />
      <motion.button type="button" onClick={tap} aria-label={`${config.mascot.name}, maskot lab`} className="absolute inset-0 block cursor-pointer"
        style={{ originX: 0.5, originY: 1 }} whileHover={reduced ? undefined : { scale: 1.05 }} whileTap={reduced ? undefined : { scale: 0.94 }}>
        <motion.div className="h-full w-full" style={{ originX: 0.5, originY: 1 }} animate={bob} transition={{ duration: dur, repeat: Infinity, ease: 'easeInOut', times }}>
          <motion.div className="h-full w-full" animate={{ scaleX: flip ? -1 : 1 }} transition={{ type: 'spring', stiffness: 220, damping: 18 }}>
            <svg viewBox="0 0 240 232" width="100%" height="100%" role="img" aria-hidden="true" style={{ overflow: 'visible' }}>
              {/* kaki */}
              {[104, 136].map((x, i) => (
                <g key={x} transform={`translate(${x} 184)`}>
                  <motion.g animate={legSwing(i ? -22 : 22)} transition={walking && !reduced ? { duration: 0.42, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' } : { type: 'spring', stiffness: 200, damping: 16 }} style={{ originX: 0.5, originY: 0 }}>
                    <rect x="-8" y="0" width="16" height="22" rx="8" fill={K.body} stroke={K.line} strokeWidth="3" />
                    <ellipse cx="0" cy="25" rx="13" ry="7" fill={K.shoe} stroke={K.line} strokeWidth="3" />
                  </motion.g>
                </g>
              ))}
              {/* badan */}
              <rect x="88" y="128" width="64" height="62" rx="18" fill={K.body} stroke={K.line} strokeWidth="3.5" />
              <rect x="100" y="146" width="40" height="26" rx="9" fill={K.shade} stroke={K.line} strokeWidth="2.5" />
              {[110, 120, 130].map((x, i) => (
                <motion.circle key={x} cx={x} cy="159" r="3.4" fill={[K.led, K.bulb, K.cap][i]} animate={reduced ? {} : { opacity: [0.35, 1, 0.35] }} transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.3 }} />
              ))}
              {/* topi */}
              <motion.g animate={capSway} transition={{ duration: dur, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }} style={{ originX: 0.5, originY: 1 }}>
                <motion.g animate={reduced ? {} : { rotate: [-8, 8, -8] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }} style={{ originX: 0.5, originY: 1 }}>
                  <line x1="120" y1="26" x2="120" y2="6" stroke={K.line} strokeWidth="3.5" strokeLinecap="round" />
                  <motion.circle cx="120" cy="5" r="11" fill={K.bulb} animate={reduced ? {} : { opacity: [0.15, 0.4, 0.15], scale: [1, 1.35, 1] }} transition={{ duration: 1.6, repeat: Infinity }} />
                  <circle cx="120" cy="5" r="6" fill={K.bulb} stroke={K.line} strokeWidth="3" />
                </motion.g>
                <path d="M14 124C14 56 66 22 120 22s106 34 106 102z" fill={K.cap} stroke={K.line} strokeWidth="4" />
                <path d="M34 90C38 62 62 40 96 34" stroke="#fff" strokeOpacity=".28" strokeWidth="6" strokeLinecap="round" fill="none" />
                <rect x="10" y="114" width="220" height="20" rx="10" fill={K.capDark} stroke={K.line} strokeWidth="4" />
                {[[46, 92, 11], [196, 90, 10], [120, 46, 12], [78, 54, 8], [164, 52, 9], [208, 66, 6]].map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={K.spot} />)}
                <rect x="64" y="72" width="112" height="46" rx="23" fill={K.screen} stroke={K.line} strokeWidth="3" />
                <motion.g style={{ x: ex, y: ey }}><Face m={m} reduced={reduced} /></motion.g>
                {m === 'sleepy' && !reduced && <motion.text x="188" y="64" fontSize="20" fontWeight="800" fill={K.spot} animate={{ y: [0, -24], opacity: [0, 1, 0] }} transition={{ duration: 2.6, repeat: Infinity }}>z</motion.text>}
                {m === 'thinking' && !reduced && [0, 1, 2].map((i) => <motion.circle key={i} cx={196 + i * 10} cy={40 - i * 12} r={3 + i} fill={K.spot} animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.25 }} />)}
                {m === 'celebrate' && !reduced && [[30, 52], [212, 44], [120, 2]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><motion.path d={STAR} fill={K.bulb} animate={{ rotate: [0, 90], scale: [0.6, 1.3, 0.6] }} transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.25 }} style={{ originX: 0.5, originY: 0.5 }} /></g>)}
              </motion.g>
              {/* lengan */}
              {[{ x: 84, v: pose.l, s: 1 }, { x: 156, v: pose.r, s: -1 }].map(({ x, v }, i) => (
                <g key={i} transform={`translate(${x} 150)`}>
                  <motion.g animate={{ rotate: reduced ? v[0] : v }} transition={armT(v)} style={{ originX: 0.5, originY: 0.08 }}>
                    <rect x="-6.5" y="-3" width="13" height="38" rx="6.5" fill={K.body} stroke={K.line} strokeWidth="3" />
                    <circle cx="0" cy="38" r="8.5" fill={K.body} stroke={K.line} strokeWidth="3" />
                    <circle cx="0" cy="0" r="4" fill={K.shade} stroke={K.line} strokeWidth="2" />
                  </motion.g>
                </g>
              ))}
            </svg>
          </motion.div>
          {held && <div className="pointer-events-none absolute left-1/2 top-[70%] z-[1] -translate-x-1/2 -translate-y-1/2">{held}</div>}
        </motion.div>
      </motion.button>
    </div>
  );
}
