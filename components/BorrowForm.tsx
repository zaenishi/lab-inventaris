'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { borrowSchema, type BorrowInput } from '@/lib/schema';
import { fmtDate } from '@/lib/format';
import config from '@/config';
import SignaturePad from './SignaturePad';
import BorrowStage from './BorrowStage';

type Rect = { left: number; top: number; width: number; height: number };

export default function BorrowForm({ item }: { item: { id: string; name: string; available: number } }) {
  const router = useRouter();
  const btn = useRef<HTMLButtonElement>(null);
  const [sig, setSig] = useState('');
  const [err, setErr] = useState('');
  const [sigKey, setSigKey] = useState(0);
  const [stage, setStage] = useState<{ rect: Rect; id: string; qty: number } | null>(null);
  const [picked, setPicked] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<BorrowInput>({
    resolver: zodResolver(borrowSchema), defaultValues: { itemId: item.id, qty: 1, purpose: config.borrow.purposes[0] },
  });

  const submit = async (d: BorrowInput) => {
    setErr('');
    if (config.borrow.requireSignature && !sig) return setErr('Tanda tangan dulu ya.');
    const res = await fetch('/api/borrow', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, signature: sig }) });
    const j = await res.json().catch(() => ({ error: 'Koneksi bermasalah. Coba lagi.' }));
    if (!res.ok) return setErr(j.error);
    const r = btn.current!.getBoundingClientRect();
    setPicked(false); setStage({ rect: { left: r.left, top: r.top, width: r.width, height: r.height }, id: j.id, qty: d.qty });
  };
  const activate = async () => {
    const res = await fetch(`/api/borrow/${stage!.id}/activate`, { method: 'POST' }).catch(() => null);
    if (!res) return 'Koneksi bermasalah. Coba tekan lagi.';
    if (!res.ok) return ((await res.json().catch(() => ({}))).error as string) ?? 'Gagal mengaktifkan.';
    router.refresh();
    return null;
  };
  const close = () => { setStage(null); setPicked(false); setSig(''); setSigKey((k) => k + 1); reset({ itemId: item.id, qty: 1, purpose: config.borrow.purposes[0] }); router.refresh(); };

  return (
    <>
      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        <input type="hidden" {...register('itemId')} />
        <div><label className="label" htmlFor="name">Nama</label><input id="name" autoComplete="name" className="field" {...register('name')} />{errors.name && <p className="err">{errors.name.message}</p>}</div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="kelas">Kelas</label><input id="kelas" className="field" placeholder="XI RPL 2" {...register('kelas')} />{errors.kelas && <p className="err">{errors.kelas.message}</p>}</div>
          <div><label className="label" htmlFor="qty">Jumlah (sisa {item.available})</label><input id="qty" type="number" inputMode="numeric" min={1} max={item.available} className="field" {...register('qty', { valueAsNumber: true })} />{errors.qty && <p className="err">{errors.qty.message}</p>}</div>
        </div>
        <div><label className="label" htmlFor="phone">No. telepon (WhatsApp)</label><input id="phone" type="tel" inputMode="tel" autoComplete="tel" className="field" placeholder="081234567890" {...register('phone')} />{errors.phone && <p className="err">{errors.phone.message}</p>}</div>
        <div><label className="label" htmlFor="purpose">Untuk apa?</label>
          <select id="purpose" className="field" {...register('purpose')}>{config.borrow.purposes.map((p) => <option key={p}>{p}</option>)}</select></div>
        <div><label className="label" htmlFor="note">Catatan (opsional)</label><textarea id="note" rows={2} className="field" {...register('note')} /></div>
        <div><span className="label">Tanda tangan</span><SignaturePad key={sigKey} onChange={setSig} /></div>
        {err && <p className="err" role="alert">{err}</p>}
        <motion.button ref={btn} className="btn-lime w-full !py-3 !transition-none text-lg" disabled={isSubmitting || item.available < 1 || !!stage}
          animate={stage ? (picked ? { scale: 0, opacity: 0 } : { scale: 0.3 }) : { scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 18 }} whileTap={{ scale: 0.97 }}>
          {item.available < 1 ? 'Stok habis' : isSubmitting ? 'Mengirim...' : 'Pinjam'}
        </motion.button>
      </form>
      {stage && <BorrowStage from={stage.rect} label="Pinjam" onPicked={() => setPicked(true)} activate={activate} onClose={close}
        summary={{ item: item.name, qty: stage.qty, due: fmtDate(new Date(Date.now() + config.borrow.maxDays * 864e5)) }} />}
    </>
  );
}
