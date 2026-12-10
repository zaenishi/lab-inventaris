import config from '@/config';
import BotPanel from '@/components/BotPanel';
export const dynamic = 'force-dynamic';
export default function Page() {
  return (
    <div className="space-y-4">
      <div><h1 className="h-page">Bot WhatsApp</h1><p className="mt-1 max-w-2xl text-soft">Kirim pengingat pengembalian otomatis dan terima balasan YA atau TIDAK dari peminjam.</p></div>
      {config.features.whatsappBot ? <BotPanel /> : <p className="card p-4">Fitur bot dimatikan di config.js (features.whatsappBot).</p>}
    </div>
  );
}
