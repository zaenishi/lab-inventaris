import { db } from '@/lib/db';
import { dayIndex, fmtTime, topN } from '@/lib/format';
import CountUp from '@/components/CountUp';
import TrendCard from '@/components/TrendCard';
import QuickStart from '@/components/QuickStart';
import SporoPeek from '@/components/SporoPeek';
export const dynamic = 'force-dynamic';

const ACT: Record<string, string> = { 'borrow.active': 'Peminjaman aktif', 'borrow.return': 'Pengembalian', 'item.create': 'Barang ditambah', 'item.update': 'Barang diubah', 'item.delete': 'Barang dihapus', 'item.import': 'Impor Excel', 'settings.update': 'Pengaturan diubah' };

export default async function Dashboard() {
  const [items, all, pending, activity] = await Promise.all([db.listItems(), db.listBorrowings('all'), db.listBorrowings('pending'), db.listActivity(8)]);
  const open = all.filter((b) => b.status === 'active');
  const late = open.filter((b) => b.late_days > 0);
  const today = dayIndex(Date.now());
  const back = all.filter((b) => b.returned_at && dayIndex(b.returned_at) === today).length;
  const daily = (n: number) => Array.from({ length: n }, (_, i) => all.filter((b) => dayIndex(b.borrowed_at) === today - (n - 1 - i)).length);
  const lines = [late.length ? `${late.length} barang telat. Colek peminjamnya, yuk.` : back ? `Hari ini ${back} barang sudah pulang, kerja bagus!` : 'Semua tenang di lab hari ini.', open.length ? `${open.length} barang sedang dipinjam.` : 'Semua barang ada di tempatnya.'];
  const stats: [string, number, boolean?][] = [['Total peminjaman', all.length], ['Belum kembali', open.length], ['Telat', late.length, late.length > 0], ['Menunggu aktivasi', pending.length]];
  const Top = ({ t, rows }: { t: string; rows: [string, number][] }) => (
    <section className="card p-4"><h2 className="mb-2 font-bold">{t}</h2>{rows.length ? <ol className="space-y-1.5 text-sm">{rows.map(([n, c]) => <li key={n} className="flex justify-between gap-3"><span className="truncate">{n}</span><b>{c}x</b></li>)}</ol> : <p className="text-sm text-soft">Belum ada data.</p>}</section>
  );
  return (
    <div className="space-y-5">
      <h1 className="h-page">Ringkasan lab</h1>
      <QuickStart hasItems={items.length > 0} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([l, v, warn]) => <div key={l} className="card p-4"><p className={`text-4xl font-extrabold ${warn ? 'text-bark' : ''}`}><CountUp to={v} /></p><p className="text-sm text-soft">{l}</p></div>)}
      </div>
      <TrendCard d7={daily(7)} d30={daily(30)} />
      <div className="grid gap-4 md:grid-cols-3">
        <Top t="Barang paling sering" rows={[...items].sort((a, b) => b.freq - a.freq).filter((i) => i.freq > 0).slice(0, 3).map((i) => [i.name, i.freq])} />
        <Top t="Kelas paling sering" rows={topN(all.map((b) => b.kelas))} />
        <Top t="Peminjam paling sering" rows={topN(all.map((b) => b.name))} />
      </div>
      <section className="card p-4"><h2 className="mb-2 font-bold">Aktivitas terbaru</h2>
        {activity.length ? <ul className="divide-y divide-edge/20 text-sm">{activity.map((a) => <li key={a.id} className="flex flex-wrap justify-between gap-x-3 py-2"><span><b>{ACT[a.action] ?? a.action}</b> <span className="text-soft">{a.detail}</span></span><time className="text-soft">{fmtTime(a.created_at)}</time></li>)}</ul> : <p className="text-sm text-soft">Belum ada aktivitas.</p>}</section>
      <SporoPeek lines={lines} mood={late.length ? 'warning' : back ? 'happy' : 'sleepy'} storageKey="sporo-admin" />
    </div>
  );
}
