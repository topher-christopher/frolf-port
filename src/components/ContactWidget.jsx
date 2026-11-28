import { useEffect, useRef, useState } from 'react';
import { SITE } from '../data/site';

export default function ContactWidget() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onDown = (e) => !rootRef.current?.contains(e.target) && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return (
    // The wrapper is as big as the hidden panel, so it must not take clicks;
    // only the button and the open panel do.
    <div ref={rootRef} className="pointer-events-none fixed bottom-3 right-3 z-50 sm:bottom-5 sm:right-5 flex flex-col items-end gap-2.5">
      <div
        id="contact-panel"
        className={`w-[280px] origin-bottom-right rounded-xl border border-line bg-panel p-5 shadow-[0_10px_25px_rgba(0,0,0,0.5)] transition-all duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] ${
          open ? 'pointer-events-auto translate-y-0 scale-100 opacity-100' : 'pointer-events-none translate-y-5 scale-90 opacity-0'
        }`}
        aria-hidden={!open}
      >
        <h3 className="mb-2.5 font-display text-lg font-semibold text-fg">Let&apos;s work together.</h3>
        <p className="mb-5 text-sm leading-relaxed text-muted">
          Need a custom hot stamp for your next tournament? Or just want to talk disc golf? Drop me a line!
        </p>
        <a
          href={`mailto:${SITE.contactEmail}`}
          tabIndex={open ? 0 : -1}
          className="block rounded-lg bg-accent py-2.5 text-center font-bold text-ink transition-colors hover:bg-sky-300"
        >
          Email Topher
        </a>
      </div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="contact-panel"
        aria-label={open ? 'Close contact panel' : 'Contact Topher'}
        className={`pointer-events-auto grid h-12 w-12 place-items-center rounded-full text-xl sm:h-14 sm:w-14 sm:text-2xl shadow-[0_4px_15px_rgba(0,0,0,0.3)] transition-colors ${
          open ? 'bg-line text-fg' : 'bg-accent text-ink hover:bg-sky-300'
        }`}
      >
        {open ? '✕' : '💬'}
      </button>
    </div>
  );
}
