'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { useToasts } from '@/lib/store';
export default function Toaster() {
  const { items, drop } = useToasts();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[80] flex flex-col items-center gap-2 p-3" style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }} aria-live="polite">
      <AnimatePresence>
        {items.map((t) => (
          <motion.button key={t.id} layout initial={{ y: -40, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: 'spring', stiffness: 380, damping: 24 }}
            onClick={() => drop(t.id)} className={`pointer-events-auto card max-w-sm px-4 py-2.5 text-left text-sm font-semibold shadow-lg ${t.kind === 'err' ? '!border-danger text-danger' : ''}`}>{t.text}</motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
