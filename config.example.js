// Semua hal yang bisa berubah ada di sini.
export default {
  branding: { labName: 'Lab Komputer', tagline: 'Pinjam rapi, balik utuh.', logo: '/logo.svg' },
  mascot: {
    name: 'Sporo',
    enableEasterEgg: true,
    reducedMotionFallback: true,
    dialogs: {
      idle: 'Halo! Mau pinjam apa hari ini? 🍄',
      success: 'Yeay! Tombolnya udah aku simpan ya~ tekan deh!',
      returnWarning: 'PASTIKAN TIDAK ADA KERUSAKAN YA!',
      late: 'Uh oh... barangnya kangen dikembaliin nih 🥺',
      gate: 'Tok tok! Pengurus ya? Masukin PIN dulu~',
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
  features: { whatsappBot: false, importExcel: false, publicTransparency: true },
  adminPinSource: 'env', // ADMIN_PIN
  credits: { github: '@zaenishi', instagram: '@znarss_', division: 'Pemrograman & Coding' },
};
