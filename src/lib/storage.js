// Namespaced, failure-proof localStorage (private mode / quota errors are
// swallowed so the game never crashes on storage).

const PREFIX = 'frolf:v1:';

export const STORAGE_KEYS = {
  runs: 'runs', // { round, endless } — one in-progress run per mode
  history: 'history', // last few finished/replaced runs, newest first
  mode: 'mode', // 'round' | 'endless'
  leaderboard: 'leaderboard',
  unlockedDiscs: 'unlockedDiscs',
  unlockedHoles: 'unlockedHoles',
  selectedDisc: 'selectedDisc',
  playerName: 'playerName',
  zen: 'zenMode',
};

export const fullKey = (key) => PREFIX + key;

export function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(fullKey(key));
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    window.localStorage.setItem(fullKey(key), JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}
