import { db } from '@/lib/db';
import { fail, guard, run } from '@/lib/api';
import { importSchema } from '@/lib/schema';
export async function POST(req: Request) {
  const g = guard(); if (g) return g;
  const p = importSchema.safeParse(await req.json());
  if (!p.success) return fail('Data impor tidak valid: ' + p.error.issues[0].message);
  return run(() => db.importItems(p.data));
}
