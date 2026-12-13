'use client';
import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from './Icon';

export default function Sheet({ open, onClose, title, children, side = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; side?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className={`fixed inset-0 z-50 flex justify-center bg-ink/50 backdrop-blur-[2px] ${side ? 'items-end sm:items-stretch sm:justify-end' : 'items-end sm:items-center'}`}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} onWheel={(e) => e.stopPropagation()}>
          <motion.div role="dialog" aria-modal="true" aria-label={title} data-lenis-prevent onClick={(e) => e.stopPropagation()}
            initial={{ y: 48, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 48, opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={`card pad-safe max-h-[92dvh] w-full overflow-y-auto !rounded-b-none p-5 sm:max-w-md sm:!rounded-b-card ${side ? 'sm:max-h-none sm:!rounded-r-none' : ''}`}>
            <div className="mb-4 flex items-start justify-between gap-3"><h2 className="text-2xl font-bold">{title}</h2>
              <button onClick={onClose} aria-label="Tutup" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border-[1.5px] border-edge/60 hover:bg-ink/10"><Icon n="x" size={18} /></button></div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
