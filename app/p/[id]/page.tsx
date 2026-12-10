import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import BorrowForm from '@/components/BorrowForm';
export const dynamic = 'force-dynamic';
export default async function Pinjam({ params }: { params: { id: string } }) {
  const item = await db.getItem(params.id);
  if (!item) notFound();
  return (
    <main className="mx-auto max-w-lg px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
      <a href="/" className="mb-4 inline-flex min-h-[44px] items-center text-sm font-semibold text-soft underline">Semua barang</a>
      <h1 className="h-page">Pinjam {item.name}</h1>
      <p className="mb-6 mt-1 text-soft">Tersedia {item.available} dari {item.total}.</p>
      <BorrowForm item={{ id: item.id, name: item.name, available: item.available }} />
    </main>
  );
}
