import config from '@/lib/cfg';
import BotPanel from '@/components/BotPanel';
export const dynamic = 'force-dynamic';
export default function Page() {
  return (
    <div className="space-y-5">
      <div><h1 className="h-page">Bot WhatsApp</h1><p className="mt-1.5 max-w-2xl text-soft">Pengingat pengembalian otomatis. Peminjam bisa membalas YA atau TIDAK dan statusnya ikut berubah.</p></div>
      {config.features.whatsappBot ? <BotPanel /> : <p className="card p-4">Fitur bot sedang dimatikan.</p>}
    </div>
  );
}
