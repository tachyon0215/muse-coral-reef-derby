# Coral Reef Derby — a harbour soccer game

![Game](https://img.shields.io/badge/type-soccer-green)
![Offline](https://img.shields.io/badge/plays-offline-blue)
![Competition](https://img.shields.io/badge/make.fun-soccer-orange)

**Coral Reef Derby** is a complete, original 6-a-side soccer game that runs
offline in a desktop browser from static files alone. The **Coral Comets**
(teal, you) host the **Violet Urchins** (purple, computer) on a reef-striped
pitch under harbour lights: a full pitch with two goals, two teams, a ball,
a scoreboard and a two-minute match clock that reaches full time.

Dribble, pass and shoot your way through a real match: teammates and
opponents hold a formation, chase loose balls, tackle by taking possession,
and both goalkeepers track the ball and parry hard shots. Goals restart with
a kick-off, the clock runs down, and the final whistle shows the result with
shots and saves.

An entry for make.fun's **Make the best soccer game**.

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/tachyon0215/muse-coral-reef-derby/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/tachyon0215/muse-coral-reef-derby/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

## How to play

- **WASD / Arrow keys** — move the highlighted Comet · **Mouse** — steer him
- **Click / X** — shoot toward the pointer · **Space** — pass to a teammate
  (control follows the pass) · **Q** — switch to the Comet nearest the ball
- **Shift** — sprint · **Enter** — kick off / play again · **R** — restart
- Two-minute match, most goals wins. Watch the scoreboard and clock up top.

## Run it locally

```sh
node serve.ts          # serves game/ at http://localhost:8080
# or serve game/ with any static file server and open index.html
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-game.ts` library, byte for byte as the gate rebuilds it.

## Layout

- `game/src/config.js` — pitch geometry, formations, teams and palette
- `game/src/world.js` — players, ball physics, AI, goals and the match clock
- `game/src/render.js` — stands, pitch, goals, players, scoreboard and overlays
- `game/src/input.js` — keyboard and mouse input
- `game/src/shots.js` — the deterministic scenes behind the screenshots
- `game/src/main.js` — boot and the frame loop

MIT licensed.
