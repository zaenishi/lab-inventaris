import { createHmac, timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import { handleIncoming } from '@/lib/wa';
export const dynamic = 'force-dynamic';

// Verifikasi webhook Meta (WhatsApp Cloud API).
export function GET(req: Request) {
  const u = new URL(req.url);
  if (u.searchParams.get('hub.mode') === 'subscribe' && u.searchParams.get('hub.verify_token') === process.env.WA_VERIFY_TOKEN) return new Response(u.searchParams.get('hub.challenge') ?? '');
  return NextResponse.json({ error: 'Token verifikasi salah.' }, { status: 403 });
}

function validSignature(raw: string, header: string | null) {
  const secret = process.env.WA_APP_SECRET;
  if (!secret || !header) return false;
  const want = 'sha256=' + createHmac('sha256', secret).update(raw).digest('hex');
  const a = Buffer.from(want), b = Buffer.from(header);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Pesan masuk dari Fonnte (JSON atau form) dan Cloud API.
export async function POST(req: Request) {
  const raw = await req.text();
  const key = new URL(req.url).searchParams.get('key');
  const keyOk = !!process.env.WA_WEBHOOK_SECRET && key === process.env.WA_WEBHOOK_SECRET;
  if (!keyOk && !validSignature(raw, req.headers.get('x-hub-signature-256'))) return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });

  let body: Record<string, unknown> = {};
  try { body = JSON.parse(raw); } catch { body = Object.fromEntries(new URLSearchParams(raw)); }

  const jobs: Promise<void>[] = [];
  if (body.object === 'whatsapp_business_account') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const e of (body.entry as any[]) ?? []) for (const c of e.changes ?? []) for (const m of c.value?.messages ?? []) if (m.type === 'text') jobs.push(handleIncoming(String(m.from), String(m.text?.body ?? '')));
  } else if (body.sender) {
    jobs.push(handleIncoming(String(body.sender), String(body.message ?? body.text ?? '')));
  }
  await Promise.allSettled(jobs);
  return NextResponse.json({ ok: true });
}
