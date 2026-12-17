'use client';
import { useEffect, useRef } from 'react';

// Kanvas menyesuaikan ukuran saat tampil (panel yang disembunyikan punya lebar 0) dan menyimpan coretan saat ukuran berubah.
export default function SignaturePad({ onChange }: { onChange: (dataUrl: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null); const drawing = useRef(false); const ink = useRef(false);
  useEffect(() => {
    const c = ref.current!;
    const fit = () => {
      const w = c.offsetWidth, h = c.offsetHeight;
      if (!w || !h || (c.width === w * 2 && c.height === h * 2)) return;
      const old = ink.current ? c.toDataURL() : null;
      c.width = w * 2; c.height = h * 2;
      const g = c.getContext('2d')!; g.scale(2, 2); g.lineWidth = 2.5; g.lineCap = 'round'; g.strokeStyle = '#111418';
      if (old) { const img = new Image(); img.onload = () => g.drawImage(img, 0, 0, w, h); img.src = old; }
    };
    fit(); const ro = new ResizeObserver(fit); ro.observe(c);
    return () => ro.disconnect();
  }, []);
  const pos = (e: React.PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const down = (e: React.PointerEvent) => { drawing.current = true; ref.current!.setPointerCapture(e.pointerId); const [x, y] = pos(e); const g = ref.current!.getContext('2d')!; g.beginPath(); g.moveTo(x, y); };
  const move = (e: React.PointerEvent) => { if (!drawing.current) return; const [x, y] = pos(e); const g = ref.current!.getContext('2d')!; g.lineTo(x, y); g.stroke(); ink.current = true; };
  const up = () => { if (!drawing.current) return; drawing.current = false; if (ink.current) onChange(ref.current!.toDataURL('image/png')); };
  const clear = () => { const c = ref.current!; c.getContext('2d')!.clearRect(0, 0, c.width, c.height); ink.current = false; onChange(''); };
  return (
    <div>
      <canvas ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} aria-label="Area tanda tangan" className="h-36 w-full touch-none rounded-lg border-[1.5px] border-dashed border-edge/60 bg-white" />
      <div className="mt-1.5 flex items-center justify-between text-sm"><span className="text-soft">Tanda tangan dengan jari atau mouse</span><button type="button" onClick={clear} className="min-h-[36px] font-semibold underline underline-offset-4">Ulangi</button></div>
    </div>
  );
}
