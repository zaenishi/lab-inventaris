'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
export default function QuickStart({ hasItems }: { hasItems: boolean }) {
  const [hide, setHide] = useState(true);
  useEffect(() => { try { setHide(localStorage.getItem('qs-hide') === '1'); } catch { setHide(false); } }, []);
  if (hide) return null;
  const steps: [string, string, string][] = [['/inventaris/barang', 'Tambahkan barang', hasItems ? 'Sudah ada barang.' : 'Ketik satu per satu atau impor dari Excel.'], ['/inventaris/qr', 'Cetak QR barang', 'Tempel di barangnya agar bisa dipindai.'], ['/inventaris/bot', 'Sambungkan bot WhatsApp', 'Opsional. Pengingat otomatis ke peminjam.']];
  return (
    <section className="card p-4">
      <div className="flex items-start justify-between gap-3"><h2 className="font-bold">Mulai cepat</h2>
        <button className="min-h-[36px] text-sm font-semibold underline" onClick={() => { try { localStorage.setItem('qs-hide', '1'); } catch { /* abaikan */ } setHide(true); }}>Sembunyikan</button></div>
      <ol className="mt-2 grid gap-2 sm:grid-cols-3">{steps.map(([h, t, d], i) => <li key={h}><Link href={h} className="card-hover block rounded-xl border-2 border-edge/50 p-3"><b>{i + 1}. {t}</b><span className="mt-0.5 block text-sm text-soft">{d}</span></Link></li>)}</ol>
    </section>
  );
}
