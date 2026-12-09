'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import type { ItemStat } from '@/lib/db/types';
export default function QrGrid({ items }: { items: ItemStat[] }) {
  const r = useRouter(); const [q, setQ] = useState(''); const [todo, setTodo] = useState(false);
  const [codes, setCodes] = useState<Record<string, string>>({}); const [only, setOnly] = useState<string | null>(null);
  useEffect(() => {
    Promise.all(items.map(async (i) => [i.id, await QRCode.toDataURL(`${location.origin}/p/${i.id}`, { margin: 1, width: 240 })] as const)).then((e) => setCodes(Object.fromEntries(e)));
  }, [items]);
  const list = items.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()) && (!todo || !i.printed));
  const toggle = async (i: ItemStat) => { await fetch(`/api/items/${i.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ printed: !i.printed }) }); r.refresh(); };
  const print = (id: string | null) => { setOnly(id); setTimeout(() => { window.print(); setOnly(null); }, 80); };
  const shown = only ? list.filter((i) => i.id === only) : list;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <h1 className="mr-auto text-4xl font-extrabold">QR barang</h1>
        <input className="field !w-52" placeholder="Cari…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari" />
        <label className="flex items-center gap-2 font-semibold"><input type="checkbox" className="h-5 w-5 accent-moss" checked={todo} onChange={(e) => setTodo(e.target.checked)} />Belum dicetak</label>
        <button className="btn-lime" onClick={() => print(null)}>Cetak semua</button>
      </div>
      <div className="print-area grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 print:grid-cols-4 print:gap-2">
        {shown.map((i) => (
          <div key={i.id} className="card p-3 text-center print:break-inside-avoid print:!shadow-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {codes[i.id] && <img src={codes[i.id]} alt={`QR ${i.name}`} className="mx-auto h-36 w-36" />}
            <p className="font-bold">{i.name}</p>
            <div className="mt-2 flex justify-center gap-2 print:hidden">
              <button className="btn-ghost !px-3 !py-1 text-sm" onClick={() => toggle(i)}>{i.printed ? 'Sudah dicetak' : 'Belum dicetak'}</button>
              <button className="btn-ghost !px-3 !py-1 text-sm" onClick={() => print(i.id)}>Cetak</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
