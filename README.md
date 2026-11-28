# ORBIT HEIST

A 2D arcade orbital-slingshot space game built with zero-dependency HTML5 Canvas, CSS3, and Web Audio API, prepared for CrazyGames Web and Android (Capacitor / Play Store).

## Quick Start
1. **Static server (local development)**:
   ```bash
   python -m http.server 8080
   ```
   Open `http://localhost:8080` (or `npm start` for Capacitor live/browser workflows).
2. **Build clean web release (`dist/`)**:
   ```bash
   node scripts/build-web.js
   ```
   For CrazyGames upload, zip the contents of `dist/` into `release/orbit-heist-crazygames.zip`.
3. **Sync Android Capacitor build**:
   ```bash
   npx cap sync android
   ```

## Controls
- **Tap / Click anywhere** (or press **Space** / **Up Arrow**) to launch out of the current planet's orbit along the tangent guide.
- **P** or **Esc** (or HUD pause button) to pause.

## Features
- **Orbital Physics & Modes**: Endless Run (`CHILL`, `NORMAL`, `HYPER`, `VOID X` difficulty presets) plus an 18-sector Campaign across `EASY`, `NORMAL`, `HARD`, `EXPERT`, and `INSANE` tiers, with timed Blitz levels on Sectors 6, 12, and 18.
- **Ships, Trail Skins, Themes & Upgrades**:
  - 9 playable ships (including reward-only unlocks tied to Campaign and Login Streak)
  - 14 particle trail skins
  - 9 arena background themes
  - 4 persistent upgrades (`Shield Core`, `Magnet Boost`, `Combo Lock`, `Start Boost`)
- **Progression & Rewards**: Daily missions, 7-day login streak, 8 claimable achievement medals, pilot profile (`callsign`, rank badge, ship avatar, save code export/import), and local rival leaderboard.
- **Audio, Haptics & Localization**: Web Audio SFX and adaptive synthwave intensity, separate SFX/music toggles and volume sliders, vibration toggle, and UI localization (`English`, `हिन्दी`, `Español`).
- **Platform Integrations**: CrazyGames SDK v3 (`src/crazygames.js`) and Capacitor Android hooks (`src/platform.js` for AdMob, Play Games Services, Local Notifications, and In-App Review).

## Running Tests
```bash
node tests/game.test.js
```
