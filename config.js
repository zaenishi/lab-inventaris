// Pengaturan dasar lab. Ubah seperlunya; yang tidak ditulis memakai nilai bawaan.
// Nama lab, tagline, dan logo juga bisa diganti dari menu Pengaturan di panel pengurus.
export default {
  branding: { labName: 'Lab Komputer', tagline: 'Pinjam rapi, balik utuh.', logo: '/logo.svg' },
  timezoneOffsetHours: 7, // WIB
  borrow: {
    maxDays: 3,
    maxItemsPerUser: 2,
    requireSignature: true,
    purposes: ['Praktik pelajaran', 'Eskul', 'Lomba', 'Tugas', 'Lainnya'],
    pendingTimeoutMinutes: 30, // batas waktu menekan tombol aktifkan
  },
  dbProvider: 'supabase', // 'supabase' atau 'firebase'
  features: { whatsappBot: true, importExcel: true, publicTransparency: true },
  adminPinSource: 'env', // PIN pengurus dibaca dari ADMIN_PIN
  // Pengembalian mandiri: pengurus menutup lensa kamera dengan jari sebagai tanda persetujuan. PIN tetap bisa dipakai.
  returnAuth: { camera: true },
  copy: { returnWarning: 'PASTIKAN TIDAK ADA KERUSAKAN YA!' },
  // Bot WhatsApp. provider: 'fonnte' (jalan di Vercel), 'cloud' (WhatsApp Cloud API resmi), 'baileys' (worker sendiri).
  // Variabel pesan: {nama} {kelas} {barang} {jumlah} {hari} {tenggat} {lab}
  // offset = selisih hari dari tenggat: -1 untuk H-1, 1 untuk H+1.
  bot: {
    enabled: false,
    provider: 'fonnte',
    target: 'borrower', // 'borrower', 'admin', atau 'both'
    adminPhone: '',
    rules: [
      { id: 'h-1', label: 'Pengingat H-1', offset: -1, enabled: true, template: 'Halo {nama}, besok {barang} ({jumlah}) harus dikembalikan ke {lab}. Jangan lupa ya.' },
      { id: 'h+1', label: 'Terlambat H+1', offset: 1, enabled: true, template: 'Halo {nama}, {barang} sudah telat {hari} hari. Sudah dikembalikan? Balas YA atau TIDAK.' },
    ],
  },
  credits: { github: '@zaenishi', instagram: '@znarss_', division: 'Pemrograman & Coding' },
};
