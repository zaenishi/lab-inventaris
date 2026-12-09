'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import config from '@/config';
import { Sporo, SporeBurst } from './Sporo';
import type { Borrowing } from '@/lib/db/types';

export default function ReturnPanel({ b, isAdmin }: { b: Borrowing; isAdmin: boolean }) {
  const [pin, setPin] = useState('');
  const [damaged, setDamaged] = useState(false);
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(b.status === 'returned');
  const days = Math.max(1, Math.ceil((Date.now() - new Date(b.borrowed_at).getTime()) / 864e5));

  const submit = async () => {
    setErr('');
    const r = await fetch('/api/return', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: b.id, pin, damaged, note }) });
    if (!r.ok) return setErr((await r.json()).error);
    setDone(true);
  };

  return (
    <div className="space-y-5">
      <SporeBurst show={done} />
      <div className="card p-4 text-sm">
        <h2 className="text-xl font-bold">{b.item_name} <span className="text-moss">×{b.qty}</span></h2>
        <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
          <dt className="text-moss">Peminjam</dt><dd>{b.name} ({b.kelas})</dd>
          <dt className="text-moss">Dipinjam</dt><dd>{new Date(b.borrowed_at).toLocaleString('id-ID')}</dd>
          <dt className="text-moss">Durasi</dt><dd>{days} hari{b.late_days > 0 && <b className="text-bracket"> · telat {b.late_days} hari</b>}</dd>
        </dl>
      </div>
      {/* Sporo mengintip dari bawah, naik pelan ke tengah */}
      <div className="flex h-72 items-end justify-center overflow-hidden">
        <motion.div initial={{ y: 300 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 40, damping: 9, delay: 0.5 }}>
          <Sporo mood={done ? 'celebrate' : b.late_days > 0 ? 'sad' : 'warning'} size={170}
            message={done ? 'Makasih! Barangnya sudah pulang. 🎉' : b.late_days > 0 ? `${config.mascot.dialogs.late} ${config.mascot.dialogs.returnWarning}` : config.mascot.dialogs.returnWarning} />
        </motion.div>
      </div>
      {done ? <p className="text-center font-semibold">Pengembalian tercatat.</p> : b.status !== 'active' ? <p className="err">Peminjaman ini belum aktif.</p> : (
        <div className="space-y-3">
          {!isAdmin && <div><label className="label" htmlFor="pin">PIN pengurus</label><input id="pin" type="password" inputMode="numeric" className="field" value={pin} onChange={(e) => setPin(e.target.value)} /></div>}
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={damaged} onChange={(e) => setDamaged(e.target.checked)} className="h-5 w-5 accent-moss" /> Ada kerusakan</label>
          {damaged && <textarea className="field" rows={2} placeholder="Jelaskan kerusakannya" value={note} onChange={(e) => setNote(e.target.value)} />}
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn-lime w-full" onClick={submit}>Selesai, barang kembali</button>
        </div>
      )}
    </div>
  );
}
