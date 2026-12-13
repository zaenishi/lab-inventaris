import { normPhone } from '../format';

export type Provider = 'fonnte' | 'cloud' | 'baileys';
export const providerReady = (p: string) =>
  p === 'fonnte' ? !!process.env.FONNTE_TOKEN : p === 'cloud' ? !!(process.env.WA_CLOUD_TOKEN && process.env.WA_CLOUD_PHONE_ID) : true;

async function fonnteSend(phone: string, body: string) {
  const token = process.env.FONNTE_TOKEN;
  if (!token) throw new Error('FONNTE_TOKEN belum dipasang di environment.');
  const r = await fetch('https://api.fonnte.com/send', {
    method: 'POST', headers: { Authorization: token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ target: normPhone(phone), message: body, countryCode: '62' }), cache: 'no-store',
  });
  const j = (await r.json().catch(() => ({}))) as { status?: boolean; reason?: string };
  if (!r.ok || j.status === false) throw new Error(j.reason || 'Fonnte menolak pesan.');
}

async function cloudSend(phone: string, body: string) {
  const token = process.env.WA_CLOUD_TOKEN, id = process.env.WA_CLOUD_PHONE_ID;
  if (!token || !id) throw new Error('WA_CLOUD_TOKEN atau WA_CLOUD_PHONE_ID belum dipasang.');
  const tpl = process.env.WA_CLOUD_TEMPLATE;
  const payload = tpl
    ? { messaging_product: 'whatsapp', to: normPhone(phone), type: 'template', template: { name: tpl, language: { code: process.env.WA_CLOUD_LANG || 'id' }, components: [{ type: 'body', parameters: [{ type: 'text', text: body }] }] } }
    : { messaging_product: 'whatsapp', to: normPhone(phone), type: 'text', text: { body } };
  const r = await fetch(`https://graph.facebook.com/${process.env.WA_CLOUD_VERSION || 'v21.0'}/${id}/messages`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload), cache: 'no-store',
  });
  if (!r.ok) { const j = (await r.json().catch(() => ({}))) as { error?: { message?: string } }; throw new Error(j.error?.message || 'WhatsApp Cloud API menolak pesan.'); }
}

export async function sendVia(provider: string, phone: string, body: string) {
  if (provider === 'fonnte') return fonnteSend(phone, body);
  if (provider === 'cloud') return cloudSend(phone, body);
  throw new Error('Provider ini memakai antrean, bukan kirim langsung.');
}
