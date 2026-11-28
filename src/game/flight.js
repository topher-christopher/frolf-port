// Disc flight geometry. A flight is a list of timed segments in artwork
// coordinates; `sampleFlight(flight, t)` is called every animation frame with
// t ∈ [0, 1] (derived from scroll progress), so it must stay allocation-light.

/** Scroll-progress thresholds for one throw (0 = tee, 1 = leaderboard). */
export const TIMING = {
  reset: 0.01, // back at the tee → re-tee
  release: 0.03, // disc leaves the hand (outcome is rolled here)
  followThrough: 0.15, // golfer switches to the follow-through frame
  resolve: 0.95, // result is scored
};

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - t) * (1 - t);
const easeIn = (t) => t * t;

function arc(t0, t1, a, b, height) {
  const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - height * 2 };
  return { kind: 'arc', t0, t1, a, b, c, spin: true };
}
const fall = (t0, t1, a, b) => ({ kind: 'fall', t0, t1, a, b, spin: true });
const roll = (t0, t1, a, b) => ({ kind: 'roll', t0, t1, a, b, spin: true });
const settle = (t0, t1, a, b) => ({ kind: 'settle', t0, t1, a, b, spin: false });
const sink = (t0, t1, a) => ({ kind: 'sink', t0, t1, a, b: { x: a.x + 4, y: a.y + 7 }, spin: false });
const gone = (t0, a) => ({ kind: 'settle', t0, t1: 1, a, b: a, spin: false, alpha: 0 });

/**
 * Build the flight for a rolled throw on a hole's scene.
 * Returns segments plus effect cues: `impact` (tree hit), `splash` (water),
 * `inBasket` and `sunk` (disc hidden once scored).
 */
export function buildFlight(scene, spec) {
  const { release, chains, tray, obstacles = {}, spots, arcHeight: h } = scene;
  const segs = [];
  let inBasket = false;
  let sunk = false;
  let impact = null;
  let splash = null;

  const intoWater = (t, spot) => {
    splash = { x: spot.x, y: spot.y, at: t };
    sunk = true;
    segs.push(sink(t, Math.min(1, t + 0.12), spot));
    if (t + 0.12 < 1) segs.push(gone(t + 0.12, spot));
  };

  switch (spec.type) {
    case 'basket':
      inBasket = true;
      segs.push(arc(0, 0.9, release, chains, h.drive), settle(0.9, 1, chains, tray));
      break;

    case 'long':
      segs.push(arc(0, 0.82, release, spots.longOver, h.land), fall(0.82, 1, spots.longOver, spots.long));
      break;

    case 'water': {
      const spot = spots[spec.spot] ?? spots.river;
      segs.push(arc(0, 0.62, release, spot, h.short));
      intoWater(0.62, spot);
      break;
    }

    case 'skip': {
      const water = spots.riverSkip;
      const bank = spots.farBank;
      splash = { x: water.x, y: water.y, at: 0.55 };
      segs.push(arc(0, 0.55, release, water, h.short));
      if (spec.ace) {
        inBasket = true;
        segs.push(arc(0.55, 0.92, water, chains, h.drive), settle(0.92, 1, chains, tray));
      } else {
        segs.push(arc(0.55, 0.8, water, bank, h.skip), settle(0.8, 1, bank, { x: bank.x + 6, y: bank.y }));
      }
      break;
    }

    case 'tree': {
      const tree = obstacles[spec.tree];
      const at = tree.at;
      impact = { x: tree.impact.x, y: tree.impact.y, at, obstacle: spec.tree };
      segs.push(arc(0, at, release, tree.impact, tree.approachHeight ?? h.short));

      if (spec.then === 'kickAce') {
        inBasket = true;
        segs.push(arc(at, 0.92, tree.impact, chains, h.kick), settle(0.92, 1, chains, tray));
      } else if (spec.then === 'water') {
        const spot = spots[spec.rest] ?? spots.river;
        // Far from the water (tee pines): the nipped disc limps on in a slow,
        // low glide. Close (river pine): it kicks straight back and drops.
        const far = Math.abs(spot.x - tree.impact.x) > 400;
        const tWater = far ? 0.75 : at + 0.2;
        segs.push(far ? arc(at, tWater, tree.impact, spot, h.glide) : fall(at, tWater, tree.impact, spot));
        intoWater(tWater, spot);
      } else if (spec.then === 'forward') {
        const spot = spots[spec.rest] ?? tree.base;
        segs.push(arc(at, at + 0.25, tree.impact, spot, 22), settle(at + 0.25, 1, spot, { x: spot.x + 6, y: spot.y }));
      } else {
        const rest = spots[spec.rest] ?? tree.base;
        segs.push(fall(at, at + 0.18, tree.impact, tree.base));
        segs.push(rest === tree.base ? settle(at + 0.18, 1, tree.base, tree.base) : roll(at + 0.18, 1, tree.base, rest));
      }
      break;
    }

    case 'land':
    default: {
      const spot = spots[spec.spot] ?? spots.c1Short;
      segs.push(arc(0, 0.9, release, spot, h.land), settle(0.9, 1, spot, { x: spot.x + 8, y: spot.y }));
    }
  }

  const last = segs[segs.length - 1];
  const end = inBasket ? chains : splash && sunk ? { x: splash.x, y: splash.y } : last.b;
  return { segments: segs, inBasket, sunk, impact, splash, end };
}

const out = { x: 0, y: 0, angle: 0, spin: false, alpha: 1 };

/** Position, tilt and opacity of the disc at flight time t (reuses one object). */
export function sampleFlight(flight, t) {
  const tt = clamp01(t);
  const segs = flight.segments;
  let seg = segs[segs.length - 1];
  for (let i = 0; i < segs.length; i++) {
    if (tt <= segs[i].t1) {
      seg = segs[i];
      break;
    }
  }
  const u = clamp01((tt - seg.t0) / (seg.t1 - seg.t0 || 1));
  const { a, b } = seg;

  if (seg.kind === 'arc') {
    const c = seg.c;
    const iu = 1 - u;
    out.x = iu * iu * a.x + 2 * iu * u * c.x + u * u * b.x;
    out.y = iu * iu * a.y + 2 * iu * u * c.y + u * u * b.y;
    const dx = 2 * iu * (c.x - a.x) + 2 * u * (b.x - c.x);
    const dy = 2 * iu * (c.y - a.y) + 2 * u * (b.y - c.y);
    out.angle = Math.max(-18, Math.min(18, ((Math.atan2(dy, dx) * 180) / Math.PI) * 0.5));
  } else if (seg.kind === 'fall') {
    out.x = lerp(a.x, b.x, easeOut(u));
    out.y = lerp(a.y, b.y, easeIn(u));
    out.angle = 35 * Math.sin(u * Math.PI * 3);
  } else if (seg.kind === 'roll') {
    out.x = lerp(a.x, b.x, easeOut(u));
    out.y = lerp(a.y, b.y, easeOut(u));
    out.angle = -70 * (1 - u);
  } else {
    out.x = lerp(a.x, b.x, easeOut(u));
    out.y = lerp(a.y, b.y, easeOut(u));
    out.angle = 0;
  }
  out.alpha = seg.kind === 'sink' ? 1 - u : seg.alpha ?? 1;
  out.spin = seg.spin && u < 1;
  return out;
}

/** Map scroll progress to flight time. */
export const flightTime = (p) => clamp01((p - TIMING.release) / (TIMING.resolve - TIMING.release));
