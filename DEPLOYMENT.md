# Deployment

## 1. Supabase
1. Buat project di supabase.com.
2. SQL Editor: jalankan `supabase/schema.sql`, lalu `supabase/seed.sql` (data contoh). Bila database sudah dibuat dari versi sebelumnya, jalankan `supabase/migration-v2.sql` saja.
3. Settings, API: salin **Project URL** (`SUPABASE_URL`) dan **service_role key** (`SUPABASE_SERVICE_ROLE_KEY`). Key ini hanya dipakai di server; jangan beri awalan `NEXT_PUBLIC_`.

## 2. Vercel (aplikasi web)
1. Push repo ke GitHub, import di Vercel (folder `bot/` tidak dipakai Vercel; tambahkan `bot` ke Ignored Build Step bila perlu).
2. Environment Variables: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PIN`, `ADMIN_SECRET` (string acak panjang).
3. Deploy. Cetak QR dari domain produksi, karena isi QR memakai domain tempat halaman QR dibuka.

## 3. Bot WhatsApp
Baileys butuh proses yang selalu menyala, jadi dijalankan terpisah dari Vercel. Folder `bot/` siap dipakai.

**Fly.io**
```bash
cd bot
fly launch --no-deploy            # pilih region terdekat, jangan buat database
fly secrets set SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=...
fly scale count 1
fly deploy
```
**Railway:** New Project, Deploy from GitHub, root directory `bot`, isi variabel dari `bot/.env.example`.
**VPS:** `cd bot && npm install && node index.mjs` (pakai pm2 atau systemd agar tetap hidup).

Jalankan **satu instance saja**. Setelah bot hidup: buka `/inventaris/bot`, masukkan nomor WhatsApp untuk bot, tekan Minta kode pairing, lalu masukkan kode di WhatsApp (Perangkat tertaut, Tautkan dengan nomor telepon). Sesi disimpan di tabel `bot_auth` sehingga bot tersambung otomatis setelah restart.

Cara kerja: panel menulis permintaan ke tabel `bot_sessions` dan antrean pesan ke `bot_messages`; layanan bot membaca tabel itu tiap 3 detik, mengirim pesan dengan jeda acak, dan memeriksa aturan pengingat tiap menit (hanya antara pukul 07.00 dan 20.00 sesuai `SEND_FROM_HOUR`/`SEND_UNTIL_HOUR`). Setiap aturan dikirim sekali per peminjaman. Balasan YA menandai barang kembali, TIDAK dibalas dengan pengingat.

Catatan: gunakan nomor khusus, bukan nomor pribadi. Bot tidak resmi dari WhatsApp, jadi ada risiko nomor dibatasi; jeda acak dan jam kirim dibuat untuk menekan risiko itu. Bila peminjam memakai akun yang nomornya disembunyikan WhatsApp, balasan mereka tidak bisa dicocokkan ke peminjaman.

## 4. Keamanan
- RLS aktif di semua tabel; semua baca dan tulis lewat API route server (service role).
- Cookie admin httpOnly, berlaku 12 jam. Percobaan PIN dibatasi 8 kali per 10 menit per IP (memori; pakai Upstash untuk banyak instance).

## 5. Ganti ke Firebase
Implementasikan interface `Repo` di `lib/db/firebase.ts`, lalu set `dbProvider: 'firebase'` di `config.js`.
