// Disc registry: standard bag, secret/achievement unlocks, and foil + blank
// definitions for the Foil Visualizer.
//
// Custom disc art (v1.2): drop `public/discs/<id>.svg` (side-view, ~4:1) and the
// HUD uses it automatically; until then the disc renders as a vector in `color`.

const sprite = (id) => `/discs/${id}.svg`;

export const DISC_BAG = [
  { id: 'nuke', name: '165g Z Lite Nuke OS', type: 'driver', color: '#ec4899', sprite: sprite('nuke') },
  { id: 'hex', name: '174g Hex', type: 'mid', color: '#eab308', sprite: sprite('hex') },
  { id: 'zone', name: '174g Z Zone', type: 'putter', color: '#a855f7', sprite: sprite('zone') },
];

/**
 * origin: 'secret'      → hidden easter eggs (obtainable in v1.0)
 *         'achievement' → earned on future holes (v2.0, data kept ready)
 */
export const SECRET_DISCS = {
  glitch: { id: 'glitch', name: '150g 8-Bit Glitch', type: 'putter', color: '#10b981', origin: 'secret', sprite: sprite('glitch') },
  tilt: { id: 'tilt', name: '175g Midnight Tilt', type: 'driver', color: '#111827', origin: 'secret', sprite: sprite('tilt') },
  felon: { id: 'felon', name: '175g Glow Felon', type: 'mid', color: '#f97316', origin: 'secret', sprite: sprite('felon') },
  trail: { id: 'trail', name: '175g Neutron Trail', type: 'mid', color: '#38bdf8', origin: 'achievement', sprite: sprite('trail') },
  destroyer: { id: 'destroyer', name: '168g Star Destroyer', type: 'driver', color: '#facc15', origin: 'achievement', sprite: sprite('destroyer') },
};

/** Hidden easter-egg discs findable on the page ("Hidden Discs: x/3"). */
export const HIDDEN_DISC_IDS = Object.values(SECRET_DISCS)
  .filter((d) => d.origin === 'secret')
  .map((d) => d.id);

export const DISC_TYPE_LABEL = { driver: 'Driver', mid: 'Midrange', putter: 'Putter' };

export const ALL_DISCS = [...DISC_BAG, ...Object.values(SECRET_DISCS)];
export const findDisc = (id) => ALL_DISCS.find((d) => d.id === id) ?? null;

// --- Foil Visualizer -------------------------------------------------------

export const FOIL_OPTIONS = [
  { name: 'Gold', bg: 'linear-gradient(135deg, #bf953f, #fcf6ba, #b38728, #fbf5b7, #aa771c)' },
  { name: 'Silver', bg: 'linear-gradient(135deg, #e3e3e3, #ffffff, #a3a3a3, #e3e3e3)' },
  { name: 'Rainbow', bg: 'linear-gradient(135deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #8b00ff)', holo: true },
  { name: 'Holo Blue', bg: 'linear-gradient(135deg, #00c6ff, #0072ff, #00c6ff)', holo: true },
  { name: 'Holo Black', bg: 'linear-gradient(135deg, #434343, #000000, #434343)', holo: true },
];

/** Blank plastic colors so art directors can judge foil contrast. */
export const BLANK_OPTIONS = [
  { name: 'White', color: '#eef2f6', rim: '#cbd5e1' },
  { name: 'Ice Blue', color: '#c7e6f5', rim: '#93c5dd' },
  { name: 'Glow', color: '#dff5c4', rim: '#b5d991' },
  { name: 'Black', color: '#1f2633', rim: '#0b0f17' },
];
