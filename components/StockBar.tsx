export default function StockBar({ available, total }: { available: number; total: number }) {
  const n = Math.min(Math.max(total, 1), 16);
  const filled = total ? Math.max(available > 0 ? 1 : 0, Math.round((available / total) * n)) : 0;
  const tone = available === 0 ? 'bg-danger' : available / total <= 0.25 ? 'bg-warn' : 'bg-good';
  return (
    <div className="flex gap-[3px]" role="img" aria-label={`${available} dari ${total} tersedia`}>
      {Array.from({ length: n }).map((_, i) => <span key={i} className={`h-4 w-[7px] rounded-[2px] ${i < filled ? tone : 'bg-edge/20'}`} />)}
    </div>
  );
}
