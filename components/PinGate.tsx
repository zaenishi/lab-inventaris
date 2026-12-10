'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import config from '@/config';
import { Sporo } from './Sporo';
export default function PinGate() {
  const [pin, setPin] = useState(''); const [err, setErr] = useState(''); const [knock, setKnock] = useState(0); const [busy, setBusy] = useState(false);
  const router = useRouter();
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setKnock((k) => k + 1); setBusy(true);
    const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin }) }).catch(() => null);
    setBusy(false);
    if (r?.ok) router.refresh(); else setErr(r ? (await r.json()).error : 'Koneksi bermasalah.');
  };
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center gap-4 p-5">
      <motion.div className="pt-24" key={knock} animate={{ x: [0, -7, 7, -5, 5, 0] }} transition={{ duration: 0.4 }}>
        <Sporo mood={err ? 'sad' : 'curious'} size={150} message={err || config.mascot.dialogs.gate} />
      </motion.div>
      <form onSubmit={go} className="card w-full space-y-3 p-5">
        <label className="label" htmlFor="pin">PIN pengurus</label>
        <input id="pin" type="password" inputMode="numeric" autoComplete="current-password" autoFocus className="field" value={pin} onChange={(e) => setPin(e.target.value)} />
        <button className="btn-lime w-full" disabled={busy || !pin}>{busy ? 'Memeriksa...' : 'Masuk'}</button>
      </form>
      <a href="/" className="inline-flex min-h-[44px] items-center text-sm text-soft underline">Kembali ke beranda</a>
    </main>
  );
}
