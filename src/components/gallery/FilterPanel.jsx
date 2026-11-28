import Sprite from '../Sprite';
import { TiltArt } from '../hud/art';

/** One slim filter bar: event chips + X / 12 counter (+ Clear when active). */
export default function FilterPanel({ tournaments, selected, onToggle, onClear, shown, total, tiltHidden, onFindTilt }) {
  return (
    <div className="relative mb-8" role="group" aria-label="Filter designs by event">
      {tiltHidden && (
        // Secret: a black disc slid under the right end of the bar.
        <button
          type="button"
          onClick={onFindTilt}
          className="absolute -right-4 top-1/2 z-0 h-[26px] w-[96px] -translate-y-1/2 drop-shadow-[4px_0_10px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] hover:translate-x-2.5 focus-visible:translate-x-2.5"
          title="What is hiding behind here...?"
          aria-label="What is hiding behind here...?"
        >
          <span className="absolute left-1/2 top-1/2 block h-[96px] w-[26px] -translate-x-1/2 -translate-y-1/2 rotate-90">
            <Sprite src="/secret-tilt.svg" className="h-full w-full object-contain" fallback={<TiltArt />} />
          </span>
        </button>
      )}

      <div className="relative z-10 flex items-center gap-3 rounded-xl border border-line bg-panel py-2 pl-3 pr-2">
        <span className="shrink-0 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-muted">Filter</span>
        <div className="no-scrollbar flex min-w-0 flex-1 gap-1.5 overflow-x-auto">
          {tournaments.map((name) => {
            const on = selected.includes(name);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={on}
                onClick={() => onToggle(name)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs transition-colors ${
                  on ? 'border-accent bg-accent/15 text-fg' : 'border-line text-muted hover:border-muted hover:text-fg'
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
        {selected.length > 0 && (
          <button type="button" onClick={onClear} className="shrink-0 text-xs text-muted underline-offset-2 hover:text-fg hover:underline">
            Clear
          </button>
        )}
        <span className="shrink-0 rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-xs font-semibold tabular-nums text-accent" aria-live="polite">
          {shown} / {total}
        </span>
      </div>
    </div>
  );
}
