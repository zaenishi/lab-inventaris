'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { borrowSchema, type BorrowInput } from '@/lib/schema';
import config from '@/config';
import { Sporo, SporeBurst } from './Sporo';
import SignaturePad from './SignaturePad';

export default function BorrowForm({ item }: { item: { id: string; name: string; available: number } }) {
  const [phase, setPhase] = useState<'form' | 'carry' | 'done'>('form');
  const [bid, setBid] = useState('');
  const [err, setErr] = useState('');
  const [sig, setSig] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<BorrowInput>({
    resolver: zodResolver(borrowSchema), defaultValues: { itemId: item.id, qty: 1, purpose: config.borrow.purposes[0] },
  });

  const submit = async (d: BorrowInput) => {
    setErr('');
    if (config.borrow.requireSignature && !sig) return setErr('Tanda tangan dulu ya.');
    const r = await fetch('/api/borrow', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, signature: sig }) });
    const j = await r.json();
    if (!r.ok) return setErr(j.error);
    setBid(j.id); setPhase('carry');
  };
  const press = async () => {
    const r = await fetch(`/api/borrow/${bid}/activate`, { method: 'POST' });
    if (!r.ok) return setErr((await r.json()).error);
    setPhase('done');
  };

  if (phase !== 'form')
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <SporeBurst show={phase === 'done'} />
        <motion.div initial={{ x: -360 }} animate={{ x: 0 }} transition={{ type: 'spring', stiffness: 50, damping: 9 }} className="flex flex-col items-center">
          <Sporo mood={phase === 'done' ? 'celebrate' : 'excited'} size={190}
            message={phase === 'done' ? `Aktif! Jaga ${item.name} baik-baik, maksimal ${config.borrow.maxDays} hari ya.` : config.mascot.dialogs.success} />
          {phase === 'carry' && (
            <motion.button onClick={press} initial={{ rotate: -14, y: -24 }} animate={{ rotate: [-8, 5, -3, 0], y: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 6 }} whileTap={{ scale: 0.9, y: 6 }}
              className="btn-lime mt-3 !px-10 !py-6 text-2xl">
              Aktifkan peminjaman
            </motion.button>
          )}
        </motion.div>
        {err && <p className="err">{err}</p>}
      </div>
    );

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      <input type="hidden" {...register('itemId')} />
      <div><label className="label" htmlFor="name">Nama</label><input id="name" className="field" {...register('name')} />{errors.name && <p className="err">{errors.name.message}</p>}</div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="kelas">Kelas</label><input id="kelas" className="field" placeholder="XI RPL 2" {...register('kelas')} />{errors.kelas && <p className="err">{errors.kelas.message}</p>}</div>
        <div><label className="label" htmlFor="qty">Jumlah (sisa {item.available})</label><input id="qty" type="number" min={1} max={item.available} className="field" {...register('qty', { valueAsNumber: true })} />{errors.qty && <p className="err">{errors.qty.message}</p>}</div>
      </div>
      <div><label className="label" htmlFor="phone">No. telepon</label><input id="phone" inputMode="tel" className="field" placeholder="081234567890" {...register('phone')} />{errors.phone && <p className="err">{errors.phone.message}</p>}</div>
      <div><label className="label" htmlFor="purpose">Untuk apa?</label>
        <select id="purpose" className="field" {...register('purpose')}>{config.borrow.purposes.map((p) => <option key={p}>{p}</option>)}</select></div>
      <div><label className="label" htmlFor="note">Catatan (opsional)</label><textarea id="note" rows={2} className="field" {...register('note')} /></div>
      <div><span className="label">Tanda tangan</span><SignaturePad onChange={setSig} /></div>
      {err && <p className="err" role="alert">{err}</p>}
      <button className="btn-lime w-full" disabled={isSubmitting || item.available < 1}>{item.available < 1 ? 'Stok habis' : 'Kirim peminjaman'}</button>
    </form>
  );
}
