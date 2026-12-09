import { createClient } from '@supabase/supabase-js';
import config from '@/config';
import type { Repo, ItemStat, Borrowing } from './types';

const sb = () => createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
const mode = (a: (string | null | undefined)[]) => {
  const m = new Map<string, number>();
  a.forEach((x) => x && m.set(x, (m.get(x) || 0) + 1));
  return [...m.entries()].sort((x, y) => y[1] - x[1])[0]?.[0] ?? null;
};
const lateDays = (due: string | null, status: string) =>
  status === 'active' && due ? Math.max(0, Math.floor((Date.now() - new Date(due).getTime()) / 864e5)) : 0;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapB = (r: any): Borrowing => ({ ...r, item_name: r.items?.name ?? '-', late_days: lateDays(r.due_at, r.status) });
const holds = (b: { status: string; borrowed_at: string }) =>
  b.status === 'active' || (b.status === 'pending' && Date.now() - new Date(b.borrowed_at).getTime() < config.borrow.pendingTimeoutMinutes * 60000);
const log = (action: string, detail: string) => sb().from('activity_log').insert({ action, detail });

async function stats(): Promise<ItemStat[]> {
  const c = sb();
  const [i, b, q] = await Promise.all([
    c.from('items').select('*').is('deleted_at', null).order('name'),
    c.from('borrowings').select('item_id,qty,status,kelas,purpose,borrowed_at'),
    c.from('qr_status').select('*'),
  ]);
  if (i.error) throw new Error(i.error.message);
  const bs = b.data ?? [];
  return (i.data ?? []).map((it) => {
    const mine = bs.filter((x) => x.item_id === it.id);
    const done = mine.filter((x) => x.status !== 'pending');
    const borrowed = mine.filter(holds).reduce((s, x) => s + x.qty, 0);
    const trend = Array.from({ length: 7 }, (_, d) =>
      done.filter((x) => Math.floor((Date.now() - new Date(x.borrowed_at).getTime()) / 864e5) === 6 - d).length);
    return {
      id: it.id, name: it.name, category: it.category, total: it.total, borrowed, available: Math.max(0, it.total - borrowed),
      printed: !!q.data?.find((x) => x.item_id === it.id)?.printed, freq: done.length,
      topClass: mode(done.map((x) => x.kelas)), topPurpose: mode(done.map((x) => x.purpose)), trend,
    };
  });
}

export const supabaseRepo: Repo = {
  listItems: stats,
  getItem: async (id) => (await stats()).find((x) => x.id === id) ?? null,
  async createItem(i) {
    const { data, error } = await sb().from('items').insert(i).select('id').single();
    if (error) throw new Error(error.message);
    await sb().from('qr_status').insert({ item_id: data.id });
    await log('item.create', i.name);
  },
  async updateItem(id, i) {
    const { error } = await sb().from('items').update(i).eq('id', id);
    if (error) throw new Error(error.message);
    await log('item.update', id);
  },
  async softDeleteItem(id) {
    await sb().from('items').update({ deleted_at: new Date().toISOString() }).eq('id', id);
    await log('item.delete', id);
  },
  async setPrinted(id, printed) {
    await sb().from('qr_status').upsert({ item_id: id, printed });
  },
  async createBorrowing(b) {
    const it = await supabaseRepo.getItem(b.itemId);
    if (!it) throw new Error('Barang tidak ditemukan.');
    if (b.qty > it.available) throw new Error(`Stok tersisa ${it.available}.`);
    const c = sb();
    const { data: mine } = await c.from('borrowings').select('qty,status,borrowed_at').eq('phone', b.phone);
    const used = (mine ?? []).filter(holds).reduce((s, x) => s + x.qty, 0);
    if (used + b.qty > config.borrow.maxItemsPerUser) throw new Error(`Maksimal ${config.borrow.maxItemsPerUser} barang per orang.`);
    await c.from('borrowers').upsert({ phone: b.phone, name: b.name, kelas: b.kelas });
    const { data, error } = await c.from('borrowings')
      .insert({ item_id: b.itemId, name: b.name, kelas: b.kelas, phone: b.phone, qty: b.qty, purpose: b.purpose, note: b.note, signature: b.signature })
      .select('id').single();
    if (error) throw new Error(error.message);
    return data.id as string;
  },
  async activateBorrowing(id) {
    const due = new Date(Date.now() + config.borrow.maxDays * 864e5).toISOString();
    const { error } = await sb().from('borrowings').update({ status: 'active', borrowed_at: new Date().toISOString(), due_at: due }).eq('id', id).eq('status', 'pending');
    if (error) throw new Error(error.message);
    await log('borrow.active', id);
  },
  async getBorrowing(id) {
    const { data } = await sb().from('borrowings').select('*, items(name)').eq('id', id).maybeSingle();
    return data ? mapB(data) : null;
  },
  async listBorrowings(status) {
    let q = sb().from('borrowings').select('*, items(name)').order('borrowed_at', { ascending: false });
    q = status === 'open' ? q.eq('status', 'active') : q.neq('status', 'pending');
    const { data } = await q;
    return (data ?? []).map(mapB);
  },
  async returnBorrowing(id, damaged, note) {
    const c = sb();
    const { data: b } = await c.from('borrowings').select('item_id,status').eq('id', id).single();
    if (!b || b.status !== 'active') throw new Error('Peminjaman ini tidak aktif.');
    await c.from('borrowings').update({ status: 'returned', returned_at: new Date().toISOString() }).eq('id', id);
    await c.from('returns').insert({ borrowing_id: id, damaged, note });
    if (damaged) await c.from('damage_reports').insert({ borrowing_id: id, item_id: b.item_id, note });
    await log('borrow.return', damaged ? `${id} (rusak)` : id);
  },
};
