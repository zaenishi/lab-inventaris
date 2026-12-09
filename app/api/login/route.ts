import { NextRequest, NextResponse } from 'next/server';
import { COOKIE_NAME, limited, pinOk, token } from '@/lib/auth';
export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (limited(`login:${ip}`)) return NextResponse.json({ error: 'Terlalu banyak percobaan. Tunggu 10 menit.' }, { status: 429 });
  const { pin } = await req.json();
  if (!pinOk(String(pin ?? ''))) return NextResponse.json({ error: 'PIN salah.' }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, token(), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 12 });
  return res;
}
