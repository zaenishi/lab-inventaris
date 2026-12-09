import config from '@/config';
export default function Page() {
  return (
    <div className="max-w-xl space-y-3">
      <h1 className="text-4xl font-extrabold">Bot WhatsApp</h1>
      <p className="card p-4">Status: {config.features.whatsappBot ? 'aktif di konfigurasi' : 'belum diaktifkan'}. Modul bot (Baileys) belum disertakan di rilis ini karena butuh proses yang selalu menyala di luar Vercel. Rancangan layanan, tabel <code>bot_sessions</code> dan <code>bot_messages</code> sudah disiapkan; lihat DEPLOYMENT.md bagian Bot.</p>
    </div>
  );
}
