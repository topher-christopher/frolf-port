import PUBLIC_FILES from 'virtual:public-files';

// Resolve a public/ path against Vite's base URL so the static build works from
// any folder on Hostinger. Accepts '/Hole1.png' or 'Hole1.png'.
const BASE = import.meta.env.BASE_URL || '/';
const EXTERNAL = /^(https?:|data:|blob:)/;
const PUBLIC = new Set(PUBLIC_FILES);

export function asset(path) {
  if (!path) return path;
  if (EXTERNAL.test(path)) return path;
  return BASE + path.replace(/^\/+/, '');
}

/** True if the file existed in public/ when the site was built. */
export function hasPublicFile(path) {
  if (!path) return false;
  if (EXTERNAL.test(path)) return true;
  return PUBLIC.has(`/${path.replace(/^\/+/, '')}`);
}
