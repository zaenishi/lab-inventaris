# Design system

**Konsep:** lab komputer sekolah yang dihuni robot bertopi merah. Kartu bergaya stiker: border tebal dan bayangan keras berwarna hijau daun, bukan bayangan abu lembut. Dua tema, terang dan gelap, lewat variabel CSS.

## Warna (token)
| Token | Terang | Gelap | Pakai untuk |
|---|---|---|---|
| paper | #EAEFDD | #0F1710 | latar halaman |
| panel | #F7FAEF | #19251B | kartu, kolom isian |
| ink | #16240F | #E8EDDA | teks |
| soft | #4A6340 | #A3B89A | teks sekunder |
| edge | #16240F | #5C7A52 | border |
| leaf | #2F4A2B | #24391F | sidebar, penanda aktif |
| lime | #B8F03C | #B8F03C | aksi utama (teks #16240F) |
| bark | #8A3B1E | #FF9E80 | peringatan dan telat |
| cap | #D8342B | #E85042 | topi Sporo, hapus, lencana telat |

## Tipografi
Display **Bricolage Grotesque**, body **Instrument Sans**. Skala fluid lewat `.h-hero` dan `.h-page` (clamp). Kolom isian 16px agar iOS tidak memperbesar layar.

## Responsif
Mobile-first. Panel pengurus: menu geser (drawer) di bawah 1024px, sidebar yang bisa diciutkan di atasnya. Tabel menjadi daftar kartu di bawah 768px. Dialog menjadi bottom sheet di ponsel. Target sentuh minimal 44px, `100dvh`, dan safe-area untuk notch.

## Gerak
Daftar masuk bertahap, bilah stok mengisi dengan spring, angka dashboard menghitung naik, drawer dan sheet memakai spring. `prefers-reduced-motion` mematikan animasi dan Sporo tampil statis.

## Komponen
`.card`, `.card-hover`, `.btn-lime`, `.btn-ghost`, `.btn-cap`, `.field`, `.label`, `.err`, `.chip` di `globals.css`; `Sporo`, `SporoPeek`, `BorrowStage`, `Sheet`, `Toaster`, `CountUp`, `TrendCard`, `AdminShell`.
