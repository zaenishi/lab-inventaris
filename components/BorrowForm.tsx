'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { borrowSchema, type BorrowInput } from '@/lib/schema';
import { fmtDate } from '@/lib/format';
import { calm, gsap, useGSAP } from '@/lib/gsap';
import config from '@/lib/cfg';
import SignaturePad from './SignaturePad';

type Slip = { id: string; name: string; kelas: string; phone: string; qty: number; purpose: string; due: string };

// Alur: isi formulir, tekan Pinjam, formulir berubah menjadi slip. Slip dicap AKTIF setelah tombol aktifkan ditekan.
export default function BorrowForm({ item }: { item: { id: string; name: string; available: number } }) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const slipRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const [sig, setSig] = useState(''); const [sigKey, setSigKey] = useState(0); const [err, setErr] = useState('');
  const [slip, setSlip] = useState<Slip | null>(null); const [busy, setBusy] = useState(false); const [active, setActive] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<BorrowInput>({
    resolver: zodResolver(borrowSchema), defaultValues: { itemId: item.id, qty: 1, purpose: config.borrow.purposes[0] },
  });

  const submit = async (d: BorrowInput) => {
    setErr('');
    if (config.borrow.requireSignature && !sig) return setErr('Tanda tangan dulu.');
    const res = await fetch('/api/borrow', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, signature: sig }) }).catch(() => null);
    if (!res) return setErr('Koneksi terputus. Coba lagi.');
    const j = await res.json().catch(() => ({ error: 'Terjadi masalah di server.' }));
    if (!res.ok) return setErr(j.error);
    const next: Slip = { id: j.id, name: d.name, kelas: d.kelas, phone: d.phone, qty: d.qty, purpose: d.purpose, due: fmtDate(new Date(Date.now() + config.borrow.maxDays * 864e5)) };
    const show = () => { setSlip(next); window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); };
    if (calm() || !formRef.current) return show();
    gsap.to(formRef.current, { autoAlpha: 0, y: -18, duration: 0.3, ease: 'power2.in', onComplete: show });
  };

  // Slip masuk dari bawah, barisnya muncul bergantian, tombol aktifkan berdenyut pelan.
  useGSAP(() => {
    if (!slip || calm()) return;
    gsap.from(slipRef.current, { y: 70, rotate: -2.5, autoAlpha: 0, duration: 0.8, ease: 'power3.out' });
    gsap.from('[data-line]', { autoAlpha: 0, y: 8, duration: 0.4, stagger: 0.07, delay: 0.35 });
    gsap.to('[data-pulse]', { scale: 1.06, autoAlpha: 0, duration: 1.4, repeat: -1, ease: 'power1.out', transformOrigin: '50% 50%' });
  }, { dependencies: [slip], scope: root });

  const activate = async () => {
    if (!slip) return;
    setBusy(true); setErr('');
    const res = await fetch(`/api/borrow/${slip.id}/activate`, { method: 'POST' }).catch(() => null);
    setBusy(false);
    if (!res) return setErr('Koneksi terputus. Tekan lagi.');
    if (!res.ok) return setErr(((await res.json().catch(() => ({}))).error as string) ?? 'Gagal mengaktifkan.');
    gsap.killTweensOf('[data-pulse]');
    setActive(true); router.refresh();
    if (calm()) { gsap.set(stampRef.current, { autoAlpha: 1, rotate: -9 }); return; }
    // Cap menghantam slip, slip bergetar, lalu serpihan kertas terlempar.
    const bits = gsap.utils.toArray<HTMLElement>('[data-bit]');
    gsap.timeline()
      .set(stampRef.current, { autoAlpha: 1, scale: 2.8, rotate: -26 })
      .to(stampRef.current, { scale: 1, rotate: -9, duration: 0.26, ease: 'power4.in' })
      .to(slipRef.current, { x: 7, y: 3, duration: 0.045, repeat: 7, yoyo: true, ease: 'none' })
      .to(slipRef.current, { x: 0, y: 0, duration: 0.08 })
      .fromTo(ringRef.current, { scale: 0.5, autoAlpha: 0.6 }, { scale: 2.6, autoAlpha: 0, duration: 0.8, ease: 'power2.out' }, '-=0.3')
      .fromTo(bits, { x: 0, y: 0, scale: 0, autoAlpha: 1, rotate: 0 }, {
        x: (i: number) => Math.cos((i / bits.length) * Math.PI * 2) * gsap.utils.random(70, 150), y: (i: number) => Math.sin((i / bits.length) * Math.PI * 2) * gsap.utils.random(50, 110),
        scale: () => gsap.utils.random(0.6, 1.3), rotate: () => gsap.utils.random(-200, 200), autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.008,
      }, '-=0.75');
  };

  const again = () => { setSlip(null); setActive(false); setSig(''); setSigKey((k) => k + 1); reset({ itemId: item.id, qty: 1, purpose: config.borrow.purposes[0] }); router.refresh();
    requestAnimationFrame(() => { if (formRef.current) gsap.fromTo(formRef.current, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, clearProps: 'all' }); }); };

  if (slip) {
    const rows: [string, string][] = [['Peminjam', `${slip.name} (${slip.kelas})`], ['Barang', `${item.name} x${slip.qty}`], ['Keperluan', slip.purpose], ['Telepon', slip.phone], ['Tenggat', slip.due]];
    return (
      <div ref={root} className="relative">
        <div ref={slipRef} className="card relative p-5">
          <div className="flex items-center justify-between"><span className="tag">Slip peminjaman</span><span className="num text-xs text-soft">#{slip.id.slice(0, 6).toUpperCase()}</span></div>
          <h2 className="mt-3 font-display text-2xl font-bold">{item.name}</h2>
          <dl className="mt-4 space-y-2 text-sm">
            {rows.map(([k, v]) => <div key={k} data-line className="flex justify-between gap-4 border-b border-dashed border-edge/30 pb-2"><dt className="text-soft">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
          </dl>
          <div className="relative mt-4 flex h-[4.5rem] items-center justify-between border-t-[1.5px] border-edge pt-3">
            <span className="label !mb-0">Cap petugas</span>
            <span className={`tag border-dashed text-soft ${active ? 'invisible' : ''}`}>belum dicap</span>
            <span ref={ringRef} aria-hidden className="pointer-events-none absolute right-8 top-1/2 -mt-8 h-16 w-16 rounded-full border-[3px] border-accent" style={{ visibility: 'hidden' }} />
            {Array.from({ length: 20 }).map((_, i) => <span key={i} data-bit aria-hidden className={`pointer-events-none absolute right-14 top-1/2 h-2.5 w-2.5 ${i % 3 === 0 ? 'bg-accent' : i % 3 === 1 ? 'bg-ink' : 'bg-good'}`} style={{ visibility: 'hidden' }} />)}
            <div className="pointer-events-none absolute inset-y-0 right-0 grid place-items-center">
              <div ref={stampRef} className="rounded-md border-[3px] border-accent px-3 py-0.5 font-display text-3xl font-extrabold uppercase tracking-widest text-accent" style={{ visibility: 'hidden' }}>Aktif</div>
            </div>
          </div>
        </div>
        <div className="relative mx-3 -mt-px">
          <div className="border-x-[1.5px] border-b-[1.5px] border-edge bg-panel px-4 pb-5 pt-4" style={{ borderRadius: '0 0 10px 10px' }}>
            {!active ? (
              <>
                <p className="mb-3 text-sm text-soft">Barang belum dihitung dipinjam. Tekan tombol di bawah dalam {config.borrow.pendingTimeoutMinutes} menit, kalau tidak slip ini hangus.</p>
                <div className="relative">
                  <span data-pulse aria-hidden className="pointer-events-none absolute inset-0 rounded-lg border-2 border-accent" />
                  <button onClick={activate} disabled={busy} className="btn-primary relative w-full !py-3 text-lg">{busy ? 'Mencatat...' : 'Aktifkan peminjaman'}</button>
                </div>
              </>
            ) : (
              <>
                <p className="mb-3 font-medium">Peminjaman aktif. Kembalikan paling lambat {slip.due}.</p>
                <div className="grid gap-2 sm:grid-cols-2"><Link href="/" className="btn-primary">Ke beranda</Link><button className="btn-ghost" onClick={again}>Pinjam lagi</button></div>
              </>
            )}
            {err && <p className="err" role="alert">{err}</p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={root}>
      <form ref={formRef} onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        <input type="hidden" {...register('itemId')} />
        <div><label className="label" htmlFor="name">Nama</label><input id="name" autoComplete="name" className="field" {...register('name')} />{errors.name && <p className="err">{errors.name.message}</p>}</div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="kelas">Kelas</label><input id="kelas" className="field" placeholder="XI RPL 2" {...register('kelas')} />{errors.kelas && <p className="err">{errors.kelas.message}</p>}</div>
          <div><label className="label" htmlFor="qty">Jumlah (sisa {item.available})</label><input id="qty" type="number" inputMode="numeric" min={1} max={item.available} className="field" {...register('qty', { valueAsNumber: true })} />{errors.qty && <p className="err">{errors.qty.message}</p>}</div>
        </div>
        <div><label className="label" htmlFor="phone">No. WhatsApp</label><input id="phone" type="tel" inputMode="tel" autoComplete="tel" className="field" placeholder="081234567890" {...register('phone')} />{errors.phone && <p className="err">{errors.phone.message}</p>}</div>
        <div><label className="label" htmlFor="purpose">Keperluan</label>
          <select id="purpose" className="field" {...register('purpose')}>{config.borrow.purposes.map((p) => <option key={p}>{p}</option>)}</select></div>
        <div><label className="label" htmlFor="note">Catatan (boleh kosong)</label><textarea id="note" rows={2} className="field" {...register('note')} /></div>
        <div><span className="label">Tanda tangan</span><SignaturePad key={sigKey} onChange={setSig} /></div>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn-primary w-full !py-3 text-lg" disabled={isSubmitting || item.available < 1}>{item.available < 1 ? 'Stok habis' : isSubmitting ? 'Mengirim...' : 'Pinjam'}</button>
      </form>
    </div>
  );
}
