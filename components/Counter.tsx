'use client';
import { useRef } from 'react';
import { calm, gsap, useGSAP } from '@/lib/gsap';

export default function Counter({ to, className = '' }: { to: number; className?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const node = el.current; if (!node) return;
    if (calm()) { node.textContent = String(to); return; }
    const o = { v: 0 };
    node.textContent = '0';
    gsap.to(o, { v: to, duration: 1.2, ease: 'power2.out', onUpdate: () => { node.textContent = String(Math.round(o.v)); } });
  }, { dependencies: [to] });
  return <span ref={el} className={`num ${className}`}>{to}</span>;
}
