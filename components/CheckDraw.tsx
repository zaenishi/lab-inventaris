'use client';
import { useRef } from 'react';
import { calm, gsap, useGSAP } from '@/lib/gsap';

// Lingkaran dan centang yang digambar bertahap.
export default function CheckDraw({ size = 64 }: { size?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  useGSAP(() => {
    if (calm() || !ref.current) return;
    const c = ref.current.querySelector('circle'), p = ref.current.querySelector('path');
    gsap.set([c, p], { strokeDasharray: (_i: number, t: SVGGeometryElement) => t.getTotalLength(), strokeDashoffset: (_i: number, t: SVGGeometryElement) => t.getTotalLength() });
    gsap.timeline().to(c, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out' }).to(p, { strokeDashoffset: 0, duration: 0.35, ease: 'power2.out' }, '-=0.15');
  }, { scope: ref });
  return (
    <svg ref={ref} width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="rgb(var(--good))" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="32" cy="32" r="28" /><path d="M20 33l8 8 17-18" />
    </svg>
  );
}
