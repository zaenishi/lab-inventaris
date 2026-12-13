import config from '@/lib/cfg';
import { db } from '@/lib/db';
import { getBranding } from '@/lib/branding';
import Hero from '@/components/Hero';
import HowTo from '@/components/HowTo';
import Ledger from '@/components/Ledger';
import SmoothScroll from '@/components/SmoothScroll';
export const dynamic = 'force-dynamic';

export default async function Home() {
  if (!config.features.publicTransparency) return <main className="p-10 text-center">Halaman publik sedang ditutup.</main>;
  const [items, b] = await Promise.all([db.listItems(), getBranding()]);
  const units = items.reduce((s, i) => s + i.total, 0), out = items.reduce((s, i) => s + i.borrowed, 0);
  return (
    <main>
      <SmoothScroll />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-6 pt-6 sm:px-6 lg:grid-cols-[21rem_1fr] lg:gap-14 lg:pt-10">
        <aside className="lg:sticky lg:top-10 lg:h-fit"><Hero labName={b.labName} tagline={b.tagline} logo={b.logo} kinds={items.length} units={units} out={out} /></aside>
        <section aria-label="Daftar barang" className="min-w-0"><Ledger items={items} /></section>
      </div>
      <HowTo />
      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-edge/30 px-4 py-6 text-sm text-soft sm:px-6">
        <span>{b.labName}</span>
        <a href="/inventaris" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-ink">Masuk pengurus</a>
      </footer>
    </main>
  );
}
