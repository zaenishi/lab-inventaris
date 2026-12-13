import { db } from '@/lib/db';
import { fail, guard, run } from '@/lib/api';
import { normPhone } from '@/lib/format';
import { botSettings, deliver, runReminders } from '@/lib/wa';
import { providerReady } from '@/lib/wa/providers';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET() {
  const g = guard(); if (g) return g;
  return run(async () => ({
    ...(await db.getBot()), settings: await botSettings(),
    env: { fonnte: providerReady('fonnte'), cloud: providerReady('cloud'), webhookSecret: !!process.env.WA_WEBHOOK_SECRET, cronSecret: !!process.env.CRON_SECRET },
  }));
}

export async function POST(req: Request) {
  const g = guard(); if (g) return g;
  const b = await req.json();
  const phoneOk = (p: string) => /^628\d{7,12}$/.test(normPhone(String(p ?? '')));
  if (b.action === 'connect') { if (!phoneOk(b.phone)) return fail('Nomor tidak valid, contoh 081234567890.'); return run(() => db.botRequestPairing(normPhone(b.phone))); }
  if (b.action === 'disconnect') return run(() => db.botDisconnect());
  if (b.action === 'save') return run(() => db.setSetting('bot', b.settings));
  if (b.action === 'test') {
    if (!phoneOk(b.phone) || !String(b.body ?? '').trim()) return fail('Isi nomor tujuan dan pesannya.');
    return run(async () => { const r = await deliver(b.phone, String(b.body).slice(0, 1000), 'test'); return { message: r === 'sent' ? 'Pesan terkirim' : 'Pesan masuk antrean worker' }; });
  }
  if (b.action === 'run') return run(async () => { const r = await runReminders(); return { ...r, message: r.note ?? `${r.sent} pesan terkirim, ${r.failed} gagal` }; });
  return fail('Aksi tidak dikenal.');
}
