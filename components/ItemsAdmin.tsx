'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ItemStat } from '@/lib/db/types';
export default function ItemsAdmin({ items }: { items: ItemStat[] }) {
  const r = useRouter(); const [err, setErr] = useState(''); const [confirm, setConfirm] = useState('');
  const [nw, setNw] = useState({ name: '', category: 'Umum', total: 1 });
  const call = async (url: string, method: string, body?: unknown) => {
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (!res.ok) setErr((await res.json()).error ?? 'Gagal'); else { setErr(''); r.refresh(); }
  };
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl font-extrabold">Barang</h1><a className="btn-ghost" href="/api/export">Unduh Excel</a></div>
      <form className="card flex flex-wrap items-end gap-3 p-4" onSubmit={(e) => { e.preventDefault(); call('/api/items', 'POST', nw); setNw({ ...nw, name: '' }); }}>
        <div className="flex-1"><label className="label" htmlFor="nn">Nama barang</label><input id="nn" required className="field" value={nw.name} onChange={(e) => setNw({ ...nw, name: e.target.value })} /></div>
        <div><label className="label" htmlFor="nc">Kategori</label><input id="nc" className="field" value={nw.category} onChange={(e) => setNw({ ...nw, category: e.target.value })} /></div>
        <div className="w-24"><label className="label" htmlFor="nt">Jumlah</label><input id="nt" type="number" min={0} className="field" value={nw.total} onChange={(e) => setNw({ ...nw, total: Number(e.target.value) })} /></div>
        <button className="btn-lime">Tambah barang</button>
      </form>
      {err && <p className="err" role="alert">{err}</p>}
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i.id} className="card flex flex-wrap items-center gap-3 p-3">
            <input className="field !w-56 flex-1" defaultValue={i.name} aria-label={`Nama ${i.name}`} onBlur={(e) => e.target.value !== i.name && call(`/api/items/${i.id}`, 'PATCH', { name: e.target.value })} />
            <input type="number" min={i.borrowed} className="field !w-24" defaultValue={i.total} aria-label={`Jumlah ${i.name}`} onBlur={(e) => Number(e.target.value) !== i.total && call(`/api/items/${i.id}`, 'PATCH', { total: Number(e.target.value) })} />
            <span className="text-sm text-moss">{i.borrowed} dipinjam</span>
            <button className="btn-ghost ml-auto !py-1.5" onClick={() => (confirm === i.id ? (setConfirm(''), call(`/api/items/${i.id}`, 'DELETE')) : setConfirm(i.id))}>{confirm === i.id ? 'Yakin hapus?' : 'Hapus'}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
