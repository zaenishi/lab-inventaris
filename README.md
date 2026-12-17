# Lab Inventaris

Inventaris lab komputer sekolah. Siapa pun bisa melihat stok barang, siswa meminjam lewat scan QR, dan pengurus mengelola semuanya dari panel. Pengingat pengembalian dikirim lewat WhatsApp.

Dibangun dengan Next.js 14 (App Router), TypeScript, Tailwind, Supabase, GSAP, Lenis, Framer Motion, Lucide, dan html5-qrcode.

## Menjalankan di komputer
```bash
pnpm install
cp .env.example .env.local
pnpm dev
```
Variabel yang wajib ada di `.env.local`: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PIN`, `ADMIN_SECRET`. Database disiapkan lewat `supabase/schema.sql` (langkahnya ada di `DEPLOYMENT.md`). Kalau database dibuat dari versi lama, jalankan `supabase/migration-v2.sql` sekali.

## Alur untuk pengguna
Semuanya dimulai dari **Pindai QR**. Tombolnya ada di halaman utama.

1. **Meminjam.** Pindai QR di barang, lalu ikuti empat langkah: data diri, jumlah dan keperluan, tanda tangan, aktifkan. Tombol Lanjut selalu ada di bagian bawah layar supaya terjangkau satu tangan. Di langkah terakhir formulir berubah menjadi slip, dan stok baru berkurang setelah tombol Aktifkan ditekan (slip dicap AKTIF).
2. **Mengembalikan.** Pindai lagi QR barang yang sama dari ponsel yang dipakai meminjam. Situs mengenalinya sebagai pengembalian dan langsung membuka halaman pengembalian. Dari ponsel lain, pilih tab Kembalikan lalu masukkan nomor WhatsApp peminjam.
3. **Persetujuan pengurus.** Setelah barang diperiksa (peringatan "PASTIKAN TIDAK ADA KERUSAKAN YA!" tampil di sini), pengurus menutup lensa kamera belakang dengan jari sekitar satu detik. Kecerahan gambar dibaca lewat Canvas; bila lensa gelap dan rata terus-menerus, pengembalian diproses otomatis. PIN pengurus tetap tersedia sebagai cadangan, dan pengurus yang sudah masuk panel cukup menekan Proses.

## Halaman
- `/` Daftar barang, stok per unit, pencarian dan filter, cara meminjam, dan credits di footer. Mode terang dan gelap.
- `/pindai` Pemindai QR (html5-qrcode).
- `/p/[barangId]` Peminjaman bertahap. Otomatis berpindah ke pengembalian bila barang ini sedang dipinjam dari perangkat yang sama.
- `/kembali/[peminjamanId]` Pengembalian tiga langkah: periksa, otorisasi, selesai.
- `/inventaris` Panel pengurus (PIN): ringkasan, barang (tambah, ubah, hapus, impor dan unduh Excel), peminjaman aktif, riwayat pengembalian, QR siap cetak, bot WhatsApp, pengaturan.

## Soal otorisasi kamera
Kamera hanya bisa dibuka di halaman `https` (atau `localhost`). Server menerima otorisasi kamera bila bukti dari peramban masuk akal (ada kalibrasi cahaya, lalu gelap dan rata minimal 0,7 detik) dan membatasi percobaan per IP, tetapi ini tidak sekuat PIN: siapa pun yang bisa menutup lensa bisa lolos. Pengembalian lewat kamera dicatat di log aktivitas ("otorisasi kamera"). Kalau mau lebih ketat, matikan dengan `returnAuth: { camera: false }` di `config.js` dan semua pengembalian mandiri memakai PIN.

## Bot WhatsApp
Tiga cara kirim, dipilih dari menu Bot:
1. **Fonnte** (bawaan). Pesan dikirim lewat HTTP, jadi jalan penuh di Vercel tanpa server tambahan.
2. **WhatsApp Cloud API.** API resmi Meta, juga jalan di Vercel.
3. **Worker sendiri.** Memakai Baileys dan pairing code, tapi harus dijalankan di server yang menyala terus (folder `bot/`).

Pengingat harian dijalankan Vercel Cron (`vercel.json`). Balasan YA atau TIDAK dari peminjam masuk lewat webhook dan langsung mengubah status peminjaman. Langkah pasangnya ada di `DEPLOYMENT.md`.

## Pintasan keyboard di panel
`g` lalu `h`, `b`, `p`, `r`, `q`, `o`, `s` untuk pindah halaman. `[` menciutkan menu, `t` mengganti tema, `?` menampilkan daftar pintasan.

## Pengaturan dasar
Nama lab, tagline, dan logo bisa diganti dari menu Pengaturan. Credits tampil di footer halaman utama dan diatur lewat bagian `credits` di `config.js`. Batas hari pinjam, jumlah per orang, tujuan pinjam, dan teks pengingat awal ada di `config.js`. Bagian yang tidak ditulis di sana memakai nilai bawaan.

## Catatan teknis
- Stok yang dipinjam dihitung dari peminjaman aktif ditambah slip yang belum diaktifkan selama kurang dari 30 menit.
- Hari telat dan tren dihitung per hari kalender menurut zona waktu di `config.js` (WIB).
- Tanda tangan disimpan sebagai gambar PNG di kolom `borrowings.signature`.
- Balasan YA lewat WhatsApp langsung menandai barang kembali tanpa PIN, jadi pengurus tetap perlu mengecek kondisi barang.
- Pembatas percobaan PIN disimpan di memori tiap instance. Kalau trafik besar, ganti ke Upstash.
- Adapter Firebase baru kerangka. Yang aktif Supabase.
