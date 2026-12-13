'use client';
import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

// Anak-anak langsung masuk bergantian saat halaman dibuka.
export default function StaggerIn({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia(ref.current ?? undefined);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (ref.current) gsap.from(ref.current.children, { autoAlpha: 0, y: 16, duration: 0.5, stagger: 0.06, ease: 'power2.out', clearProps: 'all' });
    });
    return () => mm.revert();
  }, { scope: ref });
  return <div ref={ref} className={className}>{children}</div>;
}
