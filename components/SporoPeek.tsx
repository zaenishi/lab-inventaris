'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import config from '@/config';
import { Sporo, type Mood } from './Sporo';
import Icon from './Icon';

// Sporo tidak tampil terus. Ia mengintip sekali per sesi lalu pergi; tombol bulat kecil memanggilnya lagi.
export default function SporoPeek({ lines, mood = 'happy', storageKey = 'sporo-seen', showMs = 7000, autoShow = true }: { lines: string[]; mood?: Mood; storageKey?: string; showMs?: number; autoShow?: boolean }) {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const t = useRef<ReturnType<typeof setTimeout>>();
  const first = useRef(true);
  const show = (n?: number) => {
    setI(n ?? (first.current ? 0 : Math.floor(Math.random() * lines.length))); first.current = false; setOpen(true);
    clearTimeout(t.current); t.current = setTimeout(() => setOpen(false), showMs);
  };
  useEffect(() => {
    let d: ReturnType<typeof setTimeout> | undefined;
    if (autoShow && config.mascot.autoPeek) {
      try { if (!sessionStorage.getItem(storageKey)) { sessionStorage.setItem(storageKey, '1'); d = setTimeout(() => show(0), 2000); } } catch { /* abaikan */ }
    }
    return () => { clearTimeout(d); clearTimeout(t.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="pointer-events-none fixed bottom-0 right-0 z-40 p-3" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}>
      <AnimatePresence>
        {open && (
          <motion.div key="sporo" className="pointer-events-auto relative pt-16" initial={{ y: 200, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 200, opacity: 0 }} transition={{ type: 'spring', stiffness: 130, damping: 15 }}>
            <button onClick={() => { clearTimeout(t.current); setOpen(false); }} aria-label="Sembunyikan Sporo" className="absolute -left-1 top-12 z-20 grid h-8 w-8 place-items-center rounded-full border-2 border-edge bg-panel text-ink"><Icon n="x" size={14} /></button>
            <Sporo mood={mood} size={112} message={lines[i]} bubble="right" />
          </motion.div>
        )}
      </AnimatePresence>
      {!open && (
        <motion.button className="pointer-events-auto grid h-12 w-12 place-items-center rounded-full border-2 border-edge bg-panel" style={{ boxShadow: '3px 3px 0 rgb(var(--shade))' }} onClick={() => show()} aria-label="Panggil Sporo"
          initial={{ scale: 0 }} animate={{ scale: 1 }} whileHover={{ scale: 1.1, rotate: -6 }} whileTap={{ scale: 0.9 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }}>
          <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M3 18C3 8 10 4 15 4s12 4 12 14z" fill="#D8342B" stroke="#3A1D17" strokeWidth="2" /><circle cx="10" cy="12" r="2.3" fill="#FFF8EA" /><circle cx="19" cy="9" r="2" fill="#FFF8EA" /><rect x="10" y="18" width="10" height="7" rx="3" fill="#F4E8D0" stroke="#3A1D17" strokeWidth="2" /></svg>
        </motion.button>
      )}
    </div>
  );
}
