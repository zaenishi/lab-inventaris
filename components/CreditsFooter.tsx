'use client';
import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import Icon from './Icon';

type Credits = { github: string; instagram: string; division: string };
// Credits menyatu di dasar halaman utama. Muncul bertahap saat discroll sampai.
export default function CreditsFooter({ labName, credits }: { labName: string; credits: Credits }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia(root.current ?? undefined);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const trigger = { trigger: root.current, start: 'top 85%' };
      gsap.from('[data-cr]', { autoAlpha: 0, y: 26, duration: 0.7, ease: 'power3.out', stagger: 0.1, scrollTrigger: trigger });
      gsap.fromTo('[data-rule]', { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power3.inOut', scrollTrigger: trigger });
    });
    return () => { mm.revert(); ScrollTrigger.refresh(); };
  }, { scope: root });
  const handle = (h: string) => h.replace(/^@/, '');
  const links: [string, string, string, string][] = [
    ['Kode', credits.github, `https://github.com/${handle(credits.github)}`, 'code'], ['Instagram', credits.instagram, `https://instagram.com/${handle(credits.instagram)}`, 'at'],
  ];
  return (
    <footer ref={root} className="bg-side text-onside">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-14 sm:px-6">
        <p data-cr className="font-mono text-[11px] uppercase tracking-[0.1em] text-onside/60">Dibuat oleh</p>
        <p data-cr className="mt-2 font-display text-4xl font-extrabold leading-none sm:text-6xl">{credits.github}</p>
        <span data-rule aria-hidden className="mt-6 block h-[2px] origin-left bg-accent" />
        <dl className="mt-6 grid gap-6 sm:grid-cols-3">
          <div data-cr><dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-onside/60">Divisi</dt><dd className="mt-1 text-lg font-semibold">{credits.division}</dd></div>
          {links.map(([k, v, href, ic]) => (
            <div data-cr key={k}><dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-onside/60">{k}</dt>
              <dd className="mt-1"><a href={href} target="_blank" rel="noreferrer" className="group inline-flex min-h-[44px] items-center gap-2 text-lg font-semibold"><Icon n={ic} size={18} /><span className="underline decoration-onside/30 underline-offset-4 transition-colors group-hover:decoration-accent">{v}</span><Icon n="link" size={14} className="opacity-60" /></a></dd></div>
          ))}
        </dl>
        <div data-cr className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-onside/15 pt-5 text-sm text-onside/70">
          <span>{labName}</span><a href="/inventaris" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-onside">Masuk pengurus</a>
        </div>
      </div>
    </footer>
  );
}
