export default function Loading() {
  return (
    <main className="mx-auto max-w-5xl space-y-4 px-4 py-10" aria-busy="true">
      <div className="h-12 w-2/3 animate-pulse rounded-cap bg-edge/15" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-36 animate-pulse rounded-cap bg-edge/10" />)}</div>
    </main>
  );
}
