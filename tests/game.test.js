'use strict';

const assert = require('assert');
const Config = require('../src/config');
const Storage = require('../src/storage');
const Entities = require('../src/entities');
const Engine = require('../src/engine');
const CrazyGames = require('../src/crazygames');
const I18n = require('../src/i18n');
const Platform = require('../src/platform');
const Y8 = require('../src/y8');
const Audio = require('../src/audio');

function createSeededRng(seed) {
  let s = seed >>> 0;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function testDifficultyTiers() {
  assert.strictEqual(Config.getDifficultyProfile(0).tier, 1);
  assert.strictEqual(Config.getDifficultyProfile(10).tier, 2);
  assert.strictEqual(Config.getDifficultyProfile(25).tier, 3);
  assert.strictEqual(Config.getDifficultyProfile(50).tier, 4);
  assert.strictEqual(Config.getDifficultyProfile(75).tier, 5);
  assert.strictEqual(Config.getDifficultyProfile(100).tier, 6);
  assert.ok(Config.getDifficultyProfile(120).angularMult > Config.getDifficultyProfile(0).angularMult);
}

function testOrbitalMovementMath() {
  const engine = Engine.createGameEngine();
  engine.startRun('interceptor', createSeededRng(42));
  const p0 = engine.state.planets[0];
  const initialTheta = engine.state.ship.theta;

  engine.update(0.02);
  const expectedTheta = initialTheta + p0.angularSpeed * 0.02;
  assert.ok(Math.abs(engine.state.ship.theta - expectedTheta) < 1e-6);

  const expectedX = p0.x + engine.state.ship.orbitBlendRadius * Math.cos(expectedTheta);
  const expectedY = p0.y + engine.state.ship.orbitBlendRadius * Math.sin(expectedTheta);
  assert.ok(Math.abs(engine.state.ship.x - expectedX) < 1e-4);
  assert.ok(Math.abs(engine.state.ship.y - expectedY) < 1e-4);
}

function testLaunchAndPlanetCapture() {
  const rng = createSeededRng(101);
  const engine = Engine.createGameEngine();
  engine.startRun('interceptor', rng);

  const p0 = engine.state.planets[0];
  const p1 = engine.state.planets[1];

  // Position ship so its launch tangent points directly toward p1
  const dirToP1 = Math.atan2(p1.y - p0.y, p1.x - p0.x);
  const orbitDir = p0.angularSpeed >= 0 ? 1 : -1;
  engine.state.ship.theta = dirToP1 - orbitDir * (Math.PI * 0.5);
  engine.update(0.001, rng);

  const launched = engine.launch();
  assert.strictEqual(launched, true);
  assert.strictEqual(engine.state.ship.mode, 'flying');

  // Step simulation until capture
  let captured = false;
  for (let i = 0; i < 60; i += 1) {
    engine.update(0.016, rng);
    if (engine.state.currentPlanetIndex === 1 && engine.state.ship.mode === 'orbiting') {
      captured = true;
      break;
    }
  }
  assert.strictEqual(captured, true, 'Ship should capture onto target planet p1');
  assert.strictEqual(engine.state.score, 1, 'Score should increment on successful transfer');
}

function testMissTriggersWarningThenGameOver() {
  const rng = createSeededRng(7);
  let gameOverCalls = 0;
  let warningCalls = 0;
  const engine = Engine.createGameEngine({
    onWarning: () => { warningCalls += 1; },
    onGameOver: () => { gameOverCalls += 1; },
  });
  engine.startRun('interceptor', rng);

  // Aim downward/off-screen away from p1
  const p0 = engine.state.planets[0];
  const orbitDir = p0.angularSpeed >= 0 ? 1 : -1;
  engine.state.ship.theta = Math.PI * 0.5 - orbitDir * (Math.PI * 0.5);
  engine.update(0.001, rng);
  engine.launch();

  for (let i = 0; i < 90; i += 1) {
    engine.update(0.02, rng);
    if (engine.state.phase === 'warning') break;
  }
  assert.strictEqual(engine.state.phase, 'warning');
  assert.strictEqual(warningCalls, 1);
  assert.strictEqual(engine.state.deathReason, 'Missed the orbit');

  for (let i = 0; i < 40; i += 1) {
    engine.update(0.02, rng);
  }
  assert.strictEqual(engine.state.phase, 'gameover');
  assert.strictEqual(gameOverCalls, 1);
}

function testGuidedLaunchAndMissFeedback() {
  const rng = createSeededRng(7);
  const engine = Engine.createGameEngine();
  engine.startRun('interceptor', {}, rng, { showTutorial: true });
  const state = engine.state;
  for (let i = 0; i < 600 && !state.tutorialTapReady; i++) engine.update(1 / 60, rng);
  assert.ok(state.tutorialTapReady);
  engine.launch();
  for (let i = 0; i < 150 && state.ship.mode === 'flying'; i++) engine.update(1 / 60, rng);
  assert.ok(state.score > 0);
  assert.strictEqual(state.tutorialActive, false);
  engine.launch();
  const target = state.planets[state.currentPlanetIndex + 1];
  Object.assign(state.ship, { x: target.x, y: target.y + target.captureRadius + 5, vx: 0, vy: 0 });
  engine.update(0.001, rng);
  state.ship.x = -80;
  engine.update(0.001, rng);
  assert.strictEqual(state.deathReason, 'Just missed the ring');
}

function testCrystalsObstaclesAndShieldRevive() {
  const rng = createSeededRng(21);
  const engine = Engine.createGameEngine();
  engine.startRun('interceptor', rng);

  // Place a rare crystal right in front of ship
  engine.state.crystals.push({
    x: engine.state.ship.x,
    y: engine.state.ship.y,
    radius: 10,
    kind: 'rare',
    value: 5,
    phase: 0,
    collected: false,
  });
  // Place a special shield crystal
  engine.state.crystals.push({
    x: engine.state.ship.x,
    y: engine.state.ship.y,
    radius: 10,
    kind: 'special',
    powerType: 'shield',
    value: 2,
    phase: 0,
    collected: false,
  });
  engine.update(0.016, rng);
  assert.strictEqual(engine.state.runCrystals, 7);
  assert.ok(engine.state.ship.shieldTimer > 0);

  // Launch into an asteroid while shielded -> shield absorbs it
  engine.launch();
  engine.state.ship.invulnTimer = 0;
  engine.state.asteroids.push({
    baseX: engine.state.ship.x,
    baseY: engine.state.ship.y,
    x: engine.state.ship.x,
    y: engine.state.ship.y,
    ampX: 0,
    ampY: 0,
    phase: 0,
    speed: 0,
    radius: 14,
    rot: 0,
    rotSpeed: 0,
    vertices: [],
  });
  engine.update(0.016, rng);
  assert.strictEqual(engine.state.phase, 'playing', 'Shield should absorb first asteroid hit');
  assert.strictEqual(engine.state.ship.shieldTimer, 0);

  // Second asteroid hit without shield -> gameover
  engine.state.ship.invulnTimer = 0;
  engine.state.asteroids.push({
    baseX: engine.state.ship.x,
    baseY: engine.state.ship.y,
    x: engine.state.ship.x,
    y: engine.state.ship.y,
    ampX: 0,
    ampY: 0,
    phase: 0,
    speed: 0,
    radius: 14,
    rot: 0,
    rotSpeed: 0,
    vertices: [],
  });
  engine.update(0.016, rng);
  assert.strictEqual(engine.state.phase, 'gameover');

  // Revive once, then verify second revive is blocked
  assert.strictEqual(engine.revive(), true);
  assert.strictEqual(engine.state.phase, 'playing');
  assert.strictEqual(engine.state.ship.mode, 'orbiting');
  assert.strictEqual(engine.revive(), false);
}

function testStorageShopAndMissions() {
  const mgr = Storage.createStorageManager();
  const fixedDate = new Date('2026-11-12T12:00:00Z');
  const state = mgr.load(fixedDate);

  assert.strictEqual(state.bestScore, 0);
  assert.strictEqual(state.dailyMissions.items.length, 3);

  const res = mgr.recordRun(state, { score: 35, crystals: 40, powerups: 4 }, fixedDate);
  assert.strictEqual(res.isNewBest, true);
  assert.strictEqual(state.bestScore, 35);
  assert.strictEqual(state.crystals, 40);

  // Buy Solar Viper (35 crystals)
  const buyViper = mgr.buyShip(state, 'viper');
  assert.strictEqual(buyViper.ok, true);
  assert.strictEqual(state.crystals, 5);
  assert.strictEqual(state.equippedShip, 'viper');

  // Cannot afford Phantom (80 crystals)
  const buyPhantom = mgr.buyShip(state, 'phantom');
  assert.strictEqual(buyPhantom.ok, false);
  assert.strictEqual(buyPhantom.reason, 'insufficient_crystals');

  // Claim any completed daily mission
  const ready = state.dailyMissions.items.find((m) => m.progress >= m.target);
  assert.ok(ready, 'At least one mission should be completed after run');
  const beforeCrystals = state.crystals;
  const claim = mgr.claimMission(state, ready.id);
  assert.strictEqual(claim.ok, true);
  assert.strictEqual(state.crystals, beforeCrystals + ready.reward);
}

function testHtmlAssetsAndDomIds() {
  const fs = require('fs');
  const path = require('path');
  const root = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const uiSrc = fs.readFileSync(path.join(root, 'src', 'ui.js'), 'utf8');
  const mainSrc = fs.readFileSync(path.join(root, 'src', 'main.js'), 'utf8');

  // Verify all local script/stylesheet asset paths exist and CrazyGames SDK v3 is loaded
  const assetMatches = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  const loader = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map(match => match[1]).find(script => script.includes('const portalHosts'));
  for (const [hostname, expected] of [
    ['localhost', []],
    ['html5.gamedistribution.example', []],
    ['games.y8.com', ['https://cdn.y8.com/minimal-sdk/2-0/y8.min.js']],
    ['www.crazygames.com', ['https://sdk.crazygames.com/crazygames-sdk-v3.js']],
  ]) {
    const loaded = [];
    const window = {};
    window.parent = window;
    require('vm').runInNewContext(loader, {
      window, URL, location: { hostname },
      document: { documentElement: { hasAttribute: () => false }, createElement: () => ({}), head: { appendChild: script => loaded.push(script.src) } },
    });
    assert.deepStrictEqual(loaded, expected);
  }
  const localAssets = assetMatches.filter((a) => !a.startsWith('http://') && !a.startsWith('https://'));
  assert.ok(localAssets.length >= 10, 'index.html should reference stylesheet and all local game scripts');
  for (const rel of localAssets) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing referenced asset: ${rel}`);
  }

  // Verify every getElementById in ui.js and main.js exists in index.html
  const idMatches = [...(uiSrc + mainSrc).matchAll(/getElementById\('([^']+)'\)/g)].map((m) => m[1]);
  assert.ok(idMatches.length > 20);
  for (const id of idMatches) {
    assert.ok(html.includes(`id="${id}"`), `Missing DOM element id="${id}" in index.html`);
  }
}

function testEndlessSkillsAndRebasing() {
  const rng = createSeededRng(303);
  let nearMissEvents = 0;
  const engine = Engine.createGameEngine({
    onNearMiss: () => { nearMissEvents += 1; },
  });
  engine.startRun('interceptor', rng);

  // Test asteroid near-miss (place perpendicular to horizontal launch velocity: 18 < 26 < 34)
  engine.launch();
  engine.state.ship.invulnTimer = 0;
  engine.state.asteroids.push({
    baseX: engine.state.ship.x,
    baseY: engine.state.ship.y + 26,
    x: engine.state.ship.x,
    y: engine.state.ship.y + 26,
    ampX: 0,
    ampY: 0,
    phase: 0,
    speed: 0,
    radius: 10,
    rot: 0,
    rotSpeed: 0,
    vertices: [],
    nearMissAwarded: false,
  });
  engine.update(0.016, rng);
  assert.strictEqual(engine.state.nearMisses, 1);
  assert.strictEqual(engine.state.runCrystals, 1);
  assert.strictEqual(nearMissEvents, 1);

  // Test skill skip (+2 score when landing on p2 directly)
  const p2 = engine.state.planets[2];
  engine.state.ship.x = p2.x;
  engine.state.ship.y = p2.y - p2.captureRadius * 0.5;
  engine.state.ship.vx = 0;
  engine.state.ship.vy = -500;
  engine.update(0.016, rng);
  assert.strictEqual(engine.state.score, 2, 'Skipping p1 onto p2 should award 2 points');
  assert.strictEqual(engine.state.skips, 1);

  // Test endless coordinate rebasing when cameraY < -18000
  const shiftY = -20000;
  for (const p of engine.state.planets) p.y += shiftY;
  engine.state.cameraY += shiftY;
  engine.state.targetCameraY += shiftY;
  engine.state.ship.y += shiftY;

  const pNext = engine.state.planets[engine.state.currentPlanetIndex + 1];
  engine.launch();
  engine.state.ship.x = pNext.x;
  engine.state.ship.y = pNext.y;
  engine.update(0.016, rng);
  const currentPlanet = engine.state.planets[engine.state.currentPlanetIndex];
  assert.ok(Math.abs(currentPlanet.y) < 1, 'Endless coordinate rebasing should recenter planet y near 0');
}

function testUpgradesHeatWormholeLaserAndPwa() {
  const fs = require('fs');
  const path = require('path');
  const root = path.resolve(__dirname, '..');

  // 1. PWA files exist and manifest parses cleanly
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  assert.strictEqual(manifest.display, 'standalone');
  assert.ok(fs.existsSync(path.join(root, 'sw.js')));
  assert.ok(fs.existsSync(path.join(root, 'assets', 'icon.svg')));

  // 2. Shop upgrades persistence & max level cap
  const mgr = Storage.createStorageManager();
  const state = mgr.load(new Date('2026-11-12T12:00:00Z'));
  state.crystals = 500;
  const up1 = mgr.buyUpgrade(state, 'startShield');
  assert.strictEqual(up1.ok, true);
  assert.strictEqual(up1.level, 1);
  assert.strictEqual(state.upgrades.startShield, 1);

  // 3. Heat multiplier & startShield applied in startRun
  assert.strictEqual(Config.getHeatMultiplier(0), 1);
  assert.strictEqual(Config.getHeatMultiplier(30), 2);
  assert.strictEqual(Config.getHeatMultiplier(60), 3);
  assert.strictEqual(Config.getHeatMultiplier(90), 4);

  const rng = createSeededRng(505);
  const engine = Engine.createGameEngine();
  engine.startRun('interceptor', { startShield: 2, powerDuration: 1, magnetRange: 1 }, rng);
  assert.strictEqual(engine.state.ship.shieldTimer, 7);

  // Heat x2 multiplies normal crystal pickup to +2
  engine.state.heat = 30;
  engine.state.crystals.push({
    x: engine.state.ship.x,
    y: engine.state.ship.y,
    radius: 8,
    kind: 'normal',
    value: 1,
    phase: 0,
    collected: false,
  });
  engine.update(0.016, rng);
  assert.strictEqual(engine.state.runCrystals, 2);

  // 4. Wormhole warp planet advances +3 planets & awards +4 crystals
  const p1 = engine.state.planets[1];
  p1.isWormhole = true;
  engine.launch();
  engine.state.ship.x = p1.x;
  engine.state.ship.y = p1.y;
  engine.update(0.016, rng);
  assert.strictEqual(engine.state.planets[engine.state.currentPlanetIndex].id, 4);
  assert.strictEqual(engine.state.score, 4);
  assert.strictEqual(engine.state.runCrystals, 6);

  // 5. Laser gate active beam crashes unshielded ship
  engine.state.ship.shieldTimer = 0;
  engine.state.ship.invulnTimer = 0;
  engine.launch();
  engine.state.laserGates.push({
    ax: engine.state.ship.x - 40,
    ay: engine.state.ship.y,
    bx: engine.state.ship.x + 40,
    by: engine.state.ship.y,
    phase: 2.6, // active
    cyclePeriod: 3.6,
  });
  engine.update(0.001, rng);
  assert.strictEqual(engine.state.phase, 'gameover');
  assert.strictEqual(engine.state.deathReason, 'Laser Gate Hit');

  // 6. Unstable orbit collapses after decayDuration when unshielded, and revive stabilizes it
  engine.startRun('interceptor', { startShield: 0, powerDuration: 0, magnetRange: 0 }, rng);
  const curP = engine.state.planets[engine.state.currentPlanetIndex];
  curP.unstable = true;
  curP.decayTimer = 5.39;
  engine.update(0.05, rng);
  assert.strictEqual(engine.state.phase, 'gameover');
  assert.strictEqual(engine.state.deathReason, 'Orbit Collapsed');

  assert.strictEqual(engine.revive(), true);
  assert.strictEqual(curP.unstable, false);
  assert.strictEqual(curP.decayTimer, 0);
  engine.update(0.05, rng);
  assert.strictEqual(engine.state.phase, 'playing');

  // 7. PNG PWA icons & privacy page exist
  assert.ok(fs.existsSync(path.join(root, 'assets', 'icon-192.png')));
  assert.ok(fs.existsSync(path.join(root, 'assets', 'icon-512.png')));
  assert.ok(fs.existsSync(path.join(root, 'privacy.html')));
}

function testEndless120TransferStress() {
  const rng = createSeededRng(999);
  const engine = Engine.createGameEngine();
  engine.startRun('aether', { startShield: 3, powerDuration: 3, magnetRange: 3 }, rng);

  for (let step = 0; step < 120; step += 1) {
    const pCur = engine.state.planets[engine.state.currentPlanetIndex];
    const pNext = engine.state.planets[engine.state.currentPlanetIndex + 1];
    assert.ok(pCur && pNext, `Missing planets at step ${step}`);
    assert.ok(Number.isFinite(pNext.x) && Number.isFinite(pNext.y));
    assert.ok(pNext.x >= 70 && pNext.x <= Config.CONFIG.WIDTH - 70);

    // Aim tangent directly at pNext center: theta = dirToNext - orbitDir * acos(r / D)
    engine.state.ship.invulnTimer = 2.0;
    engine.state.ship.orbitBlendRadius = pCur.orbitRadius;
    const dCenters = Math.hypot(pNext.x - pCur.x, pNext.y - pCur.y);
    const dirToNext = Math.atan2(pNext.y - pCur.y, pNext.x - pCur.x);
    const orbitDir = pCur.angularSpeed >= 0 ? 1 : -1;
    const tangentOffset = Math.acos(Math.min(1, pCur.orbitRadius / dCenters));
    engine.state.ship.theta = dirToNext - orbitDir * tangentOffset;
    engine.update(0.001, rng);
    engine.launch();

    let landed = false;
    for (let f = 0; f < 60; f += 1) {
      engine.update(0.016, rng);
      if (engine.state.ship.mode === 'orbiting') {
        landed = true;
        break;
      }
    }
    assert.strictEqual(landed, true, `Failed to land cleanly on step ${step}`);
  }

  assert.ok(engine.state.score >= 120, 'Score should reach 120+ across all 6 sectors');
  assert.strictEqual(engine.state.lastTier, 6, 'Should reach Sector VI Overdrive');
}

async function testCrazyGamesBridge() {
  const events = [];
  const cloudData = new Map();
  let listenerFn = null;
  let muteNotifications = 0;

  globalThis.CrazyGames = {
    SDK: {
      init: async () => { events.push('init'); },
      data: {
        getItem: (k) => (cloudData.has(k) ? cloudData.get(k) : null),
        setItem: (k, v) => { cloudData.set(k, String(v)); },
        removeItem: (k) => { cloudData.delete(k); },
        clear: () => { cloudData.clear(); },
      },
      game: {
        settings: { muteAudio: false },
        loadingStart: () => events.push('loadingStart'),
        loadingStop: () => events.push('loadingStop'),
        gameplayStart: () => events.push('gameplayStart'),
        gameplayStop: () => events.push('gameplayStop'),
        happytime: () => events.push('happytime'),
        addSettingsChangeListener: (fn) => { listenerFn = fn; },
      },
      ad: {
        requestAd: (type, cb) => {
          events.push(`ad:${type}`);
          cb.adStarted();
          if (type === 'rewarded') cb.adFinished();
          else cb.adError('unfilled');
        },
      },
    },
  };

  const bridge = CrazyGames.createCrazyGamesBridge({
    onForceMuteChange: () => { muteNotifications += 1; },
  });

  assert.strictEqual(bridge.getDataStorage(), null);

  const ok = await bridge.init();
  assert.strictEqual(ok, true);
  assert.strictEqual(bridge.isAvailable(), true);
  assert.strictEqual(bridge.isForceMuted(), false);
  assert.deepStrictEqual(events.slice(0, 3), ['init', 'loadingStart', 'loadingStop']);

  // SDK Data Module integrates with Storage manager
  const dataBackend = bridge.getDataStorage();
  assert.ok(dataBackend, 'CrazyGames SDK data backend should be exposed after init');
  const cloudStorage = Storage.createStorageManager(dataBackend);
  const loadedState = cloudStorage.load(new Date('2026-11-12T12:00:00Z'));
  cloudStorage.recordRun(loadedState, { score: 12, crystals: 8, powerups: 1 }, new Date('2026-11-12T12:00:00Z'));
  assert.ok(cloudData.size >= 1, 'Storage updates should persist into CrazyGames.SDK.data');

  // Settings listener muteAudio takes priority
  listenerFn({ muteAudio: true });
  assert.strictEqual(bridge.isForceMuted(), true);
  listenerFn({ muteAudio: false });
  assert.strictEqual(bridge.isForceMuted(), false);
  assert.ok(muteNotifications >= 2);

  // Gameplay & Happytime deduplication
  bridge.gameplayStart();
  bridge.gameplayStart();
  bridge.gameplayStop();
  bridge.gameplayStop();
  bridge.happytime();
  assert.strictEqual(events.filter((e) => e === 'gameplayStart').length, 1);
  assert.strictEqual(events.filter((e) => e === 'gameplayStop').length, 1);
  assert.ok(events.includes('happytime'));

  // Rewarded ad grants reward cleanly
  let rewarded = false;
  let cancelled = false;
  bridge.showRewardedAd(() => { rewarded = true; }, () => { cancelled = true; });
  assert.strictEqual(rewarded, true);
  assert.strictEqual(cancelled, false);
  assert.strictEqual(bridge.isForceMuted(), false);

  // Midgame ad runs every 2nd call
  let contCount = 0;
  bridge.maybeShowMidgameAd(() => { contCount += 1; });
  assert.strictEqual(events.includes('ad:midgame'), false);
  bridge.maybeShowMidgameAd(() => { contCount += 1; });
  assert.strictEqual(events.includes('ad:midgame'), true);
  assert.strictEqual(contCount, 2);

  delete globalThis.CrazyGames;
}

function testSkinsLevelsLoginStreakAndAchievements() {
  const mgr = Storage.createStorageManager();
  const day1 = new Date('2026-11-12T10:00:00Z');
  const day2 = new Date('2026-11-13T10:00:00Z');
  const day5 = new Date('2026-11-16T10:00:00Z');
  let state = mgr.load(day1);

  // Catalog and campaign inventory
  assert.strictEqual(Config.CONFIG.SHIPS.length, 9);
  assert.strictEqual(Config.CONFIG.SKINS.length, 17);
  assert.strictEqual(Config.CONFIG.UPGRADES.length, 4);
  assert.strictEqual(Config.CONFIG.LEVELS.length, 18);

  // Reward-only skins/ships cannot be bought directly
  const blockedSkin = mgr.buySkin(state, 'cyber_pulse');
  assert.strictEqual(blockedSkin.ok, false);
  assert.strictEqual(blockedSkin.reason, 'reward_only');
  const blockedShip = mgr.buyShip(state, 'hyperion');
  assert.strictEqual(blockedShip.ok, false);
  assert.strictEqual(blockedShip.reason, 'reward_only');

  // 2. Daily Login Streak (Day 1 -> Day 2 consecutive -> Day 5 resets to Day 1)
  assert.strictEqual(mgr.canClaimLoginReward(state, day1), true);
  const c1 = mgr.claimLoginReward(state, day1);
  assert.strictEqual(c1.ok, true);
  assert.strictEqual(c1.day, 1);
  assert.strictEqual(c1.reward, 15);
  assert.strictEqual(mgr.canClaimLoginReward(state, day1), false);

  const c2 = mgr.claimLoginReward(state, day2);
  assert.strictEqual(c2.ok, true);
  assert.strictEqual(c2.day, 2);
  assert.strictEqual(c2.reward, 25);

  const c5 = mgr.claimLoginReward(state, day5);
  assert.strictEqual(c5.ok, true);
  assert.strictEqual(c5.day, 1);

  // 3. Buy & Equip Trail Skin + New Ship
  state.crystals = 500;
  const buyPrism = mgr.buySkin(state, 'prism');
  assert.strictEqual(buyPrism.ok, true);
  assert.strictEqual(state.equippedSkin, 'prism');
  const buyRazor = mgr.buyShip(state, 'razor');
  assert.strictEqual(buyRazor.ok, true);
  assert.strictEqual(state.equippedShip, 'razor');

  for (const [skinId, price] of [['ion_comet', 450], ['binary_star', 750], ['eclipse_gate', 1100]]) {
    state.crystals = price - 1;
    assert.strictEqual(mgr.buySkin(state, skinId).reason, 'insufficient_crystals');
    assert.strictEqual(state.crystals, price - 1);
    state.crystals = price;
    assert.strictEqual(mgr.buySkin(state, skinId).purchased, true);
    assert.strictEqual(mgr.load(day1).equippedSkin, skinId);
    assert.strictEqual(mgr.buySkin(state, skinId).purchased, false);
    assert.strictEqual(state.crystals, 0);
  }
  assert.strictEqual(mgr.equipSkin(state, 'prism'), true);

  // 4. Campaign Level Mode simulation triggers onLevelClear & unlocks Level 2
  let levelClearedSnap = null;
  const rng = createSeededRng(1001);
  const lvl1 = Config.getLevelById(1);
  const engine = Engine.createGameEngine({
    onLevelClear: (snap) => { levelClearedSnap = snap; },
  });
  engine.startRun('razor', { startShield: 0, powerDuration: 0, magnetRange: 0, crystalBoost: 1 }, rng, {
    mode: 'level',
    levelDef: lvl1,
    skinId: 'prism',
  });
  assert.strictEqual(engine.state.skinDef.id, 'prism');

  for (let s = 0; s < lvl1.targetScore; s += 1) {
    const pCur = engine.state.planets[engine.state.currentPlanetIndex];
    const pNext = engine.state.planets[engine.state.currentPlanetIndex + 1];
    const dCenters = Math.hypot(pNext.x - pCur.x, pNext.y - pCur.y);
    const dirToNext = Math.atan2(pNext.y - pCur.y, pNext.x - pCur.x);
    const orbitDir = pCur.angularSpeed >= 0 ? 1 : -1;
    const tangentOffset = Math.acos(Math.min(1, pCur.orbitRadius / dCenters));
    engine.state.ship.invulnTimer = 2.0;
    engine.state.ship.orbitBlendRadius = pCur.orbitRadius;
    engine.state.ship.theta = dirToNext - orbitDir * tangentOffset;
    engine.update(0.001, rng);
    engine.launch();
    for (let f = 0; f < 60; f += 1) {
      engine.update(0.016, rng);
      if (engine.state.phase === 'levelclear' || engine.state.ship.mode === 'orbiting') break;
    }
    if (engine.state.phase === 'levelclear') break;
  }

  assert.strictEqual(engine.state.phase, 'levelclear');
  assert.ok(levelClearedSnap && levelClearedSnap.stars >= 1);
  assert.strictEqual(mgr.isLevelUnlocked(state, 2), false);
  const lvlRes = mgr.recordLevelClear(state, 1, {
    score: levelClearedSnap.score,
    crystals: levelClearedSnap.runCrystals,
    powerups: 0,
    maxStreak: levelClearedSnap.maxStreak,
    stars: levelClearedSnap.stars,
  }, day5);
  assert.strictEqual(lvlRes.ok, true);
  assert.strictEqual(mgr.isLevelUnlocked(state, 2), true);
  assert.ok(mgr.getTotalLevelStars(state) >= 1);

  // Clearing Level 3 grants exclusive reward skin 'cyber_pulse'
  const lvl3Res = mgr.recordLevelClear(state, 3, { score: 10, crystals: 4, powerups: 0, maxStreak: 2, stars: 3 }, day5);
  assert.strictEqual(lvl3Res.ok, true);
  assert.ok(state.unlockedSkins.includes('cyber_pulse'));
  assert.ok(lvl3Res.unlockedRewards.some((r) => r.id === 'cyber_pulse'));

  // Day 7 login reward grants 'aurora' skin
  state.loginStreak = { count: 6, lastClaimDate: '2026-11-15' };
  const day7Res = mgr.claimLoginReward(state, day5);
  assert.strictEqual(day7Res.ok, true);
  assert.strictEqual(day7Res.day, 7);
  assert.ok(state.unlockedSkins.includes('aurora'));

  // Endless HYPER mode applies speedMult & 2x crystalMult
  const hyperEngine = Engine.createGameEngine();
  hyperEngine.startRun('interceptor', {}, rng, { mode: 'endless', speedMult: 1.18, crystalMult: 2 });
  assert.strictEqual(hyperEngine.state.speedMult, 1.18);
  assert.strictEqual(hyperEngine.state.crystalMult, 2);

  // 5. Achievements unlock & claim
  const achFirst = mgr.getAchievementStates(state).find((a) => a.id === 'first_heist');
  assert.ok(achFirst && achFirst.ready);
  const achClaim = mgr.claimAchievement(state, 'first_heist');
  assert.strictEqual(achClaim.ok, true);

  // 6. Pilot Sign Up / Sign In / Wrong PIN / Session Isolation / Sign Out / Backup Save Code
  const missingSignIn = mgr.loginPilot(state, 'GHOST99', '1234', day5, { mode: 'signin' });
  assert.strictEqual(missingSignIn.ok, false);

  const loginRes = mgr.loginPilot(state, 'Nova99', '1234', day5, { mode: 'signup' });
  assert.strictEqual(loginRes.ok, true);
  assert.strictEqual(loginRes.created, true);
  assert.strictEqual(loginRes.state.pilot.callsign, 'NOVA99');
  assert.strictEqual(loginRes.state.pilot.loggedIn, true);

  const dupSignUp = mgr.loginPilot(loginRes.state, 'Nova99', '1234', day5, { mode: 'signup' });
  assert.strictEqual(dupSignUp.ok, false);

  const badPin = mgr.loginPilot(loginRes.state, 'Nova99', '9999', day5, { mode: 'signin' });
  assert.strictEqual(badPin.ok, false);

  loginRes.state.crystals += 250;
  const guestState = mgr.logoutPilot(loginRes.state, day5);
  assert.strictEqual(guestState.pilot.loggedIn, false);
  assert.strictEqual(guestState.pilot.callsign, 'ACE-01');
  assert.ok(guestState.crystals < loginRes.state.crystals, 'Sign out should return to isolated guest state');

  const reLogin = mgr.loginPilot(guestState, 'NOVA99', '1234', day5, { mode: 'signin' });
  assert.strictEqual(reLogin.ok, true);
  assert.strictEqual(reLogin.created, false);
  assert.strictEqual(reLogin.state.equippedSkin, 'prism');
  assert.ok(mgr.getSavedAccounts().some((a) => a.callsign === 'NOVA99'));

  const secondPilot = mgr.loginPilot(reLogin.state, 'Vega7', '4321', day5, { mode: 'signup' });
  assert.strictEqual(secondPilot.ok, true);
  assert.strictEqual(secondPilot.state.crystals, 0, 'New signup while logged in should start clean');
  assert.strictEqual(mgr.getSavedAccounts().length, 2);

  const code = mgr.exportSaveCode(reLogin.state);
  const imported = mgr.importSaveCode(code, day5);
  assert.strictEqual(imported.ok, true);
  assert.strictEqual(imported.state.pilot.callsign, 'NOVA99');

  // 7. Space Background Themes, Blitz Timer, Tutorial Hint, Double Crystals, Leaderboard, I18n, Platform
  assert.strictEqual(Config.CONFIG.THEMES.length, 9);
  const buyNebula = mgr.buyTheme(state, 'solar_nebula');
  assert.strictEqual(buyNebula.ok, true);
  assert.strictEqual(state.equippedTheme, 'solar_nebula');
  const blockedTheme = mgr.buyTheme(state, 'crimson_abyss');
  assert.strictEqual(blockedTheme.ok, false);
  assert.strictEqual(blockedTheme.reason, 'reward_only');

  const lvl9Res = mgr.recordLevelClear(state, 9, { score: 17, crystals: 12, powerups: 0, maxStreak: 2, stars: 3 }, day5);
  assert.strictEqual(lvl9Res.ok, true);
  assert.ok(state.unlockedThemes.includes('crimson_abyss'));

  const lvl15Res = mgr.recordLevelClear(state, 15, { score: 25, crystals: 18, powerups: 0, maxStreak: 2, stars: 3 }, day5);
  assert.strictEqual(lvl15Res.ok, true);
  assert.ok(state.unlockedSkins.includes('supernova_phoenix'));
  const lvl17Res = mgr.recordLevelClear(state, 17, { score: 28, crystals: 20, powerups: 0, maxStreak: 2, stars: 3 }, day5);
  assert.strictEqual(lvl17Res.ok, true);
  assert.ok(state.unlockedThemes.includes('galactic_apex'));

  const lvl6 = Config.getLevelById(6);
  const blitzEng = Engine.createGameEngine();
  blitzEng.startRun('interceptor', {}, rng, { mode: 'level', levelDef: lvl6, themeId: 'crimson_abyss', showTutorial: true });
  assert.strictEqual(blitzEng.state.timeRemaining, 30);
  assert.strictEqual(blitzEng.state.themeDef.id, 'crimson_abyss');
  blitzEng.state.timeRemaining = 0.02;
  blitzEng.update(0.05, rng);
  assert.strictEqual(blitzEng.state.phase, 'gameover');
  assert.strictEqual(blitzEng.state.deathReason, 'Blitz Time Expired');
  assert.strictEqual(blitzEng.revive(), true);
  assert.ok(blitzEng.state.timeRemaining >= 8);

  const tutEng = Engine.createGameEngine();
  tutEng.startRun('interceptor', {}, rng, { showTutorial: true });
  const tp0 = tutEng.state.planets[0];
  const tp1 = tutEng.state.planets[1];
  const tDir = Math.atan2(tp1.y - tp0.y, tp1.x - tp0.x);
  const tOrbitDir = tp0.angularSpeed >= 0 ? 1 : -1;
  tutEng.state.ship.theta = tDir - tOrbitDir * (Math.PI * 0.5);
  tutEng.update(0.001, rng);
  assert.strictEqual(tutEng.state.tutorialTapReady, true);

  const beforeC = state.crystals;
  const addedC = mgr.doubleRunCrystals(state, 14);
  assert.strictEqual(addedC, 14);
  assert.strictEqual(state.crystals, beforeC + 14);
  const lb = mgr.getLeaderboardEntries(state);
  assert.ok(lb.length >= 6 && lb.some((r) => r.isCurrentUser));
  assert.strictEqual(I18n.getText('hi', 'tapNow').length > 0, true);
  assert.strictEqual(I18n.getText('es', 'playEndless'), 'JUGAR INFINITO');
  const plat = Platform.createPlatformBridge();
  assert.strictEqual(plat.isNativeAndroid(), false);
}

function testBossEncountersPowerupsAndDesktopCockpit() {
  const rng = createSeededRng(888);
  let bossDefeatedCalls = 0;
  const engine = Engine.createGameEngine({
    onBossDefeated: () => { bossDefeatedCalls += 1; },
  });
  engine.startRun('interceptor', {}, rng);

  // 1. Hyper Overdrive powerup ramming
  engine.state.crystals.push({
    x: engine.state.ship.x,
    y: engine.state.ship.y,
    radius: 12,
    kind: 'special',
    powerType: 'hyper',
    value: 2,
    phase: 0,
    collected: false,
  });
  engine.update(0.016, rng);
  assert.ok(engine.state.ship.hyperTimer > 0, 'Hyper powerup should grant hyperTimer');

  // Ram through an asteroid without taking damage
  engine.launch();
  engine.state.asteroids.push({
    baseX: engine.state.ship.x,
    baseY: engine.state.ship.y,
    x: engine.state.ship.x,
    y: engine.state.ship.y,
    ampX: 0,
    ampY: 0,
    phase: 0,
    speed: 0,
    radius: 14,
    rot: 0,
    rotSpeed: 0,
    vertices: [],
  });
  const prevCrystals = engine.state.runCrystals;
  engine.update(0.016, rng);
  assert.strictEqual(engine.state.phase, 'playing', 'Ship in Hyper mode should smash through asteroid');
  assert.ok(engine.state.runCrystals >= prevCrystals + 1, 'Destroying asteroid with Hyper should award crystal');

  // 2. EMP Shockwave powerup detonate
  engine.state.laserGates.push({
    ax: 100, ay: 100, bx: 200, by: 100, phase: 2.8, cyclePeriod: 3.6,
  });
  engine.state.crystals.push({
    x: engine.state.ship.x,
    y: engine.state.ship.y,
    radius: 12,
    kind: 'special',
    powerType: 'emp',
    value: 2,
    phase: 0,
    collected: false,
  });
  engine.update(0.016, rng);
  assert.strictEqual(engine.state.laserGates[0].phase, 0, 'EMP should short-circuit active laser gates');

  // 3. Boss Planet at index 10 has isBoss: true and awards boss bonus on capture
  const pBoss = Entities.createPlanet(10, engine.state.planets[0], 10, engine.state.shipDef, rng);
  assert.strictEqual(pBoss.isBoss, true);
  assert.ok(pBoss.bossReward >= 15);

  // Capture boss planet
  engine.state.planets.push(pBoss);
  engine.state.ship.x = pBoss.x;
  engine.state.ship.y = pBoss.y - pBoss.captureRadius * 0.5;
  engine.state.ship.vx = 0;
  engine.state.ship.vy = -500;
  engine.update(0.016, rng);
  assert.strictEqual(bossDefeatedCalls, 1, 'Capturing boss planet should trigger onBossDefeated');
  assert.strictEqual(pBoss.bossCracked, true);

  // 4. Desktop Cockpit elements exist in index.html
  const fs = require('fs');
  const path = require('path');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('id="desktop-hud-left"'));
  assert.ok(html.includes('id="desktop-hud-right"'));
  assert.ok(html.includes('id="desktop-space-hint"'));
  assert.ok(html.includes('id="dt-pilot-callsign"'));
  assert.ok(html.includes('id="dt-velocity"'));
}

function testY8AndAudioResumption() {
  const y8 = Y8.createY8Bridge();
  assert.strictEqual(typeof y8.init, 'function');
  assert.strictEqual(typeof y8.submitScore, 'function');
  assert.strictEqual(typeof y8.showLeaderboard, 'function');

  // Verify Audio context resumption when forceMuted is cleared
  let isMuted = true;
  let resumed = false;
  let suspended = false;
  const mockCtx = {
    state: 'running',
    resume: async () => { resumed = true; mockCtx.state = 'running'; },
    suspend: async () => { suspended = true; mockCtx.state = 'suspended'; },
    createGain: () => ({ gain: { value: 1, setTargetAtTime: () => {} }, connect: () => {} }),
    createOscillator: () => ({ type: 'sine', frequency: { value: 440, setValueAtTime: () => {} }, connect: () => {}, start: () => {}, stop: () => {} }),
    destination: {},
    currentTime: 0,
  };
  globalThis.AudioContext = function() { return mockCtx; };
  const audio = Audio.createAudioManager(
    () => ({ sound: true, music: false, sfxVolume: 100, musicVolume: 80 }),
    () => isMuted
  );
  audio.unlock();
  audio.syncMusic();
  assert.strictEqual(suspended, true, 'Audio should suspend when forceMuted is true');

  // When unmuted, audio should automatically resume for SFX even if music is disabled
  isMuted = false;
  audio.syncMusic();
  assert.strictEqual(resumed, true, 'Audio context should resume on un-mute for SFX playback');
  delete globalThis.AudioContext;
}

async function testShareScoreBridge() {
  const fs = require('fs');
  const path = require('path');
  const uiSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'ui.js'), 'utf8');
  const y8BuildSrc = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'build-y8.js'), 'utf8');
  assert.ok(uiSrc.includes('https://voidpixell.itch.io/orbit-heist'), 'ui.js should include live game fallback link');
  assert.ok(y8BuildSrc.includes('voidpixell'), 'build-y8.js should replace external itch.io link for Y8 compliance');
  assert.ok(!uiSrc.includes('twitter.com/intent/tweet'), 'ui.js should not fall back to external Twitter popups');

  const p = Platform.createPlatformBridge({});
  let sharedPayload = null;
  globalThis.Capacitor = {
    Plugins: {
      Share: {
        share: async (payload) => { sharedPayload = payload; },
      },
    },
  };
  assert.strictEqual(p.hasNativeShare(), true);
  const capOk = await p.shareScore({ title: 'ORBIT HEIST Score', text: 'ACE-01 scored 25!' });
  assert.deepStrictEqual(capOk, { ok: true, method: 'native' });
  assert.strictEqual(sharedPayload.text, 'ACE-01 scored 25!');

  // User cancel should report aborted so UI does not falsely fall back to clipboard
  globalThis.Capacitor.Plugins.Share.share = async () => {
    const err = new Error('Share canceled');
    throw err;
  };
  const capCanceled = await p.shareScore({ title: 'ORBIT HEIST Score', text: 'test' });
  assert.deepStrictEqual(capCanceled, { ok: false, aborted: true });

  // Unexpected native failure falls back cleanly (ok: false, aborted: false)
  delete globalThis.Capacitor;
  const navDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  try {
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
        share: async () => {
          throw new Error('Blocked by Permissions-Policy');
        },
      },
    });
    const webBlocked = await p.shareScore({ title: 'ORBIT HEIST Score', text: 'test' });
    assert.deepStrictEqual(webBlocked, { ok: false, aborted: false });

    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
        share: async () => {
          const err = new Error('Dismissed');
          err.name = 'AbortError';
          throw err;
        },
      },
    });
    const webAborted = await p.shareScore({ title: 'ORBIT HEIST Score', text: 'test' });
    assert.deepStrictEqual(webAborted, { ok: false, aborted: true });
  } finally {
    if (navDesc) Object.defineProperty(globalThis, 'navigator', navDesc);
    else delete globalThis.navigator;
  }
}

function testPilotNamePromptAndLeaderboardMerge() {
  const fs = require('fs');
  const path = require('path');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('id="modal-pilot-name"'));
  assert.ok(html.includes('id="input-quick-name"'));
  assert.ok(html.includes('id="btn-quick-name-launch"'));

  const mgr = Storage.createStorageManager();
  const st = mgr.load(new Date('2026-11-28T12:00:00Z'));
  assert.strictEqual(st.pilot.nameConfirmed, false);

  // Reject 1-character or empty names
  assert.strictEqual(mgr.setCallsign(st, 'A').ok, false);
  assert.strictEqual(mgr.setCallsign(st, '   ').ok, false);

  // Normalize valid names & confirm pilot
  const okRes = mgr.setCallsign(st, 'Raghav 07');
  assert.strictEqual(okRes.ok, true);
  assert.strictEqual(okRes.callsign, 'RAGHAV-07');
  assert.strictEqual(st.pilot.nameConfirmed, true);

  // Starter leaderboard baseline stays grounded (not inflated)
  assert.ok(Config.CONFIG.LEADERBOARD_RIVALS.every((r) => r.bestScore <= 60));

  // Merging live remote scores deduplicates & sorts accurately
  st.bestScore = 19;
  const entries = mgr.getLeaderboardEntries(st, [
    { callsign: 'RAGHAV-07', bestScore: 10, stars: 2, rank: 'ROOKIE PILOT' },
    { callsign: 'PRIYA-22', bestScore: 28, stars: 8, rank: 'ORBIT RUNNER' },
  ]);
  const selfRows = entries.filter((e) => e.callsign === 'RAGHAV-07');
  assert.strictEqual(selfRows.length, 1);
  assert.strictEqual(selfRows[0].bestScore, 19);
  assert.strictEqual(selfRows[0].isCurrentUser, true);
  const priya = entries.find((e) => e.callsign === 'PRIYA-22');
  assert.ok(priya && priya.isLive === true && priya.bestScore === 28);
  assert.ok(entries[0].bestScore >= entries[1].bestScore);
}

(async () => {
  testDifficultyTiers();
  testOrbitalMovementMath();
  testLaunchAndPlanetCapture();
  testMissTriggersWarningThenGameOver();
  testGuidedLaunchAndMissFeedback();
  testCrystalsObstaclesAndShieldRevive();
  testStorageShopAndMissions();
  testHtmlAssetsAndDomIds();
  testEndlessSkillsAndRebasing();
  testUpgradesHeatWormholeLaserAndPwa();
  testEndless120TransferStress();
  await testCrazyGamesBridge();
  testSkinsLevelsLoginStreakAndAchievements();
  testBossEncountersPowerupsAndDesktopCockpit();
  testY8AndAudioResumption();
  await testShareScoreBridge();
  testPilotNamePromptAndLeaderboardMerge();

  console.log('All Orbit Heist tests passed (17/17 suites).');
})();
