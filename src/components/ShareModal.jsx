import { useEffect, useRef, useState } from 'react';
import { prettyUrl, siteUrl } from '../lib/siteUrl';
import { formatScore } from '../game/stats';
import { SITE } from '../data/site';

/** Preview + share/download the generated card for a round or Driving Range run. */
export default function ShareModal({ summary, renderOptions, onClose }) {
  const [card, setCard] = useState({ status: 'rendering', url: null, blob: null });
  const [copied, setCopied] = useState(false);
  const closeRef = useRef(null);
  const url = siteUrl();

  useEffect(() => {
    let alive = true;
    let objectUrl = null;
    setCard({ status: 'rendering', url: null, blob: null });
    import('../lib/shareCard')
      .then(({ renderShareCard }) => renderShareCard(summary, renderOptions))
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        if (alive) setCard({ status: 'ready', url: objectUrl, blob });
      })
      .catch((err) => {
        console.error('[share] render failed', err);
        if (alive) setCard({ status: 'error', url: null, blob: null });
      });
    return () => {
      alive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [summary, renderOptions]);

  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  const isRound = summary.mode === 'round';
  const filename = `topher-golf-${summary.courseName.toLowerCase().replace(/\s+/g, '-')}-${isRound ? 'round' : 'driving-range'}-${formatScore(summary.score)}.png`;
  const rare = [summary.treeKickAces > 0 && 'TREE KICK ACE', summary.waterSkipAces > 0 && 'WATER SKIP ACE'].filter(Boolean).join(' and a ');
  const recap = isRound
    ? `I shot ${formatScore(summary.score)} (${summary.strokes}) on ${summary.courseName}${summary.attempts < summary.roundHoles ? ` thru ${summary.attempts}` : ''} in ${SITE.game} 🥏 Think you can beat it?`
    : `${summary.attempts} throw${summary.attempts === 1 ? '' : 's'}, ${formatScore(summary.score)} on ${summary.courseName} in ${SITE.game} Driving Range mode 🥏 Think you can beat it?`;
  const message = rare ? `I hit a super rare ${rare}! ${recap}` : recap;

  const file = card.blob ? new File([card.blob], filename, { type: 'image/png' }) : null;
  const canNativeShare = !!file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });

  const download = () => {
    if (!card.url) return;
    const a = document.createElement('a');
    a.href = card.url;
    a.download = filename;
    a.click();
  };

  const share = async () => {
    try {
      await navigator.share({ files: [file], text: `${message} ${url}` });
    } catch (err) {
      if (err?.name !== 'AbortError') download();
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] animate-fade-in overflow-y-auto bg-ink/90 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-title"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative flex min-h-full flex-col items-center justify-center px-4 py-14" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute right-4 top-3 grid h-12 w-12 place-items-center rounded-full text-4xl leading-none text-white/90 transition-colors hover:bg-white/10 sm:right-8 sm:top-5"
          aria-label="Close"
        >
          &times;
        </button>

        <h2 id="share-title" className="mb-1 text-center font-display text-3xl font-bold text-accent">
          Share your {isRound ? 'round' : 'run'}
        </h2>
        <p className="mb-6 text-center text-sm text-muted">{message}</p>

        <div className="w-full max-w-[400px] overflow-hidden rounded-xl border border-line bg-panel shadow-[0_20px_50px_rgba(0,0,0,0.6)]" style={{ aspectRatio: '4 / 5' }}>
          {card.status === 'ready' && <img src={card.url} alt={`Share card: ${message}`} className="h-full w-full object-cover" />}
          {card.status === 'rendering' && <div className="grid h-full place-items-center text-sm text-muted">Drawing your card…</div>}
          {card.status === 'error' && <div className="grid h-full place-items-center p-6 text-center text-sm text-miss">Couldn&rsquo;t draw the card in this browser.</div>}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {canNativeShare && (
            <button type="button" onClick={share} className="rounded-lg bg-accent px-5 py-3 font-bold text-ink transition-colors hover:bg-sky-300">
              Share…
            </button>
          )}
          <button
            type="button"
            onClick={download}
            disabled={card.status !== 'ready'}
            className={`rounded-lg px-5 py-3 font-bold transition-colors disabled:opacity-40 ${canNativeShare ? 'border border-line text-fg hover:border-muted' : 'bg-accent text-ink hover:bg-sky-300'}`}
          >
            Download PNG
          </button>
          <button type="button" onClick={copyLink} className="rounded-lg border border-line px-5 py-3 font-semibold text-muted transition-colors hover:border-muted hover:text-fg">
            {copied ? 'Link copied ✓' : `Copy link · ${prettyUrl(url)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
