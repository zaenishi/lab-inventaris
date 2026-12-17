import config from '@/lib/cfg';
import { db } from '@/lib/db';
import { getBranding } from '@/lib/branding';
import Hero from '@/components/Hero';
import HowTo from '@/components/HowTo';
import CreditsFooter from '@/components/CreditsFooter';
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
        <section id="daftar" aria-label="Daftar barang" className="min-w-0 scroll-mt-6"><Ledger items={items} /></section>
      </div>
      <HowTo />
      <CreditsFooter labName={b.labName} credits={config.credits} />
    </main>
  );
}
