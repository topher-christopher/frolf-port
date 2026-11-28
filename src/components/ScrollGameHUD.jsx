import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Sprite from './Sprite';
import StatsBar from './hud/StatsBar';
import { hotFlags } from './hud/HotFlags';
import OutcomeToast, { TOAST_SECONDS } from './hud/OutcomeToast';
import { BasketArt, BirdArt, FelonArt, GolferArt, SceneBackdrop } from './hud/art';
import { asset } from '../lib/asset';
import { useFirstAvailable } from '../hooks/useImageStatus';
import { useSkyMask } from '../hooks/useSkyMask';
import { rollThrow } from '../data/courses';
import { TIMING, buildFlight, flightTime, sampleFlight } from '../game/flight';
import { formatScore, nightOpacityFor } from '../game/stats';

// ---------------------------------------------------------------------------
// Scroll engine overview
//  • One passive scroll listener schedules at most one rAF per frame.
//  • The scroll "track" runs from the top of the page to the leaderboard
//    (trackEndRef), so a throw lands right where you save your score.
//  • Each frame: track progress → throw state machine → imperative
//    translate3d writes on the camera, foreground grass and disc.
//  • React only re-renders on discrete events (release, score, re-tee).
//  • Sky layer (stars, moon, birds) lives in world space and is masked to
//    sky pixels, so it pans with the art and hides behind the trees.
// ---------------------------------------------------------------------------

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (t) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const FOREGROUND_SPEED = 1.35; // grass strip moves faster than the art → depth
const CAMERA_LEAD = 0.42; // disc sits ~42% across the viewport while following
const TRACK_END_PADDING = 24; // px of breathing room under the leaderboard

function computeLayout(viewW, viewH, scene) {
  const { width: W, height: H } = scene.size;
  const { targetVisibleWidth, maxCropTop, endX } = scene.framing;
  const minScale = Math.max(viewH / H, viewW / W);
  const maxScale = Math.max(minScale, viewH / (H - maxCropTop));
  const scale = clamp(viewW / targetVisibleWidth, minScale, maxScale);
  const worldH = H * scale;
  const grassH = clamp(34 * scale, 14, 28);
  return {
    viewW,
    viewH,
    scale,
    worldW: W * scale,
    worldH,
    top: viewH - worldH, // bottom-anchored: any crop comes off the sky
    camMax: Math.max(0, Math.min(W, endX) * scale - viewW),
    disc: clamp(34 * scale, 21, 30),
    grassH,
    grassTile: (grassH * 160) / 26,
  };
}

/** Absolute box for a sprite whose anchor is bottom-centre at (x, y). */
const footBox = (x, y, h, aspect, s) => ({ left: x * s - (h * aspect * s) / 2, top: (y - h) * s, width: h * aspect * s, height: h * s });

// Deterministic pseudo-random so the star field is identical every visit.
const prand = (n) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const LEAVES = [[-26, -18], [-14, -30], [4, -34], [18, -22], [-30, 4], [26, 2], [-12, 20], [14, 24]];
const DROPS = [[-16, -22], [-9, -30], [-3, -36], [4, -33], [10, -28], [17, -20], [-20, -12], [21, -10]];

const GRASS_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 26' preserveAspectRatio='none'%3E%3Cpath fill='%230a1710' d='M0 26V20Q4 8 6 20Q9 4 12 20Q14 12 16 20H30Q33 10 35 20Q38 2 41 19Q43 11 46 20H70Q72 14 74 21H96Q99 6 101 20Q104 12 106 20Q108 3 111 20H136Q139 12 141 21Q144 7 147 20H160V26Z'/%3E%3C/svg%3E\")";

function Backdrop({ bg }) {
  if (!bg) return null;
  if (bg.mode === 'panorama') {
    return <img src={asset(bg.src)} alt="" className="absolute inset-0 h-full w-full max-w-none" draggable={false} decoding="async" fetchpriority="high" />;
  }
  if (bg.mode === 'tile') {
    return (
      <div
        className="absolute inset-0"
        style={{ backgroundImage: `url("${asset(bg.src)}")`, backgroundRepeat: 'repeat-x', backgroundPosition: 'left bottom', backgroundSize: 'auto 100%' }}
      />
    );
  }
  return <SceneBackdrop />;
}

/** Stars, moon and birds — world space, masked to sky pixels. */
function SkyLayer({ sky, size, layout, maskUrl, night, active }) {
  const s = layout.scale;
  const stars = useMemo(
    () =>
      Array.from({ length: sky.stars?.count ?? 0 }, (_, i) => ({
        x: prand(i * 3 + 1) * size.width,
        y: 6 + prand(i * 7 + 2) * ((sky.stars?.maxY ?? 120) - 6),
        big: prand(i * 11 + 5) > 0.82,
        delay: -prand(i * 13 + 3) * 3,
      })),
    [sky, size.width],
  );
  const mask = maskUrl
    ? { WebkitMaskImage: `url("${maskUrl}")`, maskImage: `url("${maskUrl}")`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }
    : null;
  const isNight = night > 0.5;
  const moonSize = sky.moon ? clamp(sky.moon.size * s, 14, 34) : 0;

  return (
    <div className="pointer-events-none absolute inset-0" style={mask ?? undefined} aria-hidden="true">
      <div className={`absolute inset-0 transition-opacity duration-[2000ms] ${isNight ? '' : 'sky-off'}`} style={{ opacity: isNight ? 1 : 0 }}>
        {stars.map((st, i) => (
          <span
            key={i}
            className={`hud-star ${st.big ? 'is-big' : ''}`}
            style={{ left: st.x * s, top: st.y * s, animationDelay: `${st.delay}s` }}
          />
        ))}
        {sky.moon && (
          <span className="hud-moon" style={{ left: sky.moon.x * s - moonSize / 2, top: sky.moon.y * s - moonSize / 2, width: moonSize, height: moonSize }} />
        )}
      </div>

      <div className={`absolute inset-0 transition-opacity duration-[2000ms] ${!isNight && active ? '' : 'sky-off'}`} style={{ opacity: isNight ? 0 : 0.8 }}>
        {sky.birds?.map((b, i) => {
          const w = clamp(b.size * s, 12, 26);
          const duration = (size.width + 160) / b.speed; // constant pace in art px/s
          return (
            <div
              key={i}
              className="hud-bird"
              style={{
                top: b.y * s,
                width: w,
                height: w * 0.42,
                '--from': b.reverse ? `${layout.worldW + 60}px` : '-60px',
                '--to': b.reverse ? '-60px' : `${layout.worldW + 60}px`,
                animationDuration: `${duration}s`,
                animationDelay: `${-duration * (b.offset ?? 0)}s`,
              }}
            >
              <div className="hud-bird__bob" style={{ animationDelay: `${-i * 1.1}s` }}>
                <div className={b.reverse ? 'h-full w-full -scale-x-100' : 'h-full w-full'}>
                  <Sprite src={sky.bird} className="h-full w-full object-contain" fallback={<BirdArt />} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ScrollGameHUD({
  hole,
  disc,
  run,
  lastThrow,
  paused,
  zen,
  onToggleZen,
  onThrowResolved,
  onRetee,
  felonFound,
  onFindFelon,
  trackEndRef,
  mode = 'round',
  canThrow = true,
  roundHoles = 18,
  roundSaved = false,
  onNewRound,
}) {
  const scene = hole.scene;
  const active = !paused && !zen;

  const sceneRef = useRef(null);
  const worldRef = useRef(null);
  const grassRef = useRef(null);
  const discRef = useRef(null);
  const golferRef = useRef(null);
  const obstacleEls = useRef({});
  const burstRef = useRef(null);
  const splashRef = useRef(null);
  const basketRef = useRef(null);
  const meterRef = useRef(null);
  const layoutRef = useRef(null);
  const scheduleRef = useRef(() => {});
  const engine = useRef({ phase: 'init', flight: null, result: null, p: 0, inactive: false, cache: {} });

  // Latest props for the rAF loop without re-subscribing listeners.
  const live = useRef(null);
  live.current = { hole, disc, active, onThrowResolved, onRetee, trackEndRef, mode, canThrow };

  const [layout, setLayout] = useState(null);
  const [phase, setPhase] = useState('init');
  const [throwDisc, setThrowDisc] = useState(null);
  const [airMode, setAirMode] = useState(null);
  const [fx, setFx] = useState({ impact: null, splash: null });
  const [pop, setPop] = useState(null);
  const [toastOn, setToastOn] = useState(false);

  const bgIndex = useFirstAvailable(scene.backgrounds.map((b) => b.src));
  const bg = bgIndex == null ? null : bgIndex >= 0 ? scene.backgrounds[bgIndex] : { mode: 'vector' };
  const skyMaskUrl = useSkyMask(scene.sky, bg?.mode === 'panorama' ? bg.src : null);
  // Panorama skies need the mask before stars/birds can show (or they'd sit on top of the trees).
  const skyReady = !!bg && !!scene.sky && (bg.mode !== 'panorama' || !!skyMaskUrl);

  // Layout: recompute world scale when the HUD resizes.
  useLayoutEffect(() => {
    const el = sceneRef.current;
    if (!el) return undefined;
    const update = () => {
      const next = computeLayout(el.clientWidth, el.clientHeight, scene);
      const prev = layoutRef.current;
      if (prev && prev.viewW === next.viewW && prev.viewH === next.viewH) return;
      layoutRef.current = next;
      engine.current.cache = {};
      setLayout(next);
      scheduleRef.current();
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [scene]);

  // The engine: subscribe once, drive everything through refs.
  useEffect(() => {
    const e = engine.current;
    let raf = 0;
    let trackLength = 1;

    // Track = top of page → leaderboard bottom (or page bottom as a fallback).
    const measure = () => {
      const docMax = document.documentElement.scrollHeight - window.innerHeight;
      const endEl = live.current.trackEndRef?.current;
      let end = docMax;
      if (endEl) {
        const r = endEl.getBoundingClientRect();
        end = Math.min(docMax, r.bottom + window.scrollY - window.innerHeight + TRACK_END_PADDING);
      }
      trackLength = Math.max(1, end);
    };
    const progress = () => clamp(window.scrollY / trackLength, 0, 1);
    const go = (next) => {
      e.phase = next;
      setPhase(next);
    };

    const step = (p) => {
      const { hole: h, disc: d } = live.current;
      if ((e.phase === 'resolved' || e.phase === 'parked') && p <= TIMING.reset) {
        e.flight = null;
        e.result = null;
        setPop(null);
        setThrowDisc(null);
        go('ready');
        live.current.onRetee?.();
      }
      if (e.phase === 'ready' && p > TIMING.release && !live.current.canThrow) {
        // Round card is full: no throw — scrolling just previews the hole.
        go('parked');
      }
      if (e.phase === 'ready' && p > TIMING.release) {
        e.result = { ...rollThrow(h, d), mode: live.current.mode };
        e.flight = buildFlight(h.scene, e.result.flight);
        setFx({ impact: e.flight.impact, splash: e.flight.splash });
        setThrowDisc(d);
        setAirMode(e.result.mode);
        go('flying');
      }
      if (e.phase === 'flying' && p >= TIMING.resolve) {
        const end = e.flight.end;
        setPop({
          id: e.result.id,
          x: end.x,
          y: Math.min(end.y, h.scene.size.height - 24),
          label: e.result.label,
          score: e.result.score,
          tone: e.result.tone,
        });
        go('resolved');
        live.current.onThrowResolved?.(e.result);
      }
    };

    const draw = (p) => {
      const L = layoutRef.current;
      if (!L || !worldRef.current) return;
      const sc = live.current.hole.scene;
      const s = L.scale;
      const c = e.cache;
      const f = e.flight;

      // Golfer frame (swapped via data attribute → CSS, no re-render).
      const frame = p < TIMING.release ? 0 : p < TIMING.followThrough ? 1 : 2;
      if (c.frame !== frame && golferRef.current) {
        c.frame = frame;
        golferRef.current.dataset.frame = String(frame);
      }

      // Flight meter in the stats bar: fills toward the score, drains on the
      // walk back to the tee. Cached on the node, which can remount.
      const meter = meterRef.current;
      if (meter) {
        const fill = Math.round(clamp((p - TIMING.release) / (TIMING.resolve - TIMING.release), 0, 1) * 500) / 500;
        if (meter.__fill !== fill) {
          meter.__fill = fill;
          meter.style.transform = `scaleX(${fill})`;
        }
      }

      // Disc position in art coordinates.
      let x = 0;
      let y = 0;
      let angle = 0;
      let spin = false;
      let alpha = 1;
      let visible = true;
      if (e.phase === 'flying' && p >= TIMING.release) {
        const pt = sampleFlight(f, flightTime(p));
        x = pt.x;
        y = pt.y;
        angle = pt.angle;
        spin = pt.spin;
        alpha = pt.alpha;
      } else if (e.phase === 'flying' || e.phase === 'ready') {
        x = sc.hand.x;
        y = sc.hand.y;
      } else if (e.phase === 'resolved' && !f.inBasket && !f.sunk) {
        x = f.end.x;
        y = f.end.y;
      } else {
        visible = false;
      }

      // Camera: follow the disc; after scoring, ease back toward the tee as
      // the player scrolls up; when parked, pan with scroll as a preview.
      const follow = (wx) => clamp(wx * s - L.viewW * CAMERA_LEAD, 0, L.camMax);
      let cam = 0;
      if (e.phase === 'flying') cam = follow(x);
      else if (e.phase === 'resolved') cam = follow(f.end.x) * smooth((p - TIMING.reset) / (TIMING.resolve - TIMING.reset));
      else if (e.phase === 'parked') cam = L.camMax * smooth(p);
      cam = Math.round(cam * 10) / 10;

      if (c.cam !== cam) {
        c.cam = cam;
        worldRef.current.style.transform = `translate3d(${-cam}px,0,0)`;
        if (grassRef.current) {
          grassRef.current.style.transform = `translate3d(${-((cam * FOREGROUND_SPEED) % L.grassTile)}px,0,0)`;
        }
      }

      const d = discRef.current;
      if (d) {
        if (visible) {
          const half = L.disc / 2;
          d.style.transform = `translate3d(${(x * s - half).toFixed(1)}px,${(y * s - half).toFixed(1)}px,0) rotate(${angle.toFixed(1)}deg)`;
        }
        const opacity = visible ? Math.round(alpha * 20) / 20 : 0;
        if (c.opacity !== opacity) {
          c.opacity = opacity;
          d.style.opacity = String(opacity);
        }
        if (c.spin !== spin) {
          c.spin = spin;
          d.dataset.spin = spin ? '1' : '0';
        }
      }

      // Effect cues (tree hit, splash, made basket) — toggled, never re-rendered.
      const t = e.phase === 'flying' ? flightTime(p) : e.phase === 'resolved' ? 1 : -1;
      const hitId = f?.impact && t >= f.impact.at ? f.impact.obstacle : null;
      if (c.hitId !== hitId) {
        if (c.hitId) obstacleEls.current[c.hitId]?.setAttribute('data-hit', '0');
        if (hitId) obstacleEls.current[hitId]?.setAttribute('data-hit', '1');
        burstRef.current?.classList.toggle('is-hit', !!hitId);
        c.hitId = hitId;
      }
      const splashed = !!(f?.splash && t >= f.splash.at);
      if (c.splashed !== splashed) {
        c.splashed = splashed;
        splashRef.current?.classList.toggle('is-hit', splashed);
      }
      const made = e.phase === 'resolved' && !!f?.inBasket;
      if (c.made !== made) {
        c.made = made;
        basketRef.current?.setAttribute('data-made', made ? '1' : '0');
      }
    };

    const tick = () => {
      raf = 0;
      let p = e.p;
      if (live.current.active) {
        p = progress();
        if (e.phase === 'init') go(p > TIMING.release ? 'parked' : 'ready');
        // Scrolled past the tee while the game was hidden/paused: don't
        // auto-throw, ask the player to walk back to the tee instead.
        else if (e.inactive && e.phase === 'ready' && p > TIMING.release) go('parked');
        e.inactive = false;
        step(p);
        e.p = p;
      } else {
        e.inactive = true;
      }
      draw(p);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onResize = () => {
      measure();
      schedule();
    };

    scheduleRef.current = schedule;
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    schedule();

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      scheduleRef.current = () => {};
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
    };
  }, []);

  // Resume / pause → resync once.
  useEffect(() => {
    scheduleRef.current();
  }, [active]);

  // Result toast auto-hides so it never parks on top of the artwork.
  useEffect(() => {
    if (!lastThrow) {
      setToastOn(false);
      return undefined;
    }
    setToastOn(true);
    const id = setTimeout(() => setToastOn(false), TOAST_SECONDS * 1000);
    return () => clearTimeout(id);
  }, [lastThrow]);

  const night = nightOpacityFor(run.attempts);
  const onFire = run.currentStreak >= 3;
  const shownDisc = (phase === 'flying' || phase === 'resolved') && throwDisc ? throwDisc : disc;
  const s = layout?.scale ?? 1;
  const { golfer, basket, obstacles = {}, secrets } = scene;
  const felon = secrets?.felon;
  const felonSize = felon && layout ? clamp(felon.size * s, 16, 26) : 0;

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 transition-transform duration-[400ms] ease-[cubic-bezier(0.25,1,0.5,1)]"
      style={{ transform: zen ? 'translate3d(0, calc(-1 * var(--hud-scene-h)), 0)' : 'translate3d(0, 0, 0)' }}
    >
      <div ref={sceneRef} className="hud-scene relative h-hud-scene select-none overflow-hidden" aria-label={`${hole.name}: scroll the page to throw`}>
        <div className={`absolute inset-0 transition-[filter] duration-300 ${paused ? 'blur-[2px]' : ''}`}>
          {layout && (
            <div ref={worldRef} className="absolute left-0 will-change-transform" style={{ top: layout.top, width: layout.worldW, height: layout.worldH }}>
              <Backdrop bg={bg} />
              <div className="hud-night pointer-events-none absolute inset-0" style={{ opacity: night }} />
              {skyReady && <SkyLayer sky={scene.sky} size={scene.size} layout={layout} maskUrl={skyMaskUrl} night={night} active={active} />}

              {Object.entries(obstacles).map(([id, o]) =>
                o.sprites && o.spriteBox ? (
                  <div
                    key={id}
                    ref={(el) => {
                      obstacleEls.current[id] = el;
                    }}
                    className="hud-obstacle pointer-events-none absolute"
                    data-hit="0"
                    style={{ left: o.spriteBox.x * s, top: o.spriteBox.y * s, width: o.spriteBox.width * s, height: o.spriteBox.height * s }}
                  >
                    <Sprite src={o.sprites.idle} className="obstacle-idle h-full w-full object-contain object-bottom" />
                    <Sprite src={o.sprites.impact} className="obstacle-impact absolute inset-0 h-full w-full object-contain object-bottom" />
                  </div>
                ) : null,
              )}

              <div ref={basketRef} className="hud-basket pointer-events-none absolute" data-made="0" style={footBox(basket.x, basket.y, basket.height, 50 / 80, s)}>
                <Sprite src={basket.sprites.empty} className="basket-empty h-full w-full object-contain object-bottom" fallback={<BasketArt discColor={shownDisc.color} />} />
                <Sprite src={basket.sprites.made} className="basket-made absolute inset-0 h-full w-full object-contain object-bottom" />
              </div>

              <div ref={golferRef} className="hud-golfer pointer-events-none absolute" data-frame="0" style={footBox(golfer.x, golfer.y, golfer.height, 0.64, s)}>
                {golfer.frames.map((src, i) => (
                  <div key={src} className={`golfer-frame golfer-frame-${i} h-full w-full`}>
                    <Sprite src={src} className="h-full w-full object-contain object-bottom" fallback={<GolferArt frame={i} />} />
                  </div>
                ))}
              </div>

              {felon && !felonFound && (
                <button
                  type="button"
                  onClick={onFindFelon}
                  disabled={!active}
                  className="hud-felon absolute"
                  style={{ left: felon.x * s - felonSize / 2, top: felon.y * s - felonSize / 2, width: felonSize, height: felonSize }}
                  title="Is that a disc stuck in the branches...?"
                  aria-label="Is that a disc stuck in the branches...?"
                >
                  <Sprite src="/secret-felon.svg" className="h-full w-full object-contain" fallback={<FelonArt />} />
                </button>
              )}

              <div
                ref={burstRef}
                className="hud-burst pointer-events-none absolute"
                style={{ left: (fx.impact?.x ?? -999) * s, top: (fx.impact?.y ?? -999) * s }}
                aria-hidden="true"
              >
                {LEAVES.map(([dx, dy], i) => (
                  <span key={i} className="hud-leaf" style={{ '--dx': `${dx * s * 1.6}px`, '--dy': `${dy * s * 1.6}px`, animationDelay: `${i * 12}ms` }} />
                ))}
                <span className="hud-fx-text font-pixel">THWACK!</span>
              </div>

              <div
                ref={splashRef}
                className="hud-splash pointer-events-none absolute"
                style={{ left: (fx.splash?.x ?? -999) * s, top: (fx.splash?.y ?? -999) * s }}
                aria-hidden="true"
              >
                <span className="hud-ring" />
                {DROPS.map(([dx, dy], i) => (
                  <span key={i} className="hud-drop" style={{ '--dx': `${dx * s * 1.5}px`, '--dy': `${dy * s * 1.5}px`, animationDelay: `${i * 15}ms` }} />
                ))}
                <span className="hud-fx-text font-pixel">SPLASH!</span>
              </div>

              <div
                ref={discRef}
                className={`hud-disc pointer-events-none absolute left-0 top-0 ${onFire ? 'is-fire' : ''}`}
                style={{ width: layout.disc, height: layout.disc, '--disc': shownDisc.color }}
                aria-hidden="true"
              >
                <Sprite
                  src={shownDisc.sprite}
                  className="hud-disc__img"
                  fallback={
                    <>
                      <span className="hud-disc__rim" />
                      <span className="hud-disc__top" />
                    </>
                  }
                />
              </div>

              {pop && (
                <div key={pop.id} className={`hud-pop tone-${pop.tone}`} style={{ left: pop.x * s, top: pop.y * s }} aria-hidden="true">
                  <span className="font-pixel">{pop.label}</span>
                  <b>{formatScore(pop.score)}</b>
                </div>
              )}
            </div>
          )}

          {layout && (
            <div
              ref={grassRef}
              className="pointer-events-none absolute bottom-0 left-0 will-change-transform"
              style={{
                width: layout.viewW + layout.grassTile * 2,
                height: layout.grassH,
                backgroundImage: GRASS_SVG,
                backgroundRepeat: 'repeat-x',
                backgroundSize: `${layout.grassTile}px ${layout.grassH}px`,
              }}
            />
          )}
        </div>

        {paused && (
          <div className="absolute inset-0 z-20 grid place-items-center bg-black/55">
            <span className="font-pixel text-2xl tracking-[0.3em] text-accent [text-shadow:4px_4px_0_#000] sm:text-4xl">PAUSED</span>
          </div>
        )}
      </div>

      <StatsBar
        run={run}
        phase={phase}
        result={lastThrow}
        airMode={phase === 'flying' ? airMode : null}
        meterRef={meterRef}
        zen={zen}
        onToggleZen={onToggleZen}
        mode={mode}
        roundHoles={roundHoles}
        roundComplete={!canThrow}
        roundSaved={roundSaved}
        onNewRound={onNewRound}
      />
      <OutcomeToast result={lastThrow} visible={toastOn && !paused && !zen} lowered={hotFlags(run).length > 1} />
    </header>
  );
}
