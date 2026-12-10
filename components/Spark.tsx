export default function Spark({ data, w = 120, h = 32 }: { data: number[]; w?: number; h?: number }) {
  const max = Math.max(1, ...data);
  const pts = data.map((v, i) => `${(i / Math.max(1, data.length - 1)) * w},${h - 3 - (v / max) * (h - 6)}`).join(' ');
  return <svg width={w} height={h} role="img" aria-label={`Tren 7 hari: ${data.join(', ')}`} className="text-leaf dark:text-lime"><polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
