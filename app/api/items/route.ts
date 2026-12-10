import { db } from '@/lib/db';
import { fail, guard, run } from '@/lib/api';
import { z } from 'zod';
export const dynamic = 'force-dynamic';
export const GET = () => run(() => db.listItems());
export async function POST(req: Request) {
  const g = guard(); if (g) return g;
  const p = z.object({ name: z.string().trim().min(1), category: z.string().trim().default('Umum'), total: z.number().int().min(0) }).safeParse(await req.json());
  if (!p.success) return fail('Data barang tidak valid.');
  return run(() => db.createItem(p.data));
}
