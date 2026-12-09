# Sporo

Robot setengah jamur: tudung moss berbintik, badan robot, layar wajah dengan mata LED lime, antena spora yang bergoyang. Komponen: `components/Sporo.tsx`.

## State
| State | Mata | Dipakai saat |
|---|---|---|
| idle | kotak, berkedip tiap ±4 detik | default |
| happy | busur ceria | beranda publik |
| excited | busur + loncat, lengan melambai | membawa tombol |
| thinking | satu mata besar | memproses |
| warning | tudung cokelat, tanda seru | pengembalian |
| sleepy | garis | dashboard sepi |
| celebrate | seperti excited | sukses, spora meledak |
| sad | busur turun | telat, PIN salah, 404 |
| shy | busur + pipi | tersedia untuk dipakai |
| curious | satu mata besar | gerbang PIN |

## Animasi
Napas dan naik-turun (Framer Motion, easeInOut), kedip, tiga spora melayang, hover membesar sedikit, tap menciut. Masuk lewat spring (`stiffness` 40-60, `damping` 9-11).

## Momen khusus
- **Peminjaman:** Sporo meluncur dari kiri dengan spring, membawa tombol "Aktifkan peminjaman" yang miring lalu stabil. Tekan → `celebrate` + `SporeBurst`.
- **Pengembalian:** naik pelan dari bawah ke tengah dengan pesan "PASTIKAN TIDAK ADA KERUSAKAN YA!".
- **Easter egg:** klik 5x → joget 2,6 detik (matikan di `config.mascot.enableEasterEgg`).

## Dialog
Diatur di `config.js → mascot.dialogs`. Reduced motion: tidak ada gerakan, ekspresi tetap berubah.
