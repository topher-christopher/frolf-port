import StampArt from './StampArt';

/** CSS-only 3D blank disc with the stamp pressed into the flight plate. */
export default function DiscMockup({ stamp }) {
  return (
    <div className="disc-stage" aria-hidden="true">
      <div className="disc-3d">
        <StampArt stamp={stamp} className="disc-3d__art" />
      </div>
      <div className="disc-shadow" />
    </div>
  );
}
