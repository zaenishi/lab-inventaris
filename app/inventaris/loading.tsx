export default function Loading() {
  return <div className="space-y-4" aria-busy="true"><div className="h-10 w-1/2 animate-pulse rounded-card bg-edge/15" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-card bg-edge/10" />)}</div></div>;
}
