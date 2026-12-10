'use client';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { ItemStat } from '@/lib/db/types';
import Spark from './Spark';
import Sheet from './Sheet';

const list = { show: { transition: { staggerChildren: 0.05 } } };
const rise = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 260, damping: 22 } } };

export default function ItemGrid({ items }: { items: ItemStat[] }) {
  const [q, setQ] = useState(''); const [f, setF] = useState<'all' | 'ok' | 'out'>('all'); const [cat, setCat] = useState(''); const [sel, setSel] = useState<ItemStat | null>(null);
  const cats = useMemo(() => [...new Set(items.map((i) => i.category))], [items]);
  const rows = items.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()) && (!cat || i.category === cat) && (f === 'all' || (f === 'ok' ? i.available > 0 : i.available === 0)));
  const chips: [typeof f, string][] = [['all', 'Semua'], ['ok', 'Tersedia'], ['out', 'Habis']];
  return (
    <div>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto]">
        <input type="search" className="field" placeholder="Cari barang" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari barang" />
        <select className="field sm:w-auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Kategori"><option value="">Semua kategori</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <div className="flex flex-wrap gap-2 sm:col-span-2" role="group" aria-label="Ketersediaan">
          {chips.map(([k, l]) => <button key={k} onClick={() => setF(k)} aria-pressed={f === k} className={`chip min-h-[36px] px-4 ${f === k ? 'bg-leaf text-onleaf' : 'bg-panel'}`}>{l}</button>)}
        </div>
      </div>
      {rows.length === 0 && <p className="card p-6 text-center">Tidak ada yang cocok. Coba kata kunci lain.</p>}
      <motion.ul key={`${q}${f}${cat}`} variants={list} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((i) => {
          const pct = i.total ? (i.available / i.total) * 100 : 0;
          return (
            <motion.li key={i.id} variants={rise}>
              <button onClick={() => setSel(i)} className="card card-hover w-full p-4 text-left">
                <div className="flex items-start justify-between gap-2"><h3 className="min-w-0 break-words text-xl font-bold">{i.name}</h3><span className="chip shrink-0 bg-leaf text-onleaf">{i.category}</span></div>
                <p className="mt-3"><b className="text-3xl">{i.available}</b> <span className="text-soft">dari {i.total} tersedia</span></p>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full border-2 border-edge/50"><motion.div className={`h-full ${pct === 0 ? 'bg-cap' : 'bg-lime'}`} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 80, damping: 16, delay: 0.2 }} /></div>
                <p className="mt-2 text-sm text-soft">{i.borrowed} dipinjam, {i.freq}x pernah dipinjam</p>
              </button>
            </motion.li>
          );
        })}
      </motion.ul>
      <Sheet open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ''}>
        {sel && (
          <>
            <dl className="grid grid-cols-[1fr_auto] gap-y-2.5 text-sm">
              <dt className="text-soft">Stok tersedia</dt><dd className="font-bold">{sel.available}</dd>
              <dt className="text-soft">Total</dt><dd>{sel.total}</dd>
              <dt className="text-soft">Sedang dipinjam</dt><dd>{sel.borrowed}</dd>
              <dt className="text-soft">Kelas paling sering</dt><dd>{sel.topClass ?? '-'}</dd>
              <dt className="text-soft">Kebutuhan terbanyak</dt><dd>{sel.topPurpose ?? '-'}</dd>
              <dt className="text-soft">7 hari terakhir</dt><dd><Spark data={sel.trend} /></dd>
            </dl>
            <button className="btn-ghost mt-5 w-full" onClick={() => setSel(null)}>Tutup</button>
          </>
        )}
      </Sheet>
    </div>
  );
}
