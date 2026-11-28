import { useState } from 'react';

/** Phone HUD: one stat at a time; tap anywhere on it for the next. */
export default function StatCycler({ stats }) {
  const [tap, setTap] = useState(0);
  const index = tap % stats.length;
  const stat = stats[index];

  return (
    <button
      type="button"
      onClick={() => setTap(index + 1)}
      className="flex h-full min-w-0 flex-1 flex-col items-center justify-center rounded-md leading-none active:bg-white/10 md:hidden"
      aria-label={`${stat.label}: ${stat.value}. Show next stat`}
    >
      <span className="flex max-w-full items-baseline gap-1 whitespace-nowrap text-xs">
        <span className="truncate text-muted">{stat.short ?? stat.label}</span>
        <b className={`tabular-nums ${stat.valueClass ?? 'text-fg'}`}>{stat.value}</b>
        <span aria-hidden="true" className="text-muted">›</span>
      </span>
      <span className="mt-1.5 flex gap-1" aria-hidden="true">
        {stats.map((s, i) => (
          <span key={s.label} className={`h-1 w-1 rounded-full ${i === index ? 'bg-accent' : 'bg-line'}`} />
        ))}
      </span>
    </button>
  );
}
