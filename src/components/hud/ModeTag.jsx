// Always-on mode flag hanging under the stats bar (stays visible in Zen Mode
// and while browsing the Bag), colour-coded so the two modes can't be confused.
const MODE_TAGS = {
  round: { label: 'ROUND · 18', short: 'ROUND', tone: 'bg-cash' },
  endless: { label: 'DRIVING RANGE', short: 'RANGE', tone: 'bg-accent' },
};

/** `airMode` is the mode of a disc in flight: it scores there even after a switch. */
export default function ModeTag({ mode, airMode }) {
  const switched = !!airMode && airMode !== mode;
  const tag = MODE_TAGS[switched ? airMode : mode] ?? MODE_TAGS.round;
  const label = switched ? `IN AIR: ${tag.short}` : tag.label;

  return (
    <div
      key={label}
      className={`pointer-events-none absolute right-2 top-full flex h-[22px] animate-pop-in items-center whitespace-nowrap rounded-b-lg px-2 font-pixel text-[0.5rem] leading-none text-ink shadow-[0_4px_6px_-1px_rgba(0,0,0,0.4)] sm:right-5 sm:text-[0.56rem] ${tag.tone}`}
      role="status"
      aria-label={switched ? `Disc in the air counts for ${tag.label}` : `Mode: ${tag.label}`}
    >
      {label}
    </div>
  );
}
