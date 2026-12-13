'use client';
import { useRef, useState } from 'react';
import config from '@/lib/cfg';
import { fmtTime } from '@/lib/format';
import { gsap, useGSAP } from '@/lib/gsap';
import type { Borrowing } from '@/lib/db/types';
import CheckDraw from './CheckDraw';
import Icon from './Icon';

export default function ReturnPanel({ b, isAdmin }: { b: Borrowing; isAdmin: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [checked, setChecked] = useState(false); const [pin, setPin] = useState(''); const [damaged, setDamaged] = useState(false);
  const [note, setNote] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [done, setDone] = useState(b.status === 'returned');
  const days = Math.max(1, Math.ceil((Date.now() - new Date(b.borrowed_at).getTime()) / 864e5));
  const late = b.late_days > 0;

  useGSAP(() => {
    const mm = gsap.matchMedia(root.current ?? undefined);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline();
      tl.from('[data-banner]', { y: -40, autoAlpha: 0, duration: 0.6, ease: 'back.out(1.7)' })
        .fromTo('[data-banner] p', { scale: 1.06 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.4)' }, '-=0.3')
        .from('[data-rise]', { y: 20, autoAlpha: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out', clearProps: 'all' }, '-=0.3');
    });
    return () => mm.revert();
  }, { scope: root });

  const submit = async () => {
    setErr(''); setBusy(true);
    const r = await fetch('/api/return', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: b.id, pin, damaged, note }) }).catch(() => null);
    setBusy(false);
    if (!r) return setErr('Koneksi terputus. Coba lagi.');
    if (!r.ok) return setErr((await r.json()).error);
    setDone(true);
  };

  return (
    <div ref={root} className="space-y-5">
      <div data-banner className="overflow-hidden rounded-card border-[1.5px] border-edge bg-panel" role="alert">
        <div className="hazard h-3" />
        <div className="flex items-start gap-3 p-4"><span className="mt-1 text-accent"><Icon n="alert" size={26} /></span>
          <p className="font-display text-2xl font-extrabold leading-[1.05] sm:text-3xl">{config.copy.returnWarning}</p></div>
        <div className="hazard h-3" />
      </div>
      <div data-rise className="card p-4 text-sm">
        <div className="flex flex-wrap items-start justify-between gap-2"><h2 className="font-display text-xl font-bold">{b.item_name} <span className="num text-soft">x{b.qty}</span></h2>{late && <span className="chip border-danger text-danger">telat {b.late_days} hari</span>}</div>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          <dt className="text-soft">Peminjam</dt><dd>{b.name} ({b.kelas})</dd>
          <dt className="text-soft">Dipinjam</dt><dd>{fmtTime(b.borrowed_at)}</dd>
          <dt className="text-soft">Durasi</dt><dd>{days} hari</dd>
        </dl>
      </div>
      {done ? (
        <div className="card flex flex-col items-center gap-3 p-6 text-center"><CheckDraw /><p className="font-display text-xl font-bold">Pengembalian tercatat</p><p className="text-soft">Barang sudah kembali ke lab.</p></div>
      ) : b.status !== 'active' ? <p className="err">Peminjaman ini belum aktif.</p> : (
        <div data-rise className="space-y-3">
          <label className="card flex min-h-[44px] cursor-pointer items-start gap-3 p-3 font-medium"><input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--accent))]" />Sudah saya periksa: fisik barang utuh dan kelengkapannya lengkap.</label>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 font-medium"><input type="checkbox" checked={damaged} onChange={(e) => setDamaged(e.target.checked)} className="h-5 w-5 accent-[rgb(var(--accent))]" />Ada kerusakan</label>
          {damaged && <textarea className="field" rows={2} placeholder="Tulis kerusakannya" value={note} onChange={(e) => setNote(e.target.value)} />}
          {!isAdmin && <div><label className="label" htmlFor="pin">PIN pengurus</label><input id="pin" type="password" inputMode="numeric" autoComplete="off" className="field" value={pin} onChange={(e) => setPin(e.target.value)} /></div>}
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn-primary w-full !py-3" onClick={submit} disabled={busy || !checked}>{busy ? 'Menyimpan...' : 'Selesai, barang kembali'}</button>
        </div>
      )}
    </div>
  );
}
