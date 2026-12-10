import { NextResponse } from 'next/server';
import { isAdmin } from './auth';
export const ok = (d: unknown = { ok: true }) => NextResponse.json(d ?? { ok: true });
export const fail = (m: string, s = 400) => NextResponse.json({ error: m }, { status: s });
export const guard = () => (isAdmin() ? null : fail('Khusus pengurus.', 401));
export async function run(fn: () => Promise<unknown>) {
  try { return ok(await fn()); } catch (e) { return fail(e instanceof Error ? e.message : 'Terjadi kesalahan'); }
}
