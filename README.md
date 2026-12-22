# Reef Keeper

A pixel-art strategy game about keeping a coral reef alive for 30 years. You plant corals, clear algae, train volunteer divers and protect the reef from heatwaves, cyclones and starfish. At the end you see what your choices would have done in a +1.5, +2.0 and +2.7 °C world.

Illustrative model, not a forecast. Heat thresholds follow NOAA Coral Reef Watch (degree heating weeks).

## Play

Open `index.html` in a browser. No build step, no dependencies.

## Structure

| Path | What it holds |
| --- | --- |
| `index.html` | Markup: HUD, map canvases, panels, dialogs, intro |
| `css/base.css` | Layout, tokens and the original UI |
| `css/pixel.css` | Retro skin (direction F): panels, buttons, feed, live chart, end screen |
| `css/intro.css` | The five-beat intro |
| `js/model.js` | Simulation: rules, worlds, terrain, the `Reef` class, `replay` |
| `js/ui.js` | Text, diary, panel and popover, actions |
| `js/clock.js` | Seasons running on their own, larvae and nursery timers |
| `js/map.js` | Iso projection, nursery, effects, chart, end of game |
| `js/sprites.js` | Sprite coordinates in `sprites/atlas.png` |
| `js/pixel.js` | Pixel renderer: half-resolution map, sprites per plot state |
| `js/pixel-ui.js` | Pixel icons, short feed, season counter, larvae buttons, dive team, currents |
| `js/hud.js` | HUD layout, live coral chart, end screen |
| `js/intro.js` | Intro beats and their small scenes |
| `js/tutorial.js` | The practice: a 3-year guided tutorial before the first real reef |
| `sprites/atlas.png` | All sprites. Effect sprites (nursery, larvae, debris) come from `tools/fx_sprites.py` |
| `tools/` | `fx_sprites.py` adds effect sprites to the atlas · `bundle.py` makes a one-file preview in `dist/` |
| `data/` | Reef Check bleaching data, source for the world-map levels |
| `models/`, `dev-notebooks/` | Risk models and notebooks from the earlier Reef Pulse dashboard |

Scripts are plain classic scripts loaded in order and share global scope; keep the order in `index.html`.

## Tests

```
npm install
npm run balance     # careful bot vs doing nothing, 40 seeds per world
npm test            # serves the folder, plays a full 30-year game and the practice in Chromium
```
