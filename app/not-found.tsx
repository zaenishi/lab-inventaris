import Link from 'next/link';
import { Sporo } from '@/components/Sporo';
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <Sporo mood="sad" size={180} message="Aku udah cari ke mana-mana, halamannya nggak ada." />
      <h1 className="text-3xl font-bold">404</h1>
      <Link href="/" className="btn-lime">Kembali ke daftar barang</Link>
    </main>
  );
}
