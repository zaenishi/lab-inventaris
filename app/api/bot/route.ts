import config from '@/config';
import { db } from '@/lib/db';
import { fail, guard, run } from '@/lib/api';
import { normPhone } from '@/lib/format';
export const dynamic = 'force-dynamic';
export async function GET() {
  const g = guard(); if (g) return g;
  return run(async () => ({ ...(await db.getBot()), settings: { ...config.bot, ...((await db.getSetting<object>('bot')) ?? {}) } }));
}
export async function POST(req: Request) {
  const g = guard(); if (g) return g;
  const b = await req.json();
  const phoneOk = (p: string) => /^628\d{7,12}$/.test(normPhone(String(p ?? '')));
  if (b.action === 'connect') { if (!phoneOk(b.phone)) return fail('Nomor tidak valid, contoh 081234567890.'); return run(() => db.botRequestPairing(normPhone(b.phone))); }
  if (b.action === 'disconnect') return run(() => db.botDisconnect());
  if (b.action === 'test') { if (!phoneOk(b.phone) || !String(b.body ?? '').trim()) return fail('Isi nomor dan pesan.'); return run(() => db.botQueue(b.phone, String(b.body).slice(0, 1000), 'test')); }
  if (b.action === 'save') return run(() => db.setSetting('bot', b.settings));
  return fail('Aksi tidak dikenal.');
}
