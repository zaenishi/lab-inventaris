import { db } from '@/lib/db';
import { fail, guard, run } from '@/lib/api';
export async function POST(req: Request) {
  const g = guard(); if (g) return g;
  const { key, value } = await req.json();
  if (key !== 'branding') return fail('Pengaturan tidak dikenal.');
  const v = { labName: String(value?.labName ?? '').slice(0, 60), tagline: String(value?.tagline ?? '').slice(0, 120), logo: String(value?.logo ?? '').slice(0, 400000) };
  if (!v.labName.trim()) return fail('Nama lab wajib diisi.');
  return run(() => db.setSetting('branding', v));
}
