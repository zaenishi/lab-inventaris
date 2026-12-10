'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { BotMessage, BotSession } from '@/lib/db/types';
import { fmtTime } from '@/lib/format';
import { toast } from '@/lib/store';

type Rule = { id: string; label: string; offset: number; enabled: boolean; template: string };
type Settings = { enabled: boolean; target: 'borrower' | 'admin' | 'both'; adminPhone: string; rules: Rule[] };
const STATUS: Record<string, [string, string]> = {
  disconnected: ['Belum tersambung', 'bg-panel'], requesting: ['Meminta kode...', 'bg-bark/20'], waiting_pair: ['Menunggu kode dimasukkan', 'bg-lime text-onlime'],
  connecting: ['Menyambung...', 'bg-bark/20'], connected: ['Tersambung', 'bg-leaf text-onleaf'], disconnect_request: ['Memutuskan...', 'bg-bark/20'],
};
const VARS = ['{nama}', '{kelas}', '{barang}', '{jumlah}', '{hari}', '{tenggat}', '{lab}'];

export default function BotPanel() {
  const [session, setSession] = useState<BotSession | null>(null); const [msgs, setMsgs] = useState<BotMessage[]>([]);
  const [st, setSt] = useState<Settings | null>(null); const loaded = useRef(false);
  const [phone, setPhone] = useState(''); const [tab, setTab] = useState<'out' | 'in' | 'wait'>('out');
  const [test, setTest] = useState({ phone: '', body: 'Tes dari bot lab.' }); const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch('/api/bot', { cache: 'no-store' }).catch(() => null);
    if (!r?.ok) return;
    const j = await r.json(); setSession(j.session); setMsgs(j.messages);
    if (!loaded.current) { loaded.current = true; setSt(j.settings); }
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 3000); return () => clearInterval(t); }, [load]);

  const post = async (body: object, ok: string) => {
    setBusy(true);
    const r = await fetch('/api/bot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    setBusy(false);
    if (!r?.ok) return toast(r ? (await r.json()).error : 'Koneksi bermasalah', 'err');
    toast(ok); load();
  };
  const upd = (p: Partial<Settings>) => st && setSt({ ...st, ...p });
  const updRule = (id: string, p: Partial<Rule>) => st && setSt({ ...st, rules: st.rules.map((r) => (r.id === id ? { ...r, ...p } : r)) });

  const status = session?.status ?? 'disconnected';
  const [label, tone] = STATUS[status] ?? STATUS.disconnected;
  const inbox = tab === 'out' ? msgs.filter((m) => m.direction === 'out') : tab === 'in' ? msgs.filter((m) => m.direction === 'in')
    : msgs.filter((m) => m.direction === 'out' && m.kind?.startsWith('rule:') && m.status === 'sent' && !msgs.some((x) => x.direction === 'in' && x.phone === m.phone && x.created_at > m.created_at));
  const code = session?.pairing_code ? session.pairing_code.replace(/(.{4})(.+)/, '$1-$2') : null;

  return (
    <div className="space-y-5">
      <section className="card space-y-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">Koneksi WhatsApp</h2><span className={`chip ${tone}`}>{label}</span></div>
        {status === 'connected' ? (
          <div className="flex flex-wrap items-center justify-between gap-3"><p>Nomor bot: <b>{session?.phone}</b></p><button className="btn-ghost" disabled={busy} onClick={() => post({ action: 'disconnect' }, 'Memutuskan sambungan')}>Putuskan</button></div>
        ) : (
          <form className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); post({ action: 'connect', phone }, 'Meminta kode pairing'); }}>
            <div><label className="label" htmlFor="bp">Nomor WhatsApp untuk bot</label><input id="bp" type="tel" inputMode="tel" className="field" placeholder="081234567890" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
            <button className="btn-lime" disabled={busy || !phone}>Minta kode pairing</button>
          </form>
        )}
        {code && status !== 'connected' && (
          <div className="rounded-xl border-2 border-dashed border-edge p-4 text-center">
            <p className="text-sm text-soft">Buka WhatsApp, Perangkat tertaut, Tautkan perangkat, Tautkan dengan nomor telepon, lalu masukkan kode:</p>
            <p className="my-2 select-all font-display text-4xl font-extrabold tracking-widest sm:text-5xl">{code}</p>
            <button className="btn-ghost !min-h-[40px]" onClick={() => { navigator.clipboard?.writeText(code.replace('-', '')); toast('Kode disalin'); }}>Salin kode</button>
          </div>
        )}
        {status === 'disconnected' && <p className="text-sm text-soft">Layanan bot harus berjalan di server terpisah. Panduan ada di DEPLOYMENT.md bagian Bot WhatsApp.</p>}
      </section>

      {st && (
        <section className="card space-y-4 p-4">
          <h2 className="text-lg font-bold">Pengingat otomatis</h2>
          <label className="flex min-h-[44px] items-center gap-3 font-semibold"><input type="checkbox" className="h-6 w-6 accent-[rgb(var(--leaf))]" checked={st.enabled} onChange={(e) => upd({ enabled: e.target.checked })} />Aktifkan pengingat</label>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label" htmlFor="tg">Kirim ke</label><select id="tg" className="field" value={st.target} onChange={(e) => upd({ target: e.target.value as Settings['target'] })}><option value="borrower">Peminjam</option><option value="admin">Pengurus</option><option value="both">Keduanya</option></select></div>
            <div><label className="label" htmlFor="ap">Nomor pengurus</label><input id="ap" type="tel" className="field" placeholder="081234567890" value={st.adminPhone} onChange={(e) => upd({ adminPhone: e.target.value })} /></div>
          </div>
          <p className="text-sm text-soft">Variabel: {VARS.map((v) => <code key={v} className="mr-1.5 rounded bg-edge/10 px-1">{v}</code>)}. Offset adalah selisih hari dari tenggat: -1 berarti H-1, 1 berarti H+1.</p>
          <ul className="space-y-3">{st.rules.map((r) => (
            <li key={r.id} className="rounded-xl border-2 border-edge/40 p-3">
              <div className="grid gap-2 sm:grid-cols-[1fr_7rem_auto_auto] sm:items-center">
                <input className="field" aria-label="Nama aturan" value={r.label} onChange={(e) => updRule(r.id, { label: e.target.value })} />
                <input className="field" type="number" aria-label="Offset hari" value={r.offset} onChange={(e) => updRule(r.id, { offset: Number(e.target.value) })} />
                <label className="flex min-h-[44px] items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-5 w-5 accent-[rgb(var(--leaf))]" checked={r.enabled} onChange={(e) => updRule(r.id, { enabled: e.target.checked })} />Aktif</label>
                <button className="btn-ghost !min-h-[40px]" onClick={() => setSt({ ...st, rules: st.rules.filter((x) => x.id !== r.id) })}>Hapus</button>
              </div>
              <textarea className="field mt-2" rows={3} aria-label="Template pesan" value={r.template} onChange={(e) => updRule(r.id, { template: e.target.value })} />
            </li>))}</ul>
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={() => setSt({ ...st, rules: [...st.rules, { id: `r${Date.now()}`, label: 'Pengingat baru', offset: 0, enabled: true, template: 'Halo {nama}, hari ini tenggat pengembalian {barang}.' }] })}>Tambah aturan</button>
            <button className="btn-lime" disabled={busy} onClick={() => post({ action: 'save', settings: st }, 'Pengaturan bot disimpan')}>Simpan pengaturan</button>
          </div>
        </section>
      )}

      <section className="card space-y-3 p-4">
        <h2 className="text-lg font-bold">Kirim pesan tes</h2>
        <form className="grid gap-3 sm:grid-cols-[12rem_1fr_auto]" onSubmit={(e) => { e.preventDefault(); post({ action: 'test', ...test }, 'Pesan masuk antrean'); }}>
          <input className="field" type="tel" placeholder="Nomor tujuan" aria-label="Nomor tujuan" value={test.phone} onChange={(e) => setTest({ ...test, phone: e.target.value })} />
          <input className="field" aria-label="Isi pesan" value={test.body} onChange={(e) => setTest({ ...test, body: e.target.value })} />
          <button className="btn-ghost" disabled={busy || status !== 'connected'}>Kirim</button>
        </form>
      </section>

      <section className="card space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">Kotak pesan</h2>
          <div className="flex gap-1.5" role="group" aria-label="Filter pesan">{([['out', 'Terkirim'], ['in', 'Masuk'], ['wait', 'Belum dibalas']] as const).map(([k, l]) => <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={`chip min-h-[36px] px-3 ${tab === k ? 'bg-leaf text-onleaf' : ''}`}>{l}</button>)}</div></div>
        {inbox.length === 0 ? <p className="text-sm text-soft">Belum ada pesan.</p> : (
          <ul className="max-h-[28rem] space-y-2 overflow-y-auto">{inbox.map((m) => (
            <li key={m.id} className={`max-w-[92%] rounded-2xl border-2 border-edge/40 p-3 text-sm ${m.direction === 'out' ? 'ml-auto bg-lime/30' : 'bg-panel'}`}>
              <p className="break-words">{m.body}</p><p className="mt-1 text-xs text-soft">{m.phone}, {fmtTime(m.created_at)}{m.status === 'queued' ? ', dalam antrean' : m.status === 'failed' ? ', gagal terkirim' : ''}</p></li>))}</ul>
        )}
      </section>
    </div>
  );
}
