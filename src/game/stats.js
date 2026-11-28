// Pure helpers for runs (Round of 18 / Driving Range), leaderboard entries,
// course records and share-card summaries.

export const MODES = ['round', 'endless'];

export const emptyRun = (holeId, mode = 'round') => ({
  holeId,
  mode,
  aces: 0,
  waterSkipAces: 0,
  treeKickAces: 0,
  albatrosses: 0,
  eagles: 0,
  birdies: 0,
  pars: 0,
  bogeys: 0,
  doubleBogeys: 0,
  attempts: 0,
  score: 0,
  treesHit: 0,
  waterHits: 0,
  scrambles: 0,
  currentStreak: 0,
  bestStreak: 0,
  discsUsed: [],
  card: [], // round mode: one entry per hole → { r: result, s: score }
  saved: false,
});

const COUNTERS = {
  ace: 'aces',
  waterSkipAce: 'waterSkipAces',
  treeKickAce: 'treeKickAces',
  albatross: 'albatrosses',
  eagle: 'eagles',
  birdie: 'birdies',
  par: 'pars',
  bogey: 'bogeys',
  doubleBogey: 'doubleBogeys',
};

/** Fold one rolled throw into the run (returns a new object). */
export function applyThrow(run, t) {
  const next = { ...run };
  const counter = COUNTERS[t.result];
  if (counter) next[counter] = (next[counter] || 0) + 1;
  if (t.result === 'eagle') next.birdies = (next.birdies || 0) + 1; // prototype counted eagles as birdies too
  next.attempts += 1;
  next.score += t.score;
  if (t.hitTree) next.treesHit += 1;
  if (t.hitWater) next.waterHits += 1;
  if (t.scramble) next.scrambles += 1;
  next.currentStreak = t.cash ? run.currentStreak + 1 : 0;
  next.bestStreak = Math.max(run.bestStreak || 0, next.currentStreak);
  if (t.disc && !run.discsUsed.some((d) => d.id === t.disc.id)) {
    next.discsUsed = [...run.discsUsed, t.disc];
  }
  if (run.mode === 'round') next.card = [...(run.card || []), { r: t.result, s: t.score }];
  return next;
}

export const formatScore = (n) => (!n ? 'E' : n > 0 ? `+${n}` : `${n}`);

export const rareAces = (s) => (s.aces || 0) + (s.waterSkipAces || 0) + (s.treeKickAces || 0) + (s.albatrosses || 0);

/** Strokes for a hole from its score-to-par. */
export const strokesFor = (score, par = 3) => par + score;

/** Front/back/total strokes for an 18-hole card. */
export function cardTotals(card = [], par = 3, split = 9) {
  const sum = (holes) => holes.reduce((t, h) => t + strokesFor(h.s, par), 0);
  const front = card.slice(0, split);
  const back = card.slice(split);
  return {
    out: sum(front),
    in: sum(back),
    total: sum(card),
    parOut: split * par,
    parIn: split * par,
    parTotal: split * 2 * par,
  };
}

/** Day → night → day as the run gets longer (throws 8–22). */
export function nightOpacityFor(attempts) {
  if (attempts >= 8 && attempts <= 12) return (attempts - 8) / 4;
  if (attempts > 12 && attempts < 18) return 1;
  if (attempts >= 18 && attempts <= 22) return 1 - (attempts - 18) / 4;
  return 0;
}

export function toLeaderboardEntry(run, { name, holeId, par = 3 }) {
  const { currentStreak, score, holeId: _ignored, saved, card, ...rest } = run;
  return {
    ...rest,
    holeId,
    mode: run.mode,
    name: name.trim().slice(0, 15),
    golfScore: score,
    strokes: run.attempts * par + score,
    card: run.mode === 'round' ? card : undefined,
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  };
}

/** How many replaced runs stay shareable on this device. */
export const HISTORY_LIMIT = 5;

/** Newest first, capped. `entry` is a leaderboard-shaped snapshot of a run. */
export const addToHistory = (history, entry) => [entry, ...history.filter((e) => e.id !== entry.id)].slice(0, HISTORY_LIMIT);

/** Lowest score first; ties broken by more aces. */
export function rankEntries(entries) {
  return [...entries].sort((a, b) => {
    const sa = typeof a.golfScore === 'number' ? a.golfScore : 0;
    const sb = typeof b.golfScore === 'number' ? b.golfScore : 0;
    return sa === sb ? rareAces(b) - rareAces(a) : sa - sb;
  });
}

/**
 * Holder of each course record. Max-wins records need a value > 0;
 * `lowest` records (Best Round) need a score under par.
 */
export function computeRecords(entries, defs) {
  return defs.map((def) => {
    let holder = null;
    let value = 0;
    for (const e of entries) {
      const v = def.metric(e) || 0;
      if (def.lowest ? v < value : v > value) {
        value = v;
        holder = e;
      }
    }
    return { def, value, holder };
  });
}

/**
 * Normalise a live run or a saved leaderboard entry into what the share card
 * draws.
 */
export function toShareSummary(source, { name, courseName, par = 3, roundHoles = 18 } = {}) {
  const score = typeof source.golfScore === 'number' ? source.golfScore : source.score || 0;
  const mode = source.mode === 'round' ? 'round' : 'endless';
  return {
    mode,
    courseName,
    name: (source.name || name || '').trim() || 'Anonymous',
    date: source.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    score,
    attempts: source.attempts || 0,
    strokes: (source.attempts || 0) * par + score,
    par,
    roundHoles,
    card: mode === 'round' ? source.card || [] : [],
    aces: rareAces(source),
    treeKickAces: source.treeKickAces || 0,
    waterSkipAces: source.waterSkipAces || 0,
    birdies: source.birdies || 0,
    pars: source.pars || 0,
    bogeys: source.bogeys || 0,
    doubleBogeys: source.doubleBogeys || 0,
    treesHit: source.treesHit || 0,
    waterHits: source.waterHits || 0,
    bestStreak: source.bestStreak || 0,
    discsUsed: source.discsUsed || [],
  };
}
