import config from '@/lib/cfg';
import { getBranding } from '@/lib/branding';
import BrandingForm from '@/components/BrandingForm';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const b = await getBranding();
  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="h-page">Pengaturan</h1>
      <BrandingForm initial={b} />
      <section className="card p-4"><h2 className="font-display text-lg font-bold">Aturan peminjaman</h2>
        <p className="mt-1 text-sm text-soft">Maksimal {config.borrow.maxDays} hari, {config.borrow.maxItemsPerUser} barang per orang, tanda tangan {config.borrow.requireSignature ? 'wajib' : 'boleh dilewati'}.</p></section>
    </div>
  );
}
