# Amit Yadav — 3D Workshop Portfolio Design

**Date:** 2026-12-26  
**Owner:** Amit Yadav (`iamdeathgod`)  
**Status:** Approved for Phase 1 production

## Intent & Goal
A personal portfolio built around a single handcrafted, low-poly 3D workshop room at night. The room itself is the primary navigation: clicking (or activating via keyboard/touch) an object flies the camera to it and opens that section; `Esc` or **Back** returns to the room overview.

## Constraints & Anti-Goals
- **Hardware target:** Smooth on Intel UHD 620 with 8 GB RAM — fake/baked blob shadows only (no real-time shadow maps), no post-processing, `devicePixelRatio` capped at `1.5`, rendering paused when `document.hidden` is true, and minimal draw calls/materials.
- **Stack:** Vite + vanilla Three.js (no React, no heavy UI frameworks).
- **Accessibility:** Full touch and keyboard navigation, focus management, `prefers-reduced-motion` support, and a plain semantic **List View** for slow devices, screen readers, and recruiters.
- **Configurability:** All copy, links, and marked placeholders live in one config file (`src/config.js`).
- **Deploy target:** GitHub Pages (configurable `base` in `vite.config.js`).
- **Avoid:** Purple-blue gradients, glassmorphism, floating blobs, particle backgrounds, skill bars, star counts, cliché copy ("passionate developer"), invented projects, or invented stats.
- **No photos/gallery on site:** Film camera links out to `[500PX_URL]` in a new tab.
- **Typography:** One display font (`Bricolage Grotesque`) and one monospace font (`JetBrains Mono`).

## Approaches Considered
1. **Vanilla Vite + Three.js with procedural low-poly geometry (Selected):** Zero framework overhead, tiny bundle, instant load, crisp handcrafted look, direct programmatic control over every mesh and the SafeBox isolation animation, and easy Intel UHD 620 optimization.
2. **React Three Fiber + Drei + external GLB models:** Higher bundle size, extra runtime reconciliation cost, heavier asset downloads, and unnecessary complexity for a single small room.
3. **CSS 3D / Canvas 2D faux room:** Too limited for authentic camera fly-to depth and the SafeBox 3D containment animation.

## Phased Rollout
- **Phase 1 (Current):** Complete workshop room silhouette + atmosphere (warm desk lamp vs cool blue night, rain on window, mug steam, reactive keyboard keys), camera fly-to controller with `Esc`/Back, keyboard & touch hotspots, plain List View, and the fully interactive **SafeBox** section (3D animation showing an untrusted program entering the AppContainer box and being blocked from reaching Files and Network, linking `https://github.com/iamdeathgod/SafeBoxx` and releases `v0.5.0`, with the risk-reduction notice).
- **Subsequent phases (one at a time):**
  1. CRT Monitor (public GitHub API repos terminal: `help`, `projects`, `safebox`, `photos`, `games`, `about`)
  2. Film Camera (`[500PX_URL]` external link)
  3. Game Controller & Shelf (Valorant, CS2, Assetto Corsa)
  4. Potted Plant (Free Garden — Godot 4 mobile multiplayer garden game, in development)
  5. Corkboard (Open source & contributing to SafeBox via `CONTRIBUTING.md`)
  6. Door (Contact & links)
  7. Light Switch (Day/night theme toggle)

## Phase 1 File Layout
- `src/config.js` — Single source of truth for copy, links, placeholders, colors, and section definitions.
- `src/scene/textures.js` — Procedural canvas textures (wood grain, plaster wall, radial blob shadow, steam puff, rain streaks, glass grid, monitor glow, rug weave) — zero external texture downloads.
- `src/scene/room.js` — Low-poly handcrafted workshop room, furniture, lighting rig (warm lamp + cool moonlight), ambient details (rain, steam, keyboard keys), fake shadows, and all section props (SafeBox centerpiece active; other props visibly placed as placeholders ready for later phases).
- `src/scene/camera.js` — Smooth damped camera fly-to, subtle pointer parallax, responsive framing for desktop/tablet/mobile, `prefers-reduced-motion` instant snap.
- `src/scene/safeboxAnim.js` — Dedicated 3D isolation animation inside/around the glass lockbox: untrusted executable block slides in, door/lid seals, AppContainer zero-capability shield activates, red-blocked probes attempt **Files** (`Documents` canary / outside write) and **Network** (outbound TCP) and bounce off the glass wall, while an allowed local read/write inside the container succeeds.
- `src/ui.js` — Accessible HUD, hover/focus tooltip label, keyboard-focusable hotspot buttons, SafeBox detail panel (flat matte paper/workshop styling — no glassmorphism), plain List View drawer/mode, and replay controls.
- `src/main.js` — Renderer setup (DPR ≤ 1.5, no shadow maps, no post-processing), raycasting, keyboard/touch handlers, visibilitychange pause loop, and clean state transitions.
