# Sunroot Acres — a pocket garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/ketong112/best-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/ketong112/best-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Make the best gardening game** — [bounty on make.fun](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=ketong112) · $100 prize pool · 50 paid places

A complete little gardening game in plain HTML + canvas, no libraries, no network: plant six crops on twelve beds, water them from a can that refills each morning (or when it rains), watch them grow through five stages, and sell the harvest across four seasons — each season pays double for one crop, so what you plant now is a real choice against what the season rewards. Soil moisture and fertility carry between days; compost feeds a bed for +25% value; every season sets a new earnings goal.

## How to play

- **Mouse:** click a seed packet (or keys 1–6) to plant · 💧 Water (W) to water a bed · ✋ Harvest (H) to pick a ripe crop · 🍂 Compost (C) to feed the soil · **Space** ends the day · **S** sells the basket · **M** mutes.
- **Crops:** Ruby Radish (2 days) · Amber Carrot (3) · Golden Corn (4) · Sun Tomato (5) · Star Strawberry (6) · Moon Pumpkin (7). Spring pays double for radish, Summer for corn (tomato ×1.5), Autumn for pumpkin, Winter for carrot.
- **Water:** a crop grows one stage a day only if its soil stayed moist. The can holds 8 pours a morning; rain waters every bed free.
- **Goal:** earn the season's target before it ends for +20 coins and a bag of compost.

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

Screenshots are staged from the game itself: `?shot=cover|plant|rain|harvest&seed=1` (see `shots.json`).

## Files

- `game/index.html` + `game/src/` — the game: `config.js` (crops, seasons, economy), `world.js` (rules), `render.js` (canvas), `input.js` (mouse + keys), `audio.js` (synth sounds), `shots.js` (screenshot scenes), `random.js` (seeded RNG), `main.js` (loop).
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — four real renders of the game in a browser.

MIT licensed. Built for the make.fun "Make the best gardening game" bounty.
