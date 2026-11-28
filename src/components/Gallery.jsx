import { useMemo, useState } from 'react';
import FilterPanel from './gallery/FilterPanel';
import DiscMockup from './gallery/DiscMockup';
import StampArt from './gallery/StampArt';
import { STAMP_DATA, STAMP_TOTAL, TOURNAMENTS } from '../data/stamps';

function SectionHeading({ id, children }) {
  return (
    <h2 id={id} className="mb-5 border-b-2 border-line pb-2.5 font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">
      {children}
    </h2>
  );
}

function Chip({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'border-line bg-white/10 text-fg',
    accent: 'border-accent/30 bg-accent/20 text-accent',
    concept: 'border-concept/30 bg-concept/20 text-concept',
  };
  return <span className={`rounded-full border px-2 py-1 text-[0.65rem] font-bold uppercase leading-none ${tones[tone]}`}>{children}</span>;
}

function CardBody({ stamp, tierTone }) {
  return (
    <div className="flex flex-1 flex-col p-4">
      <div className="mb-2.5 flex flex-wrap items-start justify-between gap-1.5">
        <span className="text-sm font-bold text-muted">{stamp.date}</span>
        <div className="flex flex-wrap gap-1.5">
          {stamp.manufacturer && <Chip>{stamp.manufacturer}</Chip>}
          <Chip tone={tierTone}>{stamp.tier}</Chip>
        </div>
      </div>
      <h3 className="mb-2.5 font-display text-lg font-semibold leading-snug">{stamp.title}</h3>
      <p className="text-sm leading-relaxed text-muted">{stamp.description}</p>
    </div>
  );
}

const cardBase =
  'stamp-card group flex flex-col overflow-hidden rounded-xl border bg-panel text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

export default function Gallery({ onOpen, tiltHidden, onFindTilt }) {
  const [selected, setSelected] = useState([]);

  const filtered = useMemo(
    () => (selected.length === 0 ? STAMP_DATA : STAMP_DATA.filter((s) => selected.includes(s.baseTournament))),
    [selected],
  );
  const discs = filtered.filter((d) => d.type === 'disc');
  const apparel = filtered.filter((d) => d.type === 'apparel');

  const toggle = (name) => setSelected((prev) => (prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <FilterPanel
        tournaments={TOURNAMENTS}
        selected={selected}
        onToggle={toggle}
        onClear={() => setSelected([])}
        shown={filtered.length}
        total={STAMP_TOTAL}
        tiltHidden={tiltHidden}
        onFindTilt={onFindTilt}
      />

      <div>
        <section aria-labelledby="disc-designs">
          <SectionHeading id="disc-designs">Disc Designs</SectionHeading>
          {discs.length === 0 ? (
            <p className="text-muted">No disc designs found for the selected filters.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {discs.map((stamp) => (
                <button key={stamp.id} type="button" className={`${cardBase} border-line`} onClick={() => onOpen(stamp, filtered)}>
                  <div className="relative grid h-[250px] w-full place-items-center overflow-hidden bg-ink">
                    <DiscMockup stamp={stamp} />
                    <span className="absolute right-3 top-3 rounded-full bg-panel/80 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-accent opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                      ✨ Inspect foil
                    </span>
                  </div>
                  <CardBody stamp={stamp} tierTone="accent" />
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="mt-16" aria-labelledby="other-designs">
        <SectionHeading id="other-designs">Other Designs</SectionHeading>
        {apparel.length === 0 ? (
          <p className="text-muted">No apparel designs found for the selected filters.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {apparel.map((stamp) => (
              <button key={stamp.id} type="button" className={`${cardBase} border-concept`} onClick={() => onOpen(stamp, filtered)}>
                <div className="relative grid h-[250px] w-full place-items-center overflow-hidden bg-ink">
                  <StampArt stamp={stamp} ink="#34d399" className="h-full w-full object-contain p-6 transition-transform duration-300 group-hover:scale-[1.03]" />
                  <span className="absolute right-3 top-3 rounded-full bg-panel/80 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-concept opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    🔍 View full art
                  </span>
                </div>
                <CardBody stamp={stamp} tierTone="concept" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
