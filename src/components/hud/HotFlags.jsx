// Pinned flags hanging under the left of the stats bar: super-rare aces from
// this run and a live birdie streak. Never tucked behind a tap, and (like the
// mode tag) still visible in Zen Mode.

const FLAG = 'flex h-[22px] items-center gap-1.5 whitespace-nowrap px-2 font-pixel text-[0.5rem] leading-none shadow-[0_4px_6px_-1px_rgba(0,0,0,0.4)] sm:text-[0.56rem]';

/** The flags to show for a run, rarest first. */
export function hotFlags(run) {
  const rare = (id, icon, name, count) =>
    count > 0 && { id, rare: true, icon, label: count > 1 ? `${name} ×${count}` : name, title: `${count} ${name} this run` };
  return [
    rare('tree', '🌳', 'TREE ACE', run.treeKickAces),
    rare('skip', '🌊', 'SKIP ACE', run.waterSkipAces),
    run.currentStreak >= 3 && { id: 'streak', icon: '🔥', label: `STREAK ${run.currentStreak}`, title: `${run.currentStreak} birdie streak` },
  ].filter(Boolean);
}

export default function HotFlags({ flags }) {
  return (
    <ul className="pointer-events-none absolute left-2 top-full flex flex-col items-start sm:left-5 lg:flex-row lg:gap-1.5" aria-live="polite">
      {flags.map((f) => (
        <li
          key={f.id}
          className={`${FLAG} animate-pop-in last:rounded-b-lg lg:rounded-b-lg ${f.rare ? 'rare-flag text-ink' : 'bg-red-600 text-white'}`}
          aria-label={f.title}
        >
          <span aria-hidden="true">{f.icon}</span>
          {f.label}
        </li>
      ))}
    </ul>
  );
}
