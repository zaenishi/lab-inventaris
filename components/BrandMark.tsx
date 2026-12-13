export default function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="6" y="10" width="52" height="44" rx="8" fill="rgb(var(--ink))" />
      <circle cx="14" cy="32" r="4" fill="rgb(var(--paper))" />
      <g fill="rgb(var(--paper))"><rect x="24" y="20" width="4" height="24" /><rect x="31" y="20" width="2" height="24" /><rect x="36" y="20" width="6" height="24" /><rect x="45" y="20" width="3" height="24" /></g>
      <rect x="24" y="46" width="24" height="3" fill="rgb(var(--accent))" />
    </svg>
  );
}
