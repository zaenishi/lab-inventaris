'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import config from '@/config';
import { Sporo } from './Sporo';
export default function PinGate() {
  const [pin, setPin] = useState(''); const [err, setErr] = useState(''); const [knock, setKnock] = useState(0);
  const router = useRouter();
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setKnock((k) => k + 1);
    const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin }) });
    if (r.ok) router.refresh(); else setErr((await r.json()).error);
  };
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-5 p-6">
      <motion.div key={knock} animate={{ x: [0, -6, 6, -6, 0] }} transition={{ duration: 0.35 }}>
        <Sporo mood={err ? 'sad' : 'curious'} size={150} message={err || config.mascot.dialogs.gate} />
      </motion.div>
      <form onSubmit={go} className="card w-full space-y-3 p-5">
        <label className="label" htmlFor="pin">PIN pengurus</label>
        <input id="pin" type="password" inputMode="numeric" autoFocus className="field" value={pin} onChange={(e) => setPin(e.target.value)} />
        <button className="btn-lime w-full">Masuk</button>
      </form>
    </main>
  );
}
