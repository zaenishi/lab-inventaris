import { db } from '@/lib/db';
import { fail, run } from '@/lib/api';
import { limited } from '@/lib/auth';
import { normPhone } from '@/lib/format';
export const dynamic = 'force-dynamic';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Dipakai halaman pindai: apakah barang ini sedang dipinjam oleh perangkat ini (lewat id slip) atau oleh nomor tertentu.
export async function POST(req: Request) {
  if (limited(`mine:${req.headers.get('x-forwarded-for') ?? 'local'}`, 40)) return fail('Terlalu banyak percobaan. Tunggu sebentar.', 429);
  const b = await req.json().catch(() => ({}));
  const ids = Array.isArray(b.ids) ? b.ids.filter((x: unknown): x is string => typeof x === 'string' && UUID.test(x)).slice(0, 20) : [];
  const itemId = typeof b.itemId === 'string' && UUID.test(b.itemId) ? b.itemId : undefined;
  const phone = typeof b.phone === 'string' && /^(\+62|62|0)8\d{7,12}$/.test(b.phone) ? normPhone(b.phone) : undefined;
  if (!ids.length && !(itemId && phone)) return fail('Isi nomor WhatsApp yang dipakai saat meminjam.');
  return run(async () => (await db.listActiveFor({ ids: ids.length ? ids : undefined, itemId, phone })).map((x) => ({
    id: x.id, itemId: x.item_id, itemName: x.item_name, qty: x.qty, dueAt: x.due_at, lateDays: x.late_days, who: x.name.split(' ')[0],
  })));
}
