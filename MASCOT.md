# Sporo

Robot bertopi merah berbintik putih: topi dengan layar wajah gelap dan mata LED hijau, antena menyala, badan krem dengan panel lampu, lengan dan kaki bersendi. Komponen: `components/Sporo.tsx`.

## Prinsip animasi
- Napas dan naik-turun dengan squash and stretch; topi bergoyang sedikit terlambat dari badan (gerak sekunder).
- Mata mengikuti kursor atau jari (spring), berkedip tiap sekitar 4 detik.
- Lengan memakai pose berbasis sudut: ayunan pelan saat diam, naik saat senang, tangan di dagu saat berpikir, telapak terangkat saat peringatan, menutup wajah saat malu.
- Berjalan: kaki bergantian, badan bergoyang cepat, bisa menghadap kiri atau kanan (membalik dengan spring).
- Bayangan di lantai mengecil saat melompat.

## State
| State | Dipakai saat |
|---|---|
| idle | default |
| happy | beranda, dashboard bila ada barang kembali |
| excited | loncat, lengan terangkat |
| thinking | memproses aktivasi |
| warning | pengembalian, dashboard bila ada yang telat |
| sleepy | dashboard sepi (ada huruf z melayang) |
| celebrate | sukses, bintang berputar dan percikan |
| sad | telat, PIN salah, galat, 404 |
| shy | tersedia untuk dipakai |
| curious | gerbang PIN, saat mengambil tombol |

Pose lengan (`arms`): rest, up, wave, point, present, reach, hold, think, stop, limp, cover.

## Kapan Sporo tampil
Tidak terus-menerus. Beranda dan dashboard: mengintip sekali per sesi (7 detik) lalu turun; tombol bulat kecil memanggilnya lagi. Peminjaman: muncul saat tombol Pinjam ditekan. Pengembalian: naik dari bawah layar ke tengah, lalu turun setelah peringatan dibaca. Gerbang PIN dan 404: hadir sebagai bagian halaman.

## Urutan peminjaman (menggantikan tombol Pinjam)
1. Tombol Pinjam menciut di tempat setelah data diterima server.
2. Sporo berjalan dari kanan dan berdiri di depan tombol.
3. Ia menatap, merentangkan tangan, lalu tombol berpindah ke tangannya.
4. Ia berjalan ke tengah layar sambil membawanya.
5. Ia menaruh tombol besar di lantai (tombol jatuh dan memantul), lalu menunjuknya.
6. Pengguna menekan **Aktifkan peminjaman**; Sporo merayakan, melambai, dan berjalan keluar. Kartu hasil muncul.

## Easter egg
Klik lima kali: Sporo berjoget 3 detik. Matikan di `config.mascot.enableEasterEgg`.

## Dialog
Diatur di `config.js`, `mascot.dialogs`. Tanpa emoji.
