'use client';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { calm, gsap, useGSAP } from '@/lib/gsap';
import { fmtDate } from '@/lib/format';
import { getMine, removeMine } from '@/lib/mine';
import Icon from './Icon';

type Found = { id: string; itemId: string; itemName: string; qty: number; dueAt: string | null; lateDays: number; who: string };
const GateCtx = createContext<{ lock: (v: boolean) => void }>({ lock: () => undefined });
// Dipanggil formulir pinjam: begitu pengguna sudah mengisi, pilihan Pinjam/Kembalikan disembunyikan agar isian tidak hilang.
export const useGate = () => useContext(GateCtx);
type Props = { item: { id: string; name: string; borrowed: number }; children: ReactNode };

async function mine(body: object): Promise<Found[] | { error: string }> {
  const r = await fetch('/api/borrow/mine', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
  if (!r) return { error: 'Koneksi terputus.' };
  const j = await r.json().catch(() => null);
  return r.ok && Array.isArray(j) ? j : { error: j?.error ?? 'Gagal mencari peminjaman.' };
}

// Penentu alur setelah QR dipindai: barang yang sedang dipinjam perangkat ini langsung dibawa ke pengembalian, selain itu tampil formulir pinjam.
export default function ScanGate({ item, children }: Props) {
  const router = useRouter(); const routerRef = useRef(router); routerRef.current = router; const box = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'checking' | 'borrow' | 'return'>('checking'); const [found, setFound] = useState<Found[]>([]);
  const [locked, setLocked] = useState(false); const [auto, setAuto] = useState(false); const [phone, setPhone] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);

  useEffect(() => {
    let off = false;
    (async () => {
      const ids = getMine().filter((m) => m.itemId === item.id).map((m) => m.id);
      if (!ids.length) return setMode('borrow');
      const r = await mine({ ids });
      if (off) return;
      if ('error' in r) return setMode('borrow');
      const here = r.filter((x) => x.itemId === item.id);
      getMine().filter((m) => m.itemId === item.id && !here.some((x) => x.id === m.id)).forEach((m) => removeMine(m.id)); // bersihkan yang sudah selesai
      if (!here.length) return setMode('borrow');
      setFound(here); setMode('return');
      if (here.length === 1) { setAuto(true); setTimeout(() => !off && routerRef.current.replace(`/kembali/${here[0].id}?via=scan`), calm() ? 300 : 1700); }
    })();
    return () => { off = true; };
  }, [item.id]);

  useGSAP(() => { if (mode !== 'checking' && !calm() && box.current) gsap.from(box.current, { autoAlpha: 0, y: 14, duration: 0.45, ease: 'power2.out', clearProps: 'all' }); }, { dependencies: [mode], scope: box });

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('');
    const r = await mine({ itemId: item.id, phone: phone.trim() }); setBusy(false);
    if ('error' in r) return setErr(r.error);
    if (!r.length) return setErr('Tidak ada peminjaman aktif untuk nomor itu pada barang ini.');
    setFound(r);
  };

  if (mode === 'checking') return <div className="space-y-3" aria-busy="true" aria-label="Memeriksa status barang"><div className="h-7 w-2/3 animate-pulse rounded-md bg-edge/15" /><div className="h-12 animate-pulse rounded-lg bg-edge/10" /><div className="h-12 animate-pulse rounded-lg bg-edge/10" /></div>;

  if (mode === 'return' && auto) {
    return (
      <div ref={box} className="card p-5 text-center" role="status">
        <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-accent text-onaccent"><Icon n="ret" size={28} /></span>
        <h2 className="font-display text-2xl font-bold">Ini pengembalian</h2>
        <p className="mt-1 text-soft">Kamu sedang meminjam {found[0].itemName} x{found[0].qty}. Membuka halaman pengembalian...</p>
        <Link href={`/kembali/${found[0].id}?via=scan`} className="btn-primary mt-4">Lanjut sekarang</Link>
      </div>
    );
  }

  const canReturn = item.borrowed > 0;
  return (
    <div ref={box}>
      {canReturn && !locked && (
        <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg border-[1.5px] border-edge p-1" role="tablist" aria-label="Tujuan">
          {([['borrow', 'Pinjam', 'package'], ['return', 'Kembalikan', 'ret']] as const).map(([k, l, ic]) => (
            <button key={k} role="tab" aria-selected={mode === k} onClick={() => { setMode(k); setErr(''); }} className={`flex min-h-[44px] items-center justify-center gap-2 rounded-md text-sm font-semibold transition-colors ${mode === k ? 'bg-ink text-paper' : 'hover:bg-ink/10'}`}><Icon n={ic} size={18} />{l}</button>
          ))}
        </div>
      )}
      {mode === 'borrow' ? <GateCtx.Provider value={{ lock: setLocked }}>{children}</GateCtx.Provider> : (
        <section className="space-y-4" aria-label="Pengembalian">
          <div><h2 className="font-display text-2xl font-bold">Kembalikan {item.name}</h2><p className="text-soft">{found.length ? 'Pilih peminjaman yang mau dikembalikan.' : 'Masukkan nomor WhatsApp yang dipakai saat meminjam.'}</p></div>
          {!found.length && (
            <form onSubmit={lookup} className="space-y-3">
              <div><label className="label" htmlFor="ph">No. WhatsApp peminjam</label><input id="ph" type="tel" inputMode="tel" className="field" placeholder="081234567890" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
              {err && <p className="err" role="alert">{err}</p>}
              <button className="btn-primary w-full" disabled={busy || !phone.trim()}>{busy ? <><Icon n="spin" size={18} />Mencari...</> : 'Cari peminjaman'}</button>
            </form>
          )}
          {found.length > 0 && <ul className="space-y-2">{found.map((f) => (
            <li key={f.id}><Link href={`/kembali/${f.id}?via=scan`} className="card card-hover flex items-center justify-between gap-3 p-3">
              <span className="min-w-0"><b className="block truncate">{f.itemName} x{f.qty}</b><span className="text-sm text-soft">{f.who}{f.dueAt && `, tenggat ${fmtDate(f.dueAt)}`}{f.lateDays > 0 && <b className="text-danger">, telat {f.lateDays} hari</b>}</span></span>
              <Icon n="chev" /></Link></li>))}</ul>}
        </section>
      )}
    </div>
  );
}
