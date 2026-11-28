import { SITE } from '../data/site';

// The four "flight numbers", set as one quiet line like the numbers printed
// on a disc rim: EST. 2024 | TOPHER #267253 | ALL RIGHTS RESERVED.
const FLIGHT = [`EST. ${SITE.est}`, `TOPHER #${SITE.pdga}`, 'ALL RIGHTS RESERVED'];

export default function Footer() {
  return (
    <footer className="border-t border-line/60 bg-ink px-5 pb-4 pt-8 text-center sm:pb-10">
      {/* Stacked on phones, one row with hairline dividers on larger screens. */}
      <ul
        className="mx-auto mb-3 inline-flex flex-col gap-y-2 whitespace-nowrap text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted/60 sm:flex-row sm:text-[0.7rem] sm:tracking-[0.22em]"
        aria-label="Flight numbers"
      >
        {FLIGHT.map((label, i) => (
          <li
            key={label}
            className={`px-3 leading-none sm:px-4 ${i > 0 ? 'sm:border-l sm:border-line' : ''}`}
          >
            {label}
          </li>
        ))}
      </ul>
      <p className="mx-auto max-w-xl px-11 text-[0.7rem] italic leading-relaxed text-muted/45 sm:px-14 md:px-0">
        All stamp artwork is the exclusive property of the artist. Do not replicate, copy, or trace designs without explicit permission.
      </p>
    </footer>
  );
}
