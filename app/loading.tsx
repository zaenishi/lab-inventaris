export default function Loading() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10" aria-busy="true">
      <div className="mb-6 h-14 w-2/3 animate-pulse rounded-card bg-edge/15" />
      <div className="space-y-2">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-14 animate-pulse rounded-card bg-edge/10" />)}</div>
    </main>
  );
}
