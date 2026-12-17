import { notFound } from 'next/navigation';
import config from '@/lib/cfg';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/auth';
import ReturnWizard from '@/components/ReturnWizard';
export const dynamic = 'force-dynamic';
export default async function Kembali({ params, searchParams }: { params: { id: string }; searchParams: { via?: string } }) {
  const b = await db.getBorrowing(params.id);
  if (!b) notFound();
  return (
    <main className="mx-auto max-w-lg px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
      <a href="/" className="mb-4 inline-flex min-h-[44px] items-center text-sm font-semibold text-soft underline underline-offset-4">Semua barang</a>
      <h1 className="h-page mb-5">Pengembalian</h1>
      <ReturnWizard b={b} isAdmin={isAdmin()} cameraEnabled={config.returnAuth.camera} viaScan={searchParams?.via === 'scan'} />
    </main>
  );
}
