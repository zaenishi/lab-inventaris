# Desain

**Arah.** Buku catatan dan label aset di lab: kertas abu kehijauan dengan garis kisi tipis, tinta hitam kebiruan, satu warna sinyal oranye-merah. Angka dan kode memakai huruf mono seperti label inventaris. Tidak ada gradien, tidak ada ilustrasi pengisi, tidak ada tiga kartu sejajar.

## Warna
| Token | Terang | Gelap | Dipakai untuk |
|---|---|---|---|
| paper | #ECEDE7 | #0E1114 | latar halaman (dengan kisi 36px) |
| panel | #FAFAF6 | #161B20 | kartu, kolom isian |
| ink | #111418 | #ECEEE8 | teks, tombol utama, border |
| soft | #5C626A | #969EA6 | teks pendukung |
| accent | #D93A12 | #FF683C | penanda aktif, stempel, hover tombol |
| good / warn / danger | hijau, kuning tua, merah | versi terang | status stok dan telat |

## Huruf
Judul memakai Bricolage Grotesque, isi memakai Instrument Sans, kode dan angka memakai JetBrains Mono (`num`, `tag`, `label`).

## Bentuk khas
- Daftar barang berbentuk buku besar: kode barang, nama, balok stok per unit (satu balok satu unit, maksimal 16), dan sisa stok.
- Peminjaman berbentuk slip dengan garis putus-putus, dicap AKTIF.
- Peringatan pengembalian memakai pita garis bahaya yang bergerak pelan.
- Panel pengurus memakai sidebar gelap dengan penanda aksen di sisi menu aktif.

## Responsif
Mulai dari layar ponsel. Panel pengurus memakai menu geser di bawah 1024px dan sidebar yang bisa diciutkan di atasnya. Tabel berubah jadi daftar kartu di bawah 768px. Dialog menjadi lembar dari bawah di ponsel. Target sentuh minimal 44px, tinggi layar memakai `dvh`, dan area aman notch dihormati.

## Gerak
- **GSAP**: urutan masuk halaman publik (judul per kata, statistik, meter), hitung naik angka, perpindahan baris daftar saat filter (Flip), alur "cara meminjam" yang mengikuti scroll (ScrollTrigger), slip peminjaman dan stempelnya (timeline), banner pengembalian, grafik tren.
- **Lenis**: scroll halus di halaman publik, tersambung ke ScrollTrigger.
- **Framer Motion**: dialog, menu geser, dan notifikasi.
- `prefers-reduced-motion` mematikan semua gerak dan elemen langsung tampil.
