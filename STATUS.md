# STATUS — v1.1 · TOPHER GOLF

## 1. Version & Stack
- **v1.1** — portfolio + **TOPHER GOLF** scroll mini-game on **Course 1**. Vite 4.5 + React 18 + Tailwind 3.4; fonts via @fontsource; `qrcode-generator` (share cards, lazy-loaded).
- Vite 4 pinned because local Node is 16.16 — upgrade Node ≥ 20 before moving to Vite 6+.
- `npm run build` → static `dist/` (relative `base: './'`, ships `.htaccess`) → Hostinger `public_html`.
- Storage: `localStorage` (`frolf:v1:*`). Supabase global boards = v1.2.

## 2. Latest Build
- Modes: **Round · 18** (throwing locks at 18, only full rounds post) and **Driving Range** (throw forever; internal id stays `endless` so saved data loads).
- HUD flight pill (`hud/FlightStatus.jsx`): THROW ▼ → IN FLIGHT → result ▲, with a scroll meter the rAF loop writes via ref (no re-renders).
- Mode safety: colour-coded `hud/ModeTag.jsx` under the stats bar (shows `IN AIR: …` if switched mid-flight); result banner names the mode it counted for + 5s countdown (`TOAST_SECONDS`).
- Phone HUD (<768px): flight pill, Hole/Throws and score always visible; other stats tap-to-cycle (`hud/StatCycler.jsx`). Birdie popups green, ace-tier gold with dark text.
- Contact widget's hidden wrapper no longer blocks taps; mode/board tabs are full-width on phones. Hero tagline sits in a black pill.
- Super-rare aces + 3+ birdie streaks pin to the HUD (`hud/HotFlags.jsx`); an ace turns the share card into a gold headline. Both Tree Kick Ace (river pine) and Water Skip Ace (river) are live on Course 1.
- Last 5 replaced/posted runs stay shareable (and postable if never posted; rounds need all 18) under the scorecard (`dashboard/RunHistory.jsx`, `frolf:v1:history`, `HISTORY_LIMIT`).
- Hero: DVD-bounce logo uses the whole banner, passing behind the subtext layer; planned "perfect corner" hits.
- Branding reads `topher #267253` (no "PDGA") in hero, footer, share card, meta; wind + bag emoji removed.
- Scorecard box (tabs: Round · Driving Range · Bag) ends the scroll track; share card is a 1080×1350 canvas PNG with QR → `SITE.url`.
- Course 1 hazards: tee pines, river (splash/skip), river pine; world-space sky behind trees via auto sky mask.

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
│   ├── hud/        StatsBar.jsx · FlightStatus.jsx · ModeTag.jsx · StatCycler.jsx · HotFlags.jsx · OutcomeToast.jsx · art.jsx
│   ├── gallery/    FilterPanel.jsx · DiscMockup.jsx · StampArt.jsx
│   └── dashboard/  RunCard.jsx · RunHistory.jsx · Scorecard.jsx · DiscBag.jsx · Leaderboard.jsx · RecordBox.jsx · DiscDots.jsx · ConfirmButton.jsx
├── data/           stamps.js · discs.js · courses.js · site.js
├── game/           flight.js · stats.js
├── hooks/          useDiscGolfGame.js · useLeaderboard.js · usePersistentState.js · useImageStatus.js · useSkyMask.js · useBodyScrollLock.js
├── lib/            asset.js · storage.js · monogram.js · sfx.js · shareCard.js · siteUrl.js
└── services/leaderboard/  index.js · localLeaderboard.js
```

## 5. Future Ideas (backlog)
- v1.2: Supabase global boards (Rounds + Driving Range).
- v1.2: sync run history across devices (needs accounts + database; today it's per browser).
- v1.2: all-time count of super-rare Tree Kick / Water Skip Aces across all players (show on HUD + share card).
- Daily seeded round (same RNG for everyone each day).
- Scroll speed at release = throw power.
- Achievements tied to the art (e.g. unlock wallpapers / foils).
- Convert course art to WebP (~400 KB → <100 KB).
- Stamp designs printed on the bag discs (HUD disc + bag + Foil Visualizer link).
- v2.0: more courses (Maple Hill #14, Milo "Philo" #6 tables already in courses.js).
