import { createClient } from '@supabase/supabase-js';
import config from '@/lib/cfg';
import { dayIndex, lateDaysOf, normPhone, topN } from '../format';
import type { Repo, ItemStat, Borrowing } from './types';

// no-store: supabase-js memakai fetch, dan Next.js bisa menyimpan hasil GET di cache. Itu penyebab data stok/statistik basi.
const sb = () => createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false },
  global: { fetch: (u, i) => fetch(u, { ...i, cache: 'no-store' }) },
});
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapB = (r: any): Borrowing => { const { items, signature: _s, ...rest } = r; return { ...rest, item_name: items?.name ?? '-', late_days: lateDaysOf(r.due_at, r.status) }; };
const holds = (b: { status: string; borrowed_at: string }) =>
  b.status === 'active' || (b.status === 'pending' && Date.now() - new Date(b.borrowed_at).getTime() < config.borrow.pendingTimeoutMinutes * 60000);
const log = async (action: string, detail: string) => { await sb().from('activity_log').insert({ action, detail }); };
const COLS = 'id,item_id,name,kelas,phone,qty,purpose,note,status,borrowed_at,due_at,returned_at';

async function stats(): Promise<ItemStat[]> {
  const c = sb();
  const [i, b, q] = await Promise.all([
    c.from('items').select('*').is('deleted_at', null).order('name'),
    c.from('borrowings').select('item_id,qty,status,kelas,purpose,borrowed_at').limit(20000),
    c.from('qr_status').select('*'),
  ]);
  if (i.error) throw new Error(i.error.message);
  const bs = b.data ?? [];
  const today = dayIndex(Date.now());
  return (i.data ?? []).map((it) => {
    const mine = bs.filter((x) => x.item_id === it.id);
    const done = mine.filter((x) => x.status !== 'pending');
    const borrowed = mine.filter(holds).reduce((s, x) => s + x.qty, 0);
    return {
      id: it.id, name: it.name, category: it.category, total: it.total, borrowed, available: Math.max(0, it.total - borrowed),
      printed: !!q.data?.find((x) => x.item_id === it.id)?.printed, freq: done.length,
      topClass: topN(done.map((x) => x.kelas), 1)[0]?.[0] ?? null, topPurpose: topN(done.map((x) => x.purpose), 1)[0]?.[0] ?? null,
      trend: Array.from({ length: 7 }, (_, d) => done.filter((x) => dayIndex(x.borrowed_at) === today - (6 - d)).length),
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
  async importItems(rows) {
    const c = sb();
    const { data: ex } = await c.from('items').select('id,name');
    const key = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
    const map = new Map((ex ?? []).map((e) => [key(e.name), e.id as string]));
    const fresh: ImportRowDb[] = []; let updated = 0;
    for (const r of rows) {
      const id = map.get(key(r.name));
      if (id) { await c.from('items').update({ category: r.category, total: r.total, deleted_at: null }).eq('id', id); updated++; }
      else if (!fresh.some((f) => key(f.name) === key(r.name))) fresh.push(r);
    }
    if (fresh.length) {
      const { data, error } = await c.from('items').insert(fresh).select('id');
      if (error) throw new Error(error.message);
      await c.from('qr_status').insert((data ?? []).map((d) => ({ item_id: d.id })));
    }
    await log('item.import', `${fresh.length} baru, ${updated} diperbarui`);
    return { added: fresh.length, updated };
  },
  async createBorrowing(b) {
    const c = sb();
    const phone = normPhone(b.phone);
    // Kirim ulang / klik ganda: buang permintaan menunggu milik orang yang sama untuk barang yang sama.
    await c.from('borrowings').delete().eq('phone', phone).eq('item_id', b.itemId).eq('status', 'pending');
    const it = await supabaseRepo.getItem(b.itemId);
    if (!it) throw new Error('Barang tidak ditemukan.');
    if (b.qty > it.available) throw new Error(it.available ? `Stok tersisa ${it.available}.` : 'Stok sedang habis.');
    const { data: mine } = await c.from('borrowings').select('qty,status,borrowed_at').eq('phone', phone);
    const used = (mine ?? []).filter(holds).reduce((s, x) => s + x.qty, 0);
    if (used + b.qty > config.borrow.maxItemsPerUser) throw new Error(`Maksimal ${config.borrow.maxItemsPerUser} barang per orang.`);
    await c.from('borrowers').upsert({ phone, name: b.name, kelas: b.kelas });
    const { data, error } = await c.from('borrowings')
      .insert({ item_id: b.itemId, name: b.name.trim(), kelas: b.kelas.trim(), phone, qty: b.qty, purpose: b.purpose, note: b.note || null, signature: b.signature || null })
      .select('id').single();
    if (error) throw new Error(error.message);
    return data.id as string;
  },
  async activateBorrowing(id) {
    const c = sb();
    const { data: b } = await c.from('borrowings').select('id,item_id,qty,status,borrowed_at,name').eq('id', id).maybeSingle();
    if (!b) throw new Error('Peminjaman tidak ditemukan.');
    if (b.status === 'active') return;
    if (b.status === 'returned') throw new Error('Peminjaman ini sudah selesai.');
    if (!holds(b)) { // waktu tunggu habis, stoknya mungkin sudah diambil orang lain
      const it = await supabaseRepo.getItem(b.item_id);
      if (!it || it.available < b.qty) throw new Error('Waktu habis dan stoknya sudah diambil orang lain. Isi formulirnya lagi.');
    }
    const now = new Date();
    const due = new Date(now.getTime() + config.borrow.maxDays * 864e5).toISOString();
    const { data, error } = await c.from('borrowings').update({ status: 'active', borrowed_at: now.toISOString(), due_at: due }).eq('id', id).eq('status', 'pending').select('id');
    if (error) throw new Error(error.message);
    if (!data?.length) throw new Error('Peminjaman gagal diaktifkan. Coba lagi.');
    await log('borrow.active', `${b.name} (${id})`);
  },
  async getBorrowing(id) {
    const { data } = await sb().from('borrowings').select(`${COLS}, items(name)`).eq('id', id).maybeSingle();
    return data ? mapB(data) : null;
  },
  async listBorrowings(status) {
    let q = sb().from('borrowings').select(`${COLS}, items(name)`).order('borrowed_at', { ascending: false }).limit(5000);
    q = status === 'open' ? q.eq('status', 'active') : status === 'pending' ? q.eq('status', 'pending') : q.neq('status', 'pending');
    const { data } = await q;
    return (data ?? []).map(mapB);
  },
  async listActiveFor(q) {
    let query = sb().from('borrowings').select(`${COLS}, items(name)`).eq('status', 'active');
    if (q.ids?.length) query = query.in('id', q.ids);
    if (q.itemId) query = query.eq('item_id', q.itemId);
    if (q.phone) query = query.eq('phone', q.phone);
    const { data } = await query.limit(50);
    return (data ?? []).map(mapB);
  },
  async returnBorrowing(id, damaged, note, via) {
    const c = sb();
    const { data: b } = await c.from('borrowings').select('item_id,status,name').eq('id', id).single();
    if (!b || b.status !== 'active') throw new Error('Peminjaman ini tidak aktif.');
    const { error } = await c.from('borrowings').update({ status: 'returned', returned_at: new Date().toISOString() }).eq('id', id).eq('status', 'active');
    if (error) throw new Error(error.message);
    await c.from('returns').insert({ borrowing_id: id, damaged, note: note || null });
    if (damaged) await c.from('damage_reports').insert({ borrowing_id: id, item_id: b.item_id, note });
    await log('borrow.return', `${b.name}${damaged ? ' (ada kerusakan)' : ''}${via ? `, otorisasi ${via}` : ''}`);
  },
  async listReturns(limit) {
    const { data } = await sb().from('returns').select('id,borrowing_id,damaged,note,returned_at,borrowings(name,kelas,qty,items(name))').order('returned_at', { ascending: false }).limit(limit);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data ?? []).map((r: any) => ({ id: r.id, borrowing_id: r.borrowing_id, damaged: !!r.damaged, note: r.note, returned_at: r.returned_at, name: r.borrowings?.name ?? '-', kelas: r.borrowings?.kelas ?? '-', qty: r.borrowings?.qty ?? 0, item_name: r.borrowings?.items?.name ?? '-' }));
  },
  async listActivity(limit) {
    const { data } = await sb().from('activity_log').select('*').order('created_at', { ascending: false }).limit(limit);
    return data ?? [];
  },
  async getSetting<T>(key: string) {
    const { data } = await sb().from('settings').select('value').eq('key', key).maybeSingle();
    return (data?.value as T) ?? null;
  },
  async setSetting(key, value) {
    const { error } = await sb().from('settings').upsert({ key, value });
    if (error) throw new Error(error.message);
    await log('settings.update', key);
  },
  async getBot() {
    const c = sb();
    const [s, m] = await Promise.all([c.from('bot_sessions').select('*').eq('id', 'main').maybeSingle(), c.from('bot_messages').select('*').order('created_at', { ascending: false }).limit(150)]);
    return { session: s.data ?? null, messages: m.data ?? [] };
  },
  async botRequestPairing(phone) {
    const { error } = await sb().from('bot_sessions').upsert({ id: 'main', phone, pairing_request: phone, pairing_code: null, status: 'requesting', updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
  },
  async botDisconnect() {
    await sb().from('bot_sessions').upsert({ id: 'main', status: 'disconnect_request', updated_at: new Date().toISOString() });
  },
  async botLog(m) {
    await sb().from('bot_messages').insert({ phone: m.phone, body: m.body, kind: m.kind, borrowing_id: m.borrowingId ?? null, direction: m.direction, status: m.status });
  },
  async botSent(borrowingId, kind) {
    const { data } = await sb().from('bot_messages').select('id').eq('borrowing_id', borrowingId).eq('kind', kind).in('status', ['queued', 'sent']).limit(1);
    return !!data?.length;
  },
  async botReplyTarget(phone) {
    const c = sb();
    const { data: last } = await c.from('bot_messages').select('borrowing_id').eq('phone', phone).eq('direction', 'out').like('kind', 'rule:%').not('borrowing_id', 'is', null).order('created_at', { ascending: false }).limit(1);
    if (last?.[0]) {
      const { data: one } = await c.from('borrowings').select('id,name').eq('id', last[0].borrowing_id).eq('status', 'active').maybeSingle();
      if (one) return { id: one.id as string, name: one.name as string };
    }
    const { data: alt } = await c.from('borrowings').select('id,name').eq('phone', phone).eq('status', 'active').order('due_at').limit(1);
    return alt?.[0] ? { id: alt[0].id as string, name: alt[0].name as string } : null;
  },
  async botQueue(phone, body, kind, borrowingId) {
    const { error } = await sb().from('bot_messages').insert({ phone: normPhone(phone), body, kind, borrowing_id: borrowingId ?? null, direction: 'out', status: 'queued' });
    if (error) throw new Error(error.message);
  },
};
type ImportRowDb = { name: string; category: string; total: number };
