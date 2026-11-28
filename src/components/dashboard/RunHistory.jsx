import { useState } from 'react';
import { HISTORY_LIMIT, formatScore } from '../../game/stats';

function describe(e) {
  if (e.mode !== 'round') return `${e.attempts} throw${e.attempts === 1 ? '' : 's'}`;
  return e.card?.length >= 18 ? '18 holes' : `Thru ${e.attempts}`;
}

/**
 * Safety net under the scorecard: runs that were reset, restarted or posted
 * stay shareable here, and unposted ones can still go on the leaderboard.
 * Sits below the scroll track so it never moves the throw's finish line.
 */
export default function RunHistory({ history, onShare, canPost, onPost, playerName, onNameChange }) {
  const [failedId, setFailedId] = useState(null);
  if (!history.length) return null;
  const needsName = history.some((e) => canPost(e) && !e.name);

  const post = async (id) => {
    setFailedId(null);
    try {
      await onPost(id);
    } catch (err) {
      console.error('[leaderboard] save failed', err);
      setFailedId(id);
    }
  };

  return (
    <details className="group rounded-xl border-2 border-line bg-ink">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-display text-lg font-bold text-fg">Recent runs ({history.length})</span>
          <span className="block text-xs text-muted">Forgot to share or post? Your last {HISTORY_LIMIT} are saved on this device.</span>
        </span>
        <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-180">▼</span>
      </summary>

      {needsName && (
        <div className="border-t border-line px-4 py-3 sm:px-6">
          <label htmlFor="history-name" className="mb-1.5 block text-xs text-muted">
            Add your name to post a run to the leaderboard.
          </label>
          <input
            id="history-name"
            type="text"
            placeholder="Your name"
            value={playerName}
            onChange={(e) => onNameChange(e.target.value)}
            maxLength={15}
            autoComplete="nickname"
            className="w-full rounded-md border border-line bg-panel px-3 py-2.5 text-base text-fg placeholder:text-muted/70 focus:border-accent focus:outline-none sm:max-w-xs"
          />
        </div>
      )}

      <ul className="divide-y divide-line/60 border-t border-line px-4 sm:px-6">
        {history.map((e) => (
          <li key={e.id} className="flex items-center gap-3 py-3">
            <span className="w-11 shrink-0 text-center font-display text-2xl font-bold tabular-nums text-fg">{formatScore(e.golfScore)}</span>
            <span className="min-w-0 flex-1 text-xs text-muted">
              <span className="block text-sm font-semibold text-fg">{e.mode === 'round' ? 'Round · 18' : 'Driving Range'}</span>
              {describe(e)} · {e.date}
              {e.posted && <b className="text-concept"> · Posted ✓</b>}
              {!e.posted && !canPost(e) && ' · Unfinished, can’t be posted'}
              {failedId === e.id && <b className="block text-miss">Couldn’t post. Try again.</b>}
              {e.treeKickAces > 0 && <b className="block text-cash">🌳 Tree Ace</b>}
              {e.waterSkipAces > 0 && <b className="block text-cash">🌊 Skip Ace</b>}
            </span>
            <span className="flex shrink-0 flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => onShare(e)}
                className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-muted transition-colors hover:border-muted hover:text-fg"
              >
                Share ↗
              </button>
              {canPost(e) && (
                <button
                  type="button"
                  onClick={() => post(e.id)}
                  disabled={!(e.name || playerName.trim())}
                  className="rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-sky-300 disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
                >
                  Post
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
