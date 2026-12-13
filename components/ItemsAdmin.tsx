'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ItemStat } from '@/lib/db/types';
import { toast } from '@/lib/store';
import config from '@/lib/cfg';
import ImportExcel from './ImportExcel';

export default function ItemsAdmin({ items }: { items: ItemStat[] }) {
  const r = useRouter(); const [confirm, setConfirm] = useState(''); const [imp, setImp] = useState(false);
  const [nw, setNw] = useState({ name: '', category: 'Umum', total: 1 });
  const call = async (url: string, method: string, body?: unknown, okMsg?: string) => {
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }).catch(() => null);
    if (!res?.ok) { toast(res ? ((await res.json()).error ?? 'Gagal') : 'Koneksi bermasalah', 'err'); return false; }
    if (okMsg) toast(okMsg); r.refresh(); return true;
  };
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h-page">Barang</h1>
        <div className="flex flex-wrap gap-2">
          {config.features.importExcel && <button className="btn-ghost" onClick={() => setImp((v) => !v)} aria-expanded={imp}>Impor Excel</button>}
          <a className="btn-ghost" href="/api/export">Unduh Excel</a>
        </div>
      </div>
      {imp && <ImportExcel onDone={() => { setImp(false); r.refresh(); }} />}
      <form className="card grid gap-3 p-4 sm:grid-cols-[1fr_auto_6rem_auto] sm:items-end" onSubmit={async (e) => { e.preventDefault(); if (await call('/api/items', 'POST', nw, 'Barang ditambahkan')) setNw({ ...nw, name: '' }); }}>
        <div><label className="label" htmlFor="nn">Nama barang</label><input id="nn" required className="field" value={nw.name} onChange={(e) => setNw({ ...nw, name: e.target.value })} /></div>
        <div><label className="label" htmlFor="nc">Kategori</label><input id="nc" className="field" value={nw.category} onChange={(e) => setNw({ ...nw, category: e.target.value })} /></div>
        <div><label className="label" htmlFor="nt">Jumlah</label><input id="nt" type="number" inputMode="numeric" min={0} className="field" value={nw.total} onChange={(e) => setNw({ ...nw, total: Number(e.target.value) })} /></div>
        <button className="btn-primary">Tambah</button>
      </form>
      {items.length === 0 && <p className="card p-6 text-center">Belum ada barang. Tambahkan satu di atas atau impor dari Excel.</p>}
      <ul className="space-y-3">
        {items.map((i) => (
          <li key={i.id} className="card grid gap-3 p-3 sm:grid-cols-[1fr_6rem_auto_auto] sm:items-center">
            <input className="field" defaultValue={i.name} aria-label={`Nama ${i.name}`} onBlur={(e) => e.target.value.trim() && e.target.value !== i.name && call(`/api/items/${i.id}`, 'PATCH', { name: e.target.value.trim() }, 'Nama diperbarui')} />
            <input type="number" inputMode="numeric" min={i.borrowed} className="field" defaultValue={i.total} aria-label={`Jumlah ${i.name}`} onBlur={(e) => Number(e.target.value) !== i.total && call(`/api/items/${i.id}`, 'PATCH', { total: Number(e.target.value) }, 'Jumlah diperbarui')} />
            <span className="text-sm text-soft">{i.borrowed} dipinjam</span>
            <button className={confirm === i.id ? 'btn-danger' : 'btn-ghost'} onClick={() => (confirm === i.id ? (setConfirm(''), call(`/api/items/${i.id}`, 'DELETE', undefined, 'Barang dihapus')) : (setConfirm(i.id), setTimeout(() => setConfirm(''), 3500)))}>{confirm === i.id ? 'Yakin hapus?' : 'Hapus'}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
