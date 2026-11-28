import { DISC_TYPE_LABEL } from '../../data/discs';
import { cleanOdds } from '../../data/courses';

/** Disc picker — lives in the scorecard box's "Bag" tab. */
export default function DiscBag({ hole, bag, selected, onSelect, hiddenFound, hiddenTotal, mode }) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted">
          Pick a disc, then scroll up to throw it{mode ? ` (${mode === 'round' ? 'Round · 18' : 'Driving Range'} mode)` : ''}.
        </p>
        <span className="rounded-full border border-concept/30 bg-concept/10 px-2 py-1 text-xs font-bold text-concept">
          Hidden Discs: {hiddenFound}/{hiddenTotal} 🤫
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Choose your disc">
        {bag.map((disc) => {
          const active = selected.id === disc.id;
          const odds = cleanOdds(hole, disc.type);
          return (
            <button
              key={disc.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelect(disc.id)}
              className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                active ? 'border-accent bg-accent/10' : 'border-line bg-panel hover:border-muted'
              }`}
            >
              <span className="h-8 w-8 shrink-0 rounded-full shadow-[inset_0_0_10px_rgba(0,0,0,0.5)] ring-1 ring-white/10" style={{ backgroundColor: disc.color }} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5 text-sm font-semibold">
                  {disc.name}
                  {disc.origin === 'secret' && <span className="rounded bg-concept px-1.5 py-0.5 text-[0.6rem] font-bold uppercase text-ink">Secret</span>}
                  {disc.origin === 'achievement' && <span className="rounded bg-accent px-1.5 py-0.5 text-[0.6rem] font-bold uppercase text-ink">Rare</span>}
                  {active && <span className="text-[0.6rem] font-bold uppercase tracking-wide text-accent">· In hand</span>}
                </span>
                <span
                  className="mt-0.5 block text-[0.7rem] text-muted"
                  title={`Ace/birdie odds on a clean line. ${odds.hazard}% chance of finding the trees or the river.`}
                >
                  <span className="uppercase tracking-wide">{DISC_TYPE_LABEL[disc.type] ?? disc.type}</span> · Ace {odds.ace}% · Birdie {odds.birdie}% · Risk {odds.hazard}%
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
