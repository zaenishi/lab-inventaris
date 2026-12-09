import { db } from '@/lib/db';
import { guard, run } from '@/lib/api';
import { z } from 'zod';
export const dynamic = 'force-dynamic';
export const GET = () => run(() => db.listItems());
export async function POST(req: Request) {
  const g = guard(); if (g) return g;
  const body = z.object({ name: z.string().min(1), category: z.string().default('Umum'), total: z.number().int().min(0) }).parse(await req.json());
  return run(() => db.createItem(body));
}
