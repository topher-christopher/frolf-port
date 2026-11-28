import { cardTotals, strokesFor } from '../../game/stats';

// Classic scorecard notation: circles under par, squares over par.
const NOTATION = {
  ace: 'rounded-full bg-cash text-ink font-bold',
  treeKickAce: 'rounded-full bg-cash text-ink font-bold',
  waterSkipAce: 'rounded-full bg-cash text-ink font-bold',
  albatross: 'rounded-full bg-cash text-ink font-bold',
  eagle: 'rounded-full bg-cash text-ink font-bold',
  birdie: 'rounded-full border-2 border-concept text-concept font-bold',
  par: 'text-fg',
  bogey: 'rounded-sm border-2 border-miss/80 text-miss',
  doubleBogey: 'rounded-sm border-2 border-miss text-miss outline outline-1 outline-offset-1 outline-miss/60',
};

function Cell({ entry, current, par }) {
  if (!entry) {
    return (
      <span className={`grid h-7 w-7 place-items-center text-xs text-muted/50 ${current ? 'rounded-md border border-dashed border-accent/70 text-accent' : ''}`}>
        {current ? '•' : '·'}
      </span>
    );
  }
  return (
    <span className={`grid h-7 w-7 place-items-center text-sm tabular-nums ${NOTATION[entry.r] ?? 'text-fg'}`} title={entry.r}>
      {strokesFor(entry.s, par)}
    </span>
  );
}

function Nine({ start, card, par, label, total, parTotal, played }) {
  return (
    <div className="grid grid-cols-[repeat(9,minmax(0,1fr))_minmax(2.6rem,auto)] items-center gap-y-1 text-center">
      {Array.from({ length: 9 }, (_, i) => (
        <span key={`h${i}`} className="text-[0.65rem] font-semibold text-muted/70 tabular-nums">
          {start + i + 1}
        </span>
      ))}
      <span className="text-[0.65rem] font-bold uppercase tracking-wide text-muted">{label}</span>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={`c${i}`} className="flex justify-center">
          <Cell entry={card[start + i]} current={start + i === card.length} par={par} />
        </span>
      ))}
      <span className="text-sm font-bold tabular-nums text-fg" title={`Par ${parTotal}`}>
        {played ? total : '–'}
      </span>
    </div>
  );
}

/** 18-hole card: front 9 (OUT) and back 9 (IN). */
export default function Scorecard({ card, par = 3, split = 9, holes = 18 }) {
  const t = cardTotals(card, par, split);
  return (
    <div className="space-y-2 rounded-lg border border-line/60 bg-panel/60 p-3" aria-label="Scorecard">
      <Nine start={0} card={card} par={par} label="Out" total={t.out} parTotal={t.parOut} played={card.length > 0} />
      <div className="border-t border-line/50" />
      <Nine start={split} card={card} par={par} label="In" total={t.in} parTotal={t.parIn} played={card.length > split} />
      <div className="flex items-center justify-between border-t border-line/50 pt-2 text-xs text-muted">
        <span>
          Par {par} holes · par {holes * par}
        </span>
        <span>
          Total <strong className="tabular-nums text-fg">{card.length ? t.total : '–'}</strong>
        </span>
      </div>
    </div>
  );
}
