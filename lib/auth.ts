import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
export const COOKIE_NAME = 'lab_admin';
export const token = () => createHmac('sha256', process.env.ADMIN_SECRET || 'dev-secret').update(process.env.ADMIN_PIN || '').digest('hex');
export function pinOk(pin: string) {
  const a = Buffer.from(pin), b = Buffer.from(process.env.ADMIN_PIN || '');
  return b.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}
export const isAdmin = () => cookies().get(COOKIE_NAME)?.value === token();
// Rate limit in-memory (per instance). Produksi: ganti ke Upstash Redis, lihat DEPLOYMENT.md.
const hits = new Map<string, { n: number; t: number }>();
export function limited(key: string, max = 8) {
  const now = Date.now(), h = hits.get(key);
  if (!h || now - h.t > 600000) { hits.set(key, { n: 1, t: now }); return false; }
  h.n++;
  return h.n > max;
}
