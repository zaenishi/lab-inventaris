// Konfigurasi efektif = nilai bawaan di bawah + isi config.js milik pengguna (menimpa).
// Dengan begini config.js versi lama tetap berfungsi: kunci yang tidak ada memakai nilai bawaan.
import user from '@/config';

export const DEFAULTS = {
  branding: { labName: 'Lab Komputer', tagline: 'Pinjam rapi, balik utuh.', logo: '/logo.svg' },
  timezoneOffsetHours: 7,
  returnAuth: { camera: true },
  copy: { returnWarning: 'PASTIKAN TIDAK ADA KERUSAKAN YA!' },
  borrow: {
    maxDays: 3,
    maxItemsPerUser: 2,
    requireSignature: true,
    purposes: ['Praktik pelajaran', 'Eskul', 'Lomba', 'Tugas', 'Lainnya'] as string[],
    pendingTimeoutMinutes: 30,
  },
  dbProvider: 'supabase' as string,
  features: { whatsappBot: true, importExcel: true, publicTransparency: true },
  adminPinSource: 'env',
  bot: {
    enabled: false,
    provider: 'fonnte' as string,
    target: 'borrower' as string,
    adminPhone: '',
    rules: [
      { id: 'h-1', label: 'Pengingat H-1', offset: -1, enabled: true, template: 'Halo {nama}, besok {barang} ({jumlah}) harus dikembalikan ke {lab}. Jangan lupa ya.' },
      { id: 'h+1', label: 'Terlambat H+1', offset: 1, enabled: true, template: 'Halo {nama}, {barang} sudah telat {hari} hari. Sudah dikembalikan? Balas YA atau TIDAK.' },
    ] as { id: string; label: string; offset: number; enabled: boolean; template: string }[],
  },
  credits: { github: '@zaenishi', instagram: '@znarss_', division: 'Pemrograman & Coding' },
};

type Plain = Record<string, unknown>;
const isObj = (v: unknown): v is Plain => !!v && typeof v === 'object' && !Array.isArray(v);
function merge(base: unknown, over: unknown): unknown {
  if (over === undefined || over === null) return base;
  if (!isObj(base) || !isObj(over)) return over;
  const out: Plain = { ...base };
  for (const k of Object.keys(over)) out[k] = k in base ? merge(base[k], over[k]) : over[k];
  return out;
}

const config = merge(DEFAULTS, user) as typeof DEFAULTS;
export default config;
