import Link from 'next/link';
import { Sporo } from '@/components/Sporo';
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-5 p-6 text-center">
      <div className="pt-24"><Sporo mood="sad" size={170} message="Aku sudah cari ke mana-mana, halamannya tidak ada." /></div>
      <h1 className="h-hero">404</h1>
      <Link href="/" className="btn-lime">Kembali ke daftar barang</Link>
    </main>
  );
}
