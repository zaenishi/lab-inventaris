import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import BorrowForm from '@/components/BorrowForm';
import ScanGate from '@/components/ScanGate';
import StockBar from '@/components/StockBar';
export const dynamic = 'force-dynamic';
export default async function Pinjam({ params }: { params: { id: string } }) {
  const item = await db.getItem(params.id);
  if (!item) notFound();
  return (
    <main className="mx-auto max-w-lg px-4 pb-32 pt-6 sm:px-6 sm:pb-16 sm:pt-10">
      <a href="/" className="mb-4 inline-flex min-h-[44px] items-center text-sm font-semibold text-soft underline underline-offset-4">Semua barang</a>
      <h1 className="h-page">{item.name}</h1>
      <div className="mb-6 mt-4 flex items-center justify-between gap-3 rounded-card border-[1.5px] border-edge bg-panel px-3 py-2.5">
        <span className="tag">#{item.id.replace(/-/g, '').slice(0, 4).toUpperCase()}</span>
        <StockBar available={item.available} total={item.total} />
        <span className="num text-sm"><b className="text-lg">{item.available}</b><span className="text-soft">/{item.total} tersedia</span></span>
      </div>
      <ScanGate item={{ id: item.id, name: item.name, borrowed: item.borrowed }}>
        <BorrowForm item={{ id: item.id, name: item.name, available: item.available }} />
      </ScanGate>
    </main>
  );
}
