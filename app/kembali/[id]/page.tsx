import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/auth';
import ReturnPanel from '@/components/ReturnPanel';
export const dynamic = 'force-dynamic';
export default async function Kembali({ params }: { params: { id: string } }) {
  const b = await db.getBorrowing(params.id);
  if (!b) notFound();
  return (
    <main className="mx-auto max-w-md px-5 py-8">
      <h1 className="mb-4 text-3xl font-bold">Pengembalian</h1>
      <ReturnPanel b={b} isAdmin={isAdmin()} />
    </main>
  );
}
