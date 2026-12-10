// Layanan bot WhatsApp (Baileys). Jalankan terpisah dari Vercel, di server yang selalu menyala.
// Komunikasi dengan panel admin lewat database yang sama (tabel bot_sessions, bot_messages, bot_auth, settings).
import http from 'node:http';
import makeWASocket, { DisconnectReason, initAuthCreds, BufferJSON, proto, fetchLatestBaileysVersion } from '@whiskeysockets/baileys';
import { createClient } from '@supabase/supabase-js';
import pino from 'pino';

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false }, global: { fetch: (u, i) => fetch(u, { ...i, cache: 'no-store' }) } });
const TZ = Number(process.env.TZ_OFFSET_HOURS ?? 7) * 36e5;
const FROM = Number(process.env.SEND_FROM_HOUR ?? 7), UNTIL = Number(process.env.SEND_UNTIL_HOUR ?? 20);
const logger = pino({ level: 'warn' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dayIndex = (t) => Math.floor((new Date(t).getTime() + TZ) / 864e5);
const norm = (p) => { let d = String(p ?? '').replace(/\D/g, ''); if (d.startsWith('0')) d = '62' + d.slice(1); else if (d.startsWith('8')) d = '62' + d; return d; };
const fmtDate = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
const DEFAULTS = {
  enabled: false, target: 'borrower', adminPhone: '',
  rules: [
    { id: 'h-1', label: 'Pengingat H-1', offset: -1, enabled: true, template: 'Halo {nama}, besok {barang} ({jumlah}) harus dikembalikan ke {lab}. Jangan lupa ya.' },
    { id: 'h+1', label: 'Terlambat H+1', offset: 1, enabled: true, template: 'Halo {nama}, {barang} sudah telat {hari} hari. Sudah dikembalikan? Balas YA atau TIDAK.' },
  ],
};
let sock = null, starting = false;

const setSession = (patch) => sb.from('bot_sessions').upsert({ id: 'main', ...patch, updated_at: new Date().toISOString() });
const wipeAuth = () => sb.from('bot_auth').delete().neq('key', '__none__');

// Menyimpan sesi Baileys di database supaya bertahan saat server di-restart.
async function useDbAuthState() {
  const read = async (k) => { const { data } = await sb.from('bot_auth').select('value').eq('key', k).maybeSingle(); return data ? JSON.parse(JSON.stringify(data.value), BufferJSON.reviver) : null; };
  const write = (k, v) => sb.from('bot_auth').upsert({ key: k, value: JSON.parse(JSON.stringify(v, BufferJSON.replacer)) });
  const del = (k) => sb.from('bot_auth').delete().eq('key', k);
  const creds = (await read('creds')) || initAuthCreds();
  return {
    state: { creds, keys: {
      get: async (type, ids) => { const out = {}; await Promise.all(ids.map(async (id) => { let v = await read(`${type}-${id}`); if (type === 'app-state-sync-key' && v) v = proto.Message.AppStateSyncKeyData.fromObject(v); out[id] = v; })); return out; },
      set: async (data) => { const ops = []; for (const t in data) for (const id in data[t]) { const v = data[t][id]; ops.push(v ? write(`${t}-${id}`, v) : del(`${t}-${id}`)); } await Promise.all(ops); },
    } },
    saveCreds: () => write('creds', creds),
  };
}

async function start(phone) {
  if (starting) return; starting = true;
  try {
    if (sock) { try { sock.end(undefined); } catch { /* abaikan */ } sock = null; }
    const { state, saveCreds } = await useDbAuthState();
    if (!state.creds.registered && !phone) { await setSession({ status: 'disconnected' }); return; }
    const { version } = await fetchLatestBaileysVersion();
    const s = makeWASocket({ version, auth: state, logger, printQRInTerminal: false, browser: ['Lab Inventaris', 'Chrome', '1.0'], markOnlineOnConnect: false });
    sock = s;
    s.ev.on('creds.update', saveCreds);
    s.ev.on('messages.upsert', (e) => onMessages(e).catch((err) => console.error('messages', err)));
    s.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
      if (connection === 'open') await setSession({ status: 'connected', pairing_code: null, pairing_request: null, phone: s.user?.id?.split(':')[0]?.split('@')[0] ?? phone });
      if (connection === 'close') {
        if (sock === s) sock = null;
        const code = lastDisconnect?.error?.output?.statusCode;
        if (code === DisconnectReason.loggedOut) { await wipeAuth(); await setSession({ status: 'disconnected', pairing_code: null, pairing_request: null }); }
        else { await setSession({ status: 'connecting' }); setTimeout(() => start(null).catch(console.error), 4000); }
      }
    });
    if (!state.creds.registered && phone) {
      await sleep(2500);
      const code = await s.requestPairingCode(norm(phone));
      await setSession({ status: 'waiting_pair', pairing_code: code, pairing_request: null });
    }
  } catch (e) { console.error('start', e); await setSession({ status: 'disconnected', pairing_code: null, pairing_request: null }); }
  finally { starting = false; }
}

async function sendText(phone, text) { await sock.sendMessage(`${norm(phone)}@s.whatsapp.net`, { text }); }

async function flushQueue() {
  const { data } = await sb.from('bot_messages').select('*').eq('direction', 'out').eq('status', 'queued').order('created_at').limit(10);
  for (const m of data ?? []) {
    try { await sendText(m.phone, m.body); await sb.from('bot_messages').update({ status: 'sent' }).eq('id', m.id); }
    catch (e) { console.error('kirim gagal', e?.message); await sb.from('bot_messages').update({ status: 'failed' }).eq('id', m.id); }
    await sleep(2000 + Math.random() * 2000); // jeda acak agar tidak terdeteksi spam
  }
}

const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => (k in v ? String(v[k]) : `{${k}}`));

async function reminders() {
  if (!sock) return;
  const hour = new Date(Date.now() + TZ).getUTCHours();
  if (hour < FROM || hour >= UNTIL) return;
  const { data: row } = await sb.from('settings').select('value').eq('key', 'bot').maybeSingle();
  const cfg = { ...DEFAULTS, ...(row?.value ?? {}) };
  if (!cfg.enabled) return;
  const { data: br } = await sb.from('settings').select('value').eq('key', 'branding').maybeSingle();
  const lab = br?.value?.labName ?? process.env.LAB_NAME ?? 'Lab Komputer';
  const { data: list } = await sb.from('borrowings').select('id,name,kelas,phone,qty,due_at,items(name)').eq('status', 'active').not('due_at', 'is', null);
  const today = dayIndex(Date.now());
  for (const b of list ?? []) {
    const diff = today - dayIndex(b.due_at);
    for (const r of cfg.rules.filter((x) => x.enabled && Number(x.offset) === diff)) {
      const kind = `rule:${r.id}`;
      const { data: sent } = await sb.from('bot_messages').select('id').eq('borrowing_id', b.id).eq('kind', kind).limit(1);
      if (sent?.length) continue;
      const text = fill(r.template, { nama: b.name, kelas: b.kelas, barang: b.items?.name ?? 'barang', jumlah: b.qty, hari: Math.abs(diff), tenggat: fmtDate(b.due_at), lab });
      const targets = [];
      if (cfg.target !== 'admin') targets.push([b.phone, text]);
      if (cfg.target !== 'borrower' && cfg.adminPhone) targets.push([cfg.adminPhone, `[Info pengurus] ${b.name} (${b.kelas}): ${text}`]);
      for (const [p, body] of targets) await sb.from('bot_messages').insert({ borrowing_id: b.id, phone: norm(p), direction: 'out', kind, body, status: 'queued' });
    }
  }
}

// Balasan YA / TIDAK dari peminjam.
async function onMessages({ messages, type }) {
  if (type !== 'notify') return;
  for (const m of messages) {
    if (m.key.fromMe || !m.message) continue;
    const jid = m.key.remoteJid || '';
    if (jid.endsWith('@g.us') || jid === 'status@broadcast') continue;
    const phone = norm((m.key.senderPn || jid).split('@')[0]);
    const text = (m.message.conversation || m.message.extendedTextMessage?.text || '').trim();
    if (!text) continue;
    await sb.from('bot_messages').insert({ phone, direction: 'in', kind: 'reply', body: text, status: 'received' });
    const ans = text.toLowerCase().replace(/[^a-z]/g, '');
    const yes = ['ya', 'iya', 'sudah', 'y'].includes(ans), no = ['tidak', 'belum', 'tdk', 'n'].includes(ans);
    if (!yes && !no) continue;
    const { data: last } = await sb.from('bot_messages').select('borrowing_id').eq('phone', phone).eq('direction', 'out').like('kind', 'rule:%').not('borrowing_id', 'is', null).order('created_at', { ascending: false }).limit(1);
    let b = null;
    if (last?.[0]) { const { data: one } = await sb.from('borrowings').select('id,name').eq('id', last[0].borrowing_id).eq('status', 'active').maybeSingle(); b = one ?? null; }
    if (!b) { const { data: alt } = await sb.from('borrowings').select('id,name').eq('phone', phone).eq('status', 'active').order('due_at').limit(1); b = alt?.[0] ?? null; }
    if (!b) continue;
    let reply;
    if (yes) {
      await sb.from('borrowings').update({ status: 'returned', returned_at: new Date().toISOString() }).eq('id', b.id).eq('status', 'active');
      await sb.from('returns').insert({ borrowing_id: b.id, damaged: false, note: 'Dikonfirmasi peminjam lewat WhatsApp' });
      await sb.from('activity_log').insert({ action: 'borrow.return', detail: `${b.name} (konfirmasi WhatsApp)` });
      reply = 'Terima kasih! Pengembalian dicatat. Pengurus tetap akan memeriksa kondisi barang.';
    } else reply = 'Baik, jangan lupa dikembalikan secepatnya ya.';
    await sock.sendMessage(m.key.remoteJid, { text: reply });
    await sb.from('bot_messages').insert({ phone, borrowing_id: b.id, direction: 'out', kind: 'auto-reply', body: reply, status: 'sent' });
  }
}

async function tick() {
  const { data: s } = await sb.from('bot_sessions').select('*').eq('id', 'main').maybeSingle();
  if (s?.status === 'disconnect_request') {
    if (sock) { try { await sock.logout(); } catch { /* abaikan */ } sock = null; }
    await wipeAuth(); await setSession({ status: 'disconnected', pairing_code: null, pairing_request: null, phone: null });
    return;
  }
  if (s?.status === 'requesting' && s.pairing_request) { await wipeAuth(); await start(s.pairing_request); return; }
  if (sock && s?.status === 'connected') await flushQueue();
}

http.createServer((_, res) => res.end('ok')).listen(Number(process.env.PORT ?? 3000));
(async () => {
  const { data } = await sb.from('bot_auth').select('value').eq('key', 'creds').maybeSingle();
  if (data?.value?.registered) await start(null);
  setInterval(() => tick().catch((e) => console.error('tick', e)), 3000);
  setInterval(() => reminders().catch((e) => console.error('reminders', e)), 60000);
  console.log('Bot lab inventaris berjalan.');
})();
