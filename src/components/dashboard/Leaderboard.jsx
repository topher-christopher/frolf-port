import DiscDots from './DiscDots';
import { formatScore } from '../../game/stats';

function Badge({ tone, children }) {
  const tones = {
    cash: 'border-amber-500/30 bg-amber-500/15 text-cash',
    concept: 'border-emerald-500/30 bg-emerald-500/15 text-concept',
    accent: 'border-sky-400/30 bg-sky-400/15 text-accent',
  };
  return <span className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[0.7rem] font-bold ${tones[tone]}`}>{children}</span>;
}

export default function Leaderboard({ board, entries, status, highlightId, onShare }) {
  const isRound = board === 'round';
  return (
    <div className="max-h-[360px] overflow-y-auto rounded-lg border border-line/40">
      <ol className="divide-y divide-line/30 px-3">
        {status === 'loading' && <li className="py-5 text-center text-sm italic text-muted">Loading scores…</li>}
        {status === 'error' && <li className="py-5 text-center text-sm italic text-miss">Couldn&rsquo;t load the leaderboard.</li>}
        {status === 'ready' && entries.length === 0 && (
          <li className="py-5 text-center italic text-muted">
            {isRound ? 'No rounds posted yet. Finish 18 and be the first!' : 'No Driving Range runs yet. Be the first!'}
          </li>
        )}
        {entries.map((entry, idx) => {
          const noAces = !entry.aces && !entry.treeKickAces && !entry.waterSkipAces && !entry.albatrosses;
          const strokes = entry.strokes ?? entry.attempts * 3 + entry.golfScore;
          return (
            <li
              key={entry.id ?? idx}
              className={`group flex items-center justify-between gap-3 py-3 ${entry.id && entry.id === highlightId ? 'animate-pop-in rounded-md bg-accent/10' : ''}`}
            >
              <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                <span className="w-6 shrink-0 font-bold tabular-nums text-muted">{idx + 1}.</span>
                <span className="flex min-w-0 items-center gap-2">
                  <DiscDots discs={entry.discsUsed} size={14} />
                  <span className="truncate font-medium">{entry.name}</span>
                </span>
                <span className="flex flex-wrap items-center gap-1.5 opacity-90">
                  {entry.albatrosses > 0 && <Badge tone="cash">{entry.albatrosses} Albatross</Badge>}
                  {entry.treeKickAces > 0 && <Badge tone="concept">{entry.treeKickAces} Tree Kick Ace</Badge>}
                  {entry.waterSkipAces > 0 && <Badge tone="accent">{entry.waterSkipAces} Skip Ace</Badge>}
                  {entry.aces > 0 && <Badge tone="cash">{entry.aces} Ace</Badge>}
                  {noAces && entry.birdies > 0 && <Badge tone="concept">{entry.birdies} Birdies</Badge>}
                  {entry.treesHit > 0 && <span className="text-xs">🌳 {entry.treesHit}</span>}
                  {entry.waterHits > 0 && <span className="text-xs">💦 {entry.waterHits}</span>}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <div className="flex flex-col items-end gap-0.5">
                  <span className="font-bold tabular-nums text-accent">{formatScore(entry.golfScore)}</span>
                  <span className="text-[0.65rem] italic text-muted/80">
                    {isRound ? `${strokes} strokes` : `${entry.attempts} throws`} · {entry.date}
                  </span>
                </div>
                {onShare && (
                  <button
                    type="button"
                    onClick={() => onShare(entry)}
                    className="grid h-8 w-8 place-items-center rounded-md text-muted opacity-60 transition hover:bg-white/5 hover:text-fg hover:opacity-100 focus-visible:opacity-100 group-hover:opacity-100"
                    aria-label={`Share ${entry.name}'s ${isRound ? 'round' : 'run'}`}
                    title="Share card"
                  >
                    ↗
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
