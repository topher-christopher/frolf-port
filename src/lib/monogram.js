// Generated "hot stamp" placeholder for designs whose artwork file hasn't been
// added yet. Returned as an SVG data URI so it works both as an <img> and as a
// CSS mask (Foil Visualizer).

const SMALL_WORDS = new Set(['the', 'at', 'has', 'of', 'a', 'and']);

export function initialsFor(title) {
  return title
    .split(/[\s-]+/)
    .filter((w) => w && !SMALL_WORDS.has(w.toLowerCase()))
    .map((w) => (/^\d+$/.test(w) ? (w.length > 2 ? `'${w.slice(-2)}` : w) : w[0].toUpperCase()))
    .join('')
    .slice(0, 6);
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const cache = new Map();

export function monogramDataUri(stamp, ink = '#0f172a') {
  const key = `${stamp.id}|${ink}`;
  if (cache.has(key)) return cache.get(key);
  const initials = initialsFor(stamp.title);
  const ring = `${stamp.baseTournament} · ${stamp.date}`.toUpperCase();
  const fontSize = initials.length > 4 ? 46 : initials.length > 3 ? 56 : 68;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
<defs><path id="r" d="M120 120 m-86 0 a86 86 0 1 1 172 0 a86 86 0 1 1 -172 0"/></defs>
<g fill="none" stroke="${ink}"><circle cx="120" cy="120" r="108" stroke-width="5"/><circle cx="120" cy="120" r="66" stroke-width="3"/></g>
<text font-family="Arial Black, Helvetica, Arial, sans-serif" font-weight="900" font-size="15" letter-spacing="3" fill="${ink}"><textPath href="#r" startOffset="0">${esc(ring)}</textPath></text>
<text x="120" y="120" dy="0.35em" text-anchor="middle" font-family="Arial Black, Helvetica, Arial, sans-serif" font-weight="900" font-size="${fontSize}" fill="${ink}">${esc(initials)}</text>
</svg>`;
  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  cache.set(key, uri);
  return uri;
}
