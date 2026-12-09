'use client';
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { ItemStat } from '@/lib/db/types';
import Spark from './Spark';

export default function ItemGrid({ items }: { items: ItemStat[] }) {
  const [q, setQ] = useState('');
  const [f, setF] = useState<'all' | 'ok' | 'out'>('all');
  const [cat, setCat] = useState('');
  const [sel, setSel] = useState<ItemStat | null>(null);
  const cats = useMemo(() => [...new Set(items.map((i) => i.category))], [items]);
  const list = items.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()) && (!cat || i.category === cat) && (f === 'all' || (f === 'ok' ? i.available > 0 : i.available === 0)));

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        <input className="field !w-auto min-w-[14rem] flex-1" placeholder="Cari barang…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari barang" />
        <select className="field !w-auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Kategori"><option value="">Semua kategori</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <select className="field !w-auto" value={f} onChange={(e) => setF(e.target.value as 'all')} aria-label="Ketersediaan"><option value="all">Semua</option><option value="ok">Tersedia</option><option value="out">Habis</option></select>
      </div>
      {list.length === 0 && <p className="card p-6 text-center">Nggak ada yang cocok. Coba kata kunci lain.</p>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i) => (
          <li key={i.id}>
            <button onClick={() => setSel(i)} className="card w-full p-4 text-left transition-transform hover:-translate-y-1">
              <div className="flex items-start justify-between gap-2"><h3 className="text-xl font-bold">{i.name}</h3><span className="rounded-full bg-moss px-2.5 py-0.5 text-xs font-semibold text-spore">{i.category}</span></div>
              <p className="mt-3 text-sm"><b className="text-2xl">{i.available}</b> <span className="text-moss">dari {i.total} tersedia</span></p>
              <p className="text-sm text-moss">{i.borrowed} dipinjam · {i.freq}× pernah dipinjam</p>
            </button>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {sel && (
          <motion.div className="fixed inset-0 z-30 flex items-end justify-center bg-mossdeep/50 p-4 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSel(null)}>
            <motion.div role="dialog" aria-label={sel.name} onClick={(e) => e.stopPropagation()} initial={{ y: 60, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 60 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }} className="card w-full max-w-md p-6">
              <h2 className="text-2xl font-bold">{sel.name}</h2>
              <dl className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
                <dt className="text-moss">Stok tersedia</dt><dd>{sel.available}</dd>
                <dt className="text-moss">Total</dt><dd>{sel.total}</dd>
                <dt className="text-moss">Sedang dipinjam</dt><dd>{sel.borrowed}</dd>
                <dt className="text-moss">Kelas paling sering</dt><dd>{sel.topClass ?? '-'}</dd>
                <dt className="text-moss">Kebutuhan terbanyak</dt><dd>{sel.topPurpose ?? '-'}</dd>
                <dt className="text-moss">7 hari terakhir</dt><dd><Spark data={sel.trend} /></dd>
              </dl>
              <button className="btn-ghost mt-5 w-full" onClick={() => setSel(null)}>Tutup</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
