'use client';
import { useEffect } from 'react';
import Lenis from 'lenis';
import { calm, gsap, ScrollTrigger } from '@/lib/gsap';

// Scroll halus untuk halaman publik, disambungkan ke ScrollTrigger. Dilewati bila pengguna mengurangi gerakan.
export default function SmoothScroll() {
  useEffect(() => {
    if (calm()) return;
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    lenis.on('scroll', () => ScrollTrigger.update());
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
  return null;
}
