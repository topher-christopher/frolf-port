import { useCallback, useEffect, useMemo, useState } from 'react';
import { leaderboardService } from '../services/leaderboard';
import { rankEntries } from '../game/stats';

const MAX_ROWS = 50;

/**
 * Leaderboard for one hole. Provider-agnostic: works the same whether
 * `leaderboardService` is localStorage (v1.0) or Supabase (v1.2).
 */
export function useLeaderboard(holeId) {
  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error

  const refresh = useCallback(async () => {
    try {
      const rows = await leaderboardService.list(holeId);
      setEntries(rows);
      setStatus('ready');
    } catch (err) {
      console.error('[leaderboard] load failed', err);
      setStatus('error');
    }
  }, [holeId]);

  useEffect(() => {
    refresh();
    return leaderboardService.subscribe?.(holeId, refresh);
  }, [holeId, refresh]);

  const submit = useCallback(async (entry) => {
    const saved = await leaderboardService.submit(entry);
    setEntries((prev) => [...prev, saved]);
    return saved;
  }, []);

  const ranked = useMemo(() => rankEntries(entries).slice(0, MAX_ROWS), [entries]);

  return { entries: ranked, allEntries: entries, status, submit, refresh, provider: leaderboardService.name };
}
