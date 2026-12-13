# Lab Inventaris

Inventaris lab komputer sekolah. Siapa pun bisa melihat stok barang, siswa meminjam lewat scan QR, dan pengurus mengelola semuanya dari panel. Pengingat pengembalian dikirim lewat WhatsApp.

Dibangun dengan Next.js 14 (App Router), TypeScript, Tailwind, Supabase, GSAP, Lenis, dan Framer Motion.

## Menjalankan di komputer
```bash
pnpm install
cp .env.example .env.local
pnpm dev
```
Variabel yang wajib ada di `.env.local`: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PIN`, `ADMIN_SECRET`. Database disiapkan lewat `supabase/schema.sql` (langkahnya ada di `DEPLOYMENT.md`). Kalau database dibuat dari versi lama, jalankan `supabase/migration-v2.sql` sekali.

## Halaman
- `/` Daftar barang. Pencarian, filter, stok per unit, detail tiap barang, dan cara meminjam. Ada mode terang dan gelap.
- `/p/[barangId]` Formulir pinjam, dibuka dari QR di barang. Setelah Pinjam ditekan, formulir berubah menjadi slip. Slip dicap AKTIF saat tombol Aktifkan ditekan, dan stok baru berkurang pada saat itu.
- `/kembali/[peminjamanId]` Pengembalian. Peringatan "PASTIKAN TIDAK ADA KERUSAKAN YA!" tampil di atas, pengurus mencentang pemeriksaan, menandai kerusakan bila ada, lalu menyelesaikan.
- `/inventaris` Panel pengurus (PIN): ringkasan, barang (tambah, ubah, hapus, impor dan unduh Excel), peminjaman aktif, riwayat pengembalian, QR siap cetak, bot WhatsApp, pengaturan.

## Bot WhatsApp
Tiga cara kirim, dipilih dari menu Bot:
1. **Fonnte** (bawaan). Pesan dikirim lewat HTTP, jadi jalan penuh di Vercel tanpa server tambahan.
2. **WhatsApp Cloud API.** API resmi Meta, juga jalan di Vercel.
3. **Worker sendiri.** Memakai Baileys dan pairing code, tapi harus dijalankan di server yang menyala terus (folder `bot/`).

Pengingat harian dijalankan Vercel Cron (`vercel.json`). Balasan YA atau TIDAK dari peminjam masuk lewat webhook dan langsung mengubah status peminjaman. Langkah pasangnya ada di `DEPLOYMENT.md`.

## Pintasan keyboard di panel
`g` lalu `h`, `b`, `p`, `r`, `q`, `o`, `s` untuk pindah halaman. `[` menciutkan menu, `t` mengganti tema, `?` menampilkan daftar pintasan.

## Pengaturan dasar
Nama lab, tagline, dan logo bisa diganti dari menu Pengaturan. Batas hari pinjam, jumlah per orang, tujuan pinjam, dan teks pengingat awal ada di `config.js`. Bagian yang tidak ditulis di sana memakai nilai bawaan.

## Catatan teknis
- Stok yang dipinjam dihitung dari peminjaman aktif ditambah slip yang belum diaktifkan selama kurang dari 30 menit.
- Hari telat dan tren dihitung per hari kalender menurut zona waktu di `config.js` (WIB).
- Tanda tangan disimpan sebagai gambar PNG di kolom `borrowings.signature`.
- Balasan YA lewat WhatsApp langsung menandai barang kembali tanpa PIN, jadi pengurus tetap perlu mengecek kondisi barang.
- Pembatas percobaan PIN disimpan di memori tiap instance. Kalau trafik besar, ganti ke Upstash.
- Adapter Firebase baru kerangka. Yang aktif Supabase.
