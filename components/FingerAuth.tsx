'use client';
import { useEffect, useRef, useState } from 'react';
import { calm, gsap } from '@/lib/gsap';
import { CoverDetector, frameStats, type CoverStatus, type Evidence } from '@/lib/luma';
import Icon from './Icon';

type Phase = 'idle' | 'starting' | 'live' | 'denied' | 'error';
const RING = 2 * Math.PI * 52;

// Otorisasi pengurus: tutup lensa kamera dengan jari. Kecerahan frame dibaca lewat Canvas; lensa dianggap tertutup bila gelap dan rata terus selama sekitar 1 detik.
export default function FingerAuth({ onAuthorized, onFallback, busy = false }: { onAuthorized: (e: Evidence) => void; onFallback: () => void; busy?: boolean }) {
  const video = useRef<HTMLVideoElement>(null); const canvas = useRef<HTMLCanvasElement>(null); const ringBox = useRef<HTMLDivElement>(null);
  const stream = useRef<MediaStream | null>(null); const det = useRef(new CoverDetector()); const tick = useRef<ReturnType<typeof setInterval>>(); const fired = useRef(false);
  const [phase, setPhase] = useState<Phase>('idle'); const [st, setSt] = useState<CoverStatus>({ state: 'calibrating', progress: 0, level: 0 }); const [msg, setMsg] = useState('');

  const stop = () => { clearInterval(tick.current); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; };
  useEffect(() => stop, []);

  const start = async () => {
    setPhase('starting'); setMsg(''); fired.current = false; det.current = new CoverDetector();
    if (!navigator.mediaDevices?.getUserMedia) { setPhase('error'); setMsg('Peramban ini tidak bisa membuka kamera. Halaman harus dibuka lewat https.'); return; }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 320 }, height: { ideal: 240 } }, audio: false });
      const v = video.current!; v.srcObject = stream.current; await v.play();
      setPhase('live');
      tick.current = setInterval(() => {
        const c = canvas.current, vv = video.current; if (!c || !vv || vv.readyState < 2 || fired.current) return;
        const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(vv, 0, 0, c.width, c.height);
        const { mean, sd } = frameStats(g.getImageData(0, 0, c.width, c.height).data);
        const s = det.current.push(performance.now(), mean, sd); setSt(s);
        if (s.state === 'covered' && s.evidence && !fired.current) { fired.current = true; clearInterval(tick.current); const ev = s.evidence; setTimeout(() => onAuthorized(ev), 450); }
      }, 80);
    } catch (e) {
      const name = (e as { name?: string }).name;
      setPhase(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'error');
      setMsg(name === 'NotAllowedError' ? 'Izin kamera ditolak. Izinkan kamera di pengaturan peramban, lalu coba lagi.' : name === 'NotFoundError' ? 'Perangkat ini tidak punya kamera.' : 'Kamera tidak bisa dibuka.');
    }
  };

  // Cincin berdenyut saat menunggu, melompat saat terverifikasi.
  useEffect(() => {
    if (calm() || !ringBox.current) return;
    if (st.state === 'ready') { const t = gsap.to(ringBox.current, { scale: 1.05, duration: 0.8, yoyo: true, repeat: -1, ease: 'sine.inOut' }); return () => { t.kill(); gsap.set(ringBox.current, { scale: 1 }); }; }
    if (st.state === 'covered') gsap.fromTo(ringBox.current, { scale: 1 }, { scale: 1.2, duration: 0.22, yoyo: true, repeat: 1, ease: 'power2.out' });
  }, [st.state]);

  const live = phase === 'live';
  const title = !live ? 'Tutup lensa dengan jari' : st.state === 'calibrating' ? 'Menyiapkan kamera...' : st.state === 'dark-room' ? 'Terlalu gelap' : st.state === 'covering' ? 'Tahan jarinya...' : st.state === 'covered' ? 'Terverifikasi' : 'Tutup lensa dengan jari';
  const hint = !live ? 'Pengurus menempelkan jari atau jempol sampai menutup lensa kamera belakang selama satu detik, seperti memindai sidik jari.'
    : st.state === 'calibrating' ? 'Biarkan lensa terbuka sebentar sambil kamera menyesuaikan cahaya.'
    : st.state === 'dark-room' ? 'Ruangan terlalu gelap atau lensa sudah tertutup. Buka lensa atau pindah ke tempat lebih terang, lalu tekan Hitung ulang.' : st.state === 'covered' ? 'Pengembalian sedang diproses.' : 'Kotak kecil di bawah menunjukkan apa yang dilihat kamera. Saat lensa tertutup, gambarnya menjadi hitam.';
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div ref={ringBox} className="relative grid h-32 w-32 shrink-0 place-items-center">
          <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgb(var(--edge) / .2)" strokeWidth="6" />
            <circle cx="60" cy="60" r="52" fill="none" stroke={st.state === 'covered' ? 'rgb(var(--good))' : 'rgb(var(--accent))'} strokeWidth="6" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING * (1 - st.progress)} style={{ transition: 'stroke-dashoffset 90ms linear' }} />
          </svg>
          <span className={st.state === 'covered' ? 'text-good' : 'text-ink'}><Icon n={st.state === 'covered' ? 'check' : 'finger'} size={44} /></span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-xl font-bold leading-tight" aria-live="polite">{title}</h3>
          <p className="mt-1 text-sm text-soft">{hint}</p>
        </div>
      </div>
      <div className={`flex items-center gap-3 ${phase === 'starting' || live ? '' : 'hidden'}`}>
        <video ref={video} muted playsInline className="h-16 w-24 shrink-0 rounded-md border-[1.5px] border-edge bg-ink object-cover" aria-label="Pratinjau kamera" />
        <div className="min-w-0 flex-1"><div className="mb-1 flex justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-soft"><span>Cahaya lensa</span><span>{Math.round(st.level)}</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-edge/20"><div className="h-full rounded-full bg-ink transition-[width] duration-100" style={{ width: `${Math.min(100, (st.level / 255) * 100)}%` }} /></div></div>
      </div>
      <canvas ref={canvas} width={24} height={24} className="hidden" />
      {msg && <p className="err" role="alert">{msg}</p>}
      <div className="flex flex-wrap gap-2">
        {!live && <button type="button" className="btn-primary flex-1 sm:flex-none" onClick={start} disabled={phase === 'starting' || busy}><Icon n={phase === 'starting' ? 'spin' : 'camera'} size={18} />{phase === 'starting' ? 'Membuka kamera...' : phase === 'idle' ? 'Aktifkan kamera' : 'Coba lagi'}</button>}
        {live && st.state === 'dark-room' && <button type="button" className="btn-ghost" onClick={() => { det.current.reset(); setSt({ state: 'calibrating', progress: 0, level: 0 }); }}>Hitung ulang</button>}
        <button type="button" className="btn-ghost" onClick={() => { stop(); setPhase('idle'); onFallback(); }}>Pakai PIN</button>
      </div>
    </div>
  );
}
