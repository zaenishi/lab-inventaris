import Link from 'next/link';
export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="max-w-md">
        <p className="tag">Galat 404</p>
        <h1 className="h-hero mt-4">Halaman tidak ketemu</h1>
        <p className="mt-4 text-lg text-soft">Alamatnya salah, atau halamannya sudah dipindah.</p>
        <Link href="/" className="btn-primary mt-6">Ke daftar barang</Link>
      </div>
    </main>
  );
}
