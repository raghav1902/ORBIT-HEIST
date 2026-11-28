<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/icon-512.png">
  <img alt="ORBIT HEIST" src="assets/icon-512.png" width="80">
</picture>

# ORBIT HEIST

**An orbital slingshot arcade game. No engine. No framework. No mercy.**

[![tests](https://img.shields.io/badge/tests-17%2F17-00f5ff?style=flat-square)](tests/game.test.js)
[![platform](https://img.shields.io/badge/platform-web%20·%20android%20·%20y8-8b5cf6?style=flat-square)](#play)
[![zero deps](https://img.shields.io/badge/runtime%20deps-zero-ff2e93?style=flat-square)](#tech)
[![studio](https://img.shields.io/badge/HyperByte%20Studios-ffd166?style=flat-square)](https://voidpixell.itch.io/orbit-heist)

---

You orbit a planet. You tap. You slingshot to the next one.  
If you miss — it's over.  
If you don't — you steal crystals, build a heat multiplier, and climb a leaderboard that doesn't care about your feelings.

---

## Play

| | |
|---|---|
| Web (Itch.io) | [voidpixell.itch.io/orbit-heist](https://voidpixell.itch.io/orbit-heist) |
| Y8 Games | [mr.y8.com/games/orbit_heist](https://mr.y8.com/games/orbit_heist) |
| Android | coming soon |

---

## Controls

```
tap / click / space / ↑    launch along tangent
P / Esc / pause button     pause
```

---

## Modes

**Endless** — survive. four difficulty presets: `CHILL` `NORMAL` `HYPER` `VOID X`

**Campaign** — 18 handcrafted sectors. five tiers from `EASY` to `INSANE`. sectors 6, 12, and 18 are timed blitz runs.

---

## Ships

Nine ships. Each handles differently.

| Ship | Character |
|---|---|
| NEON DART | balanced. your first orbit. |
| SOLAR VIPER | twin-wing. fast exits. |
| VOID PHANTOM | magenta delta. sharp angles. |
| AETHER CROWN | experimental hull. unpredictable. |
| CRIMSON RAZOR | twin-blade interceptor. aggressive. |
| STARLIGHT NOVA | overclocked. runs hot. |
| ECLIPSE CROWN | armored dreadnought. slow but tanks. |
| OMEGA PRIME | prismatic. the real heist craft. |
| HYPERION APEX | mastery reward. you earn this. |

---

## Progression

- Pilot callsign and rank — yours across sessions
- 8 achievement medals
- Daily missions, 7-day login streak
- 4 permanent upgrades: shield core, magnet pull, combo lock, start boost
- 14 particle trail skins
- Save code export — take your data anywhere
- Global leaderboard — real pilot scores, ranked live

---

## Tech

> Built entirely on the platform. No bundler. No runtime libraries. No build step required to open the game.

```
Rendering     HTML5 Canvas 2D — 60 FPS fixed timestep
UI            Vanilla JS, CSS custom properties
Audio         Web Audio API — adaptive synthwave
Physics       Custom orbital engine (src/engine.js)
Storage       localStorage + portable save codes
Android       Capacitor — AdMob, Play Games Services
Platforms     Y8 SDK, CrazyGames SDK v3
PWA           Service worker + manifest
Tests         17 suites, custom Node.js runner
```

---

## Dev Setup

```bash
git clone https://github.com/raghav1902/ORBIT-HEIST.git
cd ORBIT-HEIST

# dev server + live leaderboard API
node scripts/serve.js
# → http://localhost:3000
```

---

## Build

```bash
node scripts/build-web.js      # → dist/
node scripts/build-y8.js       # → dist-y8/ + release/orbit-heist-y8.zip
node scripts/build-itchio.js   # → release/orbit-heist-itchio.zip
npx cap sync android           # → android/
```

---

## Tests

```bash
node tests/game.test.js

# All Orbit Heist tests passed (17/17 suites).
```

Covers orbital physics, storage, leaderboard deduplication, share payload, upgrade logic, mission resets, campaign state.

---

## Structure

```
src/
  config.js       ships, trails, upgrades, campaign levels
  engine.js       game loop, orbital physics
  entities.js     planet, crystal, hazard, powerup
  renderer.js     canvas draw, particles, FX
  ui.js           menus, modals, HUD, leaderboard
  storage.js      save/load, callsign, missions, streak
  audio.js        SFX, adaptive music
  platform.js     AdMob, Play Games, clipboard, share
  i18n.js         EN · हिन्दी · Español
  main.js         entry point
  y8.js           Y8 SDK
  crazygames.js   CrazyGames SDK v3

scripts/
  serve.js        dev server + /api/leaderboard
  build-web.js
  build-y8.js
  build-itchio.js

tests/
  game.test.js
```

---

## Roadmap

- [ ] Firebase worldwide leaderboard
- [ ] Android Play Store release
- [ ] Full synthwave OST
- [ ] NIGHTMARE difficulty
- [ ] Weekly score tournaments
- [ ] Ghost replay mode

---

## Contributing

```bash
git checkout -b feature/name
node tests/game.test.js   # must pass before PR
```

---

*ORBIT HEIST — HyperByte Studios — 2026*  
*"The orbit doesn't forgive. The heist doesn't wait."*
