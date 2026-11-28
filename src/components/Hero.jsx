import { useEffect, useRef, useState } from 'react';
import { asset, hasPublicFile } from '../lib/asset';
import { SITE } from '../data/site';

// TOPHER GOLF title screen. The logo bounces around like an old DVD
// screensaver, changing colour on every wall hit — and its path is planned
// so it eventually lands *perfectly* in a corner (~every 30s), then picks a
// new angle from there.

// Add public/banner.jpg to put art behind the title; until then the gradient stands alone.
const heroBackground = [
  hasPublicFile('/banner.jpg') && `url("${asset('/banner.jpg')}")`,
  'radial-gradient(ellipse at 50% 0%, rgba(56,189,248,0.16), transparent 60%)',
  'radial-gradient(ellipse at 50% 110%, rgba(16,185,129,0.14), transparent 60%)',
  'repeating-radial-gradient(circle at 50% 135%, rgba(148,163,184,0.05) 0 2px, transparent 2px 30px)',
  'linear-gradient(#0f172a, #111c33)',
]
  .filter(Boolean)
  .join(', ');

const COLORS = ['#38bdf8', '#10b981', '#f59e0b', '#ec4899', '#a855f7', '#f97316', '#facc15'];
const CORNER_EVERY = 30; // seconds (roughly) between perfect corner hits
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** Triangle wave: distance d bouncing between 0 and L. */
const tri = (d, L) => {
  const p = d % (2 * L);
  return L - Math.abs(p - L);
};

function useDvdBounce(areaRef, logoRef) {
  useEffect(() => {
    const area = areaRef.current;
    const logo = logoRef.current;
    if (!area || !logo) return undefined;

    const center = () => {
      logo.style.transform = `translate3d(${(area.clientWidth - logo.offsetWidth) / 2}px, ${(area.clientHeight - logo.offsetHeight) / 2}px, 0)`;
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      center();
      const ro = new ResizeObserver(center);
      ro.observe(area);
      return () => ro.disconnect();
    }

    // Path: x(t) = tri(vx·t, Lx), y(t) = tri(vy·t, Ly), mirrored by flipX/flipY.
    // With vy = m·Ly·vx / (k·Lx), both axes hit a wall at the same instant
    // T = k·Lx / vx → a perfect corner.
    const s = { Lx: 1, Ly: 1, vx: 90, vy: 60, k: 4, m: 5, T: 1, t: 0, flipX: false, flipY: false, bx: 0, by: 0, color: 0 };
    let raf = 0;
    let last = 0;
    let cornerTimer = 0;

    const measure = () => {
      s.Lx = Math.max(1, area.clientWidth - logo.offsetWidth);
      s.Ly = Math.max(1, area.clientHeight - logo.offsetHeight);
      s.vx = 90 * clamp(area.clientWidth / 1100, 0.6, 1.25);
    };
    const plan = (randomAngle) => {
      measure();
      if (randomAngle) {
        s.k = clamp(Math.round((CORNER_EVERY * s.vx) / s.Lx), 3, 40);
        s.m = Math.max(1, Math.round((s.k * s.Lx * (0.5 + Math.random() * 0.35)) / s.Ly));
      }
      s.vy = (s.m * s.Ly * s.vx) / (s.k * s.Lx);
      s.T = (s.k * s.Lx) / s.vx;
      if (s.t >= s.T) s.t = s.T * 0.5;
      s.bx = Math.floor((s.t * s.vx) / s.Lx);
      s.by = Math.floor((s.t * s.vy) / s.Ly);
    };
    const place = () => {
      const xr = tri(s.t * s.vx, s.Lx);
      const yr = tri(s.t * s.vy, s.Ly);
      const x = s.flipX ? s.Lx - xr : xr;
      const y = s.flipY ? s.Ly - yr : yr;
      logo.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      return { x, y };
    };
    const recolor = () => {
      s.color = (s.color + 1) % COLORS.length;
      logo.style.color = COLORS[s.color];
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      s.t += dt;

      if (s.t >= s.T) {
        // Perfect corner!
        s.t = s.T;
        const { x, y } = place();
        recolor();
        logo.classList.remove('is-corner');
        void logo.offsetWidth; // restart the animation
        logo.classList.add('is-corner');
        clearTimeout(cornerTimer);
        cornerTimer = setTimeout(() => logo.classList.remove('is-corner'), 1700);
        // Re-plan from this corner with a new angle.
        s.flipX = x > s.Lx / 2;
        s.flipY = y > s.Ly / 2;
        s.t = 0;
        plan(true);
        return;
      }

      place();
      const bx = Math.floor((s.t * s.vx) / s.Lx);
      const by = Math.floor((s.t * s.vy) / s.Ly);
      if (bx !== s.bx || by !== s.by) {
        s.bx = bx;
        s.by = by;
        recolor();
      }
    };

    const start = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // Start mid-path from a random corner so the first perfect hit is a surprise.
    s.flipX = Math.random() < 0.5;
    s.flipY = Math.random() < 0.5;
    plan(true);
    s.t = s.T * (0.2 + Math.random() * 0.4);
    plan(false);
    place();

    const ro = new ResizeObserver(() => {
      plan(false);
      place();
    });
    ro.observe(area);
    ro.observe(logo); // web fonts loading change the logo size
    // Only animate while the title screen is on screen.
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    io.observe(area);

    return () => {
      stop();
      clearTimeout(cornerTimer);
      ro.disconnect();
      io.disconnect();
    };
  }, [areaRef, logoRef]);
}

export default function Hero({ onLogoClick }) {
  const [clicks, setClicks] = useState(0);
  const areaRef = useRef(null);
  const logoRef = useRef(null);
  useDvdBounce(areaRef, logoRef);

  return (
    <section
      className="relative h-[240px] overflow-hidden border-b-2 border-line bg-cover bg-center sm:h-[280px]"
      style={{ backgroundImage: heroBackground }}
      aria-label={`${SITE.game} title screen`}
    >
      <div className="hero-scanlines pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Bounce area: the whole banner. The subtext layer sits on top of it. */}
      <div ref={areaRef} className="absolute inset-0">
        <h1 className="m-0">
          <button
            ref={logoRef}
            type="button"
            onClick={() => {
              setClicks((c) => c + 1);
              onLogoClick();
            }}
            className="hero-logo absolute left-0 top-0 cursor-pointer select-none text-center"
            title="Click me..."
            aria-label={SITE.game}
          >
            <span key={clicks} className={`hero-logo__inner block ${clicks ? 'logo-glitch' : ''}`}>
              <span className="block font-pixel text-[clamp(1.5rem,5vw,2.75rem)] leading-none">TOPHER</span>
              <span className="hero-logo__disc mx-auto mt-2 flex w-[92%] items-center justify-center rounded-[50%] py-1 font-pixel text-[clamp(0.7rem,2.1vw,1.15rem)] leading-none tracking-[0.35em] sm:mt-2.5 sm:py-1.5">
                <span className="pl-[0.35em]">GOLF</span>
              </span>
            </span>
            <span className="hero-corner font-pixel" aria-hidden="true">
              PERFECT CORNER!
            </span>
          </button>
        </h1>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 px-4 text-center [text-shadow:0_1px_3px_#0f172a,0_0_10px_#0f172a] sm:bottom-5">
        <p className="blink font-pixel text-[0.55rem] tracking-[0.2em] text-fg/80 sm:text-[0.62rem]" aria-hidden="true">
          SCROLL TO TEE OFF ▼
        </p>
        <p className="mx-auto mt-2 w-fit rounded-full bg-black/60 px-3 py-1 text-[0.6rem] text-muted/80 [text-shadow:none] sm:text-[0.7rem]">
          {SITE.tagline.replace(/topher$/, '')}
          <span className="font-semibold text-fg/80">topher</span> #{SITE.pdga}
        </p>
      </div>
    </section>
  );
}
