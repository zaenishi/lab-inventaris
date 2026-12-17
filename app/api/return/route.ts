import { db } from '@/lib/db';
import { fail, run } from '@/lib/api';
import config from '@/lib/cfg';
import { isAdmin, limited, pinOk } from '@/lib/auth';
import { plausible } from '@/lib/luma';

export async function POST(req: Request) {
  const { id, pin, damaged, note, method, evidence } = await req.json();
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  let via: string | undefined;
  if (!isAdmin()) {
    if (method === 'camera') {
      if (!config.returnAuth.camera) return fail('Otorisasi kamera sedang dimatikan. Pakai PIN.', 403);
      if (limited(`cam:${ip}`, 12)) return fail('Terlalu banyak percobaan. Tunggu beberapa menit.', 429);
      if (!plausible(evidence)) return fail('Otorisasi kamera tidak valid. Ulangi, atau pakai PIN.', 400);
      via = 'kamera';
    } else {
      if (limited(`return:${ip}`)) return fail('Terlalu banyak percobaan.', 429);
      if (!pinOk(String(pin ?? ''))) return fail('PIN salah.', 401);
      via = 'PIN';
    }
  }
  if (damaged && !String(note ?? '').trim()) return fail('Tulis kerusakannya.');
  return run(() => db.returnBorrowing(id, !!damaged, note, via));
}
