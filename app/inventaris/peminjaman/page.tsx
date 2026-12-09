import { db } from '@/lib/db';
import BorrowTable from '@/components/BorrowTable';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const rows = (await db.listBorrowings('open')).sort((a, b) => b.late_days - a.late_days);
  return <div className="space-y-5"><h1 className="text-4xl font-extrabold">Belum kembali</h1><BorrowTable rows={rows} /></div>;
}
