import { db } from '@/lib/db';
import { fmtTime } from '@/lib/format';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const rows = await db.listReturns(60);
  return (
    <div className="space-y-4">
      <div><h1 className="h-page">Pengembalian</h1><p className="mt-1 text-soft">Untuk mencatat pengembalian, pindai QR di barang lalu buka halaman Peminjaman aktif dan pilih Tandai kembali. Berikut riwayat terbaru.</p></div>
      {rows.length === 0 ? <p className="card p-6 text-center">Belum ada pengembalian.</p> : (
        <ul className="grid gap-3 md:grid-cols-2">{rows.map((r) => (
          <li key={r.id} className="card p-3"><div className="flex flex-wrap items-start justify-between gap-2"><b>{r.item_name} x{r.qty}</b>{r.damaged && <span className="chip bg-cap text-white">Ada kerusakan</span>}</div>
            <p className="text-sm text-soft">{r.name} ({r.kelas}), kembali {fmtTime(r.returned_at)}</p>{r.note && <p className="mt-1 text-sm">{r.note}</p>}</li>))}</ul>
      )}
    </div>
  );
}
