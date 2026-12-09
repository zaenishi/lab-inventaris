# Design system

**Konsep:** lab komputer sekolah yang ditumbuhi jamur. Kartu bergaya stiker: border tebal dan bayangan keras berwarna lumut, bukan bayangan abu lembut.

## Warna
| Token | Hex | Pakai untuk |
|---|---|---|
| moss | #2F4A2B | tudung maskot, sidebar, bayangan kartu |
| mossdeep | #16240F | teks, border, layar maskot |
| spore | #E8EDDA | latar halaman (hijau pucat berbintik grain) |
| sporelight | #F5F8EC | kartu |
| bracket | #7A5230 | peringatan, telat, error |
| lime | #B8F03C | aksi utama, mata LED |
| amber | #E9A23B | semu pipi, aksen kecil |

## Tipografi
Display: **Bricolage Grotesque** (judul, angka besar). Body: **Instrument Sans**. Sentence case, tanpa label kapital.

## Bentuk dan jarak
Radius kartu/tombol 18px (`rounded-cap`), field 12px. Border 2px mossdeep. Grain halus di seluruh halaman. Focus ring lime dengan outline gelap.

## Komponen
`.card`, `.btn-lime`, `.btn-ghost`, `.field`, `.label`, `.err` (di `globals.css`); `Sporo`, `SporeBurst`, `SignaturePad`, `Spark`, `ItemGrid`, `BorrowForm`, `ReturnPanel`, `AdminShell`.

## Aksesibilitas
Kontras teks mossdeep di atas spore/sporelight di atas AA. `prefers-reduced-motion` mematikan animasi CSS dan Sporo tampil statis.
