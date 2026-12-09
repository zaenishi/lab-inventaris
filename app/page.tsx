import config from '@/config';
import { db } from '@/lib/db';
import ItemGrid from '@/components/ItemGrid';
import { Sporo } from '@/components/Sporo';
export const dynamic = 'force-dynamic';

export default async function Home() {
  if (!config.features.publicTransparency) return <main className="p-10 text-center">Halaman publik dimatikan.</main>;
  const items = await db.listItems();
  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl font-extrabold leading-none sm:text-6xl">{config.branding.labName}</h1>
          <p className="mt-3 max-w-md text-lg text-moss">{config.branding.tagline} Semua barang lab dan siapa yang lagi pakai, terbuka buat semua.</p>
        </div>
        <Sporo mood="happy" size={130} message={config.mascot.dialogs.idle} />
      </header>
      <ItemGrid items={items} />
      <footer className="mt-12 text-sm text-moss"><a href="/inventaris" className="underline">Masuk pengurus</a></footer>
    </main>
  );
}
