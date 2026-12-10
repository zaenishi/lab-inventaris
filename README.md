# Lab Inventaris

Sistem inventaris lab komputer: halaman transparansi publik, peminjaman lewat scan QR, panel pengurus, bot WhatsApp, dan maskot **Sporo**, robot bertopi merah berbintik putih.

## Jalankan lokal
```bash
pnpm install
cp .env.example .env.local   # isi SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_PIN, ADMIN_SECRET
pnpm dev
```
Siapkan database lebih dulu (lihat DEPLOYMENT.md). Bila database dibuat dari versi sebelumnya, jalankan `supabase/migration-v2.sql` sekali.

## Alur
- **Publik** `/`: daftar barang dengan stok, pencarian, filter, dan detail per barang (kelas dan kebutuhan paling sering, tren 7 hari). Mode terang dan gelap.
- **Peminjam** `/p/[barangId]` (dari QR): isi formulir dan tanda tangan, tekan **Pinjam**. Sporo berjalan masuk, mengambil tombol itu, membawanya ke tengah layar, menaruhnya, lalu menunjuknya. Tekan **Aktifkan peminjaman** agar peminjaman tercatat. Peminjaman baru masuk stok dan statistik setelah diaktifkan.
- **Pengembalian** `/kembali/[peminjamanId]`: Sporo naik dari bawah layar dengan pesan "PASTIKAN TIDAK ADA KERUSAKAN YA!", lalu pengurus memasukkan PIN, menandai kerusakan bila ada, dan menekan Selesai.
- **Pengurus** `/inventaris` (PIN): Home, Barang (tambah, ubah, hapus, impor dan ekspor Excel), Peminjaman aktif (cari, filter telat, WhatsApp, tandai kembali), Pengembalian (riwayat dan laporan kerusakan), QR (status cetak, cetak satuan atau semua), Bot WhatsApp, Pengaturan (branding), Credits.

## Panduan singkat
**Pengurus:** tambah barang (atau impor Excel), buka QR, cetak label, tempel di barang. Cek Peminjaman aktif setiap hari; lencana merah berarti telat. Lonceng di kanan atas menampilkan peminjaman telat.
**Peminjam:** pindai QR di barang, isi formulir, tanda tangan, tekan Pinjam, lalu tekan tombol yang ditaruh Sporo.

## Maskot tidak selalu tampil
Sporo hanya muncul di momen tertentu: mengintip sekali per sesi di beranda dan dashboard (bisa dipanggil lewat tombol bulat kecil di pojok kanan bawah), saat peminjaman, saat pengembalian, di gerbang PIN, dan di halaman 404. Matikan pengintipan otomatis dengan `mascot.autoPeek: false` di `config.js`.

## Pintasan keyboard (panel pengurus)
`g` lalu `h/b/p/r/q/o/s` untuk berpindah halaman, `[` ciutkan menu, `t` ganti tema, `?` bantuan.

## Konfigurasi
Semua di `config.js`: branding awal, zona waktu, batas dan durasi pinjam, tujuan pinjam, provider DB, fitur, nilai awal bot, dialog maskot, credits. Nama lab, tagline, dan logo juga bisa diubah dari halaman Pengaturan.

## Perbaikan bug peminjaman
- Data sebelumnya bisa basi karena hasil query Supabase ikut di-cache Next.js. Sekarang semua query memakai `no-store` dan cache navigasi halaman dinamis dimatikan.
- Statistik dan tren memakai hari kalender zona waktu `timezoneOffsetHours`, nama kelas dan peminjam dinormalkan (huruf besar kecil dan spasi), nomor telepon disamakan ke format 62.
- Klik ganda atau kirim ulang tidak membuat peminjaman ganda; aktivasi bisa diulang dengan aman; aktivasi yang lewat batas waktu memeriksa ulang stok.
- Dashboard menampilkan peminjaman yang masih menunggu aktivasi terpisah dari total.

## Asumsi
- Stok dipinjam = peminjaman aktif ditambah yang menunggu aktivasi kurang dari `pendingTimeoutMinutes` (30 menit). Tenggat dihitung sejak tombol ditekan.
- Tanda tangan disimpan sebagai gambar PNG (data URL) di kolom `borrowings.signature`.
- Komponen UI ditulis sendiri dengan Tailwind, tidak memakai shadcn/ui, agar tampilan tidak generik.
- Pembatas percobaan PIN memakai memori per instance. Untuk produksi dengan banyak instance, ganti dengan Upstash.
- Balasan YA dari peminjam di WhatsApp langsung menandai barang kembali tanpa PIN; pengurus tetap perlu memeriksa kondisi barang.
- Adapter Firebase berupa kerangka; yang aktif adalah Supabase.

## Bila build atau jalan lokal bermasalah
- Gunakan Node 18.18 atau lebih baru, lalu `pnpm install` ulang dari folder ini (bukan dari `bot/`).
- Halaman kosong atau galat 500: periksa `.env.local` (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PIN`, `ADMIN_SECRET`) dan pastikan `schema.sql` sudah dijalankan.
- Galat "relation ... does not exist" atau kolom bot tidak ada: jalankan `supabase/migration-v2.sql`.
- Setelah mengubah `.env.local`, restart `pnpm dev`.
