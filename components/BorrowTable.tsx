'use client';
import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import type { Borrowing } from '@/lib/db/types';
const wa = (p: string) => 'https://wa.me/' + p.replace(/^0/, '62').replace(/\D/g, '');
export default function BorrowTable({ rows }: { rows: Borrowing[] }) {
  const [sel, setSel] = useState<Borrowing | null>(null);
  return (
    <>
      {rows.length === 0 ? <p className="card p-6">Semua barang sudah pulang. 🍄</p> : (
        <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="border-b-2 border-mossdeep"><tr>{['Peminjam', 'Kelas', 'Barang', 'Jumlah', 'Telat'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody>{rows.map((b) => (
            <tr key={b.id} tabIndex={0} onClick={() => setSel(b)} onKeyDown={(e) => e.key === 'Enter' && setSel(b)} className="cursor-pointer border-b border-moss/30 hover:bg-spore">
              <td className="p-3 font-semibold">{b.name}</td><td className="p-3">{b.kelas}</td><td className="p-3">{b.item_name}</td><td className="p-3">{b.qty}</td>
              <td className={`p-3 ${b.late_days ? 'font-bold text-bracket' : ''}`}>{b.late_days ? `${b.late_days} hari` : '-'}</td></tr>))}</tbody></table></div>
      )}
      <AnimatePresence>{sel && (
        <motion.aside initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }} className="card fixed bottom-0 right-0 top-0 z-30 w-full max-w-sm !rounded-r-none space-y-3 p-5">
          <h2 className="text-2xl font-bold">{sel.name}</h2>
          <p>{sel.kelas} · {sel.phone}</p><p>{sel.item_name} ×{sel.qty}</p>
          <p>Dipinjam {new Date(sel.borrowed_at).toLocaleDateString('id-ID')}{sel.due_at && `, tenggat ${new Date(sel.due_at).toLocaleDateString('id-ID')}`}</p>
          <a className="btn-ghost w-full" href={wa(sel.phone)} target="_blank" rel="noreferrer">Hubungi lewat WhatsApp</a>
          <Link className="btn-lime w-full" href={`/kembali/${sel.id}`}>Tandai kembali</Link>
          <button className="btn-ghost w-full" onClick={() => setSel(null)}>Tutup</button>
        </motion.aside>)}</AnimatePresence>
    </>
  );
}
