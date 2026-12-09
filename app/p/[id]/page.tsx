import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import BorrowForm from '@/components/BorrowForm';
export const dynamic = 'force-dynamic';
export default async function Pinjam({ params }: { params: { id: string } }) {
  const item = await db.getItem(params.id);
  if (!item) notFound();
  return (
    <main className="mx-auto max-w-md px-5 py-8">
      <h1 className="text-3xl font-bold">Pinjam {item.name}</h1>
      <p className="mb-5 text-moss">Tersedia {item.available} dari {item.total}.</p>
      <BorrowForm item={{ id: item.id, name: item.name, available: item.available }} />
    </main>
  );
}
