import FlightStatus from './FlightStatus';
import HotFlags, { hotFlags } from './HotFlags';
import ModeTag from './ModeTag';
import StatCycler from './StatCycler';
import { formatScore, rareAces } from '../../game/stats';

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

export default function StatsBar({ run, phase, result, meterRef, airMode, zen, onToggleZen, mode, roundHoles, roundComplete, roundSaved, onNewRound }) {
  const isRound = mode === 'round';
  const hole = Math.min(run.attempts + 1, roundHoles);
  const nine = run.attempts < roundHoles / 2 ? 'Front 9' : 'Back 9';
  const stats = [
    { label: 'Aces/Albatross', short: 'Aces', value: rareAces(run), valueClass: 'text-cash' },
    { label: 'Birdies', value: run.birdies, valueClass: 'text-concept' },
    { label: 'Pars', value: run.pars },
    { label: 'Bogeys', value: run.bogeys, valueClass: 'text-miss' },
    ...(run.doubleBogeys > 0 ? [{ label: 'Doubles', value: run.doubleBogeys, valueClass: 'text-miss' }] : []),
  ];

  return (
    <div className="relative flex h-hud-bar items-center gap-2 border-b-2 border-line bg-panel px-2 sm:gap-3 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.3)] sm:px-5">
      <FlightStatus
        phase={phase}
        result={result}
        meterRef={meterRef}
        zen={zen}
        roundComplete={isRound && roundComplete}
        roundSaved={roundSaved}
        onNewRound={onNewRound}
      />

      {/* Hole / throw count: visible at every width. */}
      <dl className="ml-auto shrink-0 whitespace-nowrap text-xs text-muted sm:text-sm">
        <div className="flex flex-col items-center gap-0.5 md:flex-row md:items-baseline md:gap-1" title={isRound ? nine : 'Driving Range'}>
          <dt className="text-[0.6rem] uppercase leading-none tracking-wide md:text-sm md:normal-case md:leading-normal md:tracking-normal">
            {isRound ? 'Hole' : 'Throws'}
            <span className="hidden md:inline">:</span>
          </dt>
          <dd className="font-bold leading-none tabular-nums text-fg md:leading-normal">
            {isRound ? `${roundComplete ? roundHoles : hole}/${roundHoles}` : run.attempts}
          </dd>
        </div>
      </dl>

      <StatCycler stats={stats} />

      <dl className="no-scrollbar hidden min-w-0 items-center gap-x-3 overflow-x-auto whitespace-nowrap text-sm text-muted md:flex">
        <span aria-hidden="true" className="opacity-40">|</span>
        {stats.map((st) => (
          <Stat key={st.label} {...st} />
        ))}
      </dl>

      <span
        className="shrink-0 rounded-md bg-white/5 px-2 py-0.5 text-sm font-bold tabular-nums text-fg sm:text-base"
        aria-label={`Score ${formatScore(run.score)}`}
      >
        ({formatScore(run.score)})
      </span>

      <HotFlags flags={hotFlags(run)} />
      <ModeTag mode={mode} airMode={airMode} />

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
