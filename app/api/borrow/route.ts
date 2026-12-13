import { db } from '@/lib/db';
import { borrowSchema } from '@/lib/schema';
import { fail, run } from '@/lib/api';
import config from '@/lib/cfg';
export async function POST(req: Request) {
  const p = borrowSchema.safeParse(await req.json());
  if (!p.success) return fail(p.error.issues[0].message);
  if (config.borrow.requireSignature && !p.data.signature) return fail('Tanda tangan wajib diisi.');
  return run(async () => ({ id: await db.createBorrowing(p.data) }));
}
