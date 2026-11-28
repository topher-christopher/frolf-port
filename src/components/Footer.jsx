import { SITE } from '../data/site';

// The four "flight numbers", set as one quiet line like the numbers printed
// on a disc rim: EST. 2024 | TOPHER | PDGA #267253 | ALL RIGHTS RESERVED.
const FLIGHT = [`EST. ${SITE.est}`, 'TOPHER', `PDGA #${SITE.pdga}`, 'ALL RIGHTS RESERVED'];

export default function Footer() {
  return (
    <footer className="border-t border-line/60 bg-ink px-5 pb-24 pt-8 text-center sm:pb-10">
      {/* 2×2 on phones, one row on larger screens; hairline dividers between items. */}
      <ul
        className="mx-auto mb-3 inline-grid grid-cols-2 gap-y-2 whitespace-nowrap text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted/60 sm:grid-cols-4 sm:text-[0.7rem] sm:tracking-[0.22em]"
        aria-label="Flight numbers"
      >
        {FLIGHT.map((label, i) => (
          <li
            key={label}
            className={`px-3 leading-none sm:px-4 ${i % 2 === 1 ? 'border-l border-line' : ''} ${i === 2 ? 'sm:border-l sm:border-line' : ''}`}
          >
            {label}
          </li>
        ))}
      </ul>
      <p className="mx-auto max-w-xl text-[0.7rem] italic leading-relaxed text-muted/45">
        All stamp artwork is the exclusive property of the artist. Do not replicate, copy, or trace designs without explicit permission.
      </p>
    </footer>
  );
}
