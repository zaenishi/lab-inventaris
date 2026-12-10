'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
export default function TrendCard({ d7, d30 }: { d7: number[]; d30: number[] }) {
  const [r, setR] = useState<7 | 30>(7);
  const data = r === 7 ? d7 : d30; const max = Math.max(1, ...data); const total = data.reduce((a, b) => a + b, 0);
  return (
    <section className="card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><h2 className="font-bold">Tren peminjaman</h2><p className="text-sm text-soft">{total} peminjaman dalam {r} hari</p></div>
        <div className="flex gap-1.5" role="group" aria-label="Rentang">{([7, 30] as const).map((n) => <button key={n} onClick={() => setR(n)} aria-pressed={r === n} className={`chip min-h-[36px] px-3 ${r === n ? 'bg-leaf text-onleaf' : ''}`}>{n} hari</button>)}</div>
      </div>
      <div className="flex h-28 items-end gap-[3px]" role="img" aria-label={`Peminjaman per hari: ${data.join(', ')}`}>
        {data.map((v, i) => <motion.div key={`${r}-${i}`} className="min-h-[3px] flex-1 rounded-t-md bg-leaf dark:bg-lime" initial={{ height: 0 }} animate={{ height: `${(v / max) * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 16, delay: i * 0.012 }} title={`${v}`} />)}
      </div>
    </section>
  );
}
