# STATUS — v1.0 · TOPHER GOLF

## 1. Version & Stack
- **v1.0** — portfolio + **TOPHER GOLF** scroll mini-game on **Course 1**. Vite 4.5 + React 18 + Tailwind 3.4; fonts via @fontsource; `qrcode-generator` (share cards, lazy-loaded).
- Vite 4 pinned because local Node is 16.16 — upgrade Node ≥ 20 before moving to Vite 6+.
- `npm run build` → static `dist/` (relative `base: './'`, ships `.htaccess`) → Hostinger `public_html`.
- Storage: `localStorage` (`frolf:v1:*`). Supabase global boards = v1.2.

## 2. Latest Build
- Modes: **Round · 18** (front 9 / back 9, throwing locks at 18, only full rounds post) and **Endless ∞**; separate leaderboards + per-board course records.
- Title screen hero: DVD-style bouncing TOPHER GOLF logo with planned "perfect corner" hits (`Hero.jsx`).
- Scorecard box at page bottom (tabs: Round · Endless · 🎒 Bag) = scroll-track end; leaderboard above it.
- Share card (1080×1350 PNG, canvas): course art, score, 18-hole card, stats, logo/wordmark, QR → `SITE.url`.
- Hole hazards: tee pines, river (splash/skip), river pine; C1/C2 copy; world-space sky (stars/moon/birds) behind trees via auto sky mask.
- Taller HUD (150/180/220/250px); compact filter bar; subtle footer.

## 3. Key Registries & Assets
- Course data (odds, copy variants, scene coords, records, round size): `src/data/courses.js` (scene units = 3000×300 art px, ~6.4 px/ft).
- Designs `src/data/stamps.js` · discs/foils `src/data/discs.js` · name/tagline/url/email/logo `src/data/site.js`.
- Game state `src/hooks/useDiscGolfGame.js` · stats/records/share summary `src/game/stats.js` · flights `src/game/flight.js`.
- Leaderboard provider swap point: `src/services/leaderboard/index.js`.
- Art drop-ins (`public/`, detected at build): `Course1.png` (or legacy `Hole1.png`, 3000×300 or 6000×600), `Course1-sky.png`,
  `logo.svg|png` (share card), golfer/basket/tree/bird/secret SVGs, `discs/<id>.svg`, `stamps/*`, `banner.jpg`, `chains.mp3`.
- TODO before deploy: `SITE.contactEmail`, `SITE.url`.

## 4. `src/` Tree
```
src/
├── App.jsx · main.jsx · index.css
├── components/
│   ├── ScrollGameHUD.jsx · Gallery.jsx · FoilModal.jsx · CourseDashboard.jsx · ShareModal.jsx
│   ├── Hero.jsx · Footer.jsx · ContactWidget.jsx · UnlockDialog.jsx · Sprite.jsx
│   ├── hud/        StatsBar.jsx · OutcomeToast.jsx · art.jsx
│   ├── gallery/    FilterPanel.jsx · DiscMockup.jsx · StampArt.jsx
│   └── dashboard/  RunCard.jsx · Scorecard.jsx · DiscBag.jsx · Leaderboard.jsx · RecordBox.jsx · DiscDots.jsx · ConfirmButton.jsx
├── data/           stamps.js · discs.js · courses.js · site.js
├── game/           flight.js · stats.js
├── hooks/          useDiscGolfGame.js · useLeaderboard.js · usePersistentState.js · useImageStatus.js · useSkyMask.js · useBodyScrollLock.js
├── lib/            asset.js · storage.js · monogram.js · sfx.js · shareCard.js · siteUrl.js
└── services/leaderboard/  index.js · localLeaderboard.js
```

## 5. Future Ideas (backlog)
- v1.2: Supabase global boards (Rounds + Endless).
- Daily seeded round (same RNG for everyone each day).
- Scroll speed at release = throw power.
- Achievements tied to the art (e.g. unlock wallpapers / foils).
- Convert course art to WebP (~400 KB → <100 KB).
- Stamp designs printed on the bag discs (HUD disc + bag + Foil Visualizer link).
- v2.0: more courses (Maple Hill #14, Milo "Philo" #6 tables already in courses.js).
