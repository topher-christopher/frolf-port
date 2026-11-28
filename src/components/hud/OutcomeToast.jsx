import { useEffect, useState } from 'react';

// Result banner that drops in under the HUD after each throw. It can sit over
// the scorecard's mode tabs, so it says when it will clear.
export const TOAST_SECONDS = 5;

const TONES = {
  cash: 'bg-amber-400/95 text-ink border-cash',
  birdie: 'bg-emerald-700/95 text-white border-concept',
  par: 'bg-slate-400/95 text-ink border-line',
  miss: 'bg-red-500/95 text-white border-miss',
};

const MODE_NAMES = { round: 'Round · 18', endless: 'Driving Range' };

/** Whole seconds left plus a draining bar; remounted (keyed) for each throw. */
function Countdown({ mode }) {
  const [left, setLeft] = useState(TOAST_SECONDS);
  useEffect(() => {
    const id = setInterval(() => setLeft((n) => Math.max(1, n - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="mt-2 text-xs font-semibold" aria-hidden="true">
      <p className="tabular-nums opacity-90">
        {MODE_NAMES[mode] && `Counted for ${MODE_NAMES[mode]} · `}Banner clears in {left}s
      </p>
      <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-black/20">
        <span className="toast-countdown block h-full origin-left bg-current" style={{ animationDuration: `${TOAST_SECONDS}s` }} />
      </span>
    </div>
  );
}

/** `lowered` makes room for stacked HUD flags on phones. */
export default function OutcomeToast({ result, visible, lowered }) {
  return (
    <div
      className={`pointer-events-none absolute left-1/2 top-full w-[90%] max-w-xl -translate-x-1/2 transition-all duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] ${
        visible ? `${lowered ? 'mt-[4.75rem] lg:mt-8' : 'mt-8'} opacity-100` : 'mt-2 opacity-0'
      }`}
      role="status"
      aria-live="polite"
    >
      {result && (
        <div className={`rounded-lg border-2 px-5 py-3 text-center text-sm font-bold shadow-[0_10px_25px_rgba(0,0,0,0.5)] sm:text-base ${TONES[result.tone] ?? TONES.par}`}>
          {result.text}
          <Countdown key={result.id} mode={result.mode} />
        </div>
      )}
    </div>
  );
}
