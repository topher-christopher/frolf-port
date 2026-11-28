import { useEffect, useRef, useState } from 'react';
import StampArt from './gallery/StampArt';
import { BLANK_OPTIONS, FOIL_OPTIONS } from '../data/discs';
import { asset } from '../lib/asset';
import { monogramDataUri } from '../lib/monogram';
import { useImageStatus } from '../hooks/useImageStatus';

// Foil disc: the stamp is used as a CSS mask over metallic/holo gradients.
// Pointer position drives tilt + glint through CSS variables (no re-renders).
function FoilDisc({ stamp, foil, blank, spin }) {
  const ref = useRef(null);
  const raf = useRef(0);
  const status = useImageStatus(stamp.img);
  const maskUrl = status === 'loaded' ? asset(stamp.img) : status === 'error' ? monogramDataUri(stamp, '#000') : null;
  const mask = maskUrl ? { WebkitMaskImage: `url("${maskUrl}")`, maskImage: `url("${maskUrl}")` } : { opacity: 0 };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const onMove = (ev) => {
    if (ev.pointerType === 'touch') return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const px = (ev.clientX - r.left) / r.width;
    const py = (ev.clientY - r.top) / r.height;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty('--rx', `${((0.5 - py) * 24).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${((px - 0.5) * 24).toFixed(2)}deg`);
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      el.classList.add('is-active');
    });
  };

  const onLeave = () => {
    cancelAnimationFrame(raf.current);
    const el = ref.current;
    ['--rx', '--ry', '--mx', '--my'].forEach((v) => el.style.removeProperty(v));
    el.classList.remove('is-active');
  };

  return (
    <div className="foil-stage w-full max-w-[400px]">
      <div
        ref={ref}
        className={`foil-disc ${spin ? 'is-spinning' : ''}`}
        style={{ '--blank': blank.color, '--rim': blank.rim }}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        role="img"
        aria-label={`${stamp.title} stamped in ${foil.name} foil on a ${blank.name.toLowerCase()} blank`}
      >
        <div className="foil-disc__spinner">
          <div className="foil-layer" style={{ ...mask, backgroundImage: foil.bg }} />
          <div className="foil-layer foil-layer--sheen" style={mask} />
          {foil.holo && <div className="foil-layer foil-layer--holo" style={mask} />}
        </div>
      </div>
    </div>
  );
}

function ArtViewer({ stamp }) {
  const [zoom, setZoom] = useState(false);
  const innerRef = useRef(null);

  useEffect(() => setZoom(false), [stamp.id]);

  const onMove = (ev) => {
    if (!zoom || !innerRef.current) return;
    const r = ev.currentTarget.getBoundingClientRect();
    innerRef.current.style.transformOrigin = `${((ev.clientX - r.left) / r.width) * 100}% ${((ev.clientY - r.top) / r.height) * 100}%`;
  };

  return (
    <div className="w-full max-w-[600px] overflow-hidden rounded-xl border border-line bg-panel p-5">
      <button
        type="button"
        onClick={() => setZoom((z) => !z)}
        onPointerMove={onMove}
        className={`block w-full overflow-hidden rounded-lg ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
        aria-label={zoom ? 'Zoom out' : 'Zoom in to inspect details'}
      >
        <div ref={innerRef} className="transition-transform duration-300" style={{ transform: zoom ? 'scale(2.2)' : 'none' }}>
          <StampArt stamp={stamp} ink="#34d399" className="mx-auto max-h-[60vh] w-full object-contain" />
        </div>
      </button>
      <p className="mt-3 text-center text-xs text-muted">Click the artwork to {zoom ? 'zoom out' : 'zoom in'}.</p>
    </div>
  );
}

function OptionButton({ active, onClick, swatch, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex w-full items-center gap-2.5 rounded-lg border-2 px-2.5 py-2 text-left text-sm transition-colors ${
        active ? 'border-accent bg-accent/10 text-fg' : 'border-line text-fg/90 hover:border-muted'
      }`}
    >
      <span className="h-6 w-6 shrink-0 rounded-full border border-white/20" style={{ background: swatch }} />
      {label}
    </button>
  );
}

function Meta({ stamp }) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="font-bold text-muted">{stamp.date}</span>
        {stamp.manufacturer && <span className="rounded-full border border-line bg-white/10 px-2 py-0.5 font-bold uppercase">{stamp.manufacturer}</span>}
        <span className="rounded-full border border-accent/30 bg-accent/20 px-2 py-0.5 font-bold uppercase text-accent">{stamp.tier}</span>
      </div>
      <p className="text-sm leading-relaxed text-muted">{stamp.description}</p>
    </div>
  );
}

export default function FoilModal({ stamp, list, onClose, onNavigate }) {
  const isDisc = stamp.type === 'disc';
  const [foil, setFoil] = useState(FOIL_OPTIONS[0]);
  const [blank, setBlank] = useState(BLANK_OPTIONS[0]);
  const [spin, setSpin] = useState(false);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const index = list.findIndex((s) => s.id === stamp.id);
  const canNavigate = list.length > 1;

  // Focus the close button on open, restore focus on close.
  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    return () => previous?.focus?.();
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (canNavigate && e.key === 'ArrowRight') onNavigate(1);
      else if (canNavigate && e.key === 'ArrowLeft') onNavigate(-1);
      else if (e.key === 'Tab') {
        const nodes = dialogRef.current?.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])');
        if (!nodes?.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onNavigate, canNavigate]);

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-[60] animate-fade-in overflow-y-auto bg-ink/90 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="foil-modal-title"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative flex min-h-full flex-col items-center justify-center px-4 py-16" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute right-4 top-3 grid h-12 w-12 place-items-center rounded-full text-4xl leading-none text-white/90 transition-colors hover:bg-white/10 hover:text-white sm:right-8 sm:top-5"
          aria-label="Close"
        >
          &times;
        </button>

        <h2 id="foil-modal-title" className="mb-2 text-center font-display text-[clamp(1.5rem,5vw,2.5rem)] font-bold text-accent">
          {isDisc ? 'Interactive Foil Visualizer' : 'High-Res Artwork Viewer'}
        </h2>
        <p className="mb-8 px-2 text-center text-muted">
          {stamp.title} - {isDisc ? 'Hover the disc to inspect the foil!' : 'Detailed apparel layout.'}
        </p>

        <div className="flex w-full max-w-5xl flex-wrap items-center justify-center gap-8">
          {isDisc ? (
            <>
              <FoilDisc stamp={stamp} foil={foil} blank={blank} spin={spin} />
              <div className="w-full max-w-[320px] space-y-5 rounded-xl border border-line bg-panel p-6">
                <div>
                  <h3 className="mb-3 font-display text-lg font-semibold">Select Foil Layer</h3>
                  <div className="grid gap-2">
                    {FOIL_OPTIONS.map((f) => (
                      <OptionButton key={f.name} active={foil.name === f.name} onClick={() => setFoil(f)} swatch={f.bg} label={f.name} />
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-muted">Blank Plastic</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {BLANK_OPTIONS.map((b) => (
                      <OptionButton key={b.name} active={blank.name === b.name} onClick={() => setBlank(b)} swatch={b.color} label={b.name} />
                    ))}
                  </div>
                </div>
                <label className="flex cursor-pointer items-center justify-between gap-3 text-sm text-muted">
                  Spin the disc
                  <input type="checkbox" checked={spin} onChange={(e) => setSpin(e.target.checked)} className="h-4 w-4 accent-sky-400" />
                </label>
                <Meta stamp={stamp} />
              </div>
            </>
          ) : (
            <>
              <ArtViewer stamp={stamp} />
              <div className="w-full max-w-[320px] rounded-xl border border-line bg-panel p-6">
                <h3 className="mb-3 font-display text-lg font-semibold">{stamp.title}</h3>
                <Meta stamp={stamp} />
              </div>
            </>
          )}
        </div>

        {canNavigate && (
          <div className="mt-8 flex items-center gap-4 text-sm text-muted">
            <button type="button" onClick={() => onNavigate(-1)} className="rounded-full border border-line px-4 py-2 transition-colors hover:border-muted hover:text-fg" aria-label="Previous design">
              ← Prev
            </button>
            <span className="tabular-nums">{index + 1} / {list.length}</span>
            <button type="button" onClick={() => onNavigate(1)} className="rounded-full border border-line px-4 py-2 transition-colors hover:border-muted hover:text-fg" aria-label="Next design">
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
