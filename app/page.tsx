import config from '@/config';
import { db } from '@/lib/db';
import { getBranding } from '@/lib/branding';
import ItemGrid from '@/components/ItemGrid';
import SporoPeek from '@/components/SporoPeek';
import ThemeToggle from '@/components/ThemeToggle';
export const dynamic = 'force-dynamic';

export default async function Home() {
  if (!config.features.publicTransparency) return <main className="p-10 text-center">Halaman publik dimatikan.</main>;
  const [items, b] = await Promise.all([db.listItems(), getBranding()]);
  const out = items.reduce((s, i) => s + i.borrowed, 0);
  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 sm:pt-10">
      <div className="mb-8 flex items-center justify-between gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="flex items-center gap-3"><img src={b.logo} alt="" className="h-11 w-11 rounded-xl object-contain" /><span className="font-display text-lg font-bold">{b.labName}</span></div>
        <ThemeToggle />
      </div>
      <header className="mb-8 max-w-2xl">
        <h1 className="h-hero">{b.tagline}</h1>
        <p className="mt-4 text-lg text-soft">Semua barang lab dan stoknya terbuka untuk semua. Saat ini {out} unit sedang dipinjam dari {items.length} jenis barang.</p>
      </header>
      <ItemGrid items={items} />
      <footer className="mt-12 text-sm text-soft"><a href="/inventaris" className="inline-flex min-h-[44px] items-center underline">Masuk pengurus</a></footer>
      <SporoPeek lines={config.mascot.dialogs.greetings} />
    </main>
  );
}
