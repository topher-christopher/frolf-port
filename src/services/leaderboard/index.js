import { localLeaderboard } from './localLeaderboard';

/**
 * Leaderboard provider contract (all methods async except subscribe):
 *   list(holeId)              → Promise<Entry[]>
 *   submit(entry)             → Promise<Entry>   (returns the stored row)
 *   subscribe(holeId, onChange) → unsubscribe()
 *
 * v1.2 (Supabase): add `supabaseLeaderboard.js` implementing the same three
 * methods with @supabase/supabase-js + VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY,
 * then switch the export below. Nothing else in the app needs to change.
 */
export const leaderboardService = localLeaderboard;
