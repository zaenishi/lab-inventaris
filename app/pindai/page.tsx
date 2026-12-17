import Scanner from '@/components/Scanner';
export const metadata = { title: 'Pindai QR barang' };
export default function Page() {
  return <main className="mx-auto max-w-xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10"><a href="/" className="mb-5 inline-flex min-h-[44px] items-center text-sm font-semibold text-soft underline underline-offset-4">Semua barang</a><Scanner /></main>;
}
