// Result banner that drops in under the HUD after each throw.
const TONES = {
  cash: 'bg-amber-500/95 text-white border-cash',
  birdie: 'bg-amber-500/95 text-white border-concept',
  par: 'bg-slate-400/95 text-ink border-line',
  miss: 'bg-red-500/95 text-white border-miss',
};

export default function OutcomeToast({ result, visible }) {
  return (
    <div
      className={`pointer-events-none absolute left-1/2 top-full w-[90%] max-w-xl -translate-x-1/2 transition-all duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] ${
        visible ? 'mt-8 opacity-100' : 'mt-2 opacity-0'
      }`}
      role="status"
      aria-live="polite"
    >
      {result && (
        <div className={`rounded-lg border-2 px-5 py-3 text-center text-sm font-bold shadow-[0_10px_25px_rgba(0,0,0,0.5)] sm:text-base ${TONES[result.tone] ?? TONES.par}`}>
          {result.text}
        </div>
      )}
    </div>
  );
}
