'use client';
import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import Link from 'next/link';
import BrandMark from './BrandMark';
import Icon from './Icon';
import Counter from './Counter';
import ThemeToggle from './ThemeToggle';

type Props = { labName: string; tagline: string; logo: string; kinds: number; units: number; out: number };

export default function Hero({ labName, tagline, logo, kinds, units, out }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const pct = units ? Math.round((out / units) * 100) : 0;
  useGSAP(() => {
    const mm = gsap.matchMedia(root.current ?? undefined);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set('[data-title]', { autoAlpha: 1 });
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('[data-word]', { yPercent: 115, duration: 0.9, stagger: 0.08, ease: 'power4.out' })
        .fromTo('[data-hide]:not([data-title])', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08 }, '-=0.5')
        .fromTo('[data-meter]', { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power2.out' }, '-=0.6');
    });
    mm.add('(prefers-reduced-motion: reduce)', () => { gsap.set('[data-hide]', { autoAlpha: 1 }); });
    return () => mm.revert();
  }, { scope: root });
  const stats: [string, number][] = [['Jenis barang', kinds], ['Total unit', units], ['Dipinjam', out]];
  return (
    <div ref={root}>
      <div data-hide className="mb-8 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {logo && logo !== '/logo.svg' ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={logo} alt="" className="h-9 w-9 rounded-lg object-contain" /> : <BrandMark />}
          <span className="truncate font-display text-lg font-bold">{labName}</span>
        </div>
        <ThemeToggle />
      </div>
      <p data-hide className="tag mb-4">Inventaris terbuka</p>
      <h1 data-hide data-title className="h-hero">
        {tagline.split(' ').map((w, i) => <span key={i} className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom"><span data-word className="inline-block">{w}</span></span>)}
      </h1>
      <p data-hide className="mt-5 max-w-sm text-lg text-soft">Daftar barang lab beserta sisa stoknya. Siapa pun boleh melihat, tanpa login.</p>
      <div data-hide className="mt-6 flex flex-wrap gap-2">
        <Link href="/pindai" className="btn-primary !py-3"><Icon n="scan" size={20} />Pindai QR barang</Link>
        <a href="#daftar" className="btn-ghost !py-3 lg:hidden">Lihat daftar</a>
      </div>
      <p data-hide className="mt-2 max-w-sm text-sm text-soft">Pindai untuk meminjam, atau mengembalikan barang yang sedang kamu pinjam.</p>
      <dl data-hide className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-card border-[1.5px] border-edge bg-edge lg:grid-cols-1">
        {stats.map(([l, v]) => (
          <div key={l} className="flex min-w-0 flex-col gap-1 bg-panel px-3 py-3 sm:px-4 lg:flex-row lg:items-baseline lg:justify-between lg:gap-3 lg:py-4">
            <dt className="truncate font-mono text-[10px] uppercase tracking-[0.08em] text-soft sm:text-[11px]">{l}</dt>
            <dd className="text-3xl font-bold leading-none lg:text-4xl"><Counter to={v} /></dd>
          </div>
        ))}
      </dl>
      <div data-hide className="mt-4">
        <div className="mb-1.5 flex justify-between font-mono text-[11px] uppercase tracking-[0.08em] text-soft"><span>Terpakai</span><span>{pct}%</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-edge/20"><div data-meter className="h-full origin-left rounded-full bg-accent" style={{ width: `${pct}%` }} /></div>
      </div>
    </div>
  );
}
