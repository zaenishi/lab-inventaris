import config from '@/lib/cfg';
const TZ = (config.timezoneOffsetHours ?? 7) * 36e5;
export const dayIndex = (t: number | string | Date) => Math.floor((new Date(t).getTime() + TZ) / 864e5);
export const lateDaysOf = (due: string | null, status: string) => (status === 'active' && due ? Math.max(0, dayIndex(Date.now()) - dayIndex(due)) : 0);
export const normKey = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
export const normPhone = (p: string) => { let d = p.replace(/\D/g, ''); if (d.startsWith('0')) d = '62' + d.slice(1); else if (d.startsWith('8')) d = '62' + d; return d; };
export const waLink = (p: string) => 'https://wa.me/' + normPhone(p);
export const fmtDate = (s: string | Date) => new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
export const fmtTime = (s: string | Date) => new Date(s).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
export function topN(list: string[], n = 3): [string, number][] {
  const m = new Map<string, { n: number; label: string }>();
  list.forEach((x) => { if (!x) return; const k = normKey(x), e = m.get(k); if (e) e.n++; else m.set(k, { n: 1, label: x.trim() }); });
  return [...m.values()].sort((a, b) => b.n - a.n).slice(0, n).map((e): [string, number] => [e.label, e.n]);
}
