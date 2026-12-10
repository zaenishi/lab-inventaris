'use client';
import { useState } from 'react';
import Link from 'next/link';
import type { Borrowing } from '@/lib/db/types';
import { fmtDate, waLink } from '@/lib/format';
import Sheet from './Sheet';

export default function BorrowTable({ rows }: { rows: Borrowing[] }) {
  const [sel, setSel] = useState<Borrowing | null>(null); const [q, setQ] = useState(''); const [lateOnly, setLateOnly] = useState(false);
  const list = rows.filter((b) => (!lateOnly || b.late_days > 0) && `${b.name} ${b.kelas} ${b.item_name}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3">
        <input type="search" className="field flex-1 sm:max-w-xs" placeholder="Cari nama, kelas, barang" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari" />
        <button onClick={() => setLateOnly((v) => !v)} aria-pressed={lateOnly} className={`chip min-h-[44px] px-4 ${lateOnly ? 'bg-cap text-white' : 'bg-panel'}`}>Hanya yang telat</button>
      </div>
      {list.length === 0 ? <p className="card p-6 text-center">{rows.length ? 'Tidak ada yang cocok.' : 'Semua barang sudah pulang.'}</p> : (
        <>
          <ul className="space-y-3 md:hidden">{list.map((b) => (
            <li key={b.id}><button onClick={() => setSel(b)} className="card card-hover w-full p-3 text-left">
              <div className="flex items-start justify-between gap-2"><b className="break-words">{b.name}</b>{b.late_days > 0 && <span className="chip shrink-0 bg-cap text-white">telat {b.late_days} hari</span>}</div>
              <p className="text-sm text-soft">{b.kelas}</p><p className="mt-1 text-sm">{b.item_name} x{b.qty}</p></button></li>))}</ul>
          <div className="card hidden overflow-x-auto md:block"><table className="w-full text-left text-sm">
            <thead className="border-b-2 border-edge"><tr>{['Peminjam', 'Kelas', 'Barang', 'Jumlah', 'Tenggat', 'Telat'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
            <tbody>{list.map((b) => (
              <tr key={b.id} tabIndex={0} onClick={() => setSel(b)} onKeyDown={(e) => e.key === 'Enter' && setSel(b)} className="cursor-pointer border-b border-edge/20 hover:bg-edge/10">
                <td className="p-3 font-semibold">{b.name}</td><td className="p-3">{b.kelas}</td><td className="p-3">{b.item_name}</td><td className="p-3">{b.qty}</td><td className="p-3">{b.due_at ? fmtDate(b.due_at) : '-'}</td>
                <td className={`p-3 ${b.late_days ? 'font-bold text-bark' : ''}`}>{b.late_days ? `${b.late_days} hari` : '-'}</td></tr>))}</tbody></table></div>
        </>
      )}
      <Sheet open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ''} side>
        {sel && (
          <div className="space-y-3">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-soft">Kelas</dt><dd>{sel.kelas}</dd><dt className="text-soft">Telepon</dt><dd>{sel.phone}</dd><dt className="text-soft">Barang</dt><dd>{sel.item_name} x{sel.qty}</dd>
              <dt className="text-soft">Keperluan</dt><dd>{sel.purpose}</dd><dt className="text-soft">Dipinjam</dt><dd>{fmtDate(sel.borrowed_at)}</dd><dt className="text-soft">Tenggat</dt><dd>{sel.due_at ? fmtDate(sel.due_at) : '-'}</dd>
              {sel.note && <><dt className="text-soft">Catatan</dt><dd>{sel.note}</dd></>}
            </dl>
            <a className="btn-ghost w-full" href={waLink(sel.phone)} target="_blank" rel="noreferrer">Hubungi lewat WhatsApp</a>
            <Link className="btn-lime w-full" href={`/kembali/${sel.id}`}>Tandai kembali</Link>
          </div>
        )}
      </Sheet>
    </>
  );
}
