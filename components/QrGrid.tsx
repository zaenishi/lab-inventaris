'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import type { ItemStat } from '@/lib/db/types';
import { toast } from '@/lib/store';

export default function QrGrid({ items }: { items: ItemStat[] }) {
  const r = useRouter(); const [q, setQ] = useState(''); const [todo, setTodo] = useState(false);
  const [codes, setCodes] = useState<Record<string, string>>({}); const [only, setOnly] = useState<string | null>(null);
  useEffect(() => {
    Promise.all(items.map(async (i) => [i.id, await QRCode.toDataURL(`${location.origin}/p/${i.id}`, { margin: 1, width: 280 })] as const)).then((e) => setCodes(Object.fromEntries(e)));
  }, [items]);
  const list = items.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()) && (!todo || !i.printed));
  const toggle = async (i: ItemStat) => {
    const res = await fetch(`/api/items/${i.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ printed: !i.printed }) });
    if (!res.ok) return toast('Gagal mengubah status cetak', 'err'); r.refresh();
  };
  const print = (id: string | null) => { setOnly(id); setTimeout(() => { window.print(); setOnly(null); }, 120); };
  const shown = only ? list.filter((i) => i.id === only) : list;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <h1 className="h-page mr-auto">QR barang</h1>
        <input type="search" className="field sm:!w-56" placeholder="Cari" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari" />
        <label className="flex min-h-[44px] items-center gap-2 font-semibold"><input type="checkbox" className="h-6 w-6 accent-[rgb(var(--accent))]" checked={todo} onChange={(e) => setTodo(e.target.checked)} />Belum dicetak</label>
        <button className="btn-primary" onClick={() => print(null)} disabled={!shown.length}>Cetak semua</button>
      </div>
      {list.length === 0 && <p className="card p-6 text-center print:hidden">Tidak ada barang yang cocok.</p>}
      <div className="print-area grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 print:grid-cols-4 print:gap-2">
        {shown.map((i) => (
          <div key={i.id} className="card p-3 text-center print:break-inside-avoid print:!border print:!shadow-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {codes[i.id] ? <img src={codes[i.id]} alt={`QR ${i.name}`} className="mx-auto aspect-square w-full max-w-[9rem] rounded-lg bg-white p-1" /> : <div className="mx-auto aspect-square w-full max-w-[9rem] animate-pulse rounded-lg bg-edge/10" />}
            <p className="mt-1 break-words font-bold">{i.name}</p>
            <div className="mt-2 flex flex-col gap-2 print:hidden sm:flex-row sm:justify-center">
              <button className={`chip min-h-[40px] justify-center px-3 ${i.printed ? 'bg-side text-onside' : 'bg-panel'}`} onClick={() => toggle(i)} aria-pressed={i.printed}>{i.printed ? 'Sudah dicetak' : 'Belum dicetak'}</button>
              <button className="chip min-h-[40px] justify-center bg-panel px-3" onClick={() => print(i.id)}>Cetak</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
