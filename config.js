// Semua hal yang bisa berubah ada di sini. Nama lab, tagline, dan logo juga bisa diubah dari
// halaman Pengaturan (disimpan di database dan menimpa nilai di bawah).
export default {
  branding: { labName: 'Lab Komputer', tagline: 'Pinjam rapi, balik utuh.', logo: '/logo.svg' },
  timezoneOffsetHours: 7, // WIB. Dipakai untuk hitung hari telat dan tren harian.
  mascot: {
    name: 'Sporo',
    enableEasterEgg: true,
    reducedMotionFallback: true,
    autoPeek: true, // Sporo mengintip sekali per sesi lalu pergi. Matikan bila tidak mau.
    dialogs: {
      idle: 'Halo! Mau pinjam apa hari ini?',
      greetings: ['Halo! Mau pinjam apa hari ini?', 'Scan QR di barang untuk meminjam, gampang kok.', 'Klik aku lima kali, ada kejutan kecil.'],
      success: 'Tombolnya sudah aku taruh. Tekan ya!',
      returnWarning: 'PASTIKAN TIDAK ADA KERUSAKAN YA!',
      late: 'Barangnya kangen dikembaliin nih.',
      gate: 'Tok tok! Pengurus ya? Masukkan PIN dulu.',
    },
  },
  borrow: {
    maxDays: 3,
    maxItemsPerUser: 2,
    requireSignature: true,
    purposes: ['Praktik pelajaran', 'Eskul', 'Lomba', 'Tugas', 'Lainnya'],
    pendingTimeoutMinutes: 30,
  },
  dbProvider: 'supabase', // 'supabase' | 'firebase'
  features: { whatsappBot: true, importExcel: true, publicTransparency: true },
  adminPinSource: 'env', // ADMIN_PIN
  // Nilai awal bot WhatsApp. Perubahan dari halaman Bot disimpan di database dan menimpa ini.
  // Variabel template: {nama} {kelas} {barang} {jumlah} {hari} {tenggat} {lab}
  // offset: selisih hari terhadap tenggat. -1 = H-1, 1 = H+1, 0 = hari tenggat.
  bot: {
    enabled: false,
    target: 'borrower', // 'borrower' | 'admin' | 'both'
    adminPhone: '',
    rules: [
      { id: 'h-1', label: 'Pengingat H-1', offset: -1, enabled: true, template: 'Halo {nama}, besok {barang} ({jumlah}) harus dikembalikan ke {lab}. Jangan lupa ya.' },
      { id: 'h+1', label: 'Terlambat H+1', offset: 1, enabled: true, template: 'Halo {nama}, {barang} sudah telat {hari} hari. Sudah dikembalikan? Balas YA atau TIDAK.' },
    ],
  },
  credits: { github: '@zaenishi', instagram: '@znarss_', division: 'Pemrograman & Coding' },
};
