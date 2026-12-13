'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from '@/lib/store';
export default function BrandingForm({ initial }: { initial: { labName: string; tagline: string; logo: string } }) {
  const r = useRouter(); const [v, setV] = useState(initial); const [busy, setBusy] = useState(false);
  const pick = (f: File) => {
    if (f.size > 250_000) return toast('Logo maksimal 250 KB.', 'err');
    const fr = new FileReader(); fr.onload = () => setV((x) => ({ ...x, logo: String(fr.result) })); fr.readAsDataURL(f);
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const res = await fetch('/api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: 'branding', value: v }) }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return toast(res ? (await res.json()).error : 'Koneksi bermasalah', 'err');
    toast('Branding disimpan'); r.refresh();
  };
  return (
    <form onSubmit={save} className="card space-y-3 p-4">
      <h2 className="text-lg font-bold">Branding</h2>
      <div><label className="label" htmlFor="ln">Nama lab</label><input id="ln" className="field" value={v.labName} onChange={(e) => setV({ ...v, labName: e.target.value })} /></div>
      <div><label className="label" htmlFor="tl">Tagline</label><input id="tl" className="field" value={v.tagline} onChange={(e) => setV({ ...v, tagline: e.target.value })} /></div>
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={v.logo} alt="Logo saat ini" className="h-14 w-14 rounded-xl border-2 border-edge/40 bg-white object-contain p-1" />
        <div className="min-w-0 flex-1"><label className="label" htmlFor="lg">Logo (PNG, SVG, maks 250 KB)</label><input id="lg" type="file" accept="image/*" className="field !py-2" onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} /></div>
      </div>
      <button className="btn-primary" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan branding'}</button>
    </form>
  );
}
