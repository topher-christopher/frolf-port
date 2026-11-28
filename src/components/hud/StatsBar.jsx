import { formatScore, rareAces } from '../../game/stats';

const STATUS = {
  init: 'Scroll to throw 🥏',
  ready: 'Scroll to throw 🥏',
  flying: 'In flight… 🥏',
  resolved: '⬆ Back to tee',
  parked: '⬆ Tee off at top',
};

function Stat({ label, short, value, valueClass = 'text-fg' }) {
  return (
    <div className="flex items-baseline gap-1">
      <dt>
        {short ? (
          <>
            <span className="lg:hidden">{short}</span>
            <span className="hidden lg:inline">{label}</span>
          </>
        ) : (
          label
        )}
        :
      </dt>
      <dd className={`font-bold tabular-nums ${valueClass}`}>{value}</dd>
    </div>
  );
}

export default function StatsBar({ run, phase, zen, onToggleZen, mode, roundHoles, roundComplete, roundSaved, onNewRound }) {
  const onFire = run.currentStreak >= 3;
  const isRound = mode === 'round';
  const hole = Math.min(run.attempts + 1, roundHoles);
  const nine = run.attempts < roundHoles / 2 ? 'Front 9' : 'Back 9';

  let status;
  if (isRound && roundComplete) {
    status = (
      <button
        type="button"
        onClick={onNewRound}
        className="rounded-full border border-concept/50 bg-concept/15 px-2.5 py-1 font-bold text-concept transition-colors hover:bg-concept/25"
        title={roundSaved ? 'Start a new round' : 'Your 18 are done — post or share it below'}
      >
        {roundSaved ? (
          <>🏁 New round</>
        ) : (
          <>
            <span className="sm:hidden">🏁 Post round ↓</span>
            <span className="hidden sm:inline">🏁 Round done · Post it ↓</span>
          </>
        )}
      </button>
    );
  } else if (onFire) {
    status = <span className="inline-flex animate-soft-pulse items-center gap-1 font-bold text-miss">🔥 {run.currentStreak} Streak!</span>;
  } else {
    status = <span className="italic text-muted">{STATUS[phase] ?? STATUS.ready}</span>;
  }

  return (
    <div className="relative flex h-hud-bar items-center gap-3 border-b-2 border-line bg-panel px-3 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.3)] sm:px-5">
      <div className="shrink-0 text-xs sm:text-sm" aria-live="polite">
        {status}
      </div>

      {/* ml-auto (not justify-end) so overflow scrolls instead of clipping the start */}
      <dl className="no-scrollbar flex min-w-0 flex-1 items-center gap-x-3 overflow-x-auto whitespace-nowrap text-xs text-muted sm:text-sm">
        <div className="ml-auto" />
        {isRound ? (
          <div className="flex items-baseline gap-1" title={nine}>
            <dt>Hole:</dt>
            <dd className="font-bold tabular-nums text-fg">
              {roundComplete ? roundHoles : hole}/{roundHoles}
            </dd>
          </div>
        ) : (
          <div className="flex items-baseline gap-1">
            <dt title="Endless mode">∞ Throws:</dt>
            <dd className="font-bold tabular-nums text-fg">{run.attempts}</dd>
          </div>
        )}
        <span aria-hidden="true" className="opacity-40">|</span>
        <Stat label="Aces/Albatross" short="Aces" value={rareAces(run)} valueClass="text-cash" />
        <Stat label="Birdies" value={run.birdies} valueClass="text-concept" />
        <Stat label="Pars" value={run.pars} />
        <Stat label="Bogeys" value={run.bogeys} valueClass="text-miss" />
        {run.doubleBogeys > 0 && <Stat label="Doubles" value={run.doubleBogeys} valueClass="text-miss" />}
      </dl>

      <span
        className="shrink-0 rounded-md bg-white/5 px-2 py-0.5 text-sm font-bold tabular-nums text-fg sm:text-base"
        aria-label={`Score ${formatScore(run.score)}`}
      >
        ({formatScore(run.score)})
      </span>

      <button
        type="button"
        onClick={onToggleZen}
        className="absolute left-1/2 top-full flex h-[22px] w-[60px] -translate-x-1/2 items-center justify-center rounded-b-xl border border-t-0 border-line bg-panel text-xs text-muted shadow-[0_4px_6px_-1px_rgba(0,0,0,0.3)] transition-colors hover:text-fg focus-visible:text-fg"
        title={zen ? 'Open Game Menu' : 'Minimize Game Menu'}
        aria-label={zen ? 'Show the game (exit Zen Mode)' : 'Hide the game (Zen Mode)'}
        aria-pressed={zen}
      >
        {zen ? '▼' : '▲'}
      </button>
    </div>
  );
}
