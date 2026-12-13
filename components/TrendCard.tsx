'use client';
import { useRef, useState } from 'react';
import { calm, gsap, useGSAP } from '@/lib/gsap';

export default function TrendCard({ d7, d30 }: { d7: number[]; d30: number[] }) {
  const [r, setR] = useState<7 | 30>(7);
  const box = useRef<HTMLDivElement>(null);
  const data = r === 7 ? d7 : d30; const max = Math.max(1, ...data); const total = data.reduce((a, b) => a + b, 0);
  useGSAP(() => { if (!calm()) gsap.fromTo('[data-bar]', { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: 'power3.out', stagger: { each: 0.015, from: 'start' }, transformOrigin: '50% 100%' }); }, { dependencies: [r], scope: box });
  return (
    <section className="card p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div><h2 className="font-display text-lg font-bold">Tren peminjaman</h2><p className="text-sm text-soft"><span className="num">{total}</span> peminjaman dalam {r} hari</p></div>
        <div className="flex gap-1.5" role="group" aria-label="Rentang">{([7, 30] as const).map((n) => <button key={n} onClick={() => setR(n)} aria-pressed={r === n} className={`chip min-h-[36px] px-3 ${r === n ? 'border-ink bg-ink text-paper' : 'hover:bg-ink/10'}`}>{n} hari</button>)}</div>
      </div>
      <div ref={box} className={`flex h-32 items-end ${r === 7 ? 'gap-2 sm:gap-4' : 'gap-[3px]'}`} role="img" aria-label={`Peminjaman per hari: ${data.join(', ')}`}>
        {data.map((v, i) => (
          <div key={`${r}-${i}`} className="flex h-full flex-1 flex-col justify-end">
            {r === 7 && <span className="num mb-1 text-center text-xs text-soft">{v}</span>}
            <div data-bar title={`${v}`} className={`min-h-[3px] rounded-t-[3px] ${v ? 'bg-ink' : 'bg-edge/25'}`} style={{ height: `${v ? Math.max(8, (v / max) * 78) : 3}%` }} />
          </div>
        ))}
      </div>
      {r === 7 && <div className="mt-1.5 flex gap-2 sm:gap-4">{data.map((_, i) => <span key={i} suppressHydrationWarning className="flex-1 text-center font-mono text-[10px] uppercase text-soft">{new Date(Date.now() - (6 - i) * 864e5).toLocaleDateString('id-ID', { weekday: 'short' })}</span>)}</div>}
    </section>
  );
}
