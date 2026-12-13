'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useUI } from '@/lib/store';
import config from '@/lib/cfg';
import Icon from './Icon';
import BrandMark from './BrandMark';
import Sheet from './Sheet';
import ThemeToggle from './ThemeToggle';

const NAV: [string, string, string][] = [['/inventaris', 'Home', 'home'], ['/inventaris/barang', 'Barang', 'box'], ['/inventaris/peminjaman', 'Peminjaman aktif', 'clock'], ['/inventaris/pengembalian', 'Pengembalian', 'ret'], ['/inventaris/qr', 'QR', 'qr'], ['/inventaris/bot', 'Bot', 'chat'], ['/inventaris/pengaturan', 'Pengaturan', 'gear'], ['/inventaris/pengaturan#credits', 'Credits', 'chev']];
const KEYS: Record<string, string> = { h: '/inventaris', b: '/inventaris/barang', p: '/inventaris/peminjaman', r: '/inventaris/pengembalian', q: '/inventaris/qr', o: '/inventaris/bot', s: '/inventaris/pengaturan' };
export type Alert = { id: string; name: string; item: string; late: number };

function Nav({ path, collapsed, onGo, labName, logo }: { path: string; collapsed: boolean; onGo?: () => void; labName: string; logo: string }) {
  const router = useRouter();
  const out = async () => { await fetch('/api/logout', { method: 'POST' }); router.refresh(); };
  return (
    <nav className="flex h-full flex-col gap-1 px-2 pb-3" aria-label="Menu pengurus">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="mb-3 flex items-center gap-2 px-2 pt-1">{logo && logo !== '/logo.svg' ? <img src={logo} alt="" className="h-9 w-9 shrink-0 rounded-lg bg-onside/90 object-contain p-0.5" /> : <span className="shrink-0 rounded-lg bg-onside p-0.5"><BrandMark size={32} /></span>}{!collapsed && <span className="truncate font-display text-lg font-bold">{labName}</span>}</div>
      {NAV.map(([h, l, ic]) => {
        const on = path === h.split('#')[0] && !h.includes('#');
        return <Link key={h} href={h} onClick={onGo} title={l} className={`flex min-h-[44px] items-center gap-3 whitespace-nowrap rounded-xl px-3 font-semibold transition-colors ${on ? 'bg-onside/15 shadow-[inset_3px_0_0_rgb(var(--accent))]' : 'hover:bg-onside/10'}`}><Icon n={ic} />{!collapsed && l}</Link>;
      })}
      <button onClick={out} title="Keluar" className="mt-auto flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-left font-semibold hover:bg-onside/10"><Icon n="out" />{!collapsed && 'Keluar'}</button>
    </nav>
  );
}

export default function AdminShell({ children, alerts, labName, logo }: { children: React.ReactNode; alerts: Alert[]; labName: string; logo: string }) {
  const { collapsed, toggle } = useUI();
  const path = usePathname(); const router = useRouter();
  const [drawer, setDrawer] = useState(false); const [bell, setBell] = useState(false); const [help, setHelp] = useState(false);
  const seq = useRef(false);
  useEffect(() => setDrawer(false), [path]);
  useEffect(() => { // pintasan keyboard: g lalu huruf, ? bantuan, t tema
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (/INPUT|TEXTAREA|SELECT/.test(el.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (seq.current) { seq.current = false; if (KEYS[e.key]) router.push(KEYS[e.key]); return; }
      if (e.key === 'g') { seq.current = true; setTimeout(() => (seq.current = false), 1200); }
      else if (e.key === '?') setHelp(true);
      else if (e.key === '[') toggle();
      else if (e.key === 't') document.documentElement.classList.toggle('dark');
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [router, toggle]);

  const Bell = (
    <div className="relative">
      <button onClick={() => setBell((b) => !b)} aria-label={`Notifikasi, ${alerts.length} peminjaman telat`} aria-expanded={bell} className="relative grid h-11 w-11 place-items-center rounded-lg border-[1.5px] border-edge/60 hover:bg-ink/10"><Icon n="bell" />
        {alerts.length > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1 text-xs font-bold text-white">{alerts.length}</span>}</button>
      <AnimatePresence>{bell && (
        <motion.div initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} className="card absolute right-0 z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] p-3">
          <p className="mb-2 text-sm font-bold">Peminjaman telat</p>
          {alerts.length === 0 ? <p className="text-sm text-soft">Tidak ada yang telat.</p> : <ul className="space-y-1.5 text-sm">{alerts.slice(0, 6).map((a) => <li key={a.id}><Link href={`/kembali/${a.id}`} className="block rounded-lg px-2 py-1.5 hover:bg-edge/10"><b>{a.name}</b> menahan {a.item}, telat {a.late} hari</Link></li>)}</ul>}
          <Link href="/inventaris/peminjaman" className="mt-2 block text-sm font-semibold underline" onClick={() => setBell(false)}>Lihat semua</Link>
        </motion.div>)}</AnimatePresence>
    </div>
  );

  return (
    <div className="flex min-h-dvh">
      <motion.aside animate={{ width: collapsed ? 68 : 252 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }} className="sticky top-0 hidden h-dvh shrink-0 overflow-hidden border-r-2 border-edge bg-side text-onside lg:block print:hidden">
        <button onClick={toggle} aria-label={collapsed ? 'Buka menu' : 'Tutup menu'} className="absolute right-2 top-3 z-10 grid h-8 w-8 place-items-center rounded-lg bg-accent text-onaccent">
          <motion.span animate={{ rotate: collapsed ? 0 : 180 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} className="font-bold">&gt;</motion.span></button>
        <div className="h-full pt-12"><Nav path={path} collapsed={collapsed} labName={labName} logo={logo} /></div>
      </motion.aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-2 border-b-2 border-edge bg-paper/90 px-3 py-2 backdrop-blur-md print:hidden" style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}>
          <button onClick={() => setDrawer(true)} aria-label="Buka menu" className="grid h-11 w-11 place-items-center rounded-lg border-[1.5px] border-edge/60 hover:bg-ink/10 lg:hidden"><Icon n="menu" /></button>
          <span className="truncate font-display text-lg font-bold lg:hidden">{labName}</span>
          <div className="ml-auto flex items-center gap-2">{Bell}<button onClick={() => setHelp(true)} aria-label="Pintasan keyboard" className="hidden h-11 w-11 place-items-center rounded-lg border-[1.5px] border-edge/60 hover:bg-ink/10 font-bold sm:grid">?</button><ThemeToggle /></div>
        </header>
        <main className="mx-auto w-full max-w-6xl min-w-0 flex-1 p-4 pb-24 sm:p-6 lg:p-8">{children}</main>
      </div>

      <AnimatePresence>{drawer && (
        <motion.div className="fixed inset-0 z-50 bg-ink/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)}>
          <motion.div className="h-full w-[min(18rem,86vw)] bg-side pt-3 text-onside" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} onClick={(e) => e.stopPropagation()}>
            <Nav path={path} collapsed={false} onGo={() => setDrawer(false)} labName={labName} logo={logo} />
          </motion.div>
        </motion.div>)}</AnimatePresence>

      <Sheet open={help} onClose={() => setHelp(false)} title="Pintasan keyboard">
        <ul className="space-y-1.5 text-sm">{[['g lalu h', 'Home'], ['g lalu b', 'Barang'], ['g lalu p', 'Peminjaman aktif'], ['g lalu r', 'Pengembalian'], ['g lalu q', 'QR'], ['g lalu o', 'Bot'], ['g lalu s', 'Pengaturan'], ['[', 'Ciutkan menu'], ['t', 'Ganti tema'], ['?', 'Bantuan ini']].map(([k, v]) => <li key={k} className="flex justify-between gap-3"><kbd className="chip">{k}</kbd><span>{v}</span></li>)}</ul>
        <p className="mt-3 text-xs text-soft">{config.credits.division}</p>
      </Sheet>
    </div>
  );
}
