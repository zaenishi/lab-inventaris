# Deployment

## 1. Supabase
1. Buat project di supabase.com.
2. SQL Editor: jalankan `supabase/schema.sql`, lalu `supabase/seed.sql` (data contoh).
3. Settings → API: salin **Project URL** (`SUPABASE_URL`) dan **service_role key** (`SUPABASE_SERVICE_ROLE_KEY`). Key ini hanya dipakai di server; jangan diberi awalan `NEXT_PUBLIC_`.

## 2. Vercel
1. Push repo ke GitHub, import di Vercel.
2. Environment Variables: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PIN`, `ADMIN_SECRET` (string acak panjang).
3. Deploy. Cetak QR dari domain produksi, karena isi QR memakai domain tempat halaman QR dibuka.

## 3. Keamanan
- RLS aktif di semua tabel; semua tulis/baca sensitif lewat API route server (service role).
- Cookie admin httpOnly, berlaku 12 jam. Percobaan PIN dibatasi 8x per 10 menit per IP (memori; pakai Upstash bila banyak instance).

## 4. Ganti ke Firebase
Isi `lib/db/firebase.ts` (implementasi interface `Repo`), lalu set `dbProvider: 'firebase'` di `config.js`.

## 5. Bot WhatsApp (belum disertakan)
Baileys butuh proses yang terus hidup, jadi tidak bisa jalan di fungsi serverless Vercel. Rencana: layanan terpisah di Fly.io/Railway yang membaca `borrowings` dari Supabase, menyimpan sesi di `bot_sessions`, mengirim pengingat H-1/H+1 dan mencatat pesan di `bot_messages`.
