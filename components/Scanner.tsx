'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { calm, gsap, useGSAP } from '@/lib/gsap';
import Icon from './Icon';

type S = 'idle' | 'starting' | 'scanning' | 'found' | 'denied' | 'error';
const UUID = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;
type Reader = { isScanning: boolean; stop: () => Promise<void>; clear: () => void };

export default function Scanner() {
  const router = useRouter(); const root = useRef<HTMLDivElement>(null); const qr = useRef<Reader | null>(null); const done = useRef(false);
  const [s, setS] = useState<S>('idle'); const [msg, setMsg] = useState('');
  const stop = async () => { const q = qr.current; qr.current = null; try { if (q?.isScanning) await q.stop(); q?.clear(); } catch { /* sudah berhenti */ } };
  useEffect(() => () => { stop(); }, []);

  const start = async () => {
    setS('starting'); setMsg(''); done.current = false;
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const q = new Html5Qrcode('qr-reader'); qr.current = q as unknown as Reader;
      await q.start({ facingMode: 'environment' }, { fps: 10, qrbox: (w: number, h: number) => { const x = Math.floor(Math.min(w, h) * 0.7); return { width: x, height: x }; } }, (text: string) => {
        if (done.current) return;
        const m = text.match(/\/p\/([0-9a-f-]{36})/i) ?? text.trim().match(UUID);
        if (!m) { setMsg('QR ini bukan QR barang lab. Arahkan ke QR yang tertempel di barang.'); return; }
        done.current = true; setS('found'); stop().finally(() => router.push(`/p/${m[1]}`));
      }, () => undefined);
      setS('scanning');
    } catch (e) {
      const t = `${(e as { name?: string })?.name ?? ''} ${String(e)}`;
      setS(/NotAllowed|Permission|denied/i.test(t) ? 'denied' : 'error');
      setMsg(/NotAllowed|Permission|denied/i.test(t) ? 'Izin kamera ditolak. Izinkan kamera di pengaturan peramban lalu coba lagi.' : /NotFound|Requested device/i.test(t) ? 'Perangkat ini tidak punya kamera.' : 'Kamera tidak bisa dibuka. Pastikan halaman dibuka lewat https.');
    }
  };

  useGSAP(() => {
    if (s !== 'scanning' || calm()) return;
    gsap.fromTo('[data-scanline]', { top: '8%' }, { top: '88%', duration: 1.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }, { dependencies: [s], scope: root });
  useGSAP(() => { if (!calm()) gsap.from('[data-enter]', { autoAlpha: 0, y: 16, duration: 0.5, stagger: 0.07, ease: 'power2.out', clearProps: 'all' }); }, { scope: root });

  const live = s === 'scanning' || s === 'starting' || s === 'found';
  return (
    <div ref={root} className="space-y-6">
      <div data-enter><p className="tag mb-3">Pindai</p><h1 className="h-page">Arahkan kamera ke QR barang</h1></div>
      <div data-enter className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-card border-[1.5px] border-edge bg-ink">
        <div id="qr-reader" className="absolute inset-0 [&_video]:!h-full [&_video]:!w-full [&_video]:object-cover" />
        {!live && <div className="absolute inset-0 grid place-items-center p-6 text-center text-onside"><div><span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full border-[1.5px] border-onside/40"><Icon n="scan" size={28} /></span><p className="text-sm text-onside/80">Kamera belum aktif</p></div></div>}
        {live && <>
          {['left-3 top-3 border-l-4 border-t-4', 'right-3 top-3 border-r-4 border-t-4', 'bottom-3 left-3 border-b-4 border-l-4', 'bottom-3 right-3 border-b-4 border-r-4'].map((c) => <span key={c} aria-hidden className={`pointer-events-none absolute z-10 h-8 w-8 border-accent ${c}`} />)}
          {s === 'scanning' && <div data-scanline aria-hidden className="pointer-events-none absolute inset-x-6 z-10 h-[3px] rounded-full bg-accent" style={{ top: '8%' }} />}
        </>}
      </div>
      <div data-enter className="mx-auto max-w-sm space-y-3">
        {s === 'idle' || s === 'denied' || s === 'error' ? <button className="btn-primary w-full !py-3 text-lg" onClick={start}><Icon n="camera" size={20} />{s === 'idle' ? 'Buka kamera' : 'Coba lagi'}</button>
          : <p className="flex items-center justify-center gap-2 text-center font-medium" role="status"><Icon n={s === 'found' ? 'check' : 'spin'} size={18} />{s === 'found' ? 'QR terbaca, membuka halaman barang...' : s === 'starting' ? 'Membuka kamera...' : 'Mencari QR...'}</p>}
        {msg && <p className="err text-center" role="alert">{msg}</p>}
      </div>
      <ol data-enter className="mx-auto max-w-sm space-y-3 border-t border-edge/30 pt-5 text-sm">
        {[['package', 'Barang belum kamu pinjam: muncul formulir peminjaman.'], ['ret', 'Barang yang sedang kamu pinjam: otomatis menjadi pengembalian.'], ['finger', 'Pengembalian disetujui pengurus dengan menutup lensa kamera memakai jari.']].map(([ic, t]) => <li key={t} className="flex gap-3"><span className="mt-0.5 text-accent"><Icon n={ic} size={18} /></span><span>{t}</span></li>)}
      </ol>
      <p data-enter className="text-center text-sm"><Link href="/#daftar" className="inline-flex min-h-[44px] items-center underline underline-offset-4">Atau pilih dari daftar barang</Link></p>
    </div>
  );
}
