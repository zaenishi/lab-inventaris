'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { BotMessage, BotSession } from '@/lib/db/types';
import { fmtTime } from '@/lib/format';
import { toast } from '@/lib/store';

type Rule = { id: string; label: string; offset: number; enabled: boolean; template: string };
type Settings = { enabled: boolean; provider: 'fonnte' | 'cloud' | 'baileys'; target: 'borrower' | 'admin' | 'both'; adminPhone: string; rules: Rule[] };
type Env = { fonnte: boolean; cloud: boolean; webhookSecret: boolean; cronSecret: boolean };
const VARS = ['{nama}', '{kelas}', '{barang}', '{jumlah}', '{hari}', '{tenggat}', '{lab}'];
const PROVIDERS: [Settings['provider'], string, string][] = [
  ['fonnte', 'Fonnte', 'Layanan pesan WhatsApp lewat HTTP. Jalan penuh di Vercel, tanpa server tambahan.'],
  ['cloud', 'WhatsApp Cloud API', 'API resmi Meta. Jalan di Vercel, pesan pertama harus memakai template yang disetujui.'],
  ['baileys', 'Worker sendiri', 'Nomor WhatsApp biasa lewat pairing code. Butuh server yang menyala terus di luar Vercel.'],
];
const STATUS: Record<string, string> = { disconnected: 'Belum tersambung', requesting: 'Meminta kode', waiting_pair: 'Menunggu kode dimasukkan', connecting: 'Menyambung', connected: 'Tersambung', disconnect_request: 'Memutuskan' };

export default function BotPanel() {
  const [session, setSession] = useState<BotSession | null>(null); const [msgs, setMsgs] = useState<BotMessage[]>([]); const [env, setEnv] = useState<Env | null>(null);
  const [st, setSt] = useState<Settings | null>(null); const loaded = useRef(false);
  const [phone, setPhone] = useState(''); const [tab, setTab] = useState<'out' | 'in' | 'wait'>('out');
  const [test, setTest] = useState({ phone: '', body: 'Tes pesan dari lab.' }); const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch('/api/bot', { cache: 'no-store' }).catch(() => null);
    if (!r?.ok) return;
    const j = await r.json(); setSession(j.session); setMsgs(j.messages); setEnv(j.env);
    if (!loaded.current) { loaded.current = true; setSt(j.settings); }
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 4000); return () => clearInterval(t); }, [load]);

  const post = async (body: object, ok: string) => {
    setBusy(true);
    const r = await fetch('/api/bot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    setBusy(false);
    if (!r?.ok) { toast(r ? (await r.json()).error : 'Koneksi terputus', 'err'); return null; }
    const j = await r.json().catch(() => ({})); toast(typeof j.message === 'string' ? j.message : ok); load(); return j;
  };
  const upd = (p: Partial<Settings>) => st && setSt({ ...st, ...p });
  const updRule = (id: string, p: Partial<Rule>) => st && setSt({ ...st, rules: st.rules.map((r) => (r.id === id ? { ...r, ...p } : r)) });

  const status = session?.status ?? 'disconnected';
  const inbox = tab === 'out' ? msgs.filter((m) => m.direction === 'out') : tab === 'in' ? msgs.filter((m) => m.direction === 'in')
    : msgs.filter((m) => m.direction === 'out' && m.kind?.startsWith('rule:') && m.status === 'sent' && !msgs.some((x) => x.direction === 'in' && x.phone === m.phone && x.created_at > m.created_at));
  const code = session?.pairing_code ? session.pairing_code.replace(/(.{4})(.+)/, '$1-$2') : null;
  const prov = st?.provider ?? 'fonnte';
  const ready = prov === 'fonnte' ? env?.fonnte : prov === 'cloud' ? env?.cloud : status === 'connected';
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className="space-y-5">
      {st && (
        <section className="card space-y-4 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-lg font-bold">Cara kirim pesan</h2>
            <span className={`chip ${ready ? 'border-good text-good' : 'border-warn text-warn'}`}>{ready ? 'Siap dipakai' : prov === 'baileys' ? STATUS[status] : 'Token belum terpasang'}</span></div>
          <div className="grid gap-2 md:grid-cols-3" role="radiogroup" aria-label="Cara kirim pesan">
            {PROVIDERS.map(([k, l, d]) => (
              <button key={k} role="radio" aria-checked={prov === k} onClick={() => upd({ provider: k })} className={`rounded-card border-[1.5px] p-3 text-left transition-colors ${prov === k ? 'border-ink bg-ink text-paper' : 'border-edge/40 hover:bg-ink/5'}`}>
                <b className="block font-display">{l}</b><span className={`mt-1 block text-sm ${prov === k ? 'text-paper/80' : 'text-soft'}`}>{d}</span></button>))}
          </div>
          {prov === 'fonnte' && <ul className="list-disc space-y-1 pl-5 text-sm text-soft"><li>Sambungkan nomor di fonnte.com, salin token ke environment variable <code className="num">FONNTE_TOKEN</code>.</li><li>Alamat webhook untuk balasan YA/TIDAK: <code className="num break-all text-ink">{origin}/api/wa/webhook?key=NILAI_WA_WEBHOOK_SECRET</code></li><li>Pengingat harian berjalan lewat Vercel Cron {env?.cronSecret ? '(CRON_SECRET terpasang)' : '(CRON_SECRET belum dipasang)'}.</li></ul>}
          {prov === 'cloud' && <ul className="list-disc space-y-1 pl-5 text-sm text-soft"><li>Pasang <code className="num">WA_CLOUD_TOKEN</code> dan <code className="num">WA_CLOUD_PHONE_ID</code>. Untuk pesan di luar jendela 24 jam, pasang juga <code className="num">WA_CLOUD_TEMPLATE</code> (template dengan satu variabel isi pesan).</li><li>Callback URL di dashboard Meta: <code className="num break-all text-ink">{origin}/api/wa/webhook</code> dengan Verify Token sama seperti <code className="num">WA_VERIFY_TOKEN</code>.</li></ul>}
          {prov === 'baileys' && (
            <div className="space-y-3">
              {status === 'connected' ? (
                <div className="flex flex-wrap items-center justify-between gap-3"><p>Nomor bot: <b className="num">{session?.phone}</b></p><button className="btn-ghost" disabled={busy} onClick={() => post({ action: 'disconnect' }, 'Memutuskan sambungan')}>Putuskan</button></div>
              ) : (
                <form className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); post({ action: 'connect', phone }, 'Meminta kode pairing'); }}>
                  <div><label className="label" htmlFor="bp">Nomor WhatsApp untuk bot</label><input id="bp" type="tel" inputMode="tel" className="field" placeholder="081234567890" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
                  <button className="btn-primary" disabled={busy || !phone}>Minta kode pairing</button>
                </form>
              )}
              {code && status !== 'connected' && (
                <div className="rounded-card border-[1.5px] border-dashed border-edge p-4 text-center">
                  <p className="text-sm text-soft">Di WhatsApp: Perangkat tertaut, Tautkan perangkat, Tautkan dengan nomor telepon. Masukkan kode ini.</p>
                  <p className="num my-2 select-all text-4xl font-bold tracking-widest sm:text-5xl">{code}</p>
                  <button className="btn-ghost !min-h-[40px]" onClick={() => { navigator.clipboard?.writeText(code.replace('-', '')); toast('Kode disalin'); }}>Salin kode</button>
                </div>)}
              <p className="text-sm text-soft">Worker ada di folder <code className="num">bot/</code> dan harus berjalan di server sendiri.</p>
            </div>
          )}
        </section>
      )}

      {st && (
        <section className="card space-y-4 p-4">
          <h2 className="font-display text-lg font-bold">Pengingat otomatis</h2>
          <label className="flex min-h-[44px] items-center gap-3 font-medium"><input type="checkbox" className="h-5 w-5 accent-[rgb(var(--accent))]" checked={st.enabled} onChange={(e) => upd({ enabled: e.target.checked })} />Aktifkan pengingat</label>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label" htmlFor="tg">Kirim ke</label><select id="tg" className="field" value={st.target} onChange={(e) => upd({ target: e.target.value as Settings['target'] })}><option value="borrower">Peminjam</option><option value="admin">Pengurus</option><option value="both">Keduanya</option></select></div>
            <div><label className="label" htmlFor="ap">Nomor pengurus</label><input id="ap" type="tel" className="field" placeholder="081234567890" value={st.adminPhone} onChange={(e) => upd({ adminPhone: e.target.value })} /></div>
          </div>
          <p className="text-sm text-soft">Variabel pesan: {VARS.map((v) => <code key={v} className="num mr-1.5 rounded bg-ink/10 px-1">{v}</code>)}. Selisih hari dihitung dari tenggat: -1 berarti H-1, 1 berarti H+1.</p>
          <ul className="space-y-3">{st.rules.map((r) => (
            <li key={r.id} className="rounded-card border-[1.5px] border-edge/40 p-3">
              <div className="grid gap-2 sm:grid-cols-[1fr_7rem_auto_auto] sm:items-center">
                <input className="field" aria-label="Nama aturan" value={r.label} onChange={(e) => updRule(r.id, { label: e.target.value })} />
                <input className="field" type="number" aria-label="Selisih hari" value={r.offset} onChange={(e) => updRule(r.id, { offset: Number(e.target.value) })} />
                <label className="flex min-h-[44px] items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-5 w-5 accent-[rgb(var(--accent))]" checked={r.enabled} onChange={(e) => updRule(r.id, { enabled: e.target.checked })} />Aktif</label>
                <button className="btn-ghost !min-h-[40px]" onClick={() => setSt({ ...st, rules: st.rules.filter((x) => x.id !== r.id) })}>Hapus</button>
              </div>
              <textarea className="field mt-2" rows={3} aria-label="Isi pesan" value={r.template} onChange={(e) => updRule(r.id, { template: e.target.value })} />
            </li>))}</ul>
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={() => setSt({ ...st, rules: [...st.rules, { id: `r${Date.now()}`, label: 'Pengingat baru', offset: 0, enabled: true, template: 'Halo {nama}, hari ini tenggat pengembalian {barang}.' }] })}>Tambah aturan</button>
            <button className="btn-primary" disabled={busy} onClick={() => post({ action: 'save', settings: st }, 'Pengaturan bot disimpan')}>Simpan</button>
            {prov !== 'baileys' && <button className="btn-ghost" disabled={busy || !ready} onClick={() => post({ action: 'run' }, 'Pengingat dijalankan')}>Jalankan sekarang</button>}
          </div>
        </section>
      )}

      <section className="card space-y-3 p-4">
        <h2 className="font-display text-lg font-bold">Kirim pesan tes</h2>
        <form className="grid gap-3 sm:grid-cols-[12rem_1fr_auto]" onSubmit={(e) => { e.preventDefault(); post({ action: 'test', ...test }, 'Pesan dikirim'); }}>
          <input className="field" type="tel" placeholder="Nomor tujuan" aria-label="Nomor tujuan" value={test.phone} onChange={(e) => setTest({ ...test, phone: e.target.value })} />
          <input className="field" aria-label="Isi pesan" value={test.body} onChange={(e) => setTest({ ...test, body: e.target.value })} />
          <button className="btn-ghost" disabled={busy || !ready}>Kirim</button>
        </form>
      </section>

      <section className="card space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-lg font-bold">Kotak pesan</h2>
          <div className="flex gap-1.5" role="group" aria-label="Filter pesan">{([['out', 'Terkirim'], ['in', 'Masuk'], ['wait', 'Belum dibalas']] as const).map(([k, l]) => <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={`chip min-h-[36px] px-3 ${tab === k ? 'border-ink bg-ink text-paper' : 'hover:bg-ink/10'}`}>{l}</button>)}</div></div>
        {inbox.length === 0 ? <p className="text-sm text-soft">Belum ada pesan.</p> : (
          <ul className="max-h-[28rem] space-y-2 overflow-y-auto" data-lenis-prevent>{inbox.map((m) => (
            <li key={m.id} className={`max-w-[92%] rounded-card border-[1.5px] border-edge/40 p-3 text-sm ${m.direction === 'out' ? 'ml-auto bg-accent/10' : 'bg-panel'}`}>
              <p className="break-words">{m.body}</p><p className="num mt-1 text-xs text-soft">{m.phone}, {fmtTime(m.created_at)}{m.status === 'queued' ? ', antre' : m.status === 'failed' ? ', gagal' : ''}</p></li>))}</ul>
        )}
      </section>
    </div>
  );
}
