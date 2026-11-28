// Course registry + outcome engine.
//
// Each hole is pure data: card info, HUD scene layout (in artwork pixels),
// caddy-map shapes, course-record definitions and weighted outcome tables.
// v1.0 shows only Course 1 (`visible: true`). Phase 2 holes are kept here,
// hidden, so adding one is: give it a `scene` + `map`, then flip `visible`.

/** Score + presentation for every possible throw result. */
export const RESULTS = {
  ace: { label: 'Ace', score: -2, cash: true, tone: 'cash' },
  treeKickAce: { label: 'Tree Kick Ace', score: -2, cash: true, tone: 'cash' },
  waterSkipAce: { label: 'Water Skip Ace', score: -2, cash: true, tone: 'cash' },
  albatross: { label: 'Albatross', score: -3, cash: true, tone: 'cash' },
  eagle: { label: 'Eagle', score: -2, cash: true, tone: 'cash' },
  birdie: { label: 'Birdie', score: -1, cash: true, tone: 'birdie' },
  par: { label: 'Par', score: 0, cash: false, tone: 'par' },
  bogey: { label: 'Bogey', score: 1, cash: false, tone: 'miss' },
  doubleBogey: { label: 'Double Bogey', score: 2, cash: false, tone: 'miss' },
};

// --- Course 1 ------------------------------------------------------------------
// One hole layout played as a round: Round mode = 18 throws (front 9 + back 9,
// each throw is one par-3 hole), Driving Range (id `endless`) = throw forever.
// Scene coordinates are pixels in the course art (3000×300, origin top-left).
// Layout in the art: tee pad x 0–185 → tee pines x 265–420 (first available) →
// river water x 1040–1180 & 1300–1400 → river pine x 1405–1560 →
// the hill with the basket x 2000–2245 (peak x 2100) → cliff edge x 2360.
// Hole scale ≈ 6.4 art px per foot, so C1 (33 ft) ≈ 210 px from the pin.

const COURSE_1 = {
  id: 'course-1',
  courseId: 'home',
  name: 'Course 1',
  distance: '315ft',
  par: 3, // per hole (per throw)
  wind: '5mph Crosswind',
  env: 'woods',
  caddy: 'Thread the gap past the two tee pines, carry the river, and watch that lone pine on the far bank. Park it on the hill in C1 for an easy birdie, but sail long and you are putting back up the hill from C2!',
  mapColor: '#166534',
  unlockStatus: 'unlocked',
  visible: true,
  round: { holes: 18, split: 9 }, // front 9 / back 9

  scene: {
    size: { width: 3000, height: 300 },
    // First file that loads wins; if none load, a vector backdrop is drawn.
    // 'panorama' = one image spanning the hole · 'tile' = repeat-x band.
    // Course1.png is the new name; Hole1.png keeps working until you rename it.
    backgrounds: [
      { src: '/Course1.png', mode: 'panorama' },
      { src: '/Hole1.png', mode: 'panorama' },
      { src: '/bg-mountains.svg', mode: 'tile' },
    ],
    // Share-card banner: slice of the art starting at x (river pine → hill).
    share: { crop: { x: 1180 } },
    // Camera framing: aim to show ~1700 art px across, never crop more than
    // 80 px off the sky, and never pan past the cliff (x 2440).
    framing: { targetVisibleWidth: 1700, maxCropTop: 80, endX: 2440 },
    golfer: {
      x: 100, // feet, centre
      y: 237,
      height: 92,
      frames: ['/golfer-1-reach.svg', '/golfer-2-throw.svg', '/golfer-3-follow.svg'],
    },
    hand: { x: 76, y: 177 }, // disc held back during the reach frame
    release: { x: 124, y: 175 },
    basket: {
      x: 2118, // pole, centre
      y: 191, // base of the pole on the mound
      height: 80,
      sprites: { empty: '/basket-empty.svg', made: '/basket-made.svg' },
    },
    chains: { x: 2118, y: 135 },
    tray: { x: 2118, y: 155 },
    // Trees the disc can hit. `at` = flight time (0–1) of the impact.
    // Both pines are painted into the course art; optional overlay sprites (with a
    // spriteBox) can be added later and swap to `impact` on a hit.
    obstacles: {
      teePines: {
        label: 'tee pines',
        at: 0.12, // first available — right off the pad
        impact: { x: 277, y: 136 },
        base: { x: 298, y: 282 },
        approachHeight: 10,
      },
      riverPine: {
        label: 'river pine',
        at: 0.6,
        impact: { x: 1424, y: 122 },
        base: { x: 1462, y: 258 },
        sprites: { idle: '/tree-idle.svg', impact: '/tree-impact.svg' },
        spriteBox: { x: 1400, y: 0, width: 170, height: 262 },
      },
    },
    // Landing spots (disc centre, sitting just above the ground line).
    spots: {
      c2Short: { x: 1902, y: 220 },
      c1Short: { x: 2032, y: 200 },
      underBasket: { x: 2150, y: 208 },
      c1Past: { x: 2200, y: 231 },
      c2Past: { x: 2234, y: 270 },
      longOver: { x: 2232, y: 176 },
      long: { x: 2292, y: 318 }, // off the back of the hill
      river: { x: 1110, y: 281 }, // near water, short of the log
      riverByPine: { x: 1340, y: 290 }, // water right in front of the river pine
      riverSkip: { x: 1125, y: 280 },
      farBank: { x: 1445, y: 260 },
      pineForward: { x: 1665, y: 229 },
    },
    arcHeight: { drive: 58, short: 40, kick: 36, land: 70, skip: 28, glide: 16 },
    secrets: { felon: { x: 336, y: 112, size: 24 } },
    // Sky layer: stars, moon and birds live in the world (they pan with the
    // art) and only show through sky pixels, so the trees hide them.
    sky: {
      mask: '/Course1-sky.png', // optional hand-made mask (white = sky); auto-cut from the art if missing
      threshold: 160, // art pixels this bright or brighter count as sky / far fog
      maxY: 165, // nothing below this line is sky (keeps the river out)
      moon: { x: 160, y: 40, size: 34 },
      stars: { count: 60, maxY: 140 },
      bird: '/bird.svg',
      birds: [
        { y: 34, speed: 70, size: 24, offset: 0.1 },
        { y: 58, speed: 52, size: 18, offset: 0.55 },
        { y: 20, speed: 88, size: 20, offset: 0.35, reverse: true },
      ],
    },
    foreground: 'grass',
  },

  // Course records, computed per leaderboard. `modes` limits a record to one
  // board; `lowest` picks the minimum instead of the maximum.
  records: [
    { id: 'bestRound', label: 'Best Round', icon: '🏆', tone: 'sky', modes: ['round'], lowest: true, metric: (e) => e.golfScore, format: 'score' },
    { id: 'throws', label: 'Most Throws', icon: '🥏', tone: 'slate', modes: ['endless'], metric: (e) => e.attempts },
    { id: 'treeKickAces', label: 'Tree Kick Aces', icon: '🎯', tone: 'emerald', legendary: true, metric: (e) => e.treeKickAces },
    { id: 'waterSkipAces', label: 'Water Skip Aces', icon: '🌊', tone: 'sky', legendary: true, metric: (e) => e.waterSkipAces },
    { id: 'streak', label: 'Birdie Streak', icon: '🔥', tone: 'red', metric: (e) => e.bestStreak },
    { id: 'bogeys', label: 'Most Bogeys', icon: '🗑️', tone: 'stone', metric: (e) => (e.bogeys || 0) + (e.doubleBogeys || 0) },
    { id: 'aces', label: 'Most Aces', icon: '🎯', tone: 'amber', metric: (e) => e.aces },
    { id: 'trees', label: 'Most Trees', icon: '🌳', tone: 'emerald', metric: (e) => e.treesHit },
  ],

  // Outcome tables.
  //  • hazards are checked in order; `chance` is a probability or a per-disc-type
  //    map (drivers clip the tee pines more, putters come up short in the river).
  //  • `weight` is a probability, a per-disc-type map, or 'rest'.
  //  • `variants` pick one line + landing at random so results don't repeat.
  //  • `hitTree` / `hitWater` override the hazard's default stat flags.
  // Clean-line ace / birdie odds are unchanged from the prototype.
  throws: {
    hazards: [
      {
        id: 'teePines',
        kind: 'tree',
        chance: { driver: 0.09, mid: 0.07, putter: 0.05 },
        results: [
          { weight: 0.3, result: 'par', scramble: true, flight: { type: 'tree', tree: 'teePines', then: 'drop' }, text: '🌲 First available! Clipped a tee pine and dropped in the roots, but a clutch second shot parked it in C1. Par save. (E)' },
          { weight: 0.4, result: 'bogey', flight: { type: 'tree', tree: 'teePines', then: 'drop' }, text: '🌲 First available... smacked the tee pines and dropped right off the pad. Pitched out and two-putted. Bogey (+1).' },
          { weight: 0.2, result: 'bogey', hitWater: true, flight: { type: 'tree', tree: 'teePines', then: 'water', rest: 'river' }, text: '🌲💦 Nipped a tee pine, lost all its speed and dove straight into the river. Drop zone, up-and-down for Bogey (+1).' },
          { weight: 'rest', result: 'doubleBogey', hitWater: true, flight: { type: 'tree', tree: 'teePines', then: 'water', rest: 'river' }, text: '🌲💦 Nipped a tee pine and died in the river... then missed the drop zone putt. Double Bogey (+2).' },
        ],
      },
      {
        id: 'riverPine',
        kind: 'tree',
        chance: 0.15,
        results: [
          { weight: 0.01, result: 'treeKickAce', flight: { type: 'tree', tree: 'riverPine', then: 'kickAce' }, text: '🌳🥏 Kicked off the pine and directly into the chains! TREE KICK ACE! (-2)' },
          { weight: 0.34, result: 'par', scramble: true, flight: { type: 'tree', tree: 'riverPine', then: 'forward', rest: 'pineForward' }, text: '🌳 Smacked the pine past the river, but it kicked forward. Pitched up to C1 and saved Par. (E)' },
          { weight: 0.37, result: 'bogey', flight: { type: 'tree', tree: 'riverPine', then: 'drop' }, text: '🌳 The pine past the river swatted it straight down. Long scramble from the roots, Bogey (+1).' },
          { weight: 0.18, result: 'bogey', hitWater: true, flight: { type: 'tree', tree: 'riverPine', then: 'water', rest: 'riverByPine' }, text: '🌳💦 Hit the pine past the river and kicked right back into the water! Drop zone putt for Bogey (+1).' },
          { weight: 'rest', result: 'doubleBogey', hitWater: true, flight: { type: 'tree', tree: 'riverPine', then: 'water', rest: 'riverByPine' }, text: '🌳💦 That pine sent it back into the drink... and the drop zone putt missed. Double Bogey (+2).' },
        ],
      },
      {
        id: 'river',
        kind: 'water',
        chance: { driver: 0.04, mid: 0.06, putter: 0.09 },
        results: [
          { weight: 0.02, result: 'waterSkipAce', flight: { type: 'skip', ace: true }, text: '🌊🥏 Skipped off the river and straight into the chains! WATER SKIP ACE! (-2)' },
          { weight: 0.15, result: 'par', scramble: true, flight: { type: 'skip' }, text: '💦🥏 Skipped off the river and up onto the far bank! Scrambled to C1 for Par. (E)' },
          { weight: 0.55, result: 'bogey', flight: { type: 'water', spot: 'river' }, text: '💦 Came up short and splashed into the river. Good drop zone putt for Bogey (+1).' },
          { weight: 'rest', result: 'doubleBogey', flight: { type: 'water', spot: 'river' }, text: '💦 Splash! Into the river, and the drop zone putt missed too. Double Bogey (+2).' },
        ],
      },
    ],
    clean: {
      results: [
        { weight: { driver: 0.1, mid: 0.05, putter: 0.01 }, result: 'ace', flight: { type: 'basket' }, text: '🥏 ⛓️ ACE!! Smashed the chains off the tee! (-2)' },
        {
          weight: { driver: 0.2, mid: 0.45, putter: 0.7 },
          result: 'birdie',
          variants: [
            { text: '🥏 Parked it in C1! Easy tap-in Birdie. (-1)', flight: { type: 'land', spot: 'underBasket' } },
            { text: '🥏 Threaded the gap, cleared the river and landed in C1. Drained it for Birdie. (-1)', flight: { type: 'land', spot: 'c1Short' } },
            { text: '🥏 Stuck the hill right under the basket. Tap-in Birdie. (-1)', flight: { type: 'land', spot: 'underBasket' } },
            { text: '🥏 Just past the pin, but the C1 comebacker was pure. Birdie! (-1)', flight: { type: 'land', spot: 'c1Past' } },
          ],
        },
        {
          weight: { driver: 0.3, mid: 0.15, putter: 0.05 },
          result: 'bogey',
          variants: [
            { text: '💨 Flew past the basket and rolled down the back of the hill. Missed the comebacker from C2. Bogey (+1).', flight: { type: 'long' } },
            { text: '💨 Way too much juice! Sailed off the back of the hill, pitched up and two-putted. Bogey (+1).', flight: { type: 'long' } },
          ],
        },
        {
          weight: 'rest',
          result: 'par',
          variants: [
            { text: '⛓️🤏 Landed safe in C1, but the putt spit out of the chains. Par. (E)', flight: { type: 'land', spot: 'c1Short' } },
            { text: '💨 Sailed just past the basket. The C1 comebacker caught cage. Par. (E)', flight: { type: 'land', spot: 'c1Past' } },
            { text: '💨 Flew past the basket into C2. Comebacker came up short, tap-in Par. (E)', flight: { type: 'land', spot: 'c2Past' } },
            { text: '🥏 Came up short in C2. Lagged it close and tapped in for Par. (E)', flight: { type: 'land', spot: 'c2Short' } },
          ],
        },
      ],
    },
  },
};

// --- Phase 2 holes (hidden in v1.0) -------------------------------------------
// Outcome tables, records and unlock rules are ported from the prototype.
// They still need a `scene` (HUD art) and `map` before they can be shown.

const MAPLE_14 = {
  id: 'maple-14',
  courseId: 'maple-hill',
  name: 'Maple Hill #14',
  distance: '320ft',
  par: 3,
  wind: '14mph Headwind',
  env: 'water',
  caddy: 'Famous water carry. Need enough speed to clear the wall, but dont go long into the woods!',
  mapColor: '#0ea5e9',
  unlockStatus: 'locked',
  unlockMessage: 'Score -2 or better on Course 1 to unlock this legendary water carry!',
  unlock: { afterHole: 'course-1', maxScore: -2, title: '🗺️ NEW COURSE UNLOCKED! 🗺️', text: 'Incredible round on Course 1! You unlocked Maple Hill Hole 14!' },
  achievements: [
    { discId: 'trail', title: '🏆 FLAWLESS WATER CARRY! 🏆', check: (s) => s.score <= -1 && s.waterHits === 0 },
  ],
  visible: false,
  scene: null,
  map: null,
  records: [
    { id: 'throws', label: 'Most Throws', icon: '🥏', tone: 'slate', metric: (e) => e.attempts },
    { id: 'waterSkipAces', label: 'Water Skip Aces', icon: '🌊', tone: 'sky', legendary: true, metric: (e) => e.waterSkipAces },
    { id: 'streak', label: 'Birdie Streak', icon: '🔥', tone: 'red', metric: (e) => e.bestStreak },
    { id: 'bogeys', label: 'Most Bogeys', icon: '🗑️', tone: 'stone', metric: (e) => (e.bogeys || 0) + (e.doubleBogeys || 0) },
    { id: 'water', label: 'Most Discs Wet', icon: '💦', tone: 'sky', metric: (e) => e.waterHits },
    { id: 'aces', label: 'Most Aces', icon: '🎯', tone: 'amber', metric: (e) => e.aces },
  ],
  throws: {
    hazard: {
      kind: 'water',
      chance: 0.35,
      results: [
        { weight: 0.2, result: 'par', scramble: true, text: '💦 Splashed short! Miraculous drop zone putt saves Par (E).' },
        { weight: 0.5, result: 'bogey', text: '💦 Hit the wall, into the drink. Good drop zone putt for Bogey (+1).' },
        { weight: 'rest', result: 'doubleBogey', text: '💦 Splash! And missed the drop zone putt into the water again! Double Bogey (+2).' },
      ],
    },
    clean: {
      results: [
        { weight: 0.01, result: 'waterSkipAce', text: '🌊🥏 MASSIVE WATER SKIP... ACE!! (-2)' },
        { weight: 0.49, result: 'birdie', text: '🥏 Cleared the wall! Tap-in Birdie. (-1)' },
        { weight: 0.3, result: 'par', text: '🌳 Went deep into the woods. Good upshot for Par. (E)' },
        { weight: 'rest', result: 'bogey', hitTree: true, text: '🌳 Kicked deep into the woods, missed the par save. (+1)' },
      ],
    },
  },
};

const MILO_6 = {
  id: 'milo',
  courseId: 'milo-mciver-west',
  name: 'Milo McIver West "Philo" #6',
  distance: '850ft',
  par: 5,
  wind: '8mph Tailwind',
  env: 'woods',
  caddy: 'Thick Oregon woods par 5. A grueling fairway where an early tree kick means taking your medicine to save bogey.',
  mapColor: '#064e3b',
  unlockStatus: 'locked',
  unlockMessage: 'Score -5 or better with 20+ throws on Maple Hill to unlock the final boss map!',
  unlock: { afterHole: 'maple-14', maxScore: -5, minThrows: 20, title: '🗺️ THE FINAL BOSS UNLOCKED! 🗺️', text: 'Masterful round at Maple Hill. You have unlocked the legendary Milo McIver Philo Hole!' },
  achievements: [{ discId: 'destroyer', title: '⭐ THE ALBATROSS DISC! ⭐', check: () => true }],
  visible: false,
  scene: null,
  map: null,
  records: [
    { id: 'throws', label: 'Most Throws', icon: '🥏', tone: 'slate', metric: (e) => e.attempts },
    { id: 'albatrosses', label: 'Albatrosses', icon: '🦅', tone: 'amber', legendary: true, metric: (e) => e.albatrosses },
    { id: 'streak', label: 'Birdie Streak', icon: '🔥', tone: 'red', metric: (e) => e.bestStreak },
    { id: 'bogeys', label: 'Most Bogeys', icon: '🗑️', tone: 'stone', metric: (e) => (e.bogeys || 0) + (e.doubleBogeys || 0) },
    { id: 'scrambles', label: 'Most Scrambles', icon: '🛟', tone: 'sky', metric: (e) => e.scrambles },
    { id: 'trees', label: 'Most Trees', icon: '🌳', tone: 'emerald', metric: (e) => e.treesHit },
  ],
  throws: {
    hazard: {
      kind: 'tree',
      chance: 0.4,
      results: [
        { weight: 0.15, result: 'par', scramble: true, text: '🌳 Early tree, but an unbelievable scramble up the fairway to save Par. (E)' },
        { weight: 0.45, result: 'bogey', text: '🌳 Caught late in the thicket. Good upshot for Bogey. (+1)' },
        { weight: 'rest', result: 'doubleBogey', text: '🌳 Pinballed deep into the Oregon thicket. Taking medicine. Double Bogey. (+2)' },
      ],
    },
    clean: {
      results: [
        { weight: 0.01, result: 'albatross', text: '🥏 ⛓️ THE PHILO ALBATROSS!! Smashed the chains from the fairway! (-3)' },
        { weight: 0.05, result: 'eagle', text: '🦅 Massive drive, threaded the thick woods for a tap-in Eagle! (-2)' },
        { weight: 0.34, result: 'birdie', text: '🥏 Great placement shots down the fairway. Tapped in for Birdie. (-1)' },
        { weight: 0.4, result: 'par', text: '⛓️ Solid hole. Navigated the fairway for a stress-free Par. (E)' },
        { weight: 'rest', result: 'bogey', text: '💨 Off the fairway late. Missed the long comebacker. (+1)' },
      ],
    },
  },
};

export const HOLES = [COURSE_1, MAPLE_14, MILO_6];
export const VISIBLE_HOLES = HOLES.filter((h) => h.visible);
export const DEFAULT_HOLE_ID = 'course-1';
export const getHole = (id) => HOLES.find((h) => h.id === id) ?? COURSE_1;

// --- Outcome engine -----------------------------------------------------------

const weightOf = (entry, discType) =>
  typeof entry.weight === 'number' ? entry.weight : entry.weight?.[discType] ?? 0;

const chanceOf = (hazard, discType) =>
  typeof hazard.chance === 'number' ? hazard.chance : hazard.chance?.[discType] ?? 0;

/** A hole's hazards as a list (Phase 2 holes still use a single `hazard`). */
export const hazardsOf = (hole) => hole.throws.hazards ?? (hole.throws.hazard ? [hole.throws.hazard] : []);

function pickWeighted(results, discType, roll) {
  let acc = 0;
  for (const entry of results) {
    if (entry.weight === 'rest') continue;
    acc += weightOf(entry, discType);
    if (roll < acc) return entry;
  }
  return results.find((e) => e.weight === 'rest') ?? results[results.length - 1];
}

let throwSeq = 0;

/**
 * Roll one throw on `hole` with `disc`. Returns everything the HUD (flight
 * path), stats (flags) and UI (text/tone) need.
 */
export function rollThrow(hole, disc, rng = Math.random) {
  const discType = disc?.type ?? 'mid';
  const hazardRoll = rng();
  let acc = 0;
  let hazard = null;
  for (const h of hazardsOf(hole)) {
    acc += chanceOf(h, discType);
    if (hazardRoll < acc) {
      hazard = h;
      break;
    }
  }
  const entry = pickWeighted(hazard ? hazard.results : hole.throws.clean.results, discType, rng());
  const variant = entry.variants ? entry.variants[Math.floor(rng() * entry.variants.length)] : entry;
  const def = RESULTS[entry.result];
  throwSeq += 1;
  return {
    id: `${Date.now().toString(36)}-${throwSeq}`,
    holeId: hole.id,
    disc: disc ? { id: disc.id, name: disc.name, color: disc.color } : null,
    result: entry.result,
    label: def.label,
    score: def.score,
    cash: def.cash,
    tone: def.tone,
    text: variant.text ?? entry.text,
    flight: variant.flight ?? entry.flight ?? { type: 'land' },
    hazard: hazard?.id ?? hazard?.kind ?? null,
    hitTree: entry.hitTree ?? hazard?.kind === 'tree',
    hitWater: entry.hitWater ?? hazard?.kind === 'water',
    scramble: !!entry.scramble,
  };
}

/** Clean-line ace/birdie odds + total hazard risk for a disc type (Disc Bag hints). */
export function cleanOdds(hole, discType) {
  const results = hole.throws.clean.results;
  const pct = (name) => {
    const entry = results.find((r) => r.result === name);
    return entry && entry.weight !== 'rest' ? Math.round(weightOf(entry, discType) * 100) : 0;
  };
  const hazard = hazardsOf(hole).reduce((sum, h) => sum + chanceOf(h, discType), 0);
  return { ace: pct('ace'), birdie: pct('birdie'), hazard: Math.round(hazard * 100) };
}
