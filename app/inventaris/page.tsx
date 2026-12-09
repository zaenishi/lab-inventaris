import { db } from '@/lib/db';
import Spark from '@/components/Spark';
import { Sporo } from '@/components/Sporo';
export const dynamic = 'force-dynamic';
const top = (a: string[]) => { const m = new Map<string, number>(); a.forEach((x) => m.set(x, (m.get(x) || 0) + 1)); return [...m.entries()].sort((x, y) => y[1] - x[1]).slice(0, 3); };

export default async function Dashboard() {
  const [items, all] = await Promise.all([db.listItems(), db.listBorrowings('all')]);
  const open = all.filter((b) => b.status === 'active');
  const late = open.filter((b) => b.late_days > 0);
  const today = all.filter((b) => b.returned_at && Date.now() - new Date(b.returned_at).getTime() < 864e5).length;
  const trend = Array.from({ length: 7 }, (_, d) => all.filter((b) => Math.floor((Date.now() - new Date(b.borrowed_at).getTime()) / 864e5) === 6 - d).length);
  const msg = late.length ? `${late.length} barang telat nih. Colek peminjamnya yuk.` : today ? `Hari ini ${today} barang balik, kerja bagus! 🎉` : 'Semua aman. Aku ngantuk~';
  const Box = ({ t, rows }: { t: string; rows: [string, number][] }) => (
    <section className="card p-4"><h2 className="mb-2 font-bold">{t}</h2>{rows.length ? <ol className="space-y-1 text-sm">{rows.map(([n, c]) => <li key={n} className="flex justify-between"><span>{n}</span><b>{c}×</b></li>)}</ol> : <p className="text-sm text-moss">Belum ada data.</p>}</section>
  );
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4"><h1 className="text-4xl font-extrabold">Ringkasan lab</h1><Sporo mood={late.length ? 'warning' : today ? 'happy' : 'sleepy'} size={110} message={msg} /></div>
      <div className="grid gap-4 sm:grid-cols-4">
        {([['Total peminjaman', all.length], ['Belum kembali', open.length], ['Telat', late.length], ['Jenis barang', items.length]] as const).map(([l, v]) => <div key={l} className="card p-4"><p className="text-4xl font-extrabold">{v}</p><p className="text-sm text-moss">{l}</p></div>)}
      </div>
      <div className="card flex items-center justify-between p-4"><div><h2 className="font-bold">Tren 7 hari</h2><p className="text-sm text-moss">Peminjaman per hari, terlama ke terbaru</p></div><Spark data={trend} w={240} h={48} /></div>
      <div className="grid gap-4 md:grid-cols-3">
        <Box t="Barang paling sering" rows={[...items].sort((a, b) => b.freq - a.freq).slice(0, 3).map((i) => [i.name, i.freq])} />
        <Box t="Kelas paling sering" rows={top(all.map((b) => b.kelas))} />
        <Box t="Peminjam paling sering" rows={top(all.map((b) => b.name))} />
      </div>
    </div>
  );
}
