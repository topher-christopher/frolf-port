import { useEffect, useState } from 'react';
import { readJSON, writeJSON } from '../lib/storage';

/**
 * useState mirrored to localStorage.
 * `parse(stored, fallback)` can sanitise old/corrupt values; return undefined
 * to fall back to `initial`.
 */
export function usePersistentState(key, initial, parse) {
  const [value, setValue] = useState(() => {
    const fallback = typeof initial === 'function' ? initial() : initial;
    const stored = readJSON(key, undefined);
    if (stored === undefined) return fallback;
    if (!parse) return stored;
    const parsed = parse(stored, fallback);
    return parsed === undefined ? fallback : parsed;
  });

  useEffect(() => {
    writeJSON(key, value);
  }, [key, value]);

  return [value, setValue];
}
