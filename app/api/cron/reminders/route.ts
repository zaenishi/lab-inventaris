import { NextResponse } from 'next/server';
import { runReminders } from '@/lib/wa';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
// Dipanggil Vercel Cron (lihat vercel.json). Bila CRON_SECRET dipasang, header Authorization wajib cocok.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });
  try { return NextResponse.json(await runReminders()); } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : 'Gagal' }, { status: 500 }); }
}
