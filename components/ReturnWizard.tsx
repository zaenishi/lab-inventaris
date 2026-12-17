'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import config from '@/lib/cfg';
import { fmtTime } from '@/lib/format';
import { removeMine } from '@/lib/mine';
import { calm, gsap, useGSAP } from '@/lib/gsap';
import type { Evidence } from '@/lib/luma';
import type { Borrowing } from '@/lib/db/types';
import CheckDraw from './CheckDraw';
import FingerAuth from './FingerAuth';
import Icon from './Icon';
import StepIndicator from './StepIndicator';

const STEPS = ['Periksa', 'Otorisasi', 'Selesai'];

export default function ReturnWizard({ b, isAdmin, cameraEnabled, viaScan }: { b: Borrowing; isAdmin: boolean; cameraEnabled: boolean; viaScan: boolean }) {
  const root = useRef<HTMLDivElement>(null); const panel = useRef<HTMLDivElement>(null); const dir = useRef(1);
  const [step, setStep] = useState(b.status === 'returned' ? 2 : 0);
  const [checked, setChecked] = useState(false); const [damaged, setDamaged] = useState(false); const [note, setNote] = useState('');
  const [usePin, setUsePin] = useState(!cameraEnabled); const [pin, setPin] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const days = Math.max(1, Math.ceil((Date.now() - new Date(b.borrowed_at).getTime()) / 864e5)); const late = b.late_days > 0;
  const needNote = damaged && !note.trim();

  useGSAP(() => {
    const mm = gsap.matchMedia(root.current ?? undefined);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline().from('[data-banner]', { y: -40, autoAlpha: 0, duration: 0.6, ease: 'back.out(1.7)' }).fromTo('[data-banner] p', { scale: 1.06 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.4)' }, '-=0.3');
    });
    return () => mm.revert();
  }, { scope: root });
  const move = (to: number) => {
    dir.current = to > step ? 1 : -1; setErr('');
    if (calm() || !panel.current) return setStep(to);
    gsap.to(panel.current, { autoAlpha: 0, x: -24 * dir.current, duration: 0.16, ease: 'power2.in', onComplete: () => setStep(to) });
  };
  useGSAP(() => {
    if (calm() || !panel.current) return;
    gsap.fromTo(panel.current, { autoAlpha: 0, x: 24 * dir.current }, { autoAlpha: 1, x: 0, duration: 0.32, ease: 'power3.out', clearProps: 'transform' });
    if (step === 2 && b.status !== 'returned') { gsap.from('[data-done]', { autoAlpha: 0, y: 14, duration: 0.45, stagger: 0.08, delay: 0.35 }); gsap.fromTo('[data-burst]', { scale: 0.4, autoAlpha: 0.7 }, { scale: 2.4, autoAlpha: 0, duration: 0.9, ease: 'power2.out', delay: 0.2 }); }
  }, { dependencies: [step], scope: root });

  const finish = async (extra: { method: 'camera'; evidence: Evidence } | { method: 'pin' } | { method: 'admin' }) => {
    setBusy(true); setErr('');
    const r = await fetch('/api/return', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: b.id, pin, damaged, note, ...extra }) }).catch(() => null);
    setBusy(false);
    if (!r) return setErr('Koneksi terputus. Coba lagi.');
    if (!r.ok) return setErr((await r.json().catch(() => ({}))).error ?? 'Gagal memproses pengembalian.');
    removeMine(b.id); move(2);
  };

  return (
    <div ref={root} className="space-y-5 pb-4">
      <StepIndicator steps={STEPS} current={step} />
      {step === 0 && <div data-banner className="overflow-hidden rounded-card border-[1.5px] border-edge bg-panel" role="note">
        <div className="hazard h-3" />
        <div className="flex items-start gap-3 p-4"><span className="mt-1 text-accent"><Icon n="alert" size={26} /></span><p className="font-display text-2xl font-extrabold leading-[1.05] sm:text-3xl">{config.copy.returnWarning}</p></div>
        <div className="hazard h-3" />
      </div>}
      {viaScan && step === 0 && <p className="flex items-center gap-2 rounded-lg bg-ink/5 p-3 text-sm"><Icon n="scan" size={18} />QR barang dikenali sebagai pengembalian, bukan peminjaman baru.</p>}

      <div ref={panel}>
        {step === 0 && (
          <section className="space-y-4" aria-label="Periksa barang">
            <div className="card p-4 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-2"><h2 className="font-display text-xl font-bold">{b.item_name} <span className="num text-soft">x{b.qty}</span></h2>{late && <span className="chip border-danger text-danger">telat {b.late_days} hari</span>}</div>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5"><dt className="text-soft">Peminjam</dt><dd>{b.name} ({b.kelas})</dd><dt className="text-soft">Dipinjam</dt><dd>{fmtTime(b.borrowed_at)}</dd><dt className="text-soft">Durasi</dt><dd>{days} hari</dd></dl>
            </div>
            <label className="card flex min-h-[44px] cursor-pointer items-start gap-3 p-3 font-medium"><input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--accent))]" />Sudah saya periksa: fisik barang utuh dan kelengkapannya lengkap.</label>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-3 font-medium"><input type="checkbox" checked={damaged} onChange={(e) => setDamaged(e.target.checked)} className="h-5 w-5 accent-[rgb(var(--accent))]" />Ada kerusakan</label>
            {damaged && <textarea className="field" rows={2} placeholder="Tulis kerusakannya" value={note} onChange={(e) => setNote(e.target.value)} aria-label="Kerusakan" />}
            <button className="btn-primary w-full !py-3" onClick={() => move(1)} disabled={!checked || needNote}>Lanjut ke otorisasi<Icon n="next" size={18} /></button>
          </section>
        )}
        {step === 1 && (
          <section className="space-y-4" aria-label="Otorisasi pengurus">
            <div><h2 className="font-display text-2xl font-bold">Persetujuan pengurus</h2><p className="text-soft">{isAdmin ? 'Kamu masuk sebagai pengurus, jadi cukup konfirmasi.' : 'Pengembalian baru sah setelah pengurus menyetujuinya.'}</p></div>
            {isAdmin ? <button className="btn-primary w-full !py-3" onClick={() => finish({ method: 'admin' })} disabled={busy}>{busy ? <><Icon n="spin" size={18} />Memproses...</> : <><Icon n="check" size={18} />Proses pengembalian</>}</button>
              : !usePin ? <div className="card p-4"><FingerAuth busy={busy} onAuthorized={(e) => finish({ method: 'camera', evidence: e })} onFallback={() => setUsePin(true)} /></div>
              : (
                <div className="card space-y-3 p-4">
                  <div><label className="label" htmlFor="pin">PIN pengurus</label><input id="pin" type="password" inputMode="numeric" autoComplete="off" className="field" value={pin} onChange={(e) => setPin(e.target.value)} /></div>
                  <button className="btn-primary w-full" onClick={() => finish({ method: 'pin' })} disabled={busy || !pin}>{busy ? <><Icon n="spin" size={18} />Memproses...</> : 'Proses pengembalian'}</button>
                  {cameraEnabled && <button className="min-h-[44px] w-full text-sm font-semibold underline underline-offset-4" onClick={() => setUsePin(false)}>Pakai kamera saja</button>}
                </div>)}
            {busy && !isAdmin && !usePin && <p className="flex items-center gap-2 text-sm text-soft" role="status"><Icon n="spin" size={16} />Memproses pengembalian...</p>}
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn-ghost" onClick={() => move(0)} disabled={busy}><Icon n="back" size={18} />Kembali</button>
          </section>
        )}
        {step === 2 && (
          <section className="relative space-y-4 text-center" aria-label="Selesai">
            <div className="relative mx-auto grid h-20 w-20 place-items-center"><span data-burst aria-hidden className="absolute inset-0 rounded-full border-[3px] border-good opacity-0" /><CheckDraw size={72} /></div>
            <h2 data-done className="font-display text-2xl font-bold">Pengembalian tercatat</h2>
            <p data-done className="text-soft">{b.item_name} x{b.qty} dari {b.name} sudah kembali ke lab.{damaged ? ' Kerusakan masuk ke laporan.' : ''}</p>
            <div data-done className="grid gap-2 sm:grid-cols-2"><Link href="/" className="btn-primary">Ke beranda</Link><Link href="/pindai" className="btn-ghost"><Icon n="scan" size={18} />Pindai barang lain</Link></div>
          </section>
        )}
      </div>
    </div>
  );
}
