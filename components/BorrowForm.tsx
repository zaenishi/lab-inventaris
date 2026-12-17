'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { borrowSchema } from '@/lib/schema';
import { fmtDate } from '@/lib/format';
import { addMine } from '@/lib/mine';
import { calm, gsap, useGSAP } from '@/lib/gsap';
import config from '@/lib/cfg';
import CopyButton from './CopyButton';
import Icon from './Icon';
import { useGate } from './ScanGate';
import SignaturePad from './SignaturePad';
import StepIndicator from './StepIndicator';

type V = { name: string; kelas: string; phone: string; qty: number; purpose: string; note: string };
type Slip = { id: string; v: V; due: string };
const STEPS = ['Data diri', 'Barang', 'Tanda tangan', 'Aktifkan'];
const PICK = [borrowSchema.pick({ name: true, kelas: true, phone: true }), borrowSchema.pick({ qty: true, purpose: true })];

export default function BorrowForm({ item }: { item: { id: string; name: string; available: number } }) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null); const panel = useRef<HTMLDivElement>(null); const slipRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLDivElement>(null); const ringRef = useRef<HTMLSpanElement>(null); const dir = useRef(1);
  const [step, setStep] = useState(0);
  const [v, setV] = useState<V>({ name: '', kelas: '', phone: '', qty: 1, purpose: config.borrow.purposes[0], note: '' });
  const [errors, setErrors] = useState<Record<string, string>>({}); const [sig, setSig] = useState(''); const [sigKey, setSigKey] = useState(0);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [slip, setSlip] = useState<Slip | null>(null); const [active, setActive] = useState(false);
  const gate = useGate();
  const set = <K extends keyof V>(k: K, val: V[K]) => setV((p) => ({ ...p, [k]: val }));
  const max = Math.min(item.available, config.borrow.maxItemsPerUser);
  useEffect(() => { gate.lock(step > 0 || !!slip); return () => gate.lock(false); }, [step, slip]); // eslint-disable-line react-hooks/exhaustive-deps

  const validate = (i: number) => {
    const e: Record<string, string> = {};
    const sch = PICK[i];
    if (sch) { const r = sch.safeParse({ ...v, phone: v.phone.trim() }); if (!r.success) for (const x of r.error.issues) e[String(x.path[0])] ??= x.message; }
    if (i === 1 && v.qty > item.available) e.qty = `Stok tersisa ${item.available}`;
    if (i === 1 && v.qty > config.borrow.maxItemsPerUser) e.qty = `Maksimal ${config.borrow.maxItemsPerUser} per orang`;
    if (i === 2 && config.borrow.requireSignature && !sig) e.sig = 'Tanda tangan dulu.';
    setErrors(e); return Object.keys(e).length === 0;
  };
  const move = (to: number) => {
    dir.current = to > step ? 1 : -1;
    if (calm() || !panel.current) return setStep(to);
    gsap.to(panel.current, { autoAlpha: 0, x: -24 * dir.current, duration: 0.16, ease: 'power2.in', onComplete: () => setStep(to) });
  };
  useGSAP(() => {
    if (calm() || !panel.current) return;
    gsap.fromTo(panel.current, { autoAlpha: 0, x: 24 * dir.current }, { autoAlpha: 1, x: 0, duration: 0.32, ease: 'power3.out', clearProps: 'transform' });
  }, { dependencies: [step], scope: root });
  const next = () => { if (validate(step)) move(step + 1); };

  const submit = async () => {
    if (!validate(2)) return;
    setBusy(true); setErr('');
    const res = await fetch('/api/borrow', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ itemId: item.id, ...v, phone: v.phone.trim(), note: v.note.trim() || undefined, signature: sig }) }).catch(() => null);
    setBusy(false);
    if (!res) return setErr('Koneksi terputus. Coba lagi.');
    const j = await res.json().catch(() => ({ error: 'Terjadi masalah di server.' }));
    if (!res.ok) return setErr(j.error);
    setSlip({ id: j.id, v, due: fmtDate(new Date(Date.now() + config.borrow.maxDays * 864e5)) }); move(3);
    window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
  };

  // Slip masuk, barisnya muncul bergantian, tombol aktifkan berdenyut.
  useGSAP(() => {
    if (!slip || step !== 3 || calm()) return;
    gsap.from(slipRef.current, { y: 50, rotate: -2, autoAlpha: 0, duration: 0.7, ease: 'power3.out' });
    gsap.from('[data-line]', { autoAlpha: 0, y: 8, duration: 0.4, stagger: 0.07, delay: 0.3 });
    gsap.to('[data-pulse]', { scale: 1.05, autoAlpha: 0, duration: 1.4, repeat: -1, ease: 'power1.out' });
  }, { dependencies: [slip, step], scope: root });

  const activate = async () => {
    if (!slip) return;
    setBusy(true); setErr('');
    const res = await fetch(`/api/borrow/${slip.id}/activate`, { method: 'POST' }).catch(() => null);
    setBusy(false);
    if (!res) return setErr('Koneksi terputus. Tekan lagi.');
    if (!res.ok) return setErr(((await res.json().catch(() => ({}))).error as string) ?? 'Gagal mengaktifkan.');
    gsap.killTweensOf('[data-pulse]'); addMine({ id: slip.id, itemId: item.id }); setActive(true); router.refresh();
    if (calm()) { gsap.set(stampRef.current, { autoAlpha: 1, rotate: -9 }); return; }
    const bits = gsap.utils.toArray<HTMLElement>('[data-bit]');
    gsap.timeline()
      .set(stampRef.current, { autoAlpha: 1, scale: 2.8, rotate: -26 })
      .to(stampRef.current, { scale: 1, rotate: -9, duration: 0.26, ease: 'power4.in' })
      .to(slipRef.current, { x: 7, y: 3, duration: 0.045, repeat: 7, yoyo: true, ease: 'none' })
      .to(slipRef.current, { x: 0, y: 0, duration: 0.08 })
      .fromTo(ringRef.current, { scale: 0.5, autoAlpha: 0.6 }, { scale: 2.6, autoAlpha: 0, duration: 0.8, ease: 'power2.out' }, '-=0.3')
      .fromTo(bits, { x: 0, y: 0, scale: 0, autoAlpha: 1, rotate: 0 }, { x: (i: number) => Math.cos((i / bits.length) * Math.PI * 2) * gsap.utils.random(70, 150), y: (i: number) => Math.sin((i / bits.length) * Math.PI * 2) * gsap.utils.random(50, 110), scale: () => gsap.utils.random(0.6, 1.3), rotate: () => gsap.utils.random(-200, 200), autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.008 }, '-=0.75');
  };
  const again = () => { setSlip(null); setActive(false); setSig(''); setSigKey((k) => k + 1); setStep(0); setErrors({}); setV({ name: '', kelas: '', phone: '', qty: 1, purpose: config.borrow.purposes[0], note: '' }); router.refresh(); };

  const field = (id: string, label: string, el: React.ReactNode) => <div><label className="label" htmlFor={id}>{label}</label>{el}{errors[id] && <p className="err">{errors[id]}</p>}</div>;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div ref={root}>
      <div className="mb-6"><StepIndicator steps={STEPS} current={step} /></div>
      <div ref={panel}>
        {step === 0 && (
          <section className="space-y-4" aria-label="Data diri">
            <div><h2 className="font-display text-2xl font-bold">Siapa yang meminjam?</h2><p className="text-soft">Data ini dipakai pengurus untuk menghubungimu.</p></div>
            {field('name', 'Nama lengkap', <input id="name" autoComplete="name" className="field" value={v.name} onChange={(e) => set('name', e.target.value)} />)}
            {field('kelas', 'Kelas', <input id="kelas" className="field" placeholder="XI RPL 2" value={v.kelas} onChange={(e) => set('kelas', e.target.value)} />)}
            {field('phone', 'No. WhatsApp', <input id="phone" type="tel" inputMode="tel" autoComplete="tel" className="field" placeholder="081234567890" value={v.phone} onChange={(e) => set('phone', e.target.value)} />)}
          </section>
        )}
        {step === 1 && (
          <section className="space-y-5" aria-label="Barang">
            <div><h2 className="font-display text-2xl font-bold">Berapa banyak, untuk apa?</h2><p className="text-soft">Boleh pinjam maksimal {config.borrow.maxItemsPerUser} unit selama {config.borrow.maxDays} hari.</p></div>
            <div>
              <span className="label">Jumlah</span>
              <div className="flex items-center gap-3">
                <button type="button" aria-label="Kurangi" className="btn-ghost !h-12 !w-12 !px-0" onClick={() => set('qty', Math.max(1, v.qty - 1))} disabled={v.qty <= 1}><Icon n="minus" /></button>
                <output className="num w-12 text-center text-3xl font-bold" aria-live="polite">{v.qty}</output>
                <button type="button" aria-label="Tambah" className="btn-ghost !h-12 !w-12 !px-0" onClick={() => set('qty', Math.min(max, v.qty + 1))} disabled={v.qty >= max}><Icon n="plus" /></button>
                <span className="text-sm text-soft">dari {item.available} tersedia</span>
              </div>
              {errors.qty && <p className="err">{errors.qty}</p>}
            </div>
            <fieldset><legend className="label">Keperluan</legend>
              <div className="flex flex-wrap gap-2">{config.borrow.purposes.map((p) => <button key={p} type="button" aria-pressed={v.purpose === p} onClick={() => set('purpose', p)} className={`chip min-h-[44px] px-4 text-sm transition-colors ${v.purpose === p ? 'border-ink bg-ink text-paper' : 'hover:bg-ink/10'}`}>{p}</button>)}</div></fieldset>
            {field('note', 'Catatan (boleh kosong)', <textarea id="note" rows={2} className="field" value={v.note} onChange={(e) => set('note', e.target.value)} />)}
          </section>
        )}
        <div className={step === 2 ? 'space-y-5' : 'hidden'} aria-hidden={step !== 2}>
          <div><h2 className="font-display text-2xl font-bold">Periksa dan tanda tangan</h2><p className="text-soft">Pastikan datanya benar, lalu tanda tangan di kotak.</p></div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-card border-[1.5px] border-edge/40 p-3 text-sm">
            <dt className="text-soft">Peminjam</dt><dd className="font-medium">{v.name} ({v.kelas})</dd><dt className="text-soft">WhatsApp</dt><dd>{v.phone}</dd>
            <dt className="text-soft">Barang</dt><dd className="font-medium">{item.name} x{v.qty}</dd><dt className="text-soft">Keperluan</dt><dd>{v.purpose}</dd>
          </dl>
          <div><span className="label">Tanda tangan</span><SignaturePad key={sigKey} onChange={(d) => { setSig(d); if (d) setErrors((e) => ({ ...e, sig: '' })); }} />{errors.sig && <p className="err">{errors.sig}</p>}</div>
        </div>
        {step === 3 && slip && (
          <div className="relative">
            <div ref={slipRef} className="card relative p-5">
              <div className="flex items-center justify-between"><span className="tag">Slip peminjaman</span><span className="num text-xs text-soft">#{slip.id.slice(0, 6).toUpperCase()}</span></div>
              <h2 className="mt-3 font-display text-2xl font-bold">{item.name}</h2>
              <dl className="mt-4 space-y-2 text-sm">
                {([['Peminjam', `${slip.v.name} (${slip.v.kelas})`], ['Jumlah', `${slip.v.qty} unit`], ['Keperluan', slip.v.purpose], ['Tenggat', slip.due]] as [string, string][]).map(([k, val]) => <div key={k} data-line className="flex justify-between gap-4 border-b border-dashed border-edge/30 pb-2"><dt className="text-soft">{k}</dt><dd className="text-right font-medium">{val}</dd></div>)}
              </dl>
              <div className="relative mt-4 flex h-[4.5rem] items-center justify-between border-t-[1.5px] border-edge pt-3">
                <span className="label !mb-0">Cap petugas</span>
                <span className={`tag border-dashed text-soft ${active ? 'invisible' : ''}`}>belum dicap</span>
                <span ref={ringRef} aria-hidden className="pointer-events-none absolute right-8 top-1/2 -mt-8 h-16 w-16 rounded-full border-[3px] border-accent" style={{ visibility: 'hidden' }} />
                {Array.from({ length: 20 }).map((_, i) => <span key={i} data-bit aria-hidden className={`pointer-events-none absolute right-14 top-1/2 h-2.5 w-2.5 ${i % 3 === 0 ? 'bg-accent' : i % 3 === 1 ? 'bg-ink' : 'bg-good'}`} style={{ visibility: 'hidden' }} />)}
                <div className="pointer-events-none absolute inset-y-0 right-0 grid place-items-center"><div ref={stampRef} className="rounded-md border-[3px] border-accent px-3 py-0.5 font-display text-3xl font-extrabold uppercase tracking-widest text-accent" style={{ visibility: 'hidden' }}>Aktif</div></div>
              </div>
            </div>
            <div className="mx-3 -mt-px rounded-b-card border-x-[1.5px] border-b-[1.5px] border-edge bg-panel px-4 pb-5 pt-4">
              {!active ? (
                <>
                  <p className="mb-3 text-sm text-soft">Barang baru dihitung dipinjam setelah kamu menekan tombol ini. Batas waktunya {config.borrow.pendingTimeoutMinutes} menit.</p>
                  <div className="relative"><span data-pulse aria-hidden className="pointer-events-none absolute inset-0 rounded-lg border-2 border-accent" />
                    <button onClick={activate} disabled={busy} className="btn-primary relative w-full !py-3 text-lg">{busy ? <><Icon n="spin" size={20} />Mencatat...</> : <><Icon n="check" size={20} />Aktifkan peminjaman</>}</button></div>
                </>
              ) : (
                <div className="space-y-4">
                  <p className="font-medium">Peminjaman aktif. Kembalikan paling lambat {slip.due}.</p>
                  <div><span className="label">Tautan pengembalian (simpan, atau cukup pindai QR barang nanti)</span><CopyButton value={`${origin}/kembali/${slip.id}`} shown={`/kembali/${slip.id.slice(0, 8)}...`} /></div>
                  <div className="grid gap-2 sm:grid-cols-2"><Link href="/" className="btn-primary">Ke beranda</Link><button className="btn-ghost" onClick={again}>Pinjam lagi</button></div>
                </div>
              )}
              {err && <p className="err" role="alert">{err}</p>}
            </div>
          </div>
        )}
      </div>
      {err && step < 3 && <p className="err mt-3" role="alert">{err}</p>}
      {step < 3 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t-[1.5px] border-edge bg-paper/95 px-4 pt-3 backdrop-blur sm:static sm:z-auto sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
          <div className="mx-auto flex max-w-lg gap-2 sm:max-w-none">
            {step > 0 && <button type="button" className="btn-ghost" onClick={() => move(step - 1)}><Icon n="back" size={18} />Kembali</button>}
            {step < 2 ? <button type="button" className="btn-primary flex-1" onClick={next} disabled={item.available < 1}>{item.available < 1 ? 'Stok habis' : 'Lanjut'}<Icon n="next" size={18} /></button>
              : <button type="button" className="btn-primary flex-1" onClick={submit} disabled={busy}>{busy ? <><Icon n="spin" size={18} />Membuat slip...</> : 'Buat slip peminjaman'}</button>}
          </div>
        </div>
      )}
    </div>
  );
}
