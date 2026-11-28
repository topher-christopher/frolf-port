import { asset } from '../lib/asset';
import { useImageStatus } from '../hooks/useImageStatus';

/**
 * Renders public/ artwork if the file exists, otherwise `fallback`.
 * Nothing renders while the probe is in flight, so real art never flashes
 * the fallback first.
 */
export default function Sprite({ src, fallback = null, alt = '', className, style, ...rest }) {
  const status = useImageStatus(src);
  if (status === 'loaded') {
    return <img src={asset(src)} alt={alt} className={className} style={style} draggable={false} decoding="async" {...rest} />;
  }
  return status === 'error' ? fallback : null;
}
