import { useEffect, useMemo, useState } from 'react';
import RunCard from './dashboard/RunCard';
import RunHistory from './dashboard/RunHistory';
import RecordBox from './dashboard/RecordBox';
import Leaderboard from './dashboard/Leaderboard';
import { computeRecords, rankEntries } from '../game/stats';

const BOARDS = [
  { id: 'round', label: 'Rounds · 18' },
  { id: 'endless', label: 'Driving Range' },
];

function PausedOverlay() {
  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-ink/80 backdrop-blur-sm">
      <span className="font-pixel text-[clamp(1.5rem,6vw,3rem)] tracking-[0.35em] text-accent opacity-80 [text-shadow:4px_4px_0_#000]">PAUSED</span>
    </div>
  );
}

/**
 * Leaderboard + course records on top, the scorecard box at the very bottom
 * (right above the footer) — a full scroll lands you on your scorecard.
 */
export default function CourseDashboard({ game, paused, zen, trackEndRef, onShare }) {
  const { hole, mode, leaderboard, run } = game;
  const [board, setBoard] = useState(mode);
  const [highlightId, setHighlightId] = useState(null);

  // Follow the game mode; the tabs still let you peek at the other board.
  useEffect(() => setBoard(mode), [mode]);

  // Flash the newest row after a post (not on first load).
  const newestId = useMemo(() => {
    const all = leaderboard.allEntries;
    return all.length ? all[all.length - 1].id : null;
  }, [leaderboard.allEntries]);
  const [seenId, setSeenId] = useState(undefined);
  useEffect(() => {
    if (leaderboard.status !== 'ready') return;
    if (seenId === undefined) {
      setSeenId(newestId);
    } else if (newestId && newestId !== seenId) {
      setHighlightId(newestId);
      setSeenId(newestId);
    }
  }, [leaderboard.status, newestId, seenId]);

  const boardEntries = useMemo(
    () => rankEntries(leaderboard.allEntries.filter((e) => (e.mode ?? 'endless') === board)).slice(0, 50),
    [leaderboard.allEntries, board],
  );
  const records = useMemo(
    () => computeRecords(boardEntries, hole.records.filter((d) => !d.modes || d.modes.includes(board))),
    [boardEntries, hole.records, board],
  );

  return (
    <section
      id="play"
      aria-label={`${hole.name} course dashboard`}
      className={`relative border-t-2 border-line bg-panel px-4 py-12 transition-opacity duration-300 sm:px-6 sm:py-14 ${zen ? 'opacity-40 hover:opacity-100 focus-within:opacity-100' : ''}`}
    >
      {paused && <PausedOverlay />}

      <div className="mx-auto max-w-7xl space-y-6 lg:space-y-8">
        <div className="rounded-xl border-2 border-line bg-ink p-5 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.5)] sm:p-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
            <h3 className="font-display text-2xl font-bold text-accent sm:text-3xl">🏆 {hole.name} Leaderboard</h3>
            <div className="flex w-full rounded-lg border border-line bg-panel p-0.5 text-xs font-semibold sm:w-auto" role="tablist" aria-label="Leaderboard">
              {BOARDS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={board === b.id}
                  onClick={() => setBoard(b.id)}
                  className={`flex-1 whitespace-nowrap rounded-md px-3 py-2.5 transition-colors sm:flex-none ${board === b.id ? 'bg-line text-fg' : 'text-muted hover:text-fg'}`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div>
              <h4 className="mb-2.5 text-xs font-bold uppercase tracking-[0.18em] text-muted">Course Records</h4>
              <div className={`grid grid-cols-2 gap-2.5 sm:grid-cols-3 ${records.length % 6 === 1 ? '[&>*:first-child]:col-span-full' : ''}`}>
                {records.map((r) => (
                  <RecordBox key={r.def.id} record={r} />
                ))}
              </div>
            </div>
            <div>
              <h4 className="mb-2.5 text-xs font-bold uppercase tracking-[0.18em] text-muted">{board === 'round' ? 'Best rounds' : 'Best range sessions'}</h4>
              <Leaderboard board={board} entries={boardEntries} status={leaderboard.status} highlightId={highlightId} onShare={onShare} />
            </div>
          </div>
        </div>

        {/* The throw's scroll track ends at the bottom of this card. */}
        <RunCard ref={trackEndRef} game={game} onShare={() => onShare(run)} />

        <RunHistory
          history={game.history.filter((e) => e.holeId === hole.id)}
          onShare={onShare}
          canPost={game.canPostFromHistory}
          onPost={game.postFromHistory}
          playerName={game.playerName}
          onNameChange={game.setPlayerName}
        />
      </div>
    </section>
  );
}
