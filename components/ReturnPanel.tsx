'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import config from '@/config';
import { fmtTime } from '@/lib/format';
import { Sporo, SporeBurst } from './Sporo';
import type { Borrowing } from '@/lib/db/types';

export default function ReturnPanel({ b, isAdmin }: { b: Borrowing; isAdmin: boolean }) {
  const [stage, setStage] = useState<'warn' | 'form' | 'thanks'>(b.status === 'active' ? 'warn' : 'form');
  const [pin, setPin] = useState(''); const [damaged, setDamaged] = useState(false); const [note, setNote] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(b.status === 'returned');
  const days = Math.max(1, Math.ceil((Date.now() - new Date(b.borrowed_at).getTime()) / 864e5));
  const late = b.late_days > 0;

  const submit = async () => {
    setErr(''); setBusy(true);
    const r = await fetch('/api/return', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: b.id, pin, damaged, note }) }).catch(() => null);
    setBusy(false);
    if (!r) return setErr('Koneksi bermasalah. Coba lagi.');
    if (!r.ok) return setErr((await r.json()).error);
    setDone(true); setStage('thanks'); setTimeout(() => setStage('form'), 2600);
  };

  return (
    <div className="space-y-5">
      <SporeBurst show={stage === 'thanks'} />
      <div className="card p-4 text-sm">
        <h2 className="text-xl font-bold">{b.item_name} <span className="text-soft">x{b.qty}</span></h2>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          <dt className="text-soft">Peminjam</dt><dd>{b.name} ({b.kelas})</dd>
          <dt className="text-soft">Dipinjam</dt><dd>{fmtTime(b.borrowed_at)}</dd>
          <dt className="text-soft">Durasi</dt><dd>{days} hari{late && <b className="text-bark"> (telat {b.late_days} hari)</b>}</dd>
        </dl>
      </div>
      {done ? <p className="card p-4 text-center font-semibold">Pengembalian tercatat. Terima kasih!</p> : b.status !== 'active' ? <p className="err">Peminjaman ini belum aktif.</p> : (
        <div className={`space-y-3 transition-opacity ${stage === 'warn' ? 'pointer-events-none opacity-40' : ''}`}>
          {!isAdmin && <div><label className="label" htmlFor="pin">PIN pengurus</label><input id="pin" type="password" inputMode="numeric" autoComplete="off" className="field" value={pin} onChange={(e) => setPin(e.target.value)} /></div>}
          <label className="flex min-h-[44px] items-center gap-3 font-semibold"><input type="checkbox" checked={damaged} onChange={(e) => setDamaged(e.target.checked)} className="h-6 w-6 accent-[rgb(var(--leaf))]" /> Ada kerusakan</label>
          {damaged && <textarea className="field" rows={2} placeholder="Jelaskan kerusakannya" value={note} onChange={(e) => setNote(e.target.value)} />}
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn-lime w-full" onClick={submit} disabled={busy}>{busy ? 'Menyimpan...' : 'Selesai, barang kembali'}</button>
        </div>
      )}
      {/* Sporo muncul hanya di momen ini: naik pelan dari bawah layar ke tengah, lalu turun lagi. */}
      <AnimatePresence>
        {(stage === 'warn' || stage === 'thanks') && (
          <motion.div className="fixed inset-0 z-50 flex flex-col items-center justify-end overflow-hidden bg-ink/45 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="flex w-full max-w-sm flex-col items-center px-4" style={{ marginBottom: '18dvh' }} initial={{ y: '90dvh' }} animate={{ y: 0 }} exit={{ y: '90dvh' }} transition={{ type: 'spring', stiffness: 38, damping: 10, delay: 0.25 }}>
              <div className="mb-3 mt-24">
                <Sporo size={Math.min(190, 150)} mood={stage === 'thanks' ? 'celebrate' : late ? 'sad' : 'warning'}
                  message={stage === 'thanks' ? 'Makasih! Barangnya sudah pulang.' : late ? `${config.mascot.dialogs.late} ${config.mascot.dialogs.returnWarning}` : config.mascot.dialogs.returnWarning} />
              </div>
              {stage === 'warn' && <button className="btn-lime mt-2 w-full max-w-xs" onClick={() => setStage('form')}>Siap, aku cek dulu</button>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
