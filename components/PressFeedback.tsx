'use client';
import { useEffect } from 'react';
import { calm, gsap } from '@/lib/gsap';

// Mikro-interaksi: tombol menciut sedikit saat ditekan, lalu memantul kembali.
export default function PressFeedback() {
  useEffect(() => {
    if (calm()) return;
    const down = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.('.btn, [data-press]') as HTMLButtonElement | null;
      if (!el || el.disabled) return;
      gsap.to(el, { scale: 0.965, duration: 0.09, ease: 'power2.out', overwrite: 'auto' });
      const up = () => { gsap.to(el, { scale: 1, duration: 0.45, ease: 'elastic.out(1,0.5)', overwrite: 'auto', clearProps: 'transform' }); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
      window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    };
    document.addEventListener('pointerdown', down);
    return () => document.removeEventListener('pointerdown', down);
  }, []);
  return null;
}
