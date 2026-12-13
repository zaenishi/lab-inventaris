'use client';
import { useEffect, useState } from 'react';
import Icon from './Icon';
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains('dark')), []);
  const flip = () => {
    const d = !dark; setDark(d); document.documentElement.classList.toggle('dark', d);
    try { localStorage.setItem('theme', d ? 'dark' : 'light'); } catch { /* abaikan */ }
  };
  return <button onClick={flip} aria-label={dark ? 'Pakai tema terang' : 'Pakai tema gelap'} className={`grid h-11 w-11 place-items-center rounded-lg border-[1.5px] border-edge/60 hover:bg-ink/10 ${className}`}><Icon n={dark ? 'sun' : 'moon'} /></button>;
}
