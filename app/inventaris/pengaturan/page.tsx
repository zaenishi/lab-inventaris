import config from '@/config';
export default function Page() {
  const c = config.credits;
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-4xl font-extrabold">Pengaturan & credits</h1>
      <section className="card p-4"><h2 className="font-bold">Konfigurasi</h2><p className="text-sm">Nama lab, logo, batas pinjam, dan fitur diubah di <code>config.js</code>, lalu deploy ulang.</p>
        <p className="mt-2 text-sm">Lab: <b>{config.branding.labName}</b> · maks {config.borrow.maxDays} hari · maks {config.borrow.maxItemsPerUser} barang/orang</p></section>
      <section className="card p-4"><h2 className="font-bold">Credits</h2><p>{c.github} · Instagram {c.instagram}</p><p className="text-sm text-moss">Divisi {c.division}</p></section>
    </div>
  );
}
