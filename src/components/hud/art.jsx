// Vector stand-ins for HUD artwork that hasn't been drawn yet. They're
// silhouettes in the Course 1 palette so they sit naturally on the course art.
// Each is replaced automatically when its public/ file is added.

const INK = '#0a1710';

// Golfer poses in a 64×100 box, feet at (32, 100), facing right.
const POSES = [
  // 0 · reach back
  { head: [36, 14], torso: 'M35 23 L33 52', arms: ['M35 27 L20 31 L6 34', 'M35 27 L45 36 L50 44'], legs: ['M33 52 L24 72 L16 97', 'M33 52 L42 73 L50 97'], disc: [6, 34] },
  // 1 · throw
  { head: [40, 14], torso: 'M39 23 L34 52', arms: ['M39 27 L48 33 L58 32', 'M39 27 L28 34 L20 40'], legs: ['M34 52 L46 72 L54 97', 'M34 52 L26 74 L18 95'] },
  // 2 · follow-through
  { head: [44, 16], torso: 'M42 25 L34 54', arms: ['M42 29 L52 40 L50 52', 'M42 29 L30 30 L20 26'], legs: ['M34 54 L46 74 L52 97', 'M34 54 L22 66 L10 74'] },
];

export function GolferArt({ frame = 0, discColor }) {
  const pose = POSES[frame];
  return (
    <svg viewBox="0 0 64 100" className="h-full w-full overflow-visible" aria-hidden="true">
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d={pose.torso} strokeWidth="14" />
        {pose.legs.map((d) => <path key={d} d={d} strokeWidth="8.5" />)}
        {pose.arms.map((d) => <path key={d} d={d} strokeWidth="6.5" />)}
      </g>
      <circle cx={pose.head[0]} cy={pose.head[1]} r="7" fill={INK} />
      {pose.disc && discColor && (
        <ellipse cx={pose.disc[0]} cy={pose.disc[1]} rx="7" ry="2.6" fill={discColor} stroke={INK} strokeWidth="0.8" />
      )}
    </svg>
  );
}

const CHAINS = [
  [9, 17], [14, 20], [20, 23], [30, 27], [36, 30], [41, 33],
];

/** "Made" styling (swinging chains, disc in tray) is driven by
 *  `[data-made="1"]` on the parent so the HUD engine can toggle it without a
 *  React render. */
export function BasketArt({ discColor = '#38bdf8' }) {
  return (
    <svg viewBox="0 0 50 80" className="h-full w-full overflow-visible" aria-hidden="true">
      <line x1="25" y1="5" x2="25" y2="80" stroke={INK} strokeWidth="3" />
      <rect x="18" y="77" width="14" height="3" rx="1" fill={INK} />
      <ellipse cx="25" cy="6" rx="18" ry="3.5" fill="none" stroke={INK} strokeWidth="2.6" />
      <g className="basket-chains" stroke={INK} strokeWidth="1.3" strokeLinecap="round">
        {CHAINS.map(([x0, x1]) => <line key={x0} x1={x0} y1="7" x2={x1} y2="37" />)}
      </g>
      <ellipse className="basket-tray-disc" cx="25" cy="38.5" rx="12" ry="3" fill={discColor} />
      <path d="M7 38 H43 L38 50 H12 Z" fill={INK} />
      <ellipse cx="25" cy="38" rx="18" ry="3" fill="none" stroke={INK} strokeWidth="2.4" />
    </svg>
  );
}

export function BirdArt() {
  return (
    <svg viewBox="0 0 24 10" className="h-full w-full overflow-visible" aria-hidden="true">
      <path className="bird-wings" d="M1 7 Q 6 1 12 7 Q 18 1 23 7" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Orange disc wedged in branches (secret Glow Felon). */
export function FelonArt() {
  return (
    <svg viewBox="0 0 30 30" className="h-full w-full overflow-visible" aria-hidden="true">
      <g transform="rotate(-32 15 15)">
        <ellipse cx="15" cy="17" rx="13" ry="5" fill="#9a3412" />
        <ellipse cx="15" cy="15" rx="13" ry="5" fill="#f97316" />
        <ellipse cx="13" cy="14" rx="6" ry="2" fill="#fed7aa" opacity="0.55" />
      </g>
      <path d="M2 24 L14 18 M18 16 L28 9" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** Edge-on black disc peeking from behind the filter panel (secret Midnight Tilt). */
export function TiltArt() {
  return (
    <svg viewBox="0 0 30 100" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="tilt-g" x1="0" x2="1">
          <stop offset="0" stopColor="#030712" />
          <stop offset="0.55" stopColor="#374151" />
          <stop offset="1" stopColor="#111827" />
        </linearGradient>
      </defs>
      <rect x="6" y="2" width="18" height="96" rx="9" fill="url(#tilt-g)" />
      <rect x="11" y="8" width="3" height="84" rx="1.5" fill="#9ca3af" opacity="0.35" />
    </svg>
  );
}

// Deterministic pseudo-random for the procedural backdrop.
const rand = (seed) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

const pines = (count, y0, y1, h0, h1, seed) =>
  Array.from({ length: count }, (_, i) => {
    const x = (i / count) * 3000 + rand(seed + i) * 90;
    const base = y0 + rand(seed + i * 7) * (y1 - y0);
    const h = h0 + rand(seed + i * 13) * (h1 - h0);
    const w = h * 0.28;
    return `M${x.toFixed(0)} ${base.toFixed(0)} L${(x + w / 2).toFixed(0)} ${(base - h).toFixed(0)} L${(x + w).toFixed(0)} ${base.toFixed(0)} Z`;
  }).join(' ');

/** Drawn when neither Hole1.png nor bg-mountains.svg is available. */
export function SceneBackdrop() {
  return (
    <svg viewBox="0 0 3000 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="bd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fb9a4" />
          <stop offset="1" stopColor="#d6ead2" />
        </linearGradient>
      </defs>
      <rect width="3000" height="300" fill="url(#bd-sky)" />
      <path d={pines(70, 210, 230, 90, 150, 1)} fill="#7fa98d" />
      <path d="M0 230 Q 600 190 1200 225 T 2400 210 L 2400 300 L 0 300 Z" fill="#4f7c5f" />
      <path d={pines(46, 240, 255, 110, 190, 2)} fill="#2f5a3f" />
      <path d="M1850 300 L1850 150 L2360 148 L2360 300 Z" fill="#3f6b4c" />
      <path d="M0 236 H185 V300 H0 Z M2040 300 Q 2100 170 2250 300 Z" fill="#0f2417" />
      <path d={pines(14, 262, 275, 170, 240, 3)} fill="#0f2417" />
      <path d="M1000 300 Q 1180 250 1260 300 Z" fill="#a7c7b0" />
    </svg>
  );
}
