'use client';
import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

const STEPS: [string, string][] = [
  ['Pindai QR di barang', 'Setiap barang punya QR sendiri. Buka kamera ponsel dan arahkan ke kodenya.'],
  ['Isi data dan tanda tangan', 'Nama, kelas, nomor WhatsApp, jumlah, dan keperluan. Tanda tangan langsung di layar.'],
  ['Aktifkan peminjaman', 'Tekan Pinjam, lalu tekan Aktifkan di slip. Stok baru berkurang setelah itu.'],
  ['Kembalikan tepat waktu', 'Serahkan ke pengurus. Bila lewat tenggat, pengingat dikirim lewat WhatsApp.'],
];

export default function HowTo() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia(root.current ?? undefined);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-step]', { autoAlpha: 0, x: -28, duration: 0.7, ease: 'power3.out', stagger: 0.18, scrollTrigger: { trigger: root.current, start: 'top 72%' } });
      gsap.fromTo('[data-line]', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom 75%', scrub: 0.6 } });
    });
    return () => { mm.revert(); ScrollTrigger.refresh(); };
  }, { scope: root });
  return (
    <section ref={root} className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6">
      <p className="tag mb-3">Alur</p>
      <h2 className="h-page mb-8 max-w-md">Cara meminjam barang lab</h2>
      <ol className="relative max-w-2xl space-y-8 pl-10">
        <span data-line className="absolute bottom-2 left-[13px] top-2 w-[2px] origin-top bg-accent" aria-hidden="true" />
        {STEPS.map(([t, d], i) => (
          <li key={t} data-step className="relative">
            <span className="num absolute -left-10 top-0 grid h-7 w-7 place-items-center rounded-md border-[1.5px] border-edge bg-panel text-xs font-bold">{i + 1}</span>
            <h3 className="font-display text-xl font-bold">{t}</h3>
            <p className="mt-1 text-soft">{d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
