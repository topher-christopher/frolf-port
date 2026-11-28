import { useEffect, useRef } from 'react';

export default function UnlockDialog({ notice, onClose }) {
  const buttonRef = useRef(null);

  useEffect(() => {
    buttonRef.current?.focus();
    const onKey = (e) => (e.key === 'Escape' || e.key === 'Enter') && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [notice, onClose]);

  const icon = notice.title.includes('Locked') ? '🔒' : notice.title.includes('HISTORY') ? '🦅' : '🎉';

  return (
    <div
      className="fixed inset-0 z-[70] flex animate-fade-in items-center justify-center bg-ink/80 p-5 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="unlock-title"
      aria-describedby="unlock-text"
    >
      <div key={notice.id} className="w-full max-w-[400px] animate-pop-in rounded-xl border-2 border-concept bg-panel p-8 text-center shadow-[0_20px_50px_rgba(0,0,0,0.7)]">
        <div className="mb-2.5 text-5xl" aria-hidden="true">{icon}</div>
        <h2 id="unlock-title" className="mb-4 font-display text-2xl font-bold text-concept">{notice.title}</h2>
        <p id="unlock-text" className="mb-6 leading-relaxed text-fg">{notice.text}</p>
        <button
          ref={buttonRef}
          type="button"
          onClick={onClose}
          className="w-full rounded-lg bg-concept px-6 py-3 text-lg font-bold text-ink transition-transform hover:scale-[1.02] active:scale-100"
        >
          Got it!
        </button>
      </div>
    </div>
  );
}
