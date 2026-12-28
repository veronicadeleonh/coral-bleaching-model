# CLAUDE.md

**Reef Keeper**: a pixel-art strategy game about keeping a coral reef alive for 30 years (20–30 min, light strategy, emotional). Portfolio project by Verónica De León Hernández (https://veronicadeleonh.de/). Grew out of Reef Pulse, her bleaching-risk data project (bootcamp 2025, rebuilt 2026). Game UI is English only.

## Commands

Open `index.html` (no build). `npm run balance` · `npm test` (Playwright, full game).

## How it works

- Plain classic scripts in `js/`, loaded in order from `index.html`, shared global scope. Keep the order.
- `js/model.js` is the simulation: worlds +1.5/+2.0/+2.7 °C, terrain (depth, current, cyclone exposure), `Reef`, `replay`. Any rule change → run `npm run balance`.
- Map drawn at half resolution (600×330) and scaled ×2 without smoothing; corals are sprites from `sprites/atlas.png` (coordinates in `js/sprites.js`).
- Heat thresholds follow NOAA Coral Reef Watch (DHW). Illustrative model, not a forecast.
- `data/` (Reef Check) is the source for the world-map levels; `models/` and `dev-notebooks/` come from Reef Pulse.

## Design

- Direction F: retro panels, hard edges, hand-drawn pixel sprites. Clickable = raised and bright; information = flat strips.
- Jersey 10 for titles, Jersey 20 for UI, Chakra Petch for sentences (`--font-title`, `--font-ui`, `--font-read`).
- Tokens live in `css/tokens.css`: use roles, never raw colours. See them at `/design`; run `npm run tokens` after changing styles.
- Feed: an icon + 3–4 words; the full sentence lives in the diary.
- Roadmap and decisions: Claude doc "Reef Keeper — roadmap".

## Working style

- Small, single-change steps. Verónica reviews, commits and pushes herself.
- Don't edit this file without asking her; propose the text.
- QA = functional + a separate visual-consistency pass. WCAG step by step with her.
