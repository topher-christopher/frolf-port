// Site-wide copy & feature flags.

export const SITE = {
  artist: 'Topher',
  logo: 'topher',
  game: 'TOPHER GOLF', // the scroll mini-game's name (title screen, share cards)
  tagline: 'A Scroll Disc Golf Mini Game by topher',
  pdga: '267253',
  est: '2024',
  // TODO: replace with the real inbox before deploying.
  contactEmail: 'your.email@example.com',
  // Link + QR code on share cards. Leave empty to use whatever URL the site is
  // served from; set it (e.g. 'https://yourdomain.com') once the domain is live.
  url: '',
  // Logo drawn on share cards — first file found in public/ wins; falls back
  // to the "topher" wordmark.
  logoImages: ['/logo.svg', '/logo.png'],
};

export const FEATURES = {
  /** v2.0: show course tabs + locked holes. */
  courseSwitcher: false,
};
