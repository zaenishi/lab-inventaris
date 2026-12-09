'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { useUI } from '@/lib/store';
import config from '@/config';
const nav = [['/inventaris', 'Home'], ['/inventaris/barang', 'Barang'], ['/inventaris/peminjaman', 'Peminjaman aktif'], ['/inventaris/qr', 'QR'], ['/inventaris/bot', 'Bot'], ['/inventaris/pengaturan', 'Pengaturan & credits']];
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { collapsed, toggle } = useUI(); const path = usePathname();
  return (
    <div className="flex min-h-screen">
      <motion.aside animate={{ width: collapsed ? 64 : 240 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }} className="sticky top-0 h-screen shrink-0 overflow-hidden border-r-2 border-mossdeep bg-moss text-spore print:hidden">
        <button onClick={toggle} aria-label={collapsed ? 'Buka menu' : 'Tutup menu'} className="m-3 grid h-10 w-10 place-items-center rounded-xl bg-lime font-bold text-mossdeep">
          <motion.span animate={{ rotate: collapsed ? 0 : 180 }}>&gt;</motion.span>
        </button>
        {!collapsed && <nav className="px-3"><p className="px-3 pb-3 font-display text-lg font-bold">{config.branding.labName}</p>
          {nav.map(([h, l]) => <Link key={h} href={h} className={`block whitespace-nowrap rounded-xl px-3 py-2 font-semibold ${path === h ? 'bg-lime text-mossdeep' : 'hover:bg-mossdeep/40'}`}>{l}</Link>)}</nav>}
      </motion.aside>
      <main className="min-w-0 flex-1 p-5 sm:p-8">{children}</main>
    </div>
  );
}
