import { db } from '@/lib/db';
import { fail, run } from '@/lib/api';
import { isAdmin, limited, pinOk } from '@/lib/auth';
export async function POST(req: Request) {
  const { id, pin, damaged, note } = await req.json();
  if (!isAdmin()) {
    if (limited(`return:${req.headers.get('x-forwarded-for') ?? 'local'}`)) return fail('Terlalu banyak percobaan.', 429);
    if (!pinOk(String(pin ?? ''))) return fail('PIN salah.', 401);
  }
  if (damaged && !String(note ?? '').trim()) return fail('Jelaskan kerusakannya.');
  return run(() => db.returnBorrowing(id, !!damaged, note));
}
