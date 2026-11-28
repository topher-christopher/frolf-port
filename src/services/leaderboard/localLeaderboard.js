import { STORAGE_KEYS, fullKey, readJSON, writeJSON } from '../../lib/storage';

// v1.0 provider: leaderboard lives in this browser's localStorage.
// Async on purpose — it mirrors the Supabase provider coming in v1.2.

// Kept from the prototype (Phase 2 hole; filtered out of Course 1's boards).
const SEED_ENTRIES = [
  {
    id: 'seed-philo',
    holeId: 'milo',
    mode: 'endless',
    name: 'Philo B.',
    date: 'Jun 11, 2016',
    aces: 0, waterSkipAces: 0, treeKickAces: 0, albatrosses: 1, birdies: 0, pars: 0, bogeys: 0, doubleBogeys: 0,
    attempts: 2, golfScore: -3, treesHit: 0, waterHits: 0, scrambles: 0, bestStreak: 1,
    discsUsed: [{ id: 'destroyer', name: '168g Star Destroyer', color: '#facc15' }],
  },
];

const readAll = () => {
  const saved = readJSON(STORAGE_KEYS.leaderboard, null);
  return Array.isArray(saved) ? saved : SEED_ENTRIES;
};

export const localLeaderboard = {
  name: 'local',

  async list(holeId) {
    return readAll().filter((e) => e && e.holeId === holeId);
  },

  async submit(entry) {
    const saved = {
      ...entry,
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    writeJSON(STORAGE_KEYS.leaderboard, [...readAll(), saved]);
    return saved;
  },

  /** Cross-tab sync: fires when another tab saves a run. */
  subscribe(holeId, onChange) {
    const handler = (event) => {
      if (event.key === fullKey(STORAGE_KEYS.leaderboard)) onChange();
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  },
};
