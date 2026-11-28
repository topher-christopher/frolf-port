import { useEffect, useState } from 'react';
import { asset, hasPublicFile } from '../lib/asset';

// The sky mask lets stars, the moon and birds sit *behind* the trees of a
// flat panorama: white = sky, transparent = scenery. Use a hand-made file if
// one exists (scene.sky.mask), otherwise cut one from the art by brightness
// (Hole1's sky + far fog are the lightest layers). Runs once, off the main
// path, at half resolution (~225k pixels).

const cache = new Map(); // key -> Promise<string|null>

async function cutMask(src, { threshold = 160, maxY = 165 }) {
  // onload (not img.decode()) — decode() can stall in background tabs.
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = asset(src);
  });

  const scale = 0.5;
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const image = ctx.getImageData(0, 0, w, h);
  const px = image.data;
  const fadeFrom = maxY * 0.85;

  for (let y = 0; y < h; y++) {
    const artY = y / scale;
    const vertical = artY <= fadeFrom ? 1 : artY >= maxY ? 0 : 1 - (artY - fadeFrom) / (maxY - fadeFrom);
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const lum = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
      const sky = Math.min(1, Math.max(0, (lum - (threshold - 10)) / 20)); // soft edge
      const alpha = Math.round(255 * sky * vertical * (px[i + 3] / 255));
      px[i] = 255;
      px[i + 1] = 255;
      px[i + 2] = 255;
      px[i + 3] = alpha;
    }
  }
  ctx.putImageData(image, 0, 0);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return blob ? URL.createObjectURL(blob) : null;
}

/**
 * @param sky       scene.sky config (or undefined)
 * @param panorama  src of the panorama backdrop in use (null if none)
 * @returns mask URL, or null when unavailable
 */
export function useSkyMask(sky, panorama) {
  const handMade = sky?.mask && hasPublicFile(sky.mask) ? asset(sky.mask) : null;
  const [url, setUrl] = useState(handMade);

  useEffect(() => {
    if (handMade) {
      setUrl(handMade);
      return undefined;
    }
    if (!sky || !panorama) {
      setUrl(null);
      return undefined;
    }
    let alive = true;
    const key = `${panorama}|${sky.threshold}|${sky.maxY}`;
    const run = () => {
      if (!cache.has(key)) cache.set(key, cutMask(panorama, sky).catch(() => null));
      cache.get(key).then((u) => alive && setUrl(u));
    };
    const id = window.requestIdleCallback ? window.requestIdleCallback(run, { timeout: 500 }) : window.setTimeout(run, 100);
    return () => {
      alive = false;
      if (window.cancelIdleCallback) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, [handMade, sky, panorama]);

  return url;
}
