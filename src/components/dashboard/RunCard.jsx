import { forwardRef, useEffect, useRef, useState } from 'react';
import Scorecard from './Scorecard';
import ConfirmButton from './ConfirmButton';
import DiscBag from './DiscBag';
import { formatScore, rareAces } from '../../game/stats';
import { SITE } from '../../data/site';

const TABS = [
  { id: 'round', label: 'Round · 18', hint: '18 throws, front 9 + back 9. Ranked on the Rounds board.' },
  { id: 'endless', label: 'Driving Range', hint: 'Zen-style: throw forever, chase aces. Ranked on the Driving Range board.' },
  { id: 'bag', label: 'Bag', hint: 'Choose your disc' },
];

function Tile({ label, value, tone = 'text-fg' }) {
  return (
    <div className="rounded-lg border border-line/60 bg-panel/60 px-2 py-2 text-center">
      <div className={`text-lg font-bold tabular-nums ${tone}`}>{value}</div>
      <div className="text-[0.65rem] uppercase tracking-wide text-muted">{label}</div>
    </div>
  );
}

const scoreTone = (n) => (n < 0 ? 'text-concept' : n > 0 ? 'text-miss' : 'text-fg');

const secondaryBtn =
  'rounded-lg border border-line px-4 py-3 text-sm font-semibold text-muted transition-colors hover:border-muted hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:text-muted';

/**
 * The scorecard box (bottom of the page): game mode tabs + Bag tab, score,
 * 18-hole card / range stats, post + share. The throw's scroll track ends
 * at the bottom of this card.
 */
const RunCard = forwardRef(function RunCard({ game, onShare }, ref) {
  const { hole, mode, setMode, run, roundHoles, roundComplete, playerName, setPlayerName, nameOk, canSave, saveRun, resetRun } = game;
  const isRound = mode === 'round';
  const [view, setView] = useState('run'); // 'run' | 'bag'
  const [saveState, setSaveState] = useState('idle'); // idle | saving | saved | error
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setSaveState('idle'), [mode]);

  const activeTab = view === 'bag' ? 'bag' : mode;
  const pickTab = (id) => {
    if (id === 'bag') setView('bag');
    else {
      setMode(id);
      setView('run');
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!canSave || saveState === 'saving') return;
    setSaveState('saving');
    try {
      await saveRun();
      setSaveState('saved');
    } catch (err) {
      console.error('[leaderboard] save failed', err);
      setSaveState('error');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaveState('idle'), 2200);
  };

  const strokes = run.attempts * hole.par + run.score;
  let subline;
  if (isRound) {
    if (run.attempts === 0) subline = `${roundHoles} holes · par ${roundHoles * hole.par} · scroll up to tee off`;
    else if (roundComplete) subline = `${strokes} strokes · par ${roundHoles * hole.par}`;
    else subline = `Thru ${run.attempts} · ${strokes} strokes · ${run.attempts < roundHoles / 2 ? 'front 9' : 'back 9'}`;
  } else {
    subline = run.attempts ? `${run.attempts} throw${run.attempts === 1 ? '' : 's'} · best streak ${run.bestStreak}` : 'Throw forever — post whenever you like';
  }

  let postLabel;
  if (saveState === 'saving') postLabel = 'Posting…';
  else if (saveState === 'saved' || (isRound && run.saved)) postLabel = 'Posted! ✅';
  else if (saveState === 'error') postLabel = 'Try again';
  else if (isRound && !roundComplete) postLabel = `Post round (${run.attempts}/${roundHoles})`;
  else postLabel = isRound ? 'Post round' : 'Post run';

  let helper;
  if (isRound && !roundComplete) helper = 'Finish all 18 to post to the Rounds board.';
  else if (isRound && run.saved) helper = 'Round posted. Share it, or start a new round (it stays in Recent runs).';
  else if (!nameOk && (roundComplete || (!isRound && run.attempts > 0))) helper = 'Add your name to post.';
  else if (isRound) helper = 'Round complete! Post it to the Rounds board.';
  else helper = 'Posting adds this run to the Driving Range board and starts a fresh one. Share it later from Recent runs.';

  const posted = isRound && run.saved;

  return (
    <div ref={ref} className="rounded-xl border-2 border-line bg-ink p-5 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.5)] sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="font-pixel text-[0.55rem] tracking-[0.2em] text-muted">{SITE.game}</p>
          <h3 className="mt-1.5 font-display text-2xl font-bold text-accent">⛳ {hole.name}</h3>
          <p className="mt-0.5 text-xs text-muted sm:text-sm">
            Par {hole.par} · {hole.distance.replace('ft', ' ft')} · {hole.wind.replace('mph', ' mph')}
          </p>
        </div>
        <div className="flex w-full rounded-lg border border-line bg-panel p-0.5 text-xs font-semibold sm:w-auto" role="tablist" aria-label="Scorecard">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              title={t.hint}
              onClick={() => pickTab(t.id)}
              className={`flex-1 whitespace-nowrap rounded-md px-3 py-2.5 transition-colors sm:flex-none ${
                activeTab === t.id ? (t.id === 'bag' ? 'bg-line text-fg' : 'bg-accent text-ink') : 'text-muted hover:text-fg'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {view === 'bag' ? (
        <DiscBag
          hole={hole}
          bag={game.bag}
          selected={game.selectedDisc}
          onSelect={game.selectDisc}
          hiddenFound={game.hiddenFound}
          hiddenTotal={game.hiddenTotal}
          mode={mode}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
          <div className="lg:order-1">
            {isRound ? (
              <Scorecard card={run.card} par={hole.par} split={hole.round?.split ?? 9} holes={roundHoles} />
            ) : (
              <div className="grid grid-cols-4 gap-2">
                <Tile label="Throws" value={run.attempts} />
                <Tile label="Aces" value={rareAces(run)} tone="text-cash" />
                <Tile label="Birdies" value={run.birdies} tone="text-concept" />
                <Tile label="Pars" value={run.pars} />
                <Tile label="Bogeys" value={run.bogeys} tone="text-miss" />
                <Tile label="Doubles" value={run.doubleBogeys} tone="text-miss" />
                <Tile label="Trees" value={run.treesHit} />
                <Tile label="Water" value={run.waterHits} />
              </div>
            )}
          </div>

          <div className="order-first lg:order-2">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">{isRound ? 'Your round' : 'Your range session'}</p>
            <div className="mb-4 mt-1 flex items-end gap-3">
              <span className={`font-display text-6xl font-bold leading-none tabular-nums ${scoreTone(run.score)}`}>{formatScore(run.score)}</span>
              <span className="pb-1 text-sm text-muted">{subline}</span>
            </div>

            <form onSubmit={onSubmit} className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <label htmlFor="player-name" className="sr-only">
                  Your name
                </label>
                <input
                  id="player-name"
                  type="text"
                  placeholder="Your name"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  maxLength={15}
                  autoComplete="nickname"
                  className="w-full rounded-md border border-line bg-panel px-3 py-3 text-base text-fg placeholder:text-muted/70 focus:border-accent focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!canSave || saveState === 'saving'}
                  className={`flex-1 rounded-lg px-5 py-3 font-bold transition-colors ${
                    posted || saveState === 'saved' ? 'bg-concept text-ink' : !canSave ? 'cursor-not-allowed bg-line text-muted' : 'bg-accent text-ink hover:bg-sky-300'
                  }`}
                >
                  {postLabel}
                </button>
                <button type="button" onClick={onShare} disabled={run.attempts === 0} className={`${secondaryBtn} shrink-0`} title="Make a share card with this run's stats">
                  Share ↗
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span>{helper}</span>
                {run.attempts > 0 && (
                  <ConfirmButton
                    label={isRound ? (roundComplete ? 'New round' : 'Restart round') : 'Reset run'}
                    confirmLabel={isRound && roundComplete && !run.saved ? 'Start new? Post later in Recent runs' : 'Tap again to confirm'}
                    needsConfirm={!(isRound && run.saved)}
                    onConfirm={resetRun}
                    className={`rounded-md border px-2.5 py-1 font-semibold transition-colors ${
                      isRound && roundComplete ? 'border-concept/60 text-concept hover:bg-concept/10' : 'border-line text-muted hover:text-fg'
                    }`}
                  />
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
});

export default RunCard;
