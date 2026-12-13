'use client';
import { useState } from 'react';
import { toast } from '@/lib/store';

type Field = 'name' | 'category' | 'total' | 'skip';
const LABEL: Record<Field, string> = { name: 'Nama barang', category: 'Kategori', total: 'Jumlah', skip: 'Abaikan' };
const guess = (h: string): Field => { const s = h.toLowerCase(); return /nama|barang|item/.test(s) ? 'name' : /kategori|jenis|category/.test(s) ? 'category' : /jumlah|total|stok|qty/.test(s) ? 'total' : 'skip'; };

export default function ImportExcel({ onDone }: { onDone: () => void }) {
  const [rows, setRows] = useState<string[][]>([]);
  const [map, setMap] = useState<{ col: number; field: Field }[]>([]);
  const [fileName, setFileName] = useState(''); const [busy, setBusy] = useState(false);
  const header = rows[0] ?? [];

  const load = async (f: File) => {
    const XLSX = await import('xlsx');
    const wb = XLSX.read(await f.arrayBuffer());
    const data = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[wb.SheetNames[0]], { header: 1, blankrows: false }).map((r) => r.map((c) => String(c ?? '').trim()));
    if (data.length < 2) return toast('File kosong atau tidak punya baris data.', 'err');
    setRows(data); setFileName(f.name);
    setMap(data[0].map((h, col) => ({ col, field: guess(h) })).filter((m) => m.field !== 'skip'));
  };
  const template = async () => {
    const XLSX = await import('xlsx');
    const ws = XLSX.utils.aoa_to_sheet([['Nama', 'Kategori', 'Jumlah'], ['Laptop Lab', 'Perangkat', 10], ['Kabel LAN 5m', 'Kabel', 12]]);
    ws['!cols'] = [{ wch: 28 }, { wch: 16 }, { wch: 10 }];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Inventaris'); XLSX.writeFile(wb, 'template-inventaris.xlsx');
  };
  const pick = (r: string[], f: Field) => { for (const m of map) if (m.field === f && r[m.col]) return r[m.col]; return ''; };
  const parsed = rows.slice(1).map((r, i) => {
    const name = pick(r, 'name'), totalRaw = pick(r, 'total'), total = Number(totalRaw.replace(',', '.'));
    const error = !name ? 'Nama kosong' : !Number.isInteger(total) || total < 0 ? `Jumlah tidak valid (${totalRaw || 'kosong'})` : '';
    return { line: i + 2, name, category: pick(r, 'category') || 'Umum', total, error };
  });
  const valid = parsed.filter((p) => !p.error); const bad = parsed.filter((p) => p.error);
  const hasName = map.some((m) => m.field === 'name'), hasTotal = map.some((m) => m.field === 'total');

  const commit = async () => {
    setBusy(true);
    const res = await fetch('/api/items/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(valid.map(({ name, category, total }) => ({ name, category, total }))) }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return toast(res ? (await res.json()).error : 'Koneksi bermasalah', 'err');
    const j = await res.json(); toast(`${j.added} barang baru, ${j.updated} diperbarui.`); onDone();
  };

  return (
    <section className="card space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">Impor dari Excel</h2><button className="btn-ghost !min-h-[40px]" onClick={template}>Unduh template</button></div>
      <input type="file" accept=".xlsx,.xls,.csv" aria-label="Pilih file Excel" onChange={(e) => e.target.files?.[0] && load(e.target.files[0])} className="field !py-2" />
      {rows.length > 0 && (
        <>
          <div>
            <p className="label">Pemetaan kolom ({fileName}). Barang yang namanya sudah ada akan diperbarui.</p>
            <ul className="space-y-2">{map.map((m, idx) => (
              <li key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <select className="field" aria-label="Kolom file" value={m.col} onChange={(e) => setMap(map.map((x, j) => (j === idx ? { ...x, col: Number(e.target.value) } : x)))}>{header.map((h, c) => <option key={c} value={c}>{h || `Kolom ${c + 1}`}</option>)}</select>
                <select className="field" aria-label="Isi sebagai" value={m.field} onChange={(e) => setMap(map.map((x, j) => (j === idx ? { ...x, field: e.target.value as Field } : x)))}>{(Object.keys(LABEL) as Field[]).map((f) => <option key={f} value={f}>{LABEL[f]}</option>)}</select>
                <button className="btn-ghost !px-3" aria-label="Hapus pemetaan" onClick={() => setMap(map.filter((_, j) => j !== idx))}>x</button>
              </li>))}</ul>
            <button className="btn-ghost mt-2 !min-h-[40px]" onClick={() => setMap([...map, { col: 0, field: 'skip' }])}>Tambah pemetaan</button>
          </div>
          <div className="overflow-x-auto rounded-xl border-2 border-edge/40"><table className="w-full min-w-[420px] text-left text-sm"><thead className="bg-edge/10"><tr><th className="p-2">Baris</th><th className="p-2">Nama</th><th className="p-2">Kategori</th><th className="p-2">Jumlah</th><th className="p-2">Status</th></tr></thead>
            <tbody>{parsed.slice(0, 6).map((p) => <tr key={p.line} className="border-t border-edge/20"><td className="p-2">{p.line}</td><td className="p-2">{p.name || '-'}</td><td className="p-2">{p.category}</td><td className="p-2">{Number.isNaN(p.total) ? '-' : p.total}</td><td className={`p-2 ${p.error ? 'text-danger' : ''}`}>{p.error || 'Siap'}</td></tr>)}</tbody></table></div>
          <p className="text-sm"><b>{valid.length}</b> baris siap diimpor{bad.length > 0 && <>, <b className="text-danger">{bad.length}</b> dilewati karena tidak valid</>}.</p>
          {!hasName && <p className="err">Petakan satu kolom ke Nama barang.</p>}{!hasTotal && <p className="err">Petakan satu kolom ke Jumlah.</p>}
          <button className="btn-primary w-full sm:w-auto" disabled={busy || !valid.length || !hasName || !hasTotal} onClick={commit}>{busy ? 'Mengimpor...' : `Impor ${valid.length} barang`}</button>
        </>
      )}
    </section>
  );
}
