import Icon from './Icon';
export default function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label="Langkah">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === current ? 'step' : undefined} className="flex items-center gap-2 last:flex-none [&:not(:last-child)]:flex-1">
          <span className={`num grid h-7 w-7 shrink-0 place-items-center rounded-md border-[1.5px] text-xs font-bold transition-colors duration-300 ${i < current ? 'border-ink bg-ink text-paper' : i === current ? 'border-accent bg-accent text-onaccent' : 'border-edge/40 text-soft'}`}>
            {i < current ? <Icon n="check" size={14} /> : i + 1}
          </span>
          <span className={`whitespace-nowrap text-sm font-semibold ${i === current ? '' : 'hidden text-soft md:inline'}`}>{s}</span>
          {i < steps.length - 1 && <span className="relative h-[2px] min-w-4 flex-1 bg-edge/25"><span className={`absolute inset-y-0 left-0 bg-ink transition-[width] duration-500 ${i < current ? 'w-full' : 'w-0'}`} /></span>}
        </li>
      ))}
    </ol>
  );
}
