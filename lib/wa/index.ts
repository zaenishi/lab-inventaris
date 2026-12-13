import config from '../cfg';
import { db } from '../db';
import { getBranding } from '../branding';
import { dayIndex, fmtDate, normPhone } from '../format';
import { sendVia } from './providers';

export type BotSettings = typeof config.bot;
export async function botSettings(): Promise<BotSettings> {
  const s = await db.getSetting<Partial<BotSettings>>('bot').catch(() => null);
  return { ...config.bot, ...(s ?? {}) };
}

// Kirim langsung lewat HTTP (Fonnte / Cloud API), atau masukkan antrean untuk worker Baileys.
export async function deliver(phone: string, body: string, kind: string, borrowingId?: string): Promise<'sent' | 'queued'> {
  const st = await botSettings();
  const p = normPhone(phone);
  if (st.provider === 'baileys') { await db.botQueue(p, body, kind, borrowingId); return 'queued'; }
  try {
    await sendVia(st.provider, p, body);
    await db.botLog({ phone: p, body, kind, borrowingId, direction: 'out', status: 'sent' });
    return 'sent';
  } catch (e) {
    await db.botLog({ phone: p, body, kind, borrowingId, direction: 'out', status: 'failed' });
    throw e;
  }
}

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k: string) => (k in v ? String(v[k]) : `{${k}}`));

export async function runReminders(): Promise<{ sent: number; failed: number; note?: string }> {
  const st = await botSettings();
  if (!st.enabled) return { sent: 0, failed: 0, note: 'Pengingat sedang dimatikan.' };
  const [{ labName }, list] = await Promise.all([getBranding(), db.listBorrowings('open')]);
  const today = dayIndex(Date.now());
  let sent = 0, failed = 0;
  for (const b of list) {
    if (!b.due_at) continue;
    const diff = today - dayIndex(b.due_at);
    for (const r of st.rules.filter((x) => x.enabled && Number(x.offset) === diff)) {
      const kind = `rule:${r.id}`;
      if (await db.botSent(b.id, kind)) continue;
      const text = fill(r.template, { nama: b.name, kelas: b.kelas, barang: b.item_name, jumlah: b.qty, hari: Math.abs(diff), tenggat: fmtDate(b.due_at), lab: labName });
      const targets: [string, string][] = [];
      if (st.target !== 'admin') targets.push([b.phone, text]);
      if (st.target !== 'borrower' && st.adminPhone) targets.push([st.adminPhone, `[Info pengurus] ${b.name} (${b.kelas}): ${text}`]);
      for (const [p, t] of targets) {
        try { await deliver(p, t, kind, b.id); sent++; } catch { failed++; }
      }
    }
  }
  return { sent, failed };
}

// Balasan YA / TIDAK dari peminjam.
export async function handleIncoming(phoneRaw: string, text: string) {
  const phone = normPhone(phoneRaw);
  if (!phone || !text.trim()) return;
  await db.botLog({ phone, body: text.trim(), kind: 'reply', direction: 'in', status: 'received' });
  const a = text.toLowerCase().replace(/[^a-z]/g, '');
  const yes = ['ya', 'iya', 'sudah', 'y'].includes(a), no = ['tidak', 'belum', 'tdk', 'n'].includes(a);
  if (!yes && !no) return;
  const b = await db.botReplyTarget(phone);
  if (!b) return;
  let reply = 'Oke, tolong dikembalikan secepatnya ya.';
  if (yes) {
    try { await db.returnBorrowing(b.id, false, 'Dikonfirmasi peminjam lewat WhatsApp'); } catch { return; }
    reply = 'Terima kasih, pengembalian sudah dicatat. Pengurus tetap akan mengecek kondisi barang.';
  }
  await deliver(phone, reply, 'auto-reply', b.id).catch(() => undefined);
}
