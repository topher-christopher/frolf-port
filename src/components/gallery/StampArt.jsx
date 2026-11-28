import Sprite from '../Sprite';
import { monogramDataUri } from '../../lib/monogram';

/**
 * Stamp artwork, or a generated hot-stamp monogram until the file exists.
 * `ink` colours the monogram: dark for white disc blanks, light for the dark
 * apparel cards.
 */
export default function StampArt({ stamp, className = '', ink = '#0f172a' }) {
  return (
    <Sprite
      src={stamp.img}
      alt={stamp.title}
      className={className}
      fallback={
        <img
          src={monogramDataUri(stamp, ink)}
          alt={`${stamp.title} (artwork coming soon)`}
          className={`${className} opacity-75`}
          draggable={false}
        />
      }
    />
  );
}
