'use client';
import { useRef, useState } from 'react';
import { calm, gsap } from '@/lib/gsap';
import Icon from './Icon';

async function writeClipboard(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* lanjut ke cara lama */ }
  try { // cadangan untuk halaman tanpa https atau peramban lama
    const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
  } catch { return false; }
}

// Teks di kiri, tombol di kanan. Umpan balik "Tersalin" muncul di dalam tombol itu sendiri, jadi tidak ada elemen melayang yang bisa bertimpa.
export default function CopyButton({ value, shown, label = 'Salin' }: { value: string; shown?: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  const icon = useRef<HTMLSpanElement>(null); const timer = useRef<ReturnType<typeof setTimeout>>();
  const copy = async () => {
    const ok = await writeClipboard(value); setState(ok ? 'ok' : 'fail');
    if (ok && !calm() && icon.current) gsap.fromTo(icon.current, { scale: 0.3 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' });
    clearTimeout(timer.current); timer.current = setTimeout(() => setState('idle'), 2200);
  };
  return (
    <div className="flex items-stretch gap-2">
      <code className="num flex min-h-[44px] min-w-0 flex-1 items-center overflow-hidden rounded-lg border-[1.5px] border-edge/40 bg-ink/5 px-3 text-sm"><span className="truncate">{shown ?? value}</span></code>
      <button type="button" onClick={copy} className={`btn-ghost shrink-0 !px-3 sm:min-w-[7.5rem] ${state === 'ok' ? '!border-good !text-good' : state === 'fail' ? '!border-danger !text-danger' : ''}`}>
        <span ref={icon} className="inline-flex"><Icon n={state === 'ok' ? 'check' : 'copy'} size={18} /></span>
        <span className="hidden sm:inline">{state === 'ok' ? 'Tersalin' : state === 'fail' ? 'Gagal' : label}</span>
      </button>
      <span className="sr-only" aria-live="polite">{state === 'ok' ? 'Tersalin ke papan klip' : state === 'fail' ? 'Gagal menyalin' : ''}</span>
    </div>
  );
}
