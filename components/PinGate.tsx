'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { calm, gsap, useGSAP } from '@/lib/gsap';
import BrandMark from './BrandMark';
import Icon from './Icon';

export default function PinGate() {
  const card = useRef<HTMLFormElement>(null);
  const [pin, setPin] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const router = useRouter();
  useGSAP(() => { if (!calm()) gsap.from(card.current, { y: 30, autoAlpha: 0, duration: 0.7, ease: 'power3.out' }); }, { scope: card });
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('');
    const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin }) }).catch(() => null);
    setBusy(false);
    if (r?.ok) return router.refresh();
    setErr(r ? (await r.json()).error : 'Koneksi terputus.'); setPin('');
    if (!calm()) gsap.fromTo(card.current, { x: -12 }, { x: 0, duration: 0.6, ease: 'elastic.out(1,0.25)' });
  };
  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <form ref={card} onSubmit={go} className="card w-full max-w-sm space-y-4 p-6">
        <div className="flex items-center gap-3"><BrandMark size={40} /><div><p className="tag">Khusus pengurus</p><h1 className="font-display text-2xl font-bold leading-tight">Masuk panel</h1></div></div>
        <div><label className="label" htmlFor="pin">PIN</label>
          <div className="relative"><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-soft"><Icon n="lock" size={18} /></span>
            <input id="pin" type="password" inputMode="numeric" autoComplete="current-password" autoFocus className="field pl-10 tracking-[0.3em]" value={pin} onChange={(e) => setPin(e.target.value)} /></div>
          {err && <p className="err" role="alert">{err}</p>}</div>
        <button className="btn-primary w-full" disabled={busy || !pin}>{busy ? 'Memeriksa...' : 'Masuk'}</button>
        <a href="/" className="block text-center text-sm text-soft underline underline-offset-4">Kembali ke beranda</a>
      </form>
    </main>
  );
}
