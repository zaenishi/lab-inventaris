# Deploy

## 1. Supabase
1. Buat project di supabase.com.
2. Di SQL Editor jalankan `supabase/schema.sql`, lalu `supabase/seed.sql` kalau butuh data contoh. Database lama cukup dijalankan `supabase/migration-v2.sql`.
3. Di Settings, API, salin Project URL dan service_role key. Key ini hanya dipakai server, jangan diberi awalan `NEXT_PUBLIC_`.

## 2. Vercel
1. Push repo ke GitHub, lalu import di Vercel.
2. Tambahkan environment variable:

| Nama | Keterangan |
|---|---|
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | dari langkah 1 |
| `ADMIN_PIN` | PIN masuk panel pengurus |
| `ADMIN_SECRET` | string acak panjang untuk menandatangani cookie |
| `CRON_SECRET` | string acak, mengamankan alamat cron |
| `WA_WEBHOOK_SECRET` | string acak, jadi bagian alamat webhook |
| `FONNTE_TOKEN` | kalau memakai Fonnte |
| `WA_CLOUD_TOKEN`, `WA_CLOUD_PHONE_ID`, `WA_VERIFY_TOKEN`, `WA_APP_SECRET`, `WA_CLOUD_TEMPLATE` | kalau memakai Cloud API |

3. Deploy. Cetak QR dari domain produksi, karena isi QR mengikuti domain tempat halaman QR dibuka. Vercel otomatis memakai https, yang dibutuhkan untuk pemindai QR dan otorisasi kamera.

## 3. Bot WhatsApp di Vercel
Vercel tidak bisa menjalankan koneksi WhatsApp yang terbuka terus (Baileys). Jalan keluarnya: kirim lewat HTTP, dan jalankan pengingat lewat Cron.

**Pengingat harian.** `vercel.json` sudah memuat cron `0 1 * * *`, artinya tiap hari pukul 08.00 WIB. Jam ini memakai UTC; ubah kalau perlu jam lain. Paket Hobby hanya mengizinkan satu kali sehari, dan itu cukup untuk pengingat H-1 dan H+1. Vercel otomatis mengirim `Authorization: Bearer <CRON_SECRET>`.

**Pilihan A: Fonnte (paling mudah).**
1. Daftar di fonnte.com dan sambungkan nomor WhatsApp lab dengan scan QR di sana.
2. Salin token perangkat ke `FONNTE_TOKEN`.
3. Di pengaturan webhook Fonnte, isi alamat `https://DOMAIN-KAMU/api/wa/webhook?key=NILAI_WA_WEBHOOK_SECRET`. Alamat ini menerima balasan YA atau TIDAK.
4. Di panel, buka Bot, pilih Fonnte, aktifkan pengingat, simpan, lalu coba Kirim pesan tes.

Webhook membaca kolom `sender` dan `message` dari Fonnte. Kalau akunmu mengirim nama kolom lain, ubah di `app/api/wa/webhook/route.ts`.

**Pilihan B: WhatsApp Cloud API (resmi Meta).**
1. Buat app di developers.facebook.com dan tambahkan produk WhatsApp. Catat token akses dan Phone Number ID.
2. Pasang `WA_CLOUD_TOKEN`, `WA_CLOUD_PHONE_ID`, `WA_VERIFY_TOKEN` (karangan sendiri), dan `WA_APP_SECRET` (App Secret).
3. Callback URL di dashboard Meta: `https://DOMAIN-KAMU/api/wa/webhook`, Verify Token sama dengan `WA_VERIFY_TOKEN`. Langganan field `messages`.
4. Pesan ke peminjam di luar jendela 24 jam harus memakai template yang disetujui. Buat template kategori Utility dengan isi `{{1}}`, lalu isi namanya di `WA_CLOUD_TEMPLATE`.

**Pilihan C: worker sendiri.** Folder `bot/` berisi layanan Baileys. Jalankan di Fly.io, Railway, atau VPS, satu instance saja.
```bash
cd bot
cp .env.example .env
npm install
npm start
```
Di panel, pilih Worker sendiri, masukkan nomor, minta kode pairing, lalu masukkan kodenya di WhatsApp (Perangkat tertaut, Tautkan dengan nomor telepon). Sesi tersimpan di tabel `bot_auth`. Baileys bukan produk resmi WhatsApp, jadi pakai nomor khusus lab.

## 4. Keamanan
- Semua tabel memakai RLS. Semua baca dan tulis lewat API server dengan service role.
- Cookie pengurus httpOnly dan berlaku 12 jam. Percobaan PIN dibatasi 8 kali per 10 menit per IP.
- Webhook hanya menerima permintaan dengan `key` yang cocok atau tanda tangan Meta yang valid.

## 5. Firebase
Implementasikan interface `Repo` di `lib/db/firebase.ts`, lalu ubah `dbProvider` di `config.js`.
