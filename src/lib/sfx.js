import { asset, hasPublicFile } from './asset';

// Chains SFX on birdie-or-better. Silent until public/chains.mp3 is added.
let failed = false;

export function playChains() {
  if (failed || typeof Audio === 'undefined' || !hasPublicFile('/chains.mp3')) return;
  try {
    const audio = new Audio(asset('/chains.mp3'));
    audio.volume = 0.5;
    audio.addEventListener('error', () => { failed = true; }, { once: true });
    audio.play().catch(() => {}); // autoplay may be blocked — that's fine
  } catch {
    failed = true;
  }
}
