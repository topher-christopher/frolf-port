import DiscDots from './DiscDots';
import { formatScore } from '../../game/stats';

// Full class strings so Tailwind's JIT can see them.
const TONES = {
  slate: { box: 'border-slate-400/30 bg-slate-400/10', glow: 'shadow-[0_0_20px_2px_rgba(148,163,184,0.6)]', text: '[text-shadow:0_0_10px_rgba(148,163,184,0.8)]' },
  stone: { box: 'border-slate-500/30 bg-slate-500/10', glow: 'shadow-[0_0_20px_2px_rgba(100,116,139,0.6)]', text: '[text-shadow:0_0_10px_rgba(100,116,139,0.8)]' },
  emerald: { box: 'border-emerald-500/30 bg-emerald-500/10', glow: 'shadow-[0_0_20px_2px_rgba(16,185,129,0.6)]', text: '[text-shadow:0_0_10px_rgba(16,185,129,0.8)]' },
  red: { box: 'border-red-500/30 bg-red-500/10', glow: 'shadow-[0_0_20px_2px_rgba(239,68,68,0.6)]', text: '[text-shadow:0_0_10px_rgba(239,68,68,0.8)]' },
  amber: { box: 'border-amber-500/30 bg-amber-500/10', glow: 'shadow-[0_0_20px_2px_rgba(245,158,11,0.6)]', text: '[text-shadow:0_0_10px_rgba(245,158,11,0.8)]' },
  sky: { box: 'border-sky-400/30 bg-sky-400/10', glow: 'shadow-[0_0_20px_2px_rgba(56,189,248,0.6)]', text: '[text-shadow:0_0_10px_rgba(56,189,248,0.8)]' },
};

export default function RecordBox({ record }) {
  const { def, value, holder } = record;
  const tone = TONES[def.tone] ?? TONES.slate;
  return (
    <div className={`relative flex flex-col items-center rounded-lg border p-2.5 text-center ${tone.box} ${def.legendary ? `z-[1] ${tone.glow}` : ''}`}>
      <div className={`mb-0.5 text-2xl font-bold tabular-nums ${def.legendary ? tone.text : ''}`}>
        {def.icon} {def.format === 'score' ? (holder ? formatScore(value) : '–') : value}
      </div>
      <div className={`mb-1.5 text-[0.7rem] uppercase tracking-wide text-muted ${def.legendary ? 'font-bold' : ''}`}>{def.label}</div>
      {holder ? (
        <div className="flex flex-col items-center gap-0.5 text-[0.8rem] text-fg">
          <span className="flex items-center gap-1.5">
            <DiscDots discs={holder.discsUsed} />
            <span className="max-w-[9rem] truncate">{holder.name}</span>
          </span>
          <span className="text-[0.65rem] italic text-muted/80">{holder.date}</span>
        </div>
      ) : (
        <div className="text-[0.75rem] italic text-muted/70">Unclaimed</div>
      )}
    </div>
  );
}
