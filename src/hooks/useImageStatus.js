import { useEffect, useState } from 'react';
import { asset, hasPublicFile } from '../lib/asset';

// Artwork that isn't in public/ (per the build-time manifest) resolves to
// 'error' instantly — no request. Files that do exist are decoded once and
// cached so every component shares the result.

const settled = new Map(); // url -> boolean
const pending = new Map(); // url -> Promise<boolean>

export function probeImage(path) {
  if (!hasPublicFile(path)) return Promise.resolve(false);
  const url = asset(path);
  if (settled.has(url)) return Promise.resolve(settled.get(url));
  if (pending.has(url)) return pending.get(url);
  const promise = new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img.naturalWidth > 0);
    img.onerror = () => resolve(false);
    img.src = url;
  }).then((ok) => {
    settled.set(url, ok);
    pending.delete(url);
    return ok;
  });
  pending.set(url, promise);
  return promise;
}

function statusOf(path) {
  if (!hasPublicFile(path)) return 'error';
  const url = asset(path);
  return settled.has(url) ? (settled.get(url) ? 'loaded' : 'error') : 'loading';
}

/** 'loading' | 'loaded' | 'error' for a public/ path. */
export function useImageStatus(path) {
  const [state, setState] = useState(() => ({ path, status: statusOf(path) }));

  useEffect(() => {
    let alive = true;
    const now = statusOf(path);
    setState({ path, status: now });
    if (now === 'loading') {
      probeImage(path).then((ok) => alive && setState({ path, status: ok ? 'loaded' : 'error' }));
    }
    return () => {
      alive = false;
    };
  }, [path]);

  return state.path === path ? state.status : statusOf(path);
}

/**
 * Index of the first path in `paths` that loads (checked in order), -1 if none
 * do, or null while still checking.
 */
export function useFirstAvailable(paths) {
  const key = paths.join('|');
  const [index, setIndex] = useState(() => (paths.some((p) => hasPublicFile(p)) ? null : -1));

  useEffect(() => {
    let alive = true;
    (async () => {
      for (let i = 0; i < paths.length; i++) {
        if (await probeImage(paths[i])) {
          if (alive) setIndex(i);
          return;
        }
      }
      if (alive) setIndex(-1);
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return index;
}
