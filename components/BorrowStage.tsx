'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useAnimation, useReducedMotion } from 'framer-motion';
import config from '@/config';
import { Sporo, SporeBurst, type Arms, type Mood } from './Sporo';
import Icon from './Icon';

type Rect = { left: number; top: number; width: number; height: number };
type Props = { from: Rect; label: string; onPicked: () => void; activate: () => Promise<string | null>; summary: { item: string; qty: number; due: string }; onClose: () => void };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function geometry(from: Rect) {
  const vw = window.innerWidth, vh = window.innerHeight;
  const S = Math.min(150, Math.max(104, vw * 0.3)), H = S * (232 / 240);
  const bw = Math.min(260, vw - 48), bh = 84, ground = vh * 0.6;
  const px = Math.min(vw - S - 4, Math.max(4, from.left + from.width / 2 - S / 2));
  const py = Math.min(vh - H - 8, Math.max(8, from.top + from.height / 2 - H * 0.78));
  return { vw, vh, S, H, bw, bh, px, py, tx: Math.min(vw - S - 8, Math.max(8, vw / 2 + bw / 2 - S * 0.45)), ty: ground - H, bl: vw / 2 - bw / 2, bt: ground - bh + 8 };
}

// Urutan: Sporo berjalan dari kanan, berdiri di depan tombol, mengambilnya, membawanya ke tengah,
// menaruhnya di lantai, lalu menunjuk. Setelah ditekan: merayakan dan pergi.
export default function BorrowStage({ from, label, onPicked, activate, summary, onClose }: Props) {
  const reduced = useReducedMotion();
  const ctrl = useAnimation();
  const geo = useRef(geometry(from));
  const [mood, setMood] = useState<Mood>('happy');
  const [arms, setArms] = useState<Arms>('auto');
  const [walking, setWalking] = useState(false);
  const [flip, setFlip] = useState(true);
  const [held, setHeld] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [msg, setMsg] = useState<string>();
  const [phase, setPhase] = useState<'run' | 'ready' | 'busy' | 'done' | 'end'>('run');
  const [err, setErr] = useState('');
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    let dead = false;
    const g = geo.current;
    (async () => {
      if (reduced) { ctrl.set({ x: g.tx, y: g.ty }); onPicked(); setPlaced(true); setArms('present'); setMsg(config.mascot.dialogs.success); setPhase('ready'); return; }
      ctrl.set({ x: g.vw + 20, y: g.py });
      setWalking(true);
      await ctrl.start({ x: g.px, transition: { duration: 1.3, ease: [0.22, 0.8, 0.3, 1] } }); if (dead) return;
      setWalking(false); setMood('curious'); await sleep(380); if (dead) return;
      setArms('reach'); await sleep(480); if (dead) return;
      onPicked(); setHeld(true); setArms('hold'); setMood('happy'); await sleep(520); if (dead) return;
      setFlip(g.tx < g.px); setWalking(true);
      await ctrl.start({ x: g.tx, y: g.ty, transition: { duration: 1.8, ease: 'easeInOut' } }); if (dead) return;
      setWalking(false); setFlip(true); await sleep(250); if (dead) return;
      setArms('reach'); await sleep(380); if (dead) return;
      setHeld(false); setPlaced(true); await sleep(520); if (dead) return;
      setArms('present'); setMood('happy'); setMsg(config.mascot.dialogs.success); setPhase('ready');
    })();
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const press = async () => {
    if (phase !== 'ready') return;
    setPhase('busy'); setErr(''); setMood('thinking'); setMsg('Sebentar, aku catat dulu...');
    const e = await activate();
    if (e) { setErr(e); setMood('sad'); setMsg(undefined); setPhase('ready'); return; }
    setPhase('done'); setMood('celebrate'); setArms('auto'); setBurst(true); setMsg(`Aktif! Jaga ${summary.item} baik-baik ya.`);
    setTimeout(() => setBurst(false), 1500);
    await sleep(2400);
    if (reduced) { setPhase('end'); return; }
    setMsg(undefined); setMood('happy'); setArms('wave'); setFlip(false); await sleep(900);
    setWalking(true); await ctrl.start({ x: geo.current.vw + 40, transition: { duration: 1.4, ease: 'easeIn' } });
    setPhase('end');
  };

  const g = geo.current;
  const pill = <div className="rounded-xl border-2 border-edge bg-lime px-3 py-1.5 text-sm font-bold text-onlime" style={{ boxShadow: '2px 2px 0 rgb(var(--shade))' }}>{label}</div>;

  return (
    <motion.div className="fixed inset-0 z-50 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="absolute inset-0 bg-ink/45 backdrop-blur-[3px]" />
      <SporeBurst show={burst} />
      {phase !== 'end' && (
        <>
          <motion.div className="absolute left-0 top-0" initial={{ x: g.vw + 20, y: g.py }} animate={ctrl}>
            <Sporo size={g.S} mood={mood} arms={arms} walking={walking} flip={flip} message={msg} held={held ? <motion.div initial={{ scale: 0.4, y: 10 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>{pill}</motion.div> : undefined} />
          </motion.div>
          {placed && (
            <motion.button onClick={press} disabled={phase !== 'ready'} aria-label="Aktifkan peminjaman"
              className="btn-lime absolute z-[5] !rounded-[26px] !transition-none text-xl" style={{ left: g.bl, top: g.bt, width: g.bw, height: g.bh }}
              initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1, scaleY: [1, 0.8, 1.06, 1] }} transition={{ y: { type: 'spring', stiffness: 320, damping: 14 }, scaleY: { duration: 0.5, delay: 0.12 } }} whileTap={{ scale: 0.94, y: 5 }}>
              {phase === 'ready' && <motion.span aria-hidden className="absolute inset-0 rounded-[26px] border-2 border-lime" animate={{ scale: [1, 1.14], opacity: [0.7, 0] }} transition={{ duration: 1.4, repeat: Infinity }} />}
              {phase === 'done' ? <><Icon n="check" size={26} /> Aktif</> : phase === 'busy' ? 'Mencatat...' : 'Aktifkan peminjaman'}
            </motion.button>
          )}
          {err && <p className="card absolute inset-x-4 z-[6] mx-auto max-w-sm p-3 text-center text-sm font-semibold text-bark" style={{ top: g.bt + g.bh + 16 }} role="alert">{err}</p>}
        </>
      )}
      {phase === 'end' && (
        <div className="absolute inset-0 grid place-items-center p-4">
          <motion.div className="card w-full max-w-sm p-6 text-center" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
            <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-lime text-onlime"><Icon n="check" size={30} /></span>
            <h2 className="text-2xl font-bold">Peminjaman aktif</h2>
            <p className="mt-2 text-soft">{summary.item} x{summary.qty}. Kembalikan paling lambat {summary.due}.</p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2"><Link href="/" className="btn-lime">Ke beranda</Link><button className="btn-ghost" onClick={onClose}>Pinjam lagi</button></div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
