(function (global) {
  'use strict';

  const Config =
    typeof module !== 'undefined' && module.exports
      ? require('./config')
      : global.OrbitHeist.Config;

  const Entities =
    typeof module !== 'undefined' && module.exports
      ? require('./entities')
      : global.OrbitHeist.Entities;

  function createGameEngine(callbacks) {
    const cb = callbacks || {};
    const C = Config.CONFIG;

    const state = {
      phase: 'idle', // 'idle' | 'playing' | 'paused' | 'warning' | 'gameover' | 'levelclear'
      runMode: 'endless',
      levelDef: null,
      difficultyOffset: 0,
      speedMult: 1.0,
      crystalMult: 1,
      timeRemaining: null,
      closestRingGap: Infinity,
      nearRingMissLabel: 'Just missed the ring',
      wideMissLabel: 'Missed the orbit',
      tutorialActive: false,
      tutorialTapReady: false,
      tutorialTapLabel: 'TAP NOW!',
      launchHintLabel: 'TAP ANYWHERE TO LAUNCH',
      shipDef: Config.getShipById('interceptor'),
      skinDef: Config.getSkinById('classic'),
      themeDef: Config.getThemeById('deep_void'),
      score: 0,
      runCrystals: 0,
      runPowerups: 0,
      bullseyeStreak: 0,
      maxStreak: 0,
      nearMisses: 0,
      skips: 0,
      quickFlickStreak: 0,
      heat: 0,
      orbitHoldTime: 0,
      upgrades: { startShield: 0, powerDuration: 0, magnetRange: 0, crystalBoost: 0 },
      boosters: { overdrive: false, magnetSurge: false, aegisSurge: false },
      reviveUsed: false,
      deathReason: '',
      sectorBanner: '',
      sectorBannerTimer: 0,
      lastTier: 1,
      viewHeight: (cb && cb.viewHeight) || C.HEIGHT,

      cameraY: -C.HEIGHT * 0.68,
      targetCameraY: -C.HEIGHT * 0.68,
      shakeTimer: 0,
      shakeIntensity: 0,
      flashColor: '#00f5ff',
      flashAlpha: 0,
      speedLinesTimer: 0,
      exhaustAccum: 0,
      warningTimer: 0,
      timeElapsed: 0,
      hintAlpha: 1,

      planets: [],
      crystals: [],
      asteroids: [],
      blackHoles: [],
      laserGates: [],
      hyperGates: [],
      particles: [],
      rings: [],
      popups: [],

      currentPlanetIndex: 0,
      ship: {
        mode: 'orbiting', // 'orbiting' | 'flying'
        x: C.WIDTH * 0.5,
        y: 0,
        vx: 0,
        vy: 0,
        angle: 0,
        theta: -Math.PI * 0.5,
        orbitBlendRadius: C.BASE_ORBIT_RADIUS,
        invulnTimer: 0,
        shieldTimer: 0,
        magnetTimer: 0,
        slowmoTimer: 0,
        hyperTimer: 0,
        trail: [],
      },
    };

    function addShake(intensity, duration) {
      state.shakeIntensity = Math.max(state.shakeIntensity, intensity);
      state.shakeTimer = Math.max(state.shakeTimer, duration);
    }

    function triggerFlash(color, alpha) {
      state.flashColor = color || '#00f5ff';
      state.flashAlpha = Math.max(state.flashAlpha, alpha || 0.2);
    }

    function spawnParticles(x, y, color, count, speedMin, speedMax, lifeMin, lifeMax, size, shape) {
      for (let i = 0; i < count; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const spd = speedMin + Math.random() * (speedMax - speedMin);
        const life = lifeMin + Math.random() * (lifeMax - lifeMin);
        state.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life,
          maxLife: life,
          color,
          size: size || 2.6,
          shape: shape || 'dot',
        });
      }
    }

    function spawnRing(x, y, color, startR, endR, duration) {
      state.rings.push({
        x,
        y,
        color,
        startR,
        endR,
        life: duration,
        maxLife: duration,
      });
    }

    function spawnPopup(x, y, text, color) {
      state.popups.push({
        x,
        y,
        text,
        color: color || C.COLORS.cyan,
        life: 0.9,
        maxLife: 0.9,
      });
    }

    function initPreview(shipId, skinId, themeId) {
      state.shipDef = Config.getShipById(shipId);
      state.skinDef = Config.getSkinById(skinId);
      state.themeDef = Config.getThemeById(themeId);
      state.runMode = 'endless';
      state.levelDef = null;
      state.difficultyOffset = 0;
      state.timeRemaining = null;
      state.tutorialActive = false;
      state.tutorialTapReady = false;
      state.phase = 'idle';
      state.planets = [];
      state.crystals = [];
      state.asteroids = [];
      state.blackHoles = [];
      state.laserGates = [];
      state.particles = [];
      state.rings = [];
      state.popups = [];
      state.flashAlpha = 0;
      state.exhaustAccum = 0;

      const p0 = Entities.createPlanet(0, null, 0, state.shipDef);
      p0.x = C.WIDTH * 0.5;
      p0.y = 0;
      const p1 = Entities.createPlanet(1, p0, 0, state.shipDef);
      // Keep the preview secondary planet below the top title block for clean logo framing
      p1.x = C.WIDTH * 0.8;
      p1.y = p0.y - 88;
      p1.radius = 22;
      p1.orbitRadius = 46;
      state.planets.push(p0, p1);
      state.currentPlanetIndex = 0;
      const vh = state.viewHeight || C.HEIGHT;
      state.cameraY = p0.y - vh * 0.43;
      state.targetCameraY = state.cameraY;

      state.crystals.push(
        { x: p0.x - 114, y: p0.y - 54, radius: 8.5, kind: 'normal', value: 1, phase: 0.4, collected: false },
        { x: p0.x + 110, y: p0.y + 44, radius: 10.5, kind: 'rare', value: 5, phase: 1.7, collected: false }
      );

      state.ship.mode = 'orbiting';
      state.ship.theta = -Math.PI * 0.5;
      state.ship.orbitBlendRadius = p0.orbitRadius;
      state.ship.trail = [];
      syncShipOrbitPosition(p0);
    }

    function ensureWorldAhead(rng) {
      while (state.planets.length - state.currentPlanetIndex < 5) {
        const prev = state.planets[state.planets.length - 1];
        const nextIndex = prev.id + 1;
        const projectedScore =
          state.score + (state.planets.length - 1 - state.currentPlanetIndex) + state.difficultyOffset;
        const nextPlanet = Entities.createPlanet(nextIndex, prev, projectedScore, state.shipDef, rng);
        state.planets.push(nextPlanet);

        const seg = Entities.generateSegmentObjects(prev, nextPlanet, projectedScore, rng);
        state.crystals.push(...seg.crystals);
        state.asteroids.push(...seg.asteroids);
        state.blackHoles.push(...seg.blackHoles);
        state.laserGates.push(...seg.laserGates);
        if (seg.hyperGates) state.hyperGates.push(...seg.hyperGates);
      }

      // Prune entities far below camera
      const vh = state.viewHeight || C.HEIGHT;
      const cutoffY = state.cameraY + vh + 260;
      if (state.currentPlanetIndex > 2) {
        const dropCount = state.currentPlanetIndex - 2;
        state.planets.splice(0, dropCount);
        state.currentPlanetIndex -= dropCount;
      }
      state.crystals = state.crystals.filter((c) => !c.collected && c.y < cutoffY);
      state.asteroids = state.asteroids.filter((a) => a.baseY < cutoffY);
      state.blackHoles = state.blackHoles.filter((b) => b.y < cutoffY);
      state.laserGates = state.laserGates.filter((g) => g.ay < cutoffY);
      state.hyperGates = (state.hyperGates || []).filter((hg) => !hg.activated && hg.y < cutoffY);
      rebaseCoordinatesIfNeeded();
    }

    function rebaseCoordinatesIfNeeded() {
      const currentPlanet = state.planets[state.currentPlanetIndex];
      if (!currentPlanet || currentPlanet.y > -18000) return;
      const offsetY = -currentPlanet.y;
      state.cameraY += offsetY;
      state.targetCameraY += offsetY;
      state.ship.y += offsetY;
      for (const pt of state.ship.trail) pt.y += offsetY;
      for (const p of state.planets) p.y += offsetY;
      for (const c of state.crystals) c.y += offsetY;
      for (const a of state.asteroids) {
        a.baseY += offsetY;
        a.y += offsetY;
      }
      for (const b of state.blackHoles) b.y += offsetY;
      for (const g of state.laserGates) {
        g.ay += offsetY;
        g.by += offsetY;
      }
      for (const hg of state.hyperGates) hg.y += offsetY;
      for (const pt of state.particles) pt.y += offsetY;
      for (const r of state.rings) r.y += offsetY;
      for (const pop of state.popups) pop.y += offsetY;
    }

    function startRun(shipId, upgradesOrRng, maybeRng, options) {
      const rng = typeof upgradesOrRng === 'function' ? upgradesOrRng : maybeRng;
      const upgrades =
        upgradesOrRng && typeof upgradesOrRng === 'object'
          ? upgradesOrRng
          : { startShield: 0, powerDuration: 0, magnetRange: 0, crystalBoost: 0 };
      const opts = options && typeof options === 'object' ? options : {};
      const levelDef = opts.mode === 'level' && opts.levelDef ? opts.levelDef : null;

      state.shipDef = Config.getShipById(shipId);
      state.skinDef = Config.getSkinById(opts.skinId);
      state.themeDef = Config.getThemeById(opts.themeId);
      state.runMode = opts.mode === 'practice' ? 'practice' : levelDef ? 'level' : 'endless';
      state.levelDef = levelDef;
      state.difficultyOffset = levelDef ? levelDef.difficultyScoreOffset || 0 : 0;
      state.speedMult = levelDef ? levelDef.speedMult || 1.0 : opts.speedMult || 1.0;
      state.crystalMult = levelDef ? 1 : opts.crystalMult || 1;
      state.timeRemaining = levelDef && levelDef.blitz && levelDef.timeLimitSec ? levelDef.timeLimitSec : null;
      state.tutorialActive = Boolean(opts.showTutorial);
      state.nearRingMissLabel = opts.nearRingMissLabel || 'Just missed the ring';
      state.wideMissLabel = opts.wideMissLabel || 'Missed the orbit';
      state.tutorialTapReady = false;
      if (opts.tapNowLabel) state.tutorialTapLabel = opts.tapNowLabel;
      if (opts.launchHintLabel) state.launchHintLabel = opts.launchHintLabel;
      state.upgrades = {
        startShield: upgrades.startShield || 0,
        powerDuration: upgrades.powerDuration || 0,
        magnetRange: upgrades.magnetRange || 0,
        crystalBoost: upgrades.crystalBoost || 0,
      };
      state.phase = 'playing';
      state.score = 0;
      state.runCrystals = 0;
      state.runPowerups = 0;
      state.bullseyeStreak = 0;
      state.maxStreak = 0;
      state.nearMisses = 0;
      state.skips = 0;
      state.heat = 0;
      state.orbitHoldTime = 0;
      state.reviveUsed = false;
      state.deathReason = '';
      const startDiff = Config.getDifficultyProfile(state.difficultyOffset);
      state.lastTier = startDiff.tier;
      state.sectorBanner = levelDef
        ? `LVL ${levelDef.id} · ${levelDef.name}`
        : startDiff.label;
      state.sectorBannerTimer = 2.2;
      state.hintAlpha = 1;

      state.planets = [];
      state.crystals = [];
      state.asteroids = [];
      state.blackHoles = [];
      state.laserGates = [];
      state.particles = [];
      state.rings = [];
      state.popups = [];
      state.flashAlpha = 0;
      state.exhaustAccum = 0;

      const p0 = Entities.createPlanet(0, null, state.difficultyOffset, state.shipDef, rng);
      p0.x = C.WIDTH * 0.5;
      p0.y = 0;
      state.planets.push(p0);
      state.currentPlanetIndex = 0;

      if (opts.viewHeight) state.viewHeight = opts.viewHeight;
      const vh = state.viewHeight || C.HEIGHT;
      state.cameraY = p0.y - vh * 0.72;
      state.targetCameraY = state.cameraY;
      ensureWorldAhead(rng);

      state.ship.mode = 'orbiting';
      state.ship.theta = -Math.PI * 0.5;
      state.ship.orbitBlendRadius = p0.orbitRadius;
      state.ship.vx = 0;
      state.ship.vy = 0;
      state.ship.invulnTimer = 0.6;
      const boostStartShield = (opts.boosters && opts.boosters.aegisSurge) ? 6.0 : 0;
      const boostOverdrive = (opts.boosters && opts.boosters.overdrive) ? 3.5 : 0;
      state.ship.shieldTimer =
        (state.upgrades.startShield > 0 ? state.upgrades.startShield * 3.5 : 0) +
        (state.shipDef.startShieldBonus || 0) +
        boostStartShield;
      state.ship.magnetTimer = (opts.boosters && opts.boosters.magnetSurge) ? 12.0 : 0;
      state.ship.slowmoTimer = 0;
      state.ship.hyperTimer = boostOverdrive;
      state.ship.trail = [];
      syncShipOrbitPosition(p0);

      if (cb.onHudUpdate) cb.onHudUpdate(getHudSnapshot());
    }

    function syncShipOrbitPosition(planet) {
      const r = state.ship.orbitBlendRadius;
      state.ship.x = planet.x + r * Math.cos(state.ship.theta);
      state.ship.y = planet.y + r * Math.sin(state.ship.theta);
      const dir = planet.angularSpeed >= 0 ? 1 : -1;
      state.ship.angle = state.ship.theta + dir * (Math.PI * 0.5);
    }

    function getLaunchTangentAngle(planet) {
      const dir = planet.angularSpeed >= 0 ? 1 : -1;
      return state.ship.theta + dir * (Math.PI * 0.5);
    }

    function launch() {
      if (state.phase !== 'playing' || state.ship.mode !== 'orbiting') {
        return false;
      }
      const planet = state.planets[state.currentPlanetIndex];
      const diff = Config.getDifficultyProfile(state.score + state.difficultyOffset);
      const launchSpeed = C.BASE_LAUNCH_SPEED * diff.launchMult * state.speedMult;
      const tangentAngle = getLaunchTangentAngle(planet);

      state.closestRingGap = Infinity;
      state.tutorialTapReady = false;
      state.ship.mode = 'flying';
      state.ship.vx = Math.cos(tangentAngle) * launchSpeed;
      state.ship.vy = Math.sin(tangentAngle) * launchSpeed;
      state.ship.angle = tangentAngle;
      state.hintAlpha = 0;

      // Quick-flick combo: award bonus when launching rapidly after capture
      const isQuickFlick = state.score > 0 && state.orbitHoldTime > 0 && state.orbitHoldTime <= 0.88;
      if (isQuickFlick) {
        state.quickFlickStreak += 1;
        state.speedLinesTimer = 0.55;
        const quickBonusCrystals = state.quickFlickStreak >= 2 ? 1 : 0;
        state.runCrystals += quickBonusCrystals;
        state.heat = Math.min(100, state.heat + 22 * (state.shipDef.heatBonus || 1));
        spawnRing(state.ship.x, state.ship.y, C.COLORS.mint, 10, 55, 0.32);
        spawnPopup(
          state.ship.x,
          state.ship.y - 20,
          state.quickFlickStreak >= 2
            ? `QUICK FLICK x${state.quickFlickStreak}! +${quickBonusCrystals}◆`
            : 'QUICK FLICK!',
          C.COLORS.mint
        );
      } else {
        state.quickFlickStreak = 0;
        if (state.orbitHoldTime <= 1.6) {
          state.heat = Math.min(100, state.heat + 14 * (state.shipDef.heatBonus || 1));
        }
      }
      state.orbitHoldTime = 0;

      addShake(3.8, 0.14);
      spawnParticles(state.ship.x, state.ship.y, state.shipDef.trail, 10, 50, 150, 0.22, 0.45, 2.8, 'spark');
      spawnParticles(state.ship.x, state.ship.y, state.shipDef.secondary, 6, 30, 95, 0.2, 0.4, 2.2, 'dot');
      spawnRing(state.ship.x, state.ship.y, state.shipDef.primary, 8, 38, 0.28);

      if (cb.onLaunch) cb.onLaunch();
      return true;
    }

    function triggerCrash(reason) {
      state.deathReason = reason;
      addShake(11, 0.42);
      triggerFlash(C.COLORS.danger, 0.34);
      spawnParticles(state.ship.x, state.ship.y, C.COLORS.danger, 28, 80, 290, 0.35, 0.9, 3.4, 'spark');
      spawnParticles(state.ship.x, state.ship.y, C.COLORS.gold, 14, 50, 200, 0.25, 0.65, 2.6, 'diamond');
      spawnRing(state.ship.x, state.ship.y, C.COLORS.danger, 10, 86, 0.42);
      spawnRing(state.ship.x, state.ship.y, C.COLORS.gold, 6, 52, 0.28);
      state.phase = 'gameover';
      if (cb.onCrash) cb.onCrash(reason);
      if (cb.onGameOver) cb.onGameOver(getHudSnapshot());
    }

    function triggerMissWarning(reason) {
      if (state.phase !== 'playing') return;
      state.deathReason = reason || 'Lost in Deep Space';
      state.phase = 'warning';
      state.warningTimer = C.WARNING_DURATION;
      if (cb.onWarning) cb.onWarning();
    }

    function revive() {
      if (state.reviveUsed || state.phase !== 'gameover') {
        return false;
      }
      state.reviveUsed = true;
      if (state.timeRemaining !== null) {
        state.timeRemaining = Math.max(8, state.timeRemaining + 8);
      }
      const planet = state.planets[state.currentPlanetIndex];
      planet.unstable = false;
      planet.decayTimer = 0;
      state.orbitHoldTime = 0;
      state.phase = 'playing';
      state.ship.mode = 'orbiting';
      state.ship.theta = -Math.PI * 0.5;
      state.ship.orbitBlendRadius = planet.orbitRadius;
      state.ship.vx = 0;
      state.ship.vy = 0;
      state.ship.invulnTimer = C.INVULN_DURATION + 0.6;
      state.ship.shieldTimer = Math.max(state.ship.shieldTimer, 5.0);
      state.ship.trail = [];
      const vh = state.viewHeight || C.HEIGHT;
      state.targetCameraY = planet.y - vh * 0.72;
      state.cameraY = state.targetCameraY;
      syncShipOrbitPosition(planet);

      spawnRing(planet.x, planet.y, C.COLORS.mint, 16, 84, 0.45);
      spawnPopup(planet.x, planet.y - 45, 'REVIVED!', C.COLORS.mint);

      if (cb.onHudUpdate) cb.onHudUpdate(getHudSnapshot());
      return true;
    }

    function togglePause() {
      if (state.phase === 'playing') {
        state.phase = 'paused';
        return 'paused';
      }
      if (state.phase === 'paused') {
        state.phase = 'playing';
        return 'playing';
      }
      return state.phase;
    }

    function updateWorldEntities(worldDt, rawDt) {
      for (const p of state.planets) {
        p.spinAngle += p.spinRate * worldDt;
        if (p.sentry) {
          p.sentry.angle += p.sentry.speed * worldDt;
        }
        if (p.isBoss) {
          p.bossShieldAngle += (p.bossShieldSpeed || 1.4) * worldDt;
        }
      }
      for (const a of state.asteroids) {
        a.phase += a.speed * worldDt;
        a.x = a.baseX + Math.sin(a.phase) * a.ampX;
        a.y = a.baseY + Math.cos(a.phase) * a.ampY;
        a.rot += a.rotSpeed * worldDt;
      }
      for (const bh of state.blackHoles) {
        bh.phase += 2.4 * rawDt;
      }
      for (const c of state.crystals) {
        c.phase += 3.2 * rawDt;
      }
      for (const g of state.laserGates) {
        g.phase = (g.phase + worldDt) % g.cyclePeriod;
      }
    }

    function updateEffects(dt) {
      if (state.shakeTimer > 0) {
        state.shakeTimer = Math.max(0, state.shakeTimer - dt);
        if (state.shakeTimer === 0) state.shakeIntensity = 0;
      }
      if (state.flashAlpha > 0) {
        state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.9);
      }
      if (state.speedLinesTimer > 0) {
        state.speedLinesTimer = Math.max(0, state.speedLinesTimer - dt);
      }
      if (state.sectorBannerTimer > 0) {
        state.sectorBannerTimer = Math.max(0, state.sectorBannerTimer - dt);
      }

      for (let i = state.particles.length - 1; i >= 0; i -= 1) {
        const pt = state.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.96;
        pt.vy *= 0.96;
        pt.life -= dt;
        if (pt.life <= 0) state.particles.splice(i, 1);
      }

      for (let i = state.rings.length - 1; i >= 0; i -= 1) {
        const r = state.rings[i];
        r.life -= dt;
        if (r.life <= 0) state.rings.splice(i, 1);
      }

      for (let i = state.popups.length - 1; i >= 0; i -= 1) {
        const pop = state.popups[i];
        pop.y -= 36 * dt;
        pop.life -= dt;
        if (pop.life <= 0) state.popups.splice(i, 1);
      }
    }

    function update(dtRaw, rng) {
      const dt = Math.min(0.05, Math.max(0, dtRaw || 0));
      if (dt === 0 || state.phase === 'paused') {
        return;
      }

      if (state.phase === 'gameover' || state.phase === 'levelclear') {
        updateEffects(dt);
        return;
      }

      state.timeElapsed += dt;

      if (state.phase === 'idle') {
        const p0 = state.planets[0];
        if (p0) {
          state.ship.theta += p0.angularSpeed * 0.75 * dt;
          state.ship.orbitBlendRadius = p0.orbitRadius;
          syncShipOrbitPosition(p0);
          updateWorldEntities(dt * 0.75, dt);
        }
        updateEffects(dt);
        return;
      }

      if (state.phase === 'warning') {
        state.ship.x += state.ship.vx * 0.55 * dt;
        state.ship.y += state.ship.vy * 0.55 * dt;
        state.warningTimer -= dt;
        updateEffects(dt);
        if (state.warningTimer <= 0) {
          state.phase = 'gameover';
          if (cb.onCrash) cb.onCrash(state.deathReason);
          if (cb.onGameOver) cb.onGameOver(getHudSnapshot());
        }
        return;
      }

      // Playing phase
      if (state.timeRemaining !== null) {
        state.timeRemaining = Math.max(0, state.timeRemaining - dt);
        if (state.timeRemaining <= 0) {
          triggerCrash('Blitz Time Expired');
          return;
        }
      }
      const ship = state.ship;
      if (ship.invulnTimer > 0) ship.invulnTimer = Math.max(0, ship.invulnTimer - dt);
      if (ship.shieldTimer > 0) ship.shieldTimer = Math.max(0, ship.shieldTimer - dt);
      if (ship.magnetTimer > 0) ship.magnetTimer = Math.max(0, ship.magnetTimer - dt);
      if (ship.slowmoTimer > 0) ship.slowmoTimer = Math.max(0, ship.slowmoTimer - dt);
      if (ship.hyperTimer > 0) {
        ship.hyperTimer = Math.max(0, ship.hyperTimer - dt);
        ship.invulnTimer = Math.max(ship.invulnTimer, 0.2);
        if (Math.random() < 0.35) {
          spawnParticles(ship.x, ship.y, '#ffd166', 2, 25, 65, 0.15, 0.35, 2.4, 'spark');
        }
      }

      const worldScale = ship.slowmoTimer > 0 ? C.SLOWMO_FACTOR : 1.0;
      const worldDt = dt * worldScale;

      updateWorldEntities(worldDt, dt);
      updateEffects(dt);

      // Smooth dynamic camera follow with flight velocity lookahead
      const lookaheadY = ship.mode === 'flying' ? Math.min(0, Math.max(-95, ship.vy * 0.16)) : 0;
      const desiredCamY = state.targetCameraY + lookaheadY;
      state.cameraY += (desiredCamY - state.cameraY) * Math.min(1, 8.5 * dt);

      // Trail sampling
      ship.trail.push({ x: ship.x, y: ship.y });
      if (ship.trail.length > 18) {
        ship.trail.shift();
      }

      if (ship.mode === 'orbiting') {
        const planet = state.planets[state.currentPlanetIndex];
        state.orbitHoldTime += dt;
        if (state.orbitHoldTime > 1.6 && state.heat > 0) {
          state.heat = Math.max(0, state.heat - 11 * dt);
        }

        // Orbital decay: collapse orbit if player idles beyond 3.6s
        if (!planet.unstable && state.score > 0 && state.orbitHoldTime > 3.6) {
          planet.unstable = true;
          planet.decayTimer = 1.8;
          planet.decayDuration = 5.6;
          spawnPopup(planet.x, planet.y - planet.radius - 22, 'ORBIT DECAYING!', C.COLORS.danger);
        }

        let targetRadius = planet.orbitRadius;
        if (planet.unstable) {
          planet.decayTimer += worldDt;
          if (planet.decayTimer > 2.0) {
            const frac = Math.min(1, (planet.decayTimer - 2.0) / (planet.decayDuration - 2.0));
            targetRadius = planet.orbitRadius - (planet.orbitRadius - planet.radius - 3) * frac;
          }
          if (planet.decayTimer >= planet.decayDuration) {
            if (consumeShield('ORBIT SAVED!')) {
              planet.decayTimer = 0;
              planet.unstable = false;
            } else {
              triggerCrash('Orbit Collapsed');
              return;
            }
          }
        }

        ship.theta += planet.angularSpeed * worldDt * state.speedMult;
        ship.orbitBlendRadius += (targetRadius - ship.orbitBlendRadius) * Math.min(1, 18 * dt);
        syncShipOrbitPosition(planet);

        if (state.tutorialActive && state.score === 0) {
          const nextP = state.planets[state.currentPlanetIndex + 1];
          if (nextP) {
            const tang = getLaunchTangentAngle(planet);
            const dx = nextP.x - ship.x;
            const dy = nextP.y - ship.y;
            const forward = dx * Math.cos(tang) + dy * Math.sin(tang);
            const clearance = Math.abs(dx * Math.sin(tang) - dy * Math.cos(tang));
            // Aim inside the ring, leaving room for motion between input frames.
            state.tutorialTapReady = forward > 0 && clearance <= nextP.captureRadius * 0.82;
          } else {
            state.tutorialTapReady = false;
          }
        } else {
          state.tutorialTapReady = false;
        }

        checkCrystalCollection(dt);
        return;
      }

      // Flying mode
      state.exhaustAccum += dt;
      if (state.exhaustAccum >= 0.04) {
        state.exhaustAccum = 0;
        const bx = ship.x - Math.cos(ship.angle) * 10;
        const by = ship.y - Math.sin(ship.angle) * 10;
        spawnParticles(bx, by, state.shipDef.secondary, 1, 15, 45, 0.14, 0.28, 2.0, 'dot');
      }

      // 1. Black hole gravitational curve & event horizon
      for (const bh of state.blackHoles) {
        const dx = bh.x - ship.x;
        const dy = bh.y - ship.y;
        const d = Math.hypot(dx, dy);
        if (d < bh.eventRadius) {
          if (ship.invulnTimer > 0) continue;
          if (consumeShield('SHIELD SAVED!')) {
            const nx = -dx / (d || 1);
            const ny = -dy / (d || 1);
            ship.vx = nx * 460;
            ship.vy = ny * 460;
          } else {
            triggerCrash('Consumed by Black Hole');
            return;
          }
        } else if (d < bh.gravityRadius) {
          bh.enteredGravity = true;
          const pull = bh.strength * (1 - d / bh.gravityRadius);
          ship.vx += (dx / d) * pull * dt;
          ship.vy += (dy / d) * pull * dt;
        } else if (bh.enteredGravity && !bh.slingshotAwarded) {
          bh.slingshotAwarded = true;
          state.runCrystals += 2;
          state.nearMisses += 1;
          spawnPopup(ship.x, ship.y - 16, 'SLINGSHOT! +2◆', C.COLORS.violet);
          if (cb.onNearMiss) cb.onNearMiss();
          if (cb.onHudUpdate) cb.onHudUpdate(getHudSnapshot());
        }
      }

      // 2. Move ship
      ship.x += ship.vx * dt;
      ship.y += ship.vy * dt;
      ship.angle = Math.atan2(ship.vy, ship.vx);

      // 3. Crystal collection (with magnet pull)
      checkCrystalCollection(dt);

      // 3b. Hyper Gate acceleration check
      for (let i = (state.hyperGates || []).length - 1; i >= 0; i -= 1) {
        const hg = state.hyperGates[i];
        if (hg.activated) continue;
        const hgDist = Entities.dist(ship.x, ship.y, hg.x, hg.y);
        if (hgDist <= hg.radius + 10) {
          hg.activated = true;
          state.speedLinesTimer = 0.65;
          state.runCrystals += 3;
          ship.vx *= 1.25;
          ship.vy *= 1.25;
          addShake(5.0, 0.22);
          triggerFlash(C.COLORS.gold, 0.22);
          spawnRing(hg.x, hg.y, C.COLORS.gold, 10, 60, 0.35);
          spawnRing(hg.x, hg.y, C.COLORS.cyan, 14, 45, 0.25);
          spawnParticles(hg.x, hg.y, C.COLORS.gold, 16, 50, 190, 0.25, 0.55, 3.0, 'spark');
          spawnPopup(hg.x, hg.y - 18, 'HYPER BOOST! +3◆', C.COLORS.gold);
          if (cb.onNearMiss) cb.onNearMiss();
          if (cb.onHudUpdate) cb.onHudUpdate(getHudSnapshot());
        }
      }

      // 4. Obstacle collision & near-miss check (asteroids + planet sentries)
      if (ship.invulnTimer <= 0 || ship.hyperTimer > 0) {
        for (let i = state.asteroids.length - 1; i >= 0; i -= 1) {
          const a = state.asteroids[i];
          const ad = Entities.dist(ship.x, ship.y, a.x, a.y);
          if (ad < a.radius + 8) {
            if (ship.invulnTimer > 0 && ship.hyperTimer <= 0) {
              continue;
            }
            if (ship.hyperTimer > 0) {
              state.asteroids.splice(i, 1);
              state.runCrystals += 1;
              addShake(5, 0.18);
              spawnParticles(a.x, a.y, '#ffd166', 18, 60, 200, 0.3, 0.6, 3.2, 'spark');
              spawnPopup(a.x, a.y, 'RAMMED! +1◆', C.COLORS.gold);
            } else if (consumeShield('SHIELD BLOCK!')) {
              state.asteroids.splice(i, 1);
              spawnParticles(a.x, a.y, C.COLORS.cyan, 16, 50, 180, 0.25, 0.55, 3);
            } else {
              triggerCrash('Asteroid Impact');
              return;
            }
          } else if (!a.nearMissAwarded && ad < a.radius + 24) {
            a.nearMissAwarded = true;
            state.runCrystals += 1;
            state.nearMisses += 1;
            spawnPopup(ship.x, ship.y - 16, 'CLOSE CALL! +1◆', C.COLORS.gold);
            if (cb.onNearMiss) cb.onNearMiss();
            if (cb.onHudUpdate) cb.onHudUpdate(getHudSnapshot());
          }
        }

        for (const p of state.planets) {
          if (!p.sentry) continue;
          const sx = p.x + Math.cos(p.sentry.angle) * p.sentry.radius;
          const sy = p.y + Math.sin(p.sentry.angle) * p.sentry.radius;
          if (Entities.dist(ship.x, ship.y, sx, sy) < p.sentry.size + 8) {
            if (ship.invulnTimer > 0 && ship.hyperTimer <= 0) {
              continue;
            }
            if (ship.hyperTimer > 0) {
              p.sentry = null;
              state.runCrystals += 1;
              addShake(5, 0.18);
              spawnParticles(sx, sy, '#ffd166', 16, 60, 200, 0.3, 0.6, 3, 'spark');
              spawnPopup(sx, sy, 'RAMMED! +1◆', C.COLORS.gold);
            } else if (consumeShield('SENTRY BROKEN!')) {
              p.sentry = null;
              spawnParticles(sx, sy, C.COLORS.magenta, 16, 50, 180, 0.25, 0.55, 3);
            } else {
              triggerCrash('Defense Sentry Hit');
              return;
            }
          }
        }

        for (const g of state.laserGates) {
          if (g.phase < 2.4) continue;
          if (Entities.pointToSegmentDist(ship.x, ship.y, g.ax, g.ay, g.bx, g.by) < 9) {
            if (ship.invulnTimer > 0 && ship.hyperTimer <= 0) {
              continue;
            }
            if (ship.hyperTimer > 0) {
              g.phase = 0;
              spawnParticles(ship.x, ship.y, '#ffd166', 14, 50, 180, 0.2, 0.5, 3, 'spark');
              spawnPopup(ship.x, ship.y, 'BEAM SMASHED!', C.COLORS.gold);
            } else if (consumeShield('BEAM DEFLECTED!')) {
              g.phase = 0;
            } else {
              triggerCrash('Laser Gate Hit');
              return;
            }
          }
        }
      }

      // 5. Planet capture check
      for (let i = 0; i < state.planets.length; i += 1) {
        if (i === state.currentPlanetIndex) continue;
        const p = state.planets[i];
        const d = Entities.dist(ship.x, ship.y, p.x, p.y);
        const magnetBonus = ship.magnetTimer > 0 ? 1.12 : 1.0;
        const gap = d - p.captureRadius * magnetBonus;
        if (i > state.currentPlanetIndex) state.closestRingGap = Math.min(state.closestRingGap, gap);
        if (gap <= 0) {
          capturePlanet(i, d, rng);
          return;
        }
      }

      // 6. Miss detection (left screen corridor, accounting for smooth camera target)
      const vh = state.viewHeight || C.HEIGHT;
      const topLimit = Math.min(state.cameraY, state.targetCameraY) - 140;
      const bottomLimit = Math.max(state.cameraY, state.targetCameraY) + vh + 80;
      if (ship.x < -30 || ship.x > C.WIDTH + 30 || ship.y < topLimit || ship.y > bottomLimit) {
        triggerMissWarning(state.closestRingGap <= 12 ? state.nearRingMissLabel : state.wideMissLabel);
      }
    }

    function checkCrystalCollection(dt) {
      const ship = state.ship;
      const upgradeMagnet = (state.upgrades.magnetRange || 0) * 18;
      const pullRadius =
        (ship.magnetTimer > 0 ? 140 : 28) + (state.shipDef.magnetBonus || 0) + upgradeMagnet;
      const durMult = 1 + (state.upgrades.powerDuration || 0) * 0.2;
      const heatMult = Config.getHeatMultiplier(state.heat);

      for (const c of state.crystals) {
        if (c.collected) continue;
        const dx = ship.x - c.x;
        const dy = ship.y - c.y;
        const d = Math.hypot(dx, dy);

        if (d < pullRadius && d > 1) {
          const pullSpeed = ship.magnetTimer > 0 ? 340 : 180;
          c.x += (dx / d) * pullSpeed * dt;
          c.y += (dy / d) * pullSpeed * dt;
        }

        if (d < c.radius + 14) {
          c.collected = true;
          const upgradeCrystalBonus = c.kind !== 'normal' ? state.upgrades.crystalBoost || 0 : 0;
          const shipCrystalBonus = state.shipDef.crystalBonus || 0;
          const baseVal = c.value + upgradeCrystalBonus + shipCrystalBonus;
          const gain = (c.kind === 'special' ? baseVal : baseVal * heatMult) * (state.crystalMult || 1);
          state.runCrystals += gain;
          const color =
            c.kind === 'rare'
              ? C.COLORS.gold
              : c.kind === 'special'
              ? C.COLORS.magenta
              : C.COLORS.cyan;

          spawnParticles(c.x, c.y, color, c.kind === 'special' ? 18 : 12, 45, 160, 0.25, 0.58, 2.7, 'diamond');
          if (c.kind !== 'normal') {
            spawnRing(c.x, c.y, color, 6, c.kind === 'special' ? 48 : 34, 0.32);
          }

          if (c.kind === 'special') {
            state.runPowerups += 1;
            triggerFlash(color, 0.14);
            if (c.powerType === 'shield') {
              ship.shieldTimer = C.SHIELD_DURATION * durMult;
              spawnPopup(c.x, c.y - 12, 'SHIELD ONLINE', C.COLORS.cyan);
            } else if (c.powerType === 'magnet') {
              ship.magnetTimer = C.MAGNET_DURATION * durMult;
              spawnPopup(c.x, c.y - 12, 'CRYSTAL MAGNET', C.COLORS.gold);
            } else if (c.powerType === 'slowmo') {
              ship.slowmoTimer = C.SLOWMO_DURATION * durMult;
              spawnPopup(c.x, c.y - 12, 'TIME DILATION', C.COLORS.violet);
            } else if (c.powerType === 'hyper') {
              ship.hyperTimer = (C.HYPER_DURATION || 4.5) * durMult;
              ship.invulnTimer = Math.max(ship.invulnTimer, ship.hyperTimer);
              addShake(4.5, 0.24);
              triggerFlash(C.COLORS.gold, 0.28);
              spawnRing(c.x, c.y, C.COLORS.gold, 8, 70, 0.35);
              spawnPopup(c.x, c.y - 12, 'HYPER OVERDRIVE!', C.COLORS.gold);
            } else if (c.powerType === 'emp') {
              addShake(6.5, 0.3);
              triggerFlash(C.COLORS.cyan, 0.32);
              spawnRing(c.x, c.y, C.COLORS.cyan, 12, C.EMP_RADIUS || 240, 0.55);
              spawnParticles(c.x, c.y, C.COLORS.cyan, 24, 60, 220, 0.3, 0.65, 3.2, 'spark');
              state.asteroids = [];
              for (const g of state.laserGates) g.phase = 0;
              for (const p of state.planets) { if (p.sentry) p.sentry = null; }
              state.runCrystals += 3;
              spawnPopup(c.x, c.y - 12, 'EMP SHOCKWAVE! +3◆', C.COLORS.cyan);
            } else {
              ship.shieldTimer = C.SHIELD_DURATION * durMult;
              spawnPopup(c.x, c.y - 12, 'SHIELD ONLINE', C.COLORS.cyan);
            }
          } else {
            spawnPopup(c.x, c.y - 10, heatMult > 1 ? `+${gain} (x${heatMult})` : `+${gain}`, color);
          }

          if (cb.onCrystal) cb.onCrystal(c.kind, gain);
          if (cb.onHudUpdate) cb.onHudUpdate(getHudSnapshot());
        }
      }
    }

    function consumeShield(label) {
      if (state.ship.shieldTimer <= 0) return false;
      state.ship.shieldTimer = 0;
      state.ship.invulnTimer = 0.75;
      addShake(7.5, 0.26);
      triggerFlash(C.COLORS.cyan, 0.24);
      spawnParticles(state.ship.x, state.ship.y, C.COLORS.cyan, 18, 60, 210, 0.25, 0.55, 2.8, 'spark');
      spawnRing(state.ship.x, state.ship.y, C.COLORS.cyan, 12, 62, 0.32);
      spawnRing(state.ship.x, state.ship.y, '#ffffff', 6, 36, 0.22);
      spawnPopup(state.ship.x, state.ship.y - 18, label, C.COLORS.cyan);
      if (cb.onShieldBreak) cb.onShieldBreak();
      return true;
    }

    function capturePlanet(planetArrayIndex, entryDist, rng) {
      state.tutorialActive = false;
      state.tutorialTapReady = false;
      const prevPlanetIndex = state.currentPlanetIndex;
      let planet = state.planets[planetArrayIndex];
      const ship = state.ship;

      // Measure launch alignment toward planet center before resetting velocity
      const spd = Math.hypot(ship.vx, ship.vy) || 1;
      const toCenterDist = Math.hypot(planet.x - ship.x, planet.y - ship.y) || 1;
      const alignDot =
        (ship.vx / spd) * ((planet.x - ship.x) / toCenterDist) +
        (ship.vy / spd) * ((planet.y - ship.y) / toCenterDist);
      const isBullseye = !planet.captured && alignDot >= 0.88;

      state.currentPlanetIndex = planetArrayIndex;
      ship.mode = 'orbiting';
      ship.theta = Math.atan2(ship.y - planet.y, ship.x - planet.x);
      ship.orbitBlendRadius = Math.max(planet.orbitRadius, entryDist);
      ship.vx = 0;
      ship.vy = 0;
      ship.trail = [];
      state.orbitHoldTime = 0;

      if (!planet.captured) {
        planet.captured = true;
        const skipped = Math.max(0, planetArrayIndex - prevPlanetIndex - 1);
        const points = 1 + skipped;
        state.score += points;
        const heatAdd = (8 + skipped * 12 + (isBullseye ? 14 : 0)) * (state.shipDef.heatBonus || 1);
        state.heat = Math.min(100, state.heat + heatAdd);

        if (skipped > 0) {
          state.skips += skipped;
          spawnPopup(planet.x, planet.y - planet.radius - 32, `SKIP! +${points}`, C.COLORS.gold);
        }

        if (isBullseye) {
          state.bullseyeStreak += 1;
          state.maxStreak = Math.max(state.maxStreak, state.bullseyeStreak);
          if (state.bullseyeStreak >= 2) {
            state.runCrystals += 1;
            spawnPopup(
              planet.x,
              planet.y - planet.radius - 18,
              `BULLSEYE x${state.bullseyeStreak} +1◆`,
              C.COLORS.cyan
            );
          } else {
            spawnPopup(planet.x, planet.y - planet.radius - 18, 'BULLSEYE!', C.COLORS.mint);
          }
        } else {
          state.bullseyeStreak = 0;
          if (skipped === 0 && !planet.isWormhole) {
            spawnPopup(planet.x, planet.y - planet.radius - 18, '+1', C.COLORS.mint);
          }
        }

        if (planet.isBoss && !planet.bossCracked) {
          planet.bossCracked = true;
          const bBonus = planet.bossReward || 15;
          state.runCrystals += bBonus;
          triggerFlash(C.COLORS.magenta, 0.38);
          addShake(9.0, 0.45);
          spawnRing(planet.x, planet.y, C.COLORS.magenta, 14, 150, 0.6);
          spawnRing(planet.x, planet.y, C.COLORS.gold, 8, 95, 0.4);
          spawnParticles(planet.x, planet.y, C.COLORS.gold, 26, 70, 260, 0.3, 0.75, 3.5, 'spark');
          spawnPopup(planet.x, planet.y - planet.radius - 36, `BOSS DESTROYED! +${bBonus}◆`, C.COLORS.gold);
          if (cb.onBossDefeated) cb.onBossDefeated(planet);
        }

        if (planet.isWormhole) {
          ensureWorldAhead(rng);
          const jumpSteps = 3;
          const targetIdx = Math.min(state.planets.length - 1, state.currentPlanetIndex + jumpSteps);
          for (let j = state.currentPlanetIndex + 1; j <= targetIdx; j += 1) {
            state.planets[j].captured = true;
          }
          const gained = targetIdx - state.currentPlanetIndex;
          state.score += gained;
          state.runCrystals += 4;
          state.currentPlanetIndex = targetIdx;
          planet = state.planets[targetIdx];
          ship.orbitBlendRadius = planet.orbitRadius;
          ship.invulnTimer = 1.2;
          syncShipOrbitPosition(planet);
          const vh = state.viewHeight || C.HEIGHT;
          state.cameraY = planet.y - vh * 0.72 + 90;
          spawnRing(planet.x, planet.y, C.COLORS.violet, 12, 110, 0.45);
          spawnPopup(planet.x, planet.y - planet.radius - 26, `WORMHOLE WARP! +${gained} · +4◆`, C.COLORS.violet);
        }

        const diff = Config.getDifficultyProfile(state.score + state.difficultyOffset);
        if (diff.tier > state.lastTier) {
          state.lastTier = diff.tier;
          if (state.runMode !== 'level') {
            state.sectorBanner = diff.label;
            state.sectorBannerTimer = 2.4;
          }
        }
      }

      state.targetCameraY = planet.y - (state.viewHeight || C.HEIGHT) * 0.72;
      addShake(isBullseye ? 5.8 : 4.2, 0.16);
      if (isBullseye) {
        triggerFlash(C.COLORS.mint, 0.12);
        spawnRing(planet.x, planet.y, C.COLORS.mint, planet.orbitRadius, planet.captureRadius * 1.08, 0.34);
      }
      spawnRing(planet.x, planet.y, planet.palette.rim, planet.captureRadius * 0.85, planet.orbitRadius, 0.28);
      spawnParticles(ship.x, ship.y, planet.palette.rim, isBullseye ? 20 : 13, 45, 165, 0.25, 0.58, 2.6, isBullseye ? 'spark' : 'dot');

      if (state.runMode === 'practice') {
        state.phase = 'levelclear';
        if (cb.onCapture) cb.onCapture(state.score, isBullseye);
        if (cb.onHudUpdate) cb.onHudUpdate(getHudSnapshot());
        if (cb.onLevelClear) cb.onLevelClear(getHudSnapshot());
        return;
      }

      if (
        state.runMode === 'level' &&
        state.levelDef &&
        state.score >= state.levelDef.targetScore &&
        state.runCrystals >= (state.levelDef.targetCrystals || 0)
      ) {
        state.phase = 'levelclear';
        triggerFlash(C.COLORS.gold, 0.26);
        spawnParticles(planet.x, planet.y, C.COLORS.gold, 28, 70, 260, 0.4, 0.9, 3.0, 'diamond');
        spawnRing(planet.x, planet.y, C.COLORS.mint, 16, 110, 0.5);
        let stars = 1;
        if (state.runCrystals >= Math.max(4, state.levelDef.targetCrystals || 0) || state.maxStreak >= 2) {
          stars = 2;
        }
        if (
          !state.reviveUsed &&
          (state.maxStreak >= 2 || state.runCrystals >= Math.max(6, (state.levelDef.targetCrystals || 0) + 2))
        ) {
          stars = 3;
        }
        if (cb.onCapture) cb.onCapture(state.score, isBullseye);
        if (cb.onHudUpdate) cb.onHudUpdate(getHudSnapshot(stars));
        if (cb.onLevelClear) cb.onLevelClear(getHudSnapshot(stars));
        return;
      }

      ensureWorldAhead(rng);
      if (cb.onCapture) cb.onCapture(state.score, isBullseye);
      if (cb.onHudUpdate) cb.onHudUpdate(getHudSnapshot());
    }

    function getHudSnapshot(stars) {
      return {
        phase: state.phase,
        runMode: state.runMode,
        levelDef: state.levelDef,
        stars: stars || 0,
        score: state.score,
        runCrystals: state.runCrystals,
        runPowerups: state.runPowerups,
        bullseyeStreak: state.bullseyeStreak,
        maxStreak: state.maxStreak,
        nearMisses: state.nearMisses,
        skips: state.skips,
        heat: Math.round(state.heat),
        heatMultiplier: Config.getHeatMultiplier(state.heat),
        timeRemaining: state.timeRemaining,
        reviveUsed: state.reviveUsed,
        deathReason: state.deathReason,
        shieldTimer: state.ship.shieldTimer,
        magnetTimer: state.ship.magnetTimer,
        slowmoTimer: state.ship.slowmoTimer,
        hyperTimer: state.ship.hyperTimer,
      };
    }

    function setViewHeight(h) {
      if (typeof h === 'number' && Number.isFinite(h) && h >= 400) {
        state.viewHeight = Math.round(h);
      }
    }

    return {
      state,
      initPreview,
      startRun,
      launch,
      revive,
      togglePause,
      update,
      getLaunchTangentAngle,
      getHudSnapshot,
      setViewHeight,
    };
  }

  const api = { createGameEngine };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.OrbitHeist = global.OrbitHeist || {};
    global.OrbitHeist.Engine = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

