# 🌻 Sunny Plot — a little gardening game

[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/imusic-487/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/imusic-487/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original 40-day gardening game, built for the [make.fun "Make the best gardening game" bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). Plant it. Water it. Sell it.

## How to play

Open `game/index.html` in a desktop browser — no build step, no network, no install. Or serve `game/` with any static server.

- **Pick a seed packet** (keys `1`–`6`), click an empty bed to plant it.
- **Watering can** (`Q`): click a planted bed to water it. Damp soil keeps crops growing into tomorrow — water and soil carry between days.
- **Hand** (`E`): click a ripe crop (glowing `READY!`) to harvest it into your basket, then **Sell all** (`S`) for coins and buy more seeds.
- **Shovel** (`R`): clear a wilted plant. A crop left dry for 2 days wilts.
- **End Day** (`Space`): crops grow overnight if watered. Rain waters everything for free; summer sun dries soil fast.
- **Seasons matter**: 4 seasons × 10 days. Tomatoes adore summer, pumpkins peak in autumn, radish and lettuce brave the winter — tender crops stall in the cold. Plant for the season ahead.
- **Goal**: earn **150 coins in 40 days**. Fast radish (2 days, 8c) vs slow pumpkin (6 days, 38c) — what you plant now is the real choice.

## The crops

| Crop | Days | Seed | Sells for | Loves |
| --- | --- | --- | --- | --- |
| Cherry Radish | 2 | 3c | 8c | Spring, Autumn |
| Leaf Lettuce | 3 | 4c | 12c | Spring |
| Golden Sunflower | 3 | 5c | 14c | Summer |
| Sun Tomato | 4 | 6c | 20c | Summer |
| Berry Strawberry | 5 | 8c | 30c | Spring, Summer |
| Moon Pumpkin | 6 | 10c | 38c | Autumn |

## Layout

- `main.ts` — the entry handover: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `game/index.html` + `game/style.css` — the page and the tidy garden UI.
- `game/src/config.js` — crops, seasons and tuning (the numbers behind every planting choice).
- `game/src/state.js` — the rules: plant, water, harvest, buy, sell, end the day.
- `game/src/render.js` — the canvas garden: beds, plants at every stage, soil moisture, the can in hand.
- `game/src/input.js` — mouse + keyboard.
- `game/src/audio.js` — synthesized WebAudio sounds, no audio files.
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=cover|water|harvest|winter`).
- `game/src/main.js` — bootstrap and the HUD (calendar, seeds, basket, shop, log).
- `vendor/makefun-game.ts` — the kit's file, unchanged.
- `screenshots/` — 4 real renders of the game's own code in a headless browser.

Everything — art, names, sounds — is original and made for this garden.
