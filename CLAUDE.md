# CLAUDE.md - Project Context & Architectural Guidelines

## Project Overview
This is a dual-purpose web application for disc golf artist **Topher (PDGA #267253)**:
1. **Professional Art Portfolio:** Showcases tournament disc stamp designs and apparel graphics with event filtering, a custom 3D CSS disc mockup generator, and an interactive **Foil Visualizer** (masking metallic/holo CSS gradients over transparent SVGs).
2. **Scroll-Driven Endless Runner Game:** A passive, casual disc golf game anchored in a sticky top HUD. Scrolling down the page throws a disc through a parallax environment toward a basket, calculating physics/odds based on the selected disc and course hazards.

## Tech Stack & Hosting Constraints
* **Framework:** Vite + React (JavaScript/JSX)
* **Styling:** Tailwind CSS (Refactor away from the inline styles found in the initial prototype).
* **Storage (V1):** `localStorage` for player stats, local leaderboard/course records, and unlocked secret discs. *(Global Supabase multiplayer leaderboard is scheduled for V1.2).*
* **Deployment Target:** Hostinger Shared Hosting (`public_html`). 
* **CRITICAL RULE:** The app **MUST** compile down to pure static assets via `npm run build` into a `dist/` folder. Do NOT introduce SSR, Node.js servers, or Next.js dependencies.

## Code Architecture & Refactoring Rules
The initial prototype (`initial_prototype_App.jsx`) was built under a single-file constraint. **Break this out into a clean, modular structure:**
* `src/data/stamps.js` - Array of the 12 curated designs (metadata, dates, tiers, manufacturers, descriptions).
* `src/data/discs.js` - Standard bag discs, secret/achievement discs, and foil gradient definitions.
* `src/data/courses.js` - Course definitions and physics/outcome engines (structured cleanly to support additional holes/courses in Phase 2, though V1 only displays **Hole 1**).
* `src/components/ScrollGameHUD.jsx` - Fixed top viewport, parallax layers, golfer animation frames, disc trajectory, and pause/zen-mode controls.
* `src/components/Gallery.jsx` - Filter sidebar, Disc Designs grid (with CSS 3D blank disc rendering), and full-width Other Designs (apparel) grid.
* `src/components/FoilModal.jsx` - Interactive foil mask inspector for discs, and high-res image viewer for apparel.
* `src/components/CourseDashboard.jsx` - Caddy map, Disc Bag selector, Course Records grid, and Leaderboard.

## Performance & UX Mandates
1. **60fps Scroll Performance:** Refactor the scroll listener in `ScrollGameHUD` to use `requestAnimationFrame` and CSS `transform: translate3d(...)` so mobile and desktop scrolling never stutters.
2. **Preserve Authentic Voice & UX:** 
   * Keep the "Zen Mode" minimize arrow on the sticky HUD so art directors can hide the game.
   * Pause the game state and blur the game HUD/dashboard whenever `FoilModal` is open.
   * Keep all 12 curated designs, dates, tiers, and descriptions exactly as written in the prototype.
3. **Overscroll Fix:** Ensure `index.html` and `index.css` set `background-color: #0f172a` on `html, body` to prevent white overscroll flashes on macOS and iOS.