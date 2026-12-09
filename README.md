# Lab Inventaris

Sistem inventaris lab komputer: halaman transparansi publik, peminjaman lewat scan QR, panel pengurus, dan maskot **Sporo** (robot setengah jamur).

## Jalankan lokal
```bash
pnpm install
cp .env.example .env.local   # isi SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_PIN, ADMIN_SECRET
pnpm dev
```
Siapkan database dulu: lihat `DEPLOYMENT.md`.

## Alur
- **Publik** `/`: daftar barang, stok, frekuensi pinjam, detail per barang (klik kartu).
- **Peminjam** `/p/[barangId]` (dari QR): isi form + tanda tangan → Sporo membawa tombol besar → tekan untuk mengaktifkan peminjaman.
- **Pengembalian** `/kembali/[peminjamanId]`: masukkan PIN, centang bila ada kerusakan, tekan Selesai. Sporo muncul dengan pesan "PASTIKAN TIDAK ADA KERUSAKAN YA!".
- **Pengurus** `/inventaris`: PIN → Home, Barang (CRUD + ekspor Excel), Peminjaman aktif (hari telat, WA, tandai kembali), QR (status cetak, cetak satuan/semua), Bot, Pengaturan & credits.

## Panduan singkat
**Admin:** tambah barang di Barang → buka QR → cetak label → tempel. Cek Peminjaman aktif tiap hari; baris merah = telat.
**Peminjam:** scan QR di barang → isi form → tanda tangan → tekan tombol besar yang dibawa Sporo.

## Konfigurasi
Semua di `config.js` (branding, batas pinjam, hari maksimal, tujuan pinjam, provider DB, fitur, credits).

## Asumsi
- Stok "dipinjam" = peminjaman aktif + pending yang usianya di bawah `pendingTimeoutMinutes` (default 30 menit). Tenggat dihitung sejak tombol ditekan.
- Tanda tangan disimpan sebagai data URL PNG di kolom `borrowings.signature` (bukan Supabase Storage).
- Komponen UI ditulis sendiri dengan Tailwind (tidak memakai shadcn/ui agar tampilan tidak generik).
- Rate limit PIN memakai memori per instance; untuk produksi ganti ke Upstash.
- Dark mode, import Excel, scan QR di dalam aplikasi, dan bot WhatsApp belum ada di rilis ini (lihat "Belum termasuk").

## Belum termasuk
Import Excel dengan mapping kolom, bot WhatsApp (Baileys) beserta inbox/pengingat, adapter Firebase (stub), activity log UI, dark mode, onboarding tour. Tabel DB untuk bot dan log sudah ada.
# lab-inventaris
