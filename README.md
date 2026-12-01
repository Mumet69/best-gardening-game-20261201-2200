[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Mumet69/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Mumet69/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunpatch Garden

A tiny, original 2D gardening game that plays offline in a desktop browser from static files. Plant seeds, water the soil, harvest ripe crops, sell them for coins — and plant for the season, because each season doubles the growth of one crop.

## How to play

1. **Pick a seed** in the SEEDS box (click a row, or keys `1`–`4`), then click a garden bed to plant it with the trowel.
2. **Water** with the watering can (`W`) — crops only grow on wet soil, and moisture carries into the next day.
3. **Harvest** ripe crops with the basket (`H`) when they say READY, then sell them from the HARVEST box for coins.
4. **End the day** with `Space` or the End Day button: crops grow overnight, soil dries, the calendar turns.
5. **Plant for the season:** Spring loves Glowpea, Summer loves Sunberry, Autumn loves Ember Pumpkin, Winter loves Frost Turnip — each grows 2× in its season. Goal: earn 200 coins.

Other keys: `S` shovel (clear a plot), `R` restart, `M` mute, `?` help. Sounds are synthesised with WebAudio — no audio files.

## The crops

| Crop | Days | Seed | Sells | Season |
| --- | --- | --- | --- | --- |
| Sunberry | 2 | 3c | 7c | all seasons |
| Glowpea | 3 | 5c | 12c | 2× in Spring |
| Ember Pumpkin | 5 | 10c | 30c | 2× in Autumn |
| Frost Turnip | 4 | 6c | 15c | 2× in Winter, ½ in Summer |

## What's in the repo

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier`.
- `vendor/makefun-game.ts` — make.fun's dossier library, copied from the kit unchanged.
- `game/` — the playable game as static files (no build step, no network):
  - `index.html` — the page, one canvas.
  - `src/main.js` — boot, URL scenes, animation loop.
  - `src/game.js` — state and rules (plant, water, harvest, sell, end day).
  - `src/crops.js` — the four crops, their growth and their drawings.
  - `src/soil.js` — beds, plots and soil moisture.
  - `src/seasons.js` — the season calendar.
  - `src/render.js` — everything drawn on the canvas.
  - `src/input.js` — mouse and keyboard controls.
  - `src/layout.js` — every rectangle on the canvas, shared by render and input.
  - `src/scenes.js` — deterministic staged gardens for screenshots (`?scene=cover|planting|harvest|autumn`).
  - `src/sound.js` — synthesised WebAudio effects.
- `screenshots/` — real renders of the game's own code in desktop Chrome.
- `LICENSE` — MIT.

## Run it locally

```sh
cd game && python3 -m http.server 8000
# open http://localhost:8000/ in desktop Chrome
# staged scenes: ?scene=cover, ?scene=planting, ?scene=harvest, ?scene=autumn
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

<!-- x8txzvb2 -->
