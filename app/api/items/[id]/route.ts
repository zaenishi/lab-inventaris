import { db } from '@/lib/db';
import { guard, run } from '@/lib/api';
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const g = guard(); if (g) return g;
  const b = await req.json();
  if ('printed' in b) return run(() => db.setPrinted(params.id, !!b.printed));
  return run(() => db.updateItem(params.id, { name: b.name, category: b.category, total: b.total }));
}
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const g = guard(); if (g) return g;
  return run(() => db.softDeleteItem(params.id));
}
