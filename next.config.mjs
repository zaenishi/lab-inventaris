/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  // Halaman dinamis selalu ambil data baru saat berpindah halaman (data stok dan statistik tidak basi).
  experimental: { staleTimes: { dynamic: 0, static: 30 } },
};
