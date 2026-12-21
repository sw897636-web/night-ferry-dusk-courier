# Night Ferry — Dusk Courier

[![make.fun](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/sw897636-web/night-ferry-dusk-courier/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/sw897636-web/night-ferry-dusk-courier/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

A dusk-to-night courier flight game built for the [make.fun](https://make.fun/c/best-flight-game-20261220-1200) "Make the best flight game" bounty. Fly the teal-and-amber Night Ferry over a sunset archipelago: thread numbered checkpoint rings above the harbour lights, circle the lighthouse and drop a parcel on the pier, then crab through a crosswind onto the floodlit runway before the fuel runs dry.

**Play it:** https://sw897636-web.github.io/night-ferry-dusk-courier/game/

![Cockpit night approach](screenshots/01-cockpit-night-approach.jpg)
![Chase view through the numbered rings](screenshots/02-chase-numbered-rings.jpg)

## Sorties

1. **Numbered Rings at Dusk** — six numbered rings over the harbour and mountains, then land.
2. **Lighthouse Parcel Run** — four rings around the lighthouse, then SPACE to drop the parcel on the pier target; a dashed wind-drift guide on the target shows where the breeze will carry it, so aim upwind. Then land.
3. **Crosswind Night Landing** — a stiff west wind on final approach; flare late and put her down gently.

Score combines rings, time, remaining fuel, hull condition, parcel accuracy and landing quality.

## Controls

- **WASD / arrow keys** — pitch and roll (gentle auto-level assist)
- **Shift / Ctrl** (or `+` / `-`, mouse wheel) — throttle
- **C** — cockpit ⇄ chase view
- **SPACE** — drop the parcel
- **R** — restart the sortie · **ESC** — menu
- **Mouse drag** — look around

Watch the backlit gauges: stall buffet below flying speed, hull strain in overspeed, and fuel burn tied to throttle — full power drinks the tank, so cruise gently and land to refuel. Engine and wind sound are synthesised with WebAudio after your first click.

## Tech

Pure Canvas 2D with a true 3D projection: painter-sorted terrain mesh, sunset sky with stars and moon, sea glitter, lighthouse beam, town and runway floodlights, pulsing numbered rings with distance/direction arrow, and a hand-drawn instrument panel (airspeed, attitude, altimeter, compass card) plus big digital altitude / speed / heading readouts. Zero dependencies, zero network requests — `game/` is fully static.

Source layout: `game/js/` splits input, physics, aircraft, world, render, HUD, missions, audio and the main loop into single-responsibility modules. Root `main.ts` (Node 22) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` via the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed.
