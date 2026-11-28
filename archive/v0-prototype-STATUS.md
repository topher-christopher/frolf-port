# Project Status & Roadmap

## Current Phase: V1.0 (Modular Refactor + Single Hole Polish)

### ✅ Completed (Prototype)
* Curated all 12 tournament stamp & apparel entries with accurate dates, PDGA tiers, and manufacturers.
* Built CSS 3D blank disc generator for uniform gallery presentation.
* Built Interactive Foil Visualizer modal (Gold, Silver, Rainbow, Holo Blue, Holo Black) + Apparel High-Res modal.
* Built scroll-driven trajectory engine, golfer 3-frame animation, day/night opacity cycle (throws 8–22), and streak effects.
* Built Zen Mode (minimize HUD) and Game Pause state when inspecting artwork.
* Created custom Procreate-to-SVG vector assets for **Hole 1**.

### 🚧 In Progress (Claude V1.0 Refactor)
* [ ] Initialize Vite + React + Tailwind CSS repository structure.
* [ ] Separate prototype code into modular `src/components/` and `src/data/` files.
* [ ] Integrate custom parallax background (`/bg-mountains.svg`) and sprites for **Hole 1**.
* [ ] Optimize scroll engine to 60fps via `requestAnimationFrame`.
* [ ] Keep `localStorage` active for Course Records, Leaderboard, and Secret Disc unlocks in V1.0.
* [ ] Verify `npm run build` outputs a clean static `dist/` folder for Hostinger.

---

## Upcoming Roadmap

### 🔜 V1.2: Global Multiplayer Leaderboard (Supabase)
* [ ] Connect `@supabase/supabase-js` client with environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
* [ ] Migrate **Hole 1** Course Records (Most Throws, Tree Kick Aces, Birdie Streak, Most Bogeys, Most Aces, Most Trees) and Leaderboard from `localStorage` to live Supabase PostgreSQL tables.

### ⏸️ V2.0: Multi-Course Expansion
* **Hole 2 / Maple Hill #14:** Water carry hazards, Water Skip Ace 1%, Neutron Trail unlock.
* **Hole 3 / Milo McIver West "Philo" #6:** Par 5 thicket, Philo Albatross 1%, Star Destroyer unlock.
* **Audio SFX:** `chains.mp3` trigger on Aces/Birdies.