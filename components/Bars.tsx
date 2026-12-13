export default function Bars({ data, h = 44 }: { data: number[]; h?: number }) {
  const max = Math.max(1, ...data);
  return (
    <div className="flex items-end gap-1" style={{ height: h }} role="img" aria-label={`Peminjaman 7 hari terakhir: ${data.join(', ')}`}>
      {data.map((v, i) => <span key={i} className={`w-3 rounded-t-[2px] ${v ? 'bg-ink' : 'bg-edge/25'}`} style={{ height: `${v ? Math.max(14, (v / max) * 100) : 8}%` }} />)}
    </div>
  );
}
