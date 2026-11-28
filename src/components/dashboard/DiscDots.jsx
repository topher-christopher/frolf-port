/** Overlapping colour dots for the discs used in a run. */
export default function DiscDots({ discs = [], size = 12 }) {
  if (!discs.length) return null;
  return (
    <span className="inline-flex items-center" title={discs.map((d) => d.name).join(', ')}>
      {discs.map((d, i) => (
        <span
          key={d.id ?? `${d.name}-${i}`}
          className="rounded-full border border-white/20"
          style={{ width: size, height: size, backgroundColor: d.color || '#ccc', marginLeft: i > 0 ? -size / 2 : 0, zIndex: 10 - i }}
        />
      ))}
    </span>
  );
}
