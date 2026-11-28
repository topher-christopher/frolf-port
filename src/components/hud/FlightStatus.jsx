// Throw lifecycle readout at the left of the stats bar:
// TEE UP ▼ → IN FLIGHT (meter fills) → result + ▲ (meter drains) → TEE UP.
// The meter is written by the HUD's rAF loop through `meterRef`, so scrolling
// never re-renders React.

const TONES = {
  ready: { box: 'border-accent/60 bg-accent/10 text-accent', bar: 'bg-accent' },
  flying: { box: 'border-accent bg-accent/20 text-fg', bar: 'bg-accent' },
  cash: { box: 'border-cash/70 bg-cash/15 text-cash', bar: 'bg-cash' },
  birdie: { box: 'border-concept/70 bg-concept/15 text-concept', bar: 'bg-concept' },
  par: { box: 'border-muted/70 bg-white/5 text-fg', bar: 'bg-muted' },
  miss: { box: 'border-miss/70 bg-miss/15 text-miss', bar: 'bg-miss' },
  idle: { box: 'border-line bg-white/5 text-muted', bar: 'bg-muted' },
};

// Same footprint in every state so the stats beside it never shift.
const PILL = 'relative flex h-7 w-[7rem] shrink-0 items-center justify-center overflow-hidden rounded-full border font-pixel text-[0.5rem] leading-none sm:w-44 sm:text-[0.56rem]';

// Phone-sized pill: the longest result names get a shorter form.
const SHORT_LABELS = { 'Tree Kick Ace': 'TREE ACE', 'Water Skip Ace': 'SKIP ACE', 'Double Bogey': 'DOUBLE' };

/** Stacked chevrons that ripple in the direction the player should scroll. */
function Chevrons({ up }) {
  return (
    <svg viewBox="0 0 10 12" className={`flight-chevrons h-3 w-2.5 shrink-0 ${up ? 'rotate-180' : ''}`} aria-hidden="true">
      <path d="M1 1.5 5 5l4-3.5" />
      <path d="M1 6.5 5 10l4-3.5" />
    </svg>
  );
}

function view(phase, result, zen) {
  if (zen) return { tone: 'idle', label: 'ZEN MODE', hint: 'Game hidden' };
  if (phase === 'flying') return { tone: 'flying', label: 'IN FLIGHT', hint: 'Keep scrolling down', live: true };
  if (phase === 'resolved') return { tone: result?.tone ?? 'par', label: result?.label ?? 'SCORED', hint: 'Scroll back up to the tee', arrow: 'up' };
  if (phase === 'parked') return { tone: 'idle', label: 'TO THE TEE', hint: 'Scroll back up to the tee', arrow: 'up' };
  return { tone: 'ready', label: 'THROW', hint: 'Scroll down to throw', arrow: 'down' };
}

export default function FlightStatus({ phase, result, meterRef, zen, roundComplete, roundSaved, onNewRound }) {
  if (roundComplete) {
    return (
      <button
        type="button"
        onClick={onNewRound}
        className={`${PILL} ${TONES.birdie.box} uppercase transition-colors hover:bg-concept/30`}
        title={roundSaved ? 'Start a new round' : 'Your 18 are done — post or share it below'}
      >
        {roundSaved ? 'New round' : 'Post round ↓'}
      </button>
    );
  }

  const v = view(phase, result, zen);
  const tone = TONES[v.tone] ?? TONES.par;

  return (
    <div className={`${PILL} ${tone.box} transition-colors duration-300`} role="status" aria-live="polite" title={v.hint}>
      <span key={v.label} className="flex animate-fade-in items-center gap-1.5 whitespace-nowrap uppercase" aria-hidden="true">
        {v.live && <span className="flight-ping h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />}
        {SHORT_LABELS[v.label] ? (
          <>
            <span className="sm:hidden">{SHORT_LABELS[v.label]}</span>
            <span className="hidden sm:inline">{v.label}</span>
          </>
        ) : (
          v.label
        )}
        {v.arrow && <Chevrons up={v.arrow === 'up'} />}
      </span>
      <span className="sr-only">
        {v.label}. {v.hint}.
      </span>
      <span className="absolute inset-x-3 bottom-[3px] h-[2px] overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <span ref={meterRef} className={`block h-full w-full origin-left ${tone.bar}`} style={{ transform: 'scaleX(0)' }} />
      </span>
    </div>
  );
}
