'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ItemStat } from '@/lib/db/types';
import { Flip, gsap, useGSAP } from '@/lib/gsap';
import Bars from './Bars';
import Sheet from './Sheet';
import StockBar from './StockBar';

const useIso = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const code = (id: string) => id.replace(/-/g, '').slice(0, 4).toUpperCase();
type Filter = 'all' | 'ok' | 'out';

export default function Ledger({ items }: { items: ItemStat[] }) {
  const [q, setQ] = useState(''); const [f, setF] = useState<Filter>('all'); const [cat, setCat] = useState(''); const [sel, setSel] = useState<ItemStat | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const snap = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const cats = useMemo(() => [...new Set(items.map((i) => i.category))], [items]);
  const rows = items.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()) && (!cat || i.category === cat) && (f === 'all' || (f === 'ok' ? i.available > 0 : i.available === 0)));

  // Simpan posisi baris sebelum filter berubah, lalu GSAP Flip menggesernya ke posisi baru.
  const capture = () => { if (list.current) snap.current = Flip.getState(list.current.querySelectorAll('[data-row]')); };
  useIso(() => {
    if (!snap.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { snap.current = null; return; }
    Flip.from(snap.current, { duration: 0.45, ease: 'power2.inOut', stagger: 0.01, onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.35 }) });
    snap.current = null;
  }, [q, f, cat]);

  useGSAP(() => {
    const mm = gsap.matchMedia(list.current ?? undefined);
    mm.add('(prefers-reduced-motion: no-preference)', () => { gsap.from('[data-row]:nth-child(-n+10)', { autoAlpha: 0, y: 18, duration: 0.5, stagger: 0.045, ease: 'power2.out', delay: 0.35, clearProps: 'all' }); });
    return () => mm.revert();
  }, { scope: list });

  const chips: [Filter, string][] = [['all', 'Semua'], ['ok', 'Tersedia'], ['out', 'Habis']];
  return (
    <div>
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]">
        <input type="search" className="field" placeholder="Cari barang" value={q} onChange={(e) => { capture(); setQ(e.target.value); }} aria-label="Cari barang" />
        <select className="field sm:w-auto" value={cat} onChange={(e) => { capture(); setCat(e.target.value); }} aria-label="Kategori"><option value="">Semua kategori</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <div className="flex flex-wrap gap-2 sm:col-span-2" role="group" aria-label="Ketersediaan">
          {chips.map(([k, l]) => <button key={k} onClick={() => { if (k === f) return; capture(); setF(k); }} aria-pressed={f === k} className={`chip min-h-[36px] px-4 transition-colors ${f === k ? 'border-ink bg-ink text-paper' : 'hover:bg-ink/10'}`}>{l}</button>)}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="hidden grid-cols-[4rem_1fr_11rem_4.5rem] gap-x-3 border-b-[1.5px] border-edge bg-ink/5 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-soft sm:grid"><span>Kode</span><span>Barang</span><span>Stok</span><span className="text-right">Sisa</span></div>
        {rows.length === 0 && <p className="p-6 text-center text-soft">Tidak ada barang dengan kata kunci itu.</p>}
        <ul ref={list}>
          {rows.map((i) => (
            <li key={i.id} data-row>
              <button onClick={() => setSel(i)} className="group relative grid w-full grid-cols-[3rem_1fr_auto] items-center gap-x-3 gap-y-1.5 border-b border-edge/25 px-3 py-3.5 text-left transition-colors before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:origin-center before:scale-y-0 before:bg-accent before:transition-transform hover:bg-ink/5 hover:before:scale-y-100 sm:grid-cols-[4rem_1fr_11rem_4.5rem]">
                <span className="font-mono text-[11px] text-soft">#{code(i.id)}</span>
                <span className="min-w-0"><b className="block truncate font-display text-lg leading-tight">{i.name}</b><span className="font-mono text-[11px] uppercase tracking-wide text-soft">{i.category}</span>
                  <span className="mt-1.5 block sm:hidden"><StockBar available={i.available} total={i.total} /></span></span>
                <span className="hidden sm:block"><StockBar available={i.available} total={i.total} /></span>
                <span className="num text-right"><b className={`text-xl ${i.available === 0 ? 'text-danger' : ''}`}>{i.available}</b><span className="text-soft">/{i.total}</span></span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Sheet open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ''}>
        {sel && (
          <div className="space-y-4">
            <div className="flex items-center justify-between"><span className="tag">#{code(sel.id)}</span><span className="tag">{sel.category}</span></div>
            <div><p className="num text-5xl font-bold">{sel.available}<span className="text-2xl text-soft">/{sel.total}</span></p><p className="mb-2 text-sm text-soft">unit tersedia</p><StockBar available={sel.available} total={sel.total} /></div>
            <dl className="grid grid-cols-[1fr_auto] gap-y-2 border-t border-edge/30 pt-3 text-sm">
              <dt className="text-soft">Sedang dipinjam</dt><dd className="num">{sel.borrowed}</dd>
              <dt className="text-soft">Pernah dipinjam</dt><dd className="num">{sel.freq}x</dd>
              <dt className="text-soft">Kelas paling sering</dt><dd>{sel.topClass ?? '-'}</dd>
              <dt className="text-soft">Keperluan terbanyak</dt><dd>{sel.topPurpose ?? '-'}</dd>
            </dl>
            <div><p className="label">7 hari terakhir</p><Bars data={sel.trend} /></div>
            <p className="rounded-lg bg-ink/5 p-3 text-sm">Mau pinjam? Pindai QR yang tertempel di barangnya.</p>
          </div>
        )}
      </Sheet>
    </div>
  );
}
