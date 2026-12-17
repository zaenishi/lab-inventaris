// Deteksi lensa tertutup jari dari kecerahan frame kamera. Murni hitungan, tidak menyentuh DOM, jadi mudah diuji.
export type Evidence = { baseline: number; dark: number; frames: number; holdMs: number };
export type CoverState = 'calibrating' | 'ready' | 'covering' | 'covered' | 'dark-room';
export type CoverStatus = { state: CoverState; progress: number; level: number; evidence?: Evidence };

export function frameStats(rgba: ArrayLike<number>) {
  let sum = 0, sum2 = 0, n = 0;
  for (let i = 0; i + 2 < rgba.length; i += 4) { const y = 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2]; sum += y; sum2 += y * y; n++; }
  const mean = n ? sum / n : 0;
  return { mean, sd: Math.sqrt(Math.max(0, (n ? sum2 / n : 0) - mean * mean)) };
}

const r1 = (x: number) => Math.round(x * 10) / 10;
export class CoverDetector {
  private samples: number[] = []; private baseline = 0; private t0 = 0; private darkFrom = 0; private frames = 0; private sumDark = 0;
  constructor(private o = { calibMs: 900, holdMs: 900, minBaseline: 28, ratio: 0.25, maxSd: 14, floor: 16 }) {}
  reset() { this.samples = []; this.baseline = 0; this.t0 = 0; this.darkFrom = 0; this.frames = 0; this.sumDark = 0; }
  push(t: number, mean: number, sd: number): CoverStatus {
    if (this.baseline && this.baseline < this.o.minBaseline && mean > this.o.minBaseline * 1.6) this.reset(); // lensa dibuka lagi, kalibrasi ulang
    if (!this.t0) this.t0 = t;
    if (!this.baseline) {
      this.samples.push(mean);
      if (t - this.t0 < this.o.calibMs) return { state: 'calibrating', progress: 0, level: mean };
      const s = [...this.samples].sort((a, b) => a - b); this.baseline = s[Math.floor(s.length / 2)];
    }
    if (this.baseline < this.o.minBaseline) return { state: 'dark-room', progress: 0, level: mean };
    const limit = Math.max(this.o.floor, this.baseline * this.o.ratio);
    if (!(mean < limit && sd < this.o.maxSd)) { this.darkFrom = 0; this.frames = 0; this.sumDark = 0; return { state: 'ready', progress: 0, level: mean }; }
    if (!this.darkFrom) this.darkFrom = t;
    this.frames++; this.sumDark += mean;
    const held = t - this.darkFrom;
    if (held >= this.o.holdMs) return { state: 'covered', progress: 1, level: mean, evidence: { baseline: r1(this.baseline), dark: r1(this.sumDark / this.frames), frames: this.frames, holdMs: Math.round(held) } };
    return { state: 'covering', progress: held / this.o.holdMs, level: mean };
  }
}

// Dipakai server: bukti dari klien harus masuk akal sebelum otorisasi kamera diterima.
export function plausible(e: Partial<Evidence> | undefined | null): e is Evidence {
  if (!e) return false;
  const { baseline, dark, frames, holdMs } = e;
  if ([baseline, dark, frames, holdMs].some((x) => typeof x !== 'number' || !Number.isFinite(x))) return false;
  return baseline! >= 25 && baseline! <= 255 && dark! >= 0 && dark! <= Math.max(18, baseline! * 0.3) && frames! >= 6 && frames! <= 600 && holdMs! >= 700 && holdMs! <= 20000;
}
