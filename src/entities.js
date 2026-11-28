(function (global) {
  'use strict';

  const Config =
    typeof module !== 'undefined' && module.exports
      ? require('./config')
      : global.OrbitHeist.Config;

  function randRange(min, max, rng) {
    const r = rng ? rng() : Math.random();
    return min + r * (max - min);
  }

  function randInt(min, max, rng) {
    return Math.floor(randRange(min, max + 1, rng));
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function dist(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  function createPlanet(index, prevPlanet, score, ship, rng) {
    const C = Config.CONFIG;
    const diff = Config.getDifficultyProfile(score);
    const palette = C.PLANET_PALETTES[index % C.PLANET_PALETTES.length];

    const radius =
      index === 0
        ? 30
        : randRange(C.MIN_PLANET_RADIUS, C.MAX_PLANET_RADIUS - Math.min(5, diff.tier), rng);

    const orbitRadius = radius + 24;
    const captureRadius = Math.max(
      orbitRadius + 18,
      radius * C.CAPTURE_RADIUS_MULT * diff.captureScale * (ship ? ship.captureBonus : 1)
    );

    let x = C.WIDTH * 0.5;
    let y = 0;

    if (prevPlanet) {
      const stepY = randRange(C.PLANET_STEP_Y_MIN, C.PLANET_STEP_Y_MAX, rng);
      y = prevPlanet.y - stepY;

      // Bias toward alternating sides with natural variation
      const minX = C.PLANET_MARGIN_X;
      const maxX = C.WIDTH - C.PLANET_MARGIN_X;
      const preferLeft = prevPlanet.x > C.WIDTH * 0.52;
      const targetMin = preferLeft ? minX : C.WIDTH * 0.42;
      const targetMax = preferLeft ? C.WIDTH * 0.58 : maxX;
      x = clamp(randRange(targetMin, targetMax, rng), minX, maxX);

      // Avoid dead-vertical repetition
      if (Math.abs(x - prevPlanet.x) < 42) {
        x = clamp(
          prevPlanet.x + (prevPlanet.x > C.WIDTH * 0.5 ? -85 : 85),
          minX,
          maxX
        );
      }
    }

    // Orbit direction alternates or randomizes as difficulty rises
    const dir = index === 0 ? 1 : (rng ? rng() : Math.random()) < 0.5 ? 1 : -1;
    const angularSpeed =
      C.BASE_ANGULAR_SPEED *
      diff.angularMult *
      randRange(0.92, 1.12, rng) *
      dir;

    const hasSentry =
      index >= 2 &&
      diff.planetHazardChance > 0 &&
      (rng ? rng() : Math.random()) < diff.planetHazardChance;

    const isWormhole =
      index >= 4 &&
      !(prevPlanet && prevPlanet.isWormhole) &&
      diff.wormholeChance > 0 &&
      (rng ? rng() : Math.random()) < diff.wormholeChance;

    const unstable =
      !isWormhole &&
      index >= 5 &&
      diff.unstableChance > 0 &&
      (rng ? rng() : Math.random()) < diff.unstableChance;

    const isBoss = index > 0 && index % 10 === 0 && !isWormhole;

    const sentry =
      hasSentry && !isWormhole
        ? {
            angle: randRange(0, Math.PI * 2, rng),
            radius: orbitRadius + 24,
            size: 7.5,
            speed: -dir * randRange(1.3, 1.9, rng),
          }
        : isBoss && !isWormhole
        ? {
            angle: 0,
            radius: orbitRadius + 24,
            size: 8.5,
            speed: -dir * 1.5,
          }
        : null;

    return {
      id: index,
      x,
      y,
      radius,
      orbitRadius,
      captureRadius,
      angularSpeed,
      spinAngle: randRange(0, Math.PI * 2, rng),
      spinRate: dir * randRange(0.25, 0.7, rng),
      palette: isBoss && C.BOSS_PALETTE ? C.BOSS_PALETTE : palette,
      style: isBoss ? 99 : index % 4,
      hasRing: !isWormhole && index > 0 && index % 3 === 1,
      ringTilt: randRange(-0.45, 0.45, rng),
      sentry,
      isWormhole,
      isBoss,
      bossShieldAngle: 0,
      bossShieldSpeed: dir * 1.5,
      bossCracked: false,
      bossReward: 15,
      unstable,
      decayTimer: 0,
      decayDuration: 5.4,
      captured: index === 0,
    };
  }

  function generateSegmentObjects(prevPlanet, nextPlanet, score, rng) {
    const C = Config.CONFIG;
    const diff = Config.getDifficultyProfile(score);
    const crystals = [];
    const asteroids = [];
    const blackHoles = [];
    const laserGates = [];
    const hyperGates = [];

    const midX = (prevPlanet.x + nextPlanet.x) * 0.5;
    const midY = (prevPlanet.y + nextPlanet.y) * 0.5;
    const dx = nextPlanet.x - prevPlanet.x;
    const dy = nextPlanet.y - prevPlanet.y;
    const segLen = Math.hypot(dx, dy) || 1;
    const perpX = -dy / segLen;
    const perpY = dx / segLen;

    // 1. Energy crystals along the corridor
    const r = rng ? rng() : Math.random();
    if (score >= 4 && r < 0.14) {
      // Special power-up crystal
      const powerTypes = ['shield', 'magnet', 'slowmo', 'hyper', 'emp'];
      const pType = powerTypes[randInt(0, powerTypes.length - 1, rng)];
      crystals.push({
        x: clamp(midX + perpX * randRange(-26, 26, rng), 44, C.WIDTH - 44),
        y: midY + perpY * randRange(-14, 14, rng),
        radius: 12,
        kind: 'special',
        powerType: pType,
        value: 2,
        phase: randRange(0, Math.PI * 2, rng),
        collected: false,
      });
    } else if (r < 0.34) {
      // Rare +5 crystal slightly off the centerline
      const side = (rng ? rng() : Math.random()) < 0.5 ? -1 : 1;
      crystals.push({
        x: clamp(midX + perpX * side * randRange(24, 48, rng), 40, C.WIDTH - 40),
        y: midY + perpY * side * 14,
        radius: 11,
        kind: 'rare',
        value: 5,
        phase: randRange(0, Math.PI * 2, rng),
        collected: false,
      });
    } else {
      // 1 to 2 normal crystals along the path
      const count = (rng ? rng() : Math.random()) < 0.55 ? 2 : 1;
      for (let i = 0; i < count; i += 1) {
        const t = count === 1 ? 0.5 : i === 0 ? 0.4 : 0.62;
        crystals.push({
          x: clamp(prevPlanet.x + dx * t + perpX * randRange(-18, 18, rng), 36, C.WIDTH - 36),
          y: prevPlanet.y + dy * t,
          radius: 8.5,
          kind: 'normal',
          value: 1,
          phase: randRange(0, Math.PI * 2, rng),
          collected: false,
        });
      }
    }

    function tryCreateAsteroid(laneT, yOffset, speedMin, speedMax, sizeMin, sizeMax, phaseShift) {
      const centerX = clamp(prevPlanet.x + dx * laneT + (yOffset ? randRange(-36, 36, rng) : 0), 92, C.WIDTH - 92);
      const centerY = prevPlanet.y + dy * laneT + yOffset;
      const size = randRange(sizeMin, sizeMax, rng);
      const safeClearancePrev = prevPlanet.orbitRadius + size + 28;
      const safeClearanceNext = nextPlanet.orbitRadius + size + 28;
      if (
        Math.abs(centerY - prevPlanet.y) < safeClearancePrev * 0.72 ||
        Math.abs(centerY - nextPlanet.y) < safeClearanceNext * 0.72
      ) {
        return null;
      }
      const maxAmpX = Math.max(36, Math.min(centerX - 24, C.WIDTH - 24 - centerX));
      const ampX = Math.min(maxAmpX, randRange(55, 115, rng));
      return {
        baseX: centerX,
        baseY: centerY,
        x: centerX,
        y: centerY,
        ampX,
        ampY: yOffset ? 0 : randRange(-10, 10, rng),
        phase: randRange(0, Math.PI * 2, rng) + (phaseShift || 0),
        speed: randRange(speedMin, speedMax, rng),
        radius: size,
        rot: randRange(0, Math.PI * 2, rng),
        rotSpeed: randRange(-2.8, 2.8, rng),
        vertices: buildAsteroidShape(size, rng),
        nearMissAwarded: false,
      };
    }

    let obstacleCount = 0;

    // 2. Moving Asteroids (Score 10+)
    if (
      diff.asteroidChance > 0 &&
      obstacleCount < diff.maxObstacles &&
      (rng ? rng() : Math.random()) < diff.asteroidChance
    ) {
      const ast = tryCreateAsteroid(
        randRange(0.42, 0.58, rng),
        0,
        1.5,
        2.5 + diff.tier * 0.25,
        11,
        15,
        0
      );
      if (ast) {
        asteroids.push(ast);
        obstacleCount += 1;
      }
    }

    // Optional second asteroid at higher tiers
    if (
      diff.tier >= 5 &&
      obstacleCount < diff.maxObstacles &&
      (rng ? rng() : Math.random()) < 0.55
    ) {
      const ast2 = tryCreateAsteroid(0.5, -34, 1.9, 3.0, 10, 13, Math.PI);
      if (ast2) {
        asteroids.push(ast2);
        obstacleCount += 1;
      }
    }

    // 3. Black Holes (Score 50+)
    if (
      diff.blackHoleChance > 0 &&
      obstacleCount < diff.maxObstacles &&
      (rng ? rng() : Math.random()) < diff.blackHoleChance
    ) {
      const side = midX > C.WIDTH * 0.5 ? -1 : 1;
      const bhX = clamp(midX + side * randRange(88, 128, rng), 44, C.WIDTH - 44);
      const bhY = midY + randRange(-24, 24, rng);

      // Ensure black hole does not overlap either planet's capture zone
      const clearPrev = dist(bhX, bhY, prevPlanet.x, prevPlanet.y) > prevPlanet.captureRadius + 46;
      const clearNext = dist(bhX, bhY, nextPlanet.x, nextPlanet.y) > nextPlanet.captureRadius + 46;
      if (clearPrev && clearNext) {
        blackHoles.push({
          x: bhX,
          y: bhY,
          eventRadius: 18,
          gravityRadius: 112,
          strength: 260 + diff.tier * 28,
          phase: randRange(0, Math.PI * 2, rng),
          enteredGravity: false,
          slingshotAwarded: false,
        });
      }
    }

    // 4. Pulsing Laser Gates (Score 60+)
    if (
      diff.laserChance > 0 &&
      obstacleCount < diff.maxObstacles &&
      (rng ? rng() : Math.random()) < diff.laserChance
    ) {
      const gateY = midY + randRange(-18, 18, rng);
      const halfSpan = randRange(52, 82, rng);
      const center = clamp(midX + randRange(-36, 36, rng), halfSpan + 24, C.WIDTH - halfSpan - 24);
      const clearPrev = Math.abs(gateY - prevPlanet.y) > prevPlanet.orbitRadius + 30;
      const clearNext = Math.abs(gateY - nextPlanet.y) > nextPlanet.orbitRadius + 30;
      if (clearPrev && clearNext) {
        laserGates.push({
          ax: center - halfSpan,
          ay: gateY,
          bx: center + halfSpan,
          by: gateY,
          phase: randRange(0, 3.6, rng),
          cyclePeriod: 3.6, // 0..1.5 idle, 1.5..2.4 charging warning, 2.4..3.6 active beam
        });
      }
    }

    // 5. Hyper Acceleration Boost Rings (Dynamic Celestial Anomaly)
    // Spawns periodically between planets for skill-shots
    if (score >= 6 && (rng ? rng() : Math.random()) < 0.28) {
      const ringT = 0.5;
      const hgX = clamp(prevPlanet.x + dx * ringT + perpX * randRange(-12, 12, rng), 60, C.WIDTH - 60);
      const hgY = prevPlanet.y + dy * ringT;
      const clearPrev = Math.abs(hgY - prevPlanet.y) > prevPlanet.orbitRadius + 22;
      const clearNext = Math.abs(hgY - nextPlanet.y) > nextPlanet.orbitRadius + 22;
      if (clearPrev && clearNext) {
        hyperGates.push({
          x: hgX,
          y: hgY,
          radius: 18,
          activated: false,
        });
      }
    }

    return { crystals, asteroids, blackHoles, laserGates, hyperGates };
  }

  function pointToSegmentDist(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq === 0) return Math.hypot(px - ax, py - ay);
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
    return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
  }

  function buildAsteroidShape(radius, rng) {
    const pts = [];
    const count = 8;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      const r = radius * randRange(0.74, 1.16, rng);
      pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    return pts;
  }

  const api = {
    createPlanet,
    generateSegmentObjects,
    pointToSegmentDist,
    dist,
    clamp,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.OrbitHeist = global.OrbitHeist || {};
    global.OrbitHeist.Entities = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
