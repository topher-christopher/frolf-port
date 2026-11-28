import { useCallback, useMemo, useRef, useState } from 'react';
import { DISC_BAG, HIDDEN_DISC_IDS, SECRET_DISCS } from '../data/discs';
import { DEFAULT_HOLE_ID, HOLES, getHole } from '../data/courses';
import { FEATURES } from '../data/site';
import { STORAGE_KEYS } from '../lib/storage';
import { playChains } from '../lib/sfx';
import { HISTORY_LIMIT, MODES, addToHistory, applyThrow, emptyRun, toLeaderboardEntry } from '../game/stats';
import { usePersistentState } from './usePersistentState';
import { useLeaderboard } from './useLeaderboard';

/**
 * All game state in one place: game mode, one run per mode, disc bag +
 * secret unlocks, leaderboard and unlock notifications.
 *
 *  • Round mode — 18 throws (front 9 + back 9). Throwing locks once the card
 *    is full; only complete rounds can be posted to the Rounds board.
 *  • Driving Range (id 'endless', kept so saved data still loads) — throw
 *    forever; post any time to the Driving Range board.
 */
export function useDiscGolfGame() {
  const hole = getHole(DEFAULT_HOLE_ID);
  const roundHoles = hole.round?.holes ?? 18;

  const [mode, setMode] = usePersistentState(STORAGE_KEYS.mode, 'round', (v) => (MODES.includes(v) ? v : undefined));

  const freshRuns = () => ({ round: emptyRun(hole.id, 'round'), endless: emptyRun(hole.id, 'endless') });
  const [runs, setRuns] = usePersistentState(STORAGE_KEYS.runs, freshRuns, (saved, fallback) => {
    if (!saved || typeof saved !== 'object') return undefined;
    const fix = (m) => {
      const r = saved[m];
      return r && r.holeId === hole.id && typeof r.attempts === 'number'
        ? { ...fallback[m], ...r, mode: m, discsUsed: Array.isArray(r.discsUsed) ? r.discsUsed : [], card: Array.isArray(r.card) ? r.card : [] }
        : fallback[m];
    };
    return { round: fix('round'), endless: fix('endless') };
  });
  const run = runs[mode];

  const [history, setHistory] = usePersistentState(STORAGE_KEYS.history, [], (saved) =>
    Array.isArray(saved) ? saved.filter((e) => e && typeof e.attempts === 'number').slice(0, HISTORY_LIMIT) : undefined,
  );

  const [unlockedIds, setUnlockedIds] = usePersistentState(STORAGE_KEYS.unlockedDiscs, [], (saved) =>
    Array.isArray(saved) ? saved.filter((id) => SECRET_DISCS[id]) : undefined,
  );

  // Phase 2 progress is tracked silently so it carries over when holes ship.
  const [unlockedHoles, setUnlockedHoles] = usePersistentState(STORAGE_KEYS.unlockedHoles, [hole.id], (saved) =>
    Array.isArray(saved) ? saved : undefined,
  );

  const [selectedId, setSelectedId] = usePersistentState(STORAGE_KEYS.selectedDisc, DISC_BAG[0].id);
  const [playerName, setPlayerName] = usePersistentState(STORAGE_KEYS.playerName, '', (v) =>
    typeof v === 'string' ? v.slice(0, 15) : undefined,
  );

  const [lastThrow, setLastThrow] = useState(null);
  const [notices, setNotices] = useState([]);
  const leaderboard = useLeaderboard(hole.id);

  const bag = useMemo(() => [...DISC_BAG, ...unlockedIds.map((id) => SECRET_DISCS[id])], [unlockedIds]);
  const selectedDisc = bag.find((d) => d.id === selectedId) ?? bag[0];
  const hiddenFound = unlockedIds.filter((id) => HIDDEN_DISC_IDS.includes(id)).length;

  const roundComplete = mode === 'round' && run.attempts >= roundHoles;
  const canThrow = !roundComplete;

  const updateRun = useCallback((m, updater) => setRuns((prev) => ({ ...prev, [m]: updater(prev[m]) })), [setRuns]);

  const pushNotice = useCallback((notice) => {
    setNotices((queue) => [...queue, { id: `${Date.now()}-${Math.random()}`, ...notice }]);
  }, []);
  const dismissNotice = useCallback(() => setNotices((queue) => queue.slice(1)), []);

  const unlockDisc = useCallback(
    (key, title = '🎉 EASTER EGG FOUND! 🎉') => {
      const disc = SECRET_DISCS[key];
      if (!disc || unlockedIds.includes(key)) return;
      setUnlockedIds((prev) => (prev.includes(key) ? prev : [...prev, key]));
      setSelectedId(key);
      pushNotice({
        title,
        text: `You unlocked a ${disc.origin === 'achievement' ? 'rare' : 'secret'} disc: ${disc.name}! It has been added to your bag.`,
      });
    },
    [unlockedIds, setUnlockedIds, setSelectedId, pushNotice],
  );

  const logoClicks = useRef(0);
  const handleLogoClick = useCallback(() => {
    logoClicks.current += 1;
    if (logoClicks.current >= 3) {
      logoClicks.current = 0;
      unlockDisc('glitch');
    }
  }, [unlockDisc]);

  /** Called by the HUD when a throw is scored (result.mode = mode at release). */
  const recordThrow = useCallback(
    (result) => {
      const m = result.mode ?? mode;
      updateRun(m, (prev) => (m === 'round' && prev.attempts >= roundHoles ? prev : applyThrow(prev, result)));
      setLastThrow(result);
      if (result.cash) playChains();
      if (result.result === 'albatross') {
        setTimeout(() => pushNotice({
          title: '🦅 HISTORY MADE! 🦅',
          text: 'You just recreated the legendary Philo Albatross! An absolutely flawless fairway throw-in.',
        }), 1500);
      }
    },
    [mode, roundHoles, updateRun, pushNotice],
  );

  /** Called by the HUD when the player scrolls back to the tee. */
  const clearThrow = useCallback(() => setLastThrow(null), []);

  const nameOk = playerName.trim().length > 0;
  const canSave = nameOk && !run.saved && (mode === 'round' ? roundComplete : run.attempts > 0);

  /** Snapshot a run that's about to be replaced, so its card can still be shared. */
  const archiveRun = useCallback(
    (finished, posted) => {
      if (!finished.attempts) return;
      const entry = {
        ...toLeaderboardEntry(finished, { name: playerName, holeId: hole.id, par: hole.par }),
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        posted,
      };
      setHistory((prev) => addToHistory(prev, entry));
    },
    [playerName, hole, setHistory],
  );

  /** Course unlocks and achievement discs earned by a run once it's posted. */
  const grantRewards = useCallback(
    (posted) => {
      const earned = HOLES.filter(
        (h) =>
          h.unlock?.afterHole === hole.id &&
          !unlockedHoles.includes(h.id) &&
          posted.score <= h.unlock.maxScore &&
          posted.attempts >= (h.unlock.minThrows ?? 0),
      );
      if (earned.length) {
        setUnlockedHoles((prev) => [...new Set([...prev, ...earned.map((h) => h.id)])]);
        earned
          .filter((h) => h.visible && FEATURES.courseSwitcher)
          .forEach((h) => setTimeout(() => pushNotice({ title: h.unlock.title, text: h.unlock.text }), 1000));
      }
      (hole.achievements ?? [])
        .filter((a) => a.check(posted))
        .forEach((a) => setTimeout(() => unlockDisc(a.discId, a.title), 1500));
    },
    [hole, unlockedHoles, setUnlockedHoles, pushNotice, unlockDisc],
  );

  /** Recent runs that were never posted; rounds need all 18. */
  const canPostFromHistory = (entry) => !entry.posted && entry.attempts > 0 && (entry.mode !== 'round' || entry.attempts >= roundHoles);

  const posting = useRef(new Set()); // guards against a double tap
  const postFromHistory = async (id) => {
    const entry = history.find((e) => e.id === id);
    const name = (entry?.name || playerName).trim().slice(0, 15);
    if (!entry || !name || !canPostFromHistory(entry) || posting.current.has(id)) return;
    posting.current.add(id);
    try {
      const { id: _historyId, posted: _posted, ...run } = entry;
      await leaderboard.submit({ ...run, name });
      setHistory((prev) => prev.map((e) => (e.id === id ? { ...e, name, posted: true } : e)));
      grantRewards({ ...entry, score: entry.golfScore });
    } finally {
      posting.current.delete(id);
    }
  };

  const saveRun = useCallback(async () => {
    if (!canSave) return null;
    const entry = toLeaderboardEntry(run, { name: playerName, holeId: hole.id, par: hole.par });
    const saved = await leaderboard.submit(entry);

    grantRewards(run);

    // A posted round stays on screen (to share) until "New round";
    // a range run resets right away.
    if (mode === 'round') updateRun('round', (prev) => ({ ...prev, saved: true }));
    else {
      archiveRun(run, true);
      updateRun('endless', () => emptyRun(hole.id, 'endless'));
    }
    setLastThrow(null);
    return saved;
  }, [canSave, run, mode, playerName, hole, leaderboard, grantRewards, updateRun, archiveRun]);

  /** Start a fresh run in the current mode (round: new round / restart). */
  const resetRun = useCallback(() => {
    archiveRun(run, !!run.saved);
    updateRun(mode, () => emptyRun(hole.id, mode));
    setLastThrow(null);
  }, [run, mode, hole.id, updateRun, archiveRun]);

  return {
    hole,
    mode,
    setMode,
    roundHoles,
    roundComplete,
    canThrow,
    run,
    history,
    canPostFromHistory,
    postFromHistory,
    bag,
    selectedDisc,
    selectDisc: setSelectedId,
    hiddenFound,
    hiddenTotal: HIDDEN_DISC_IDS.length,
    isUnlocked: (id) => unlockedIds.includes(id),
    unlockDisc,
    handleLogoClick,
    lastThrow,
    recordThrow,
    clearThrow,
    playerName,
    setPlayerName,
    nameOk,
    canSave,
    saveRun,
    resetRun,
    leaderboard,
    notice: notices[0] ?? null,
    dismissNotice,
  };
}
