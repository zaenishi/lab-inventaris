import { db } from '@/lib/db';
import { dayIndex, fmtTime, topN } from '@/lib/format';
import Counter from '@/components/Counter';
import StaggerIn from '@/components/StaggerIn';
import TrendCard from '@/components/TrendCard';
import QuickStart from '@/components/QuickStart';
export const dynamic = 'force-dynamic';

const ACT: Record<string, string> = { 'borrow.active': 'Peminjaman aktif', 'borrow.return': 'Pengembalian', 'item.create': 'Barang ditambah', 'item.update': 'Barang diubah', 'item.delete': 'Barang dihapus', 'item.import': 'Impor Excel', 'settings.update': 'Pengaturan diubah' };

function Top({ t, rows }: { t: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section className="card p-4"><h2 className="mb-3 font-display text-lg font-bold">{t}</h2>
      {rows.length ? <ol className="space-y-3 text-sm">{rows.map(([n, c], i) => (
        <li key={n}><div className="mb-1 flex justify-between gap-3"><span className="truncate"><span className="num mr-2 text-soft">{i + 1}</span>{n}</span><b className="num">{c}x</b></div>
          <div className="h-1.5 rounded-full bg-edge/15"><div className="h-full rounded-full bg-ink" style={{ width: `${(c / max) * 100}%` }} /></div></li>))}</ol>
        : <p className="text-sm text-soft">Belum ada data.</p>}
    </section>
  );
}

export default async function Dashboard() {
  const [items, all, pending, activity] = await Promise.all([db.listItems(), db.listBorrowings('all'), db.listBorrowings('pending'), db.listActivity(8)]);
  const open = all.filter((b) => b.status === 'active');
  const late = open.filter((b) => b.late_days > 0);
  const today = dayIndex(Date.now());
  const back = all.filter((b) => b.returned_at && dayIndex(b.returned_at) === today).length;
  const daily = (n: number) => Array.from({ length: n }, (_, i) => all.filter((b) => dayIndex(b.borrowed_at) === today - (n - 1 - i)).length);
  const status = late.length ? `${late.length} peminjaman telat. Hubungi peminjamnya dari menu Peminjaman aktif.` : open.length ? `${open.length} barang sedang dipinjam, semuanya masih dalam tenggat.` : 'Semua barang ada di lab.';
  const stats: [string, number, boolean][] = [['Total peminjaman', all.length, false], ['Belum kembali', open.length, false], ['Telat', late.length, late.length > 0], ['Menunggu aktivasi', pending.length, false]];
  return (
    <StaggerIn className="space-y-5">
      <div><h1 className="h-page">Ringkasan</h1><p className="mt-1.5 font-mono text-sm text-soft">{status}{back > 0 && ` ${back} barang kembali hari ini.`}</p></div>
      <QuickStart hasItems={items.length > 0} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([l, v, warn]) => <div key={l} className="card p-4"><p className={`text-4xl font-bold leading-none ${warn ? 'text-danger' : ''}`}><Counter to={v} /></p><p className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-soft">{l}</p></div>)}
      </div>
      <TrendCard d7={daily(7)} d30={daily(30)} />
      <div className="grid gap-4 md:grid-cols-3">
        <Top t="Barang terlaris" rows={[...items].sort((a, b) => b.freq - a.freq).filter((i) => i.freq > 0).slice(0, 3).map((i): [string, number] => [i.name, i.freq])} />
        <Top t="Kelas teraktif" rows={topN(all.map((b) => b.kelas))} />
        <Top t="Peminjam teraktif" rows={topN(all.map((b) => b.name))} />
      </div>
      <section className="card p-4"><h2 className="mb-2 font-display text-lg font-bold">Aktivitas terbaru</h2>
        {activity.length ? <ul className="divide-y divide-edge/20 text-sm">{activity.map((a) => <li key={a.id} className="flex flex-wrap justify-between gap-x-3 py-2.5"><span><b>{ACT[a.action] ?? a.action}</b> <span className="text-soft">{a.detail}</span></span><time className="num text-xs text-soft">{fmtTime(a.created_at)}</time></li>)}</ul> : <p className="text-sm text-soft">Belum ada aktivitas.</p>}</section>
    </StaggerIn>
  );
}
