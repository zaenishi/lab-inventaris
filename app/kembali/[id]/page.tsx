import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/auth';
import ReturnPanel from '@/components/ReturnPanel';
export const dynamic = 'force-dynamic';
export default async function Kembali({ params }: { params: { id: string } }) {
  const b = await db.getBorrowing(params.id);
  if (!b) notFound();
  return (
    <main className="mx-auto max-w-lg px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
      <h1 className="h-page mb-5">Pengembalian</h1>
      <ReturnPanel b={b} isAdmin={isAdmin()} />
    </main>
  );
}
