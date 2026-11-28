(function (global) {
  'use strict';

  const Config = global.OrbitHeist.Config;

  function createRenderer(canvas) {
    const ctx = canvas.getContext('2d');
    const C = Config.CONFIG;
    const previewShip = {
      trail: Array.from({ length: 14 }, (_, i) => ({ x: -46 + 3 * i, y: 0 })),
    };

    // Pre-generate multi-layer parallax stars
    const stars = [];
    for (let i = 0; i < 90; i += 1) {
      stars.push({
        x: Math.random() * C.WIDTH,
        y: Math.random() * 1200,
        size: 0.7 + Math.random() * 1.8,
        speed: 0.12 + Math.random() * 0.48,
        twinklePhase: Math.random() * Math.PI * 2,
        tint: i % 7 === 0 ? '#9bf6ff' : i % 11 === 0 ? '#cdb4db' : '#ffffff',
      });
    }

    const nebulas = [
      { x: 90, y: 180, r: 170, color: 'rgba(139, 92, 246, 0.12)', parallax: 0.08 },
      { x: 360, y: 420, r: 190, color: 'rgba(0, 245, 255, 0.08)', parallax: 0.06 },
      { x: 200, y: 690, r: 210, color: 'rgba(255, 46, 147, 0.08)', parallax: 0.1 },
    ];

    // Paint the title-screen planet once; only the orbiting ship moves.
    const cover = document.createElement('canvas');
    cover.width = 960;
    cover.height = 620;
    const art = cover.getContext('2d');
    art.translate(480, 310);
    art.rotate(-0.32);
    function paintRings(start, end) {
      for (let i = 0; i < 36; i++) {
        if (i === 8 || (i >= 20 && i <= 23)) continue;
        const major = 267 + i * 3.8;
        art.strokeStyle = ['#f6cf99', '#966965', '#d9906d', '#efb77e'][i % 4];
        art.lineWidth = i % 3 === 0 ? 2.3 : 1.2;
        art.beginPath();
        art.ellipse(0, 0, major, major * 0.235, 0, start, end);
        art.stroke();
      }
    }
    paintRings(Math.PI, 2 * Math.PI);
    art.save();
    art.beginPath();
    art.arc(0, 0, 171, 0, 2 * Math.PI);
    art.clip();
    art.fillStyle = '#e7aa7a';
    art.fillRect(-175, -175, 350, 350);
    const bands = ['#f6ce97', '#dda079', '#b57163', '#f1bb87', '#cd886b', '#ae7368'];
    for (let i = 0; i < 98; i++) {
      const y = -203 + i * 4.3;
      art.strokeStyle = bands[(i * 7 + Math.floor(i / 6)) % bands.length];
      art.lineWidth = 2 + 4 * Math.cos(i * 1.71) ** 2;
      art.beginPath();
      for (let x = -175; x <= 175; x += 5) {
        const wave = y + 20 * (1 - (x / 175) ** 2) + 4 * Math.sin(x / 30 + y / 29) + 2 * Math.sin(x / 12 + y / 32);
        if (x === -175) art.moveTo(x, wave);
        else art.lineTo(x, wave);
      }
      art.stroke();
    }
    const shadow = art.createRadialGradient(-110, -115, 10, -76, -80, 292);
    shadow.addColorStop(0, 'rgba(255,237,191,.44)');
    shadow.addColorStop(.48, 'rgba(51,28,52,.06)');
    shadow.addColorStop(.80, 'rgba(30,27,46,.75)');
    shadow.addColorStop(1, '#12182a');
    art.fillStyle = shadow;
    art.fillRect(-175, -175, 350, 350);
    art.restore();
    paintRings(0, Math.PI);

    function render(engine) {
      const st = engine.state;
      const cssW = canvas.clientWidth || C.WIDTH;
      const cssH = canvas.clientHeight || C.HEIGHT;
      const aspect = cssH > 0 && cssW > 0 ? cssH / cssW : C.HEIGHT / C.WIDTH;
      const viewH = Math.max(C.HEIGHT, Math.round(C.WIDTH * aspect));

      if (typeof engine.setViewHeight === 'function') {
        engine.setViewHeight(viewH);
      } else {
        st.viewHeight = viewH;
      }

      const compactLandscape = cssW > cssH && cssH <= 540;
      const dpr = Math.min(global.devicePixelRatio || 1, compactLandscape ? 2 : 2.5);
      const scale = Math.min(cssW / C.WIDTH, cssH / viewH);
      const sceneWidth = cssW / scale;
      const offset = (sceneWidth - C.WIDTH) / 2;
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(targetW / sceneWidth, targetH / viewH);

      // 1. Theme-aware space gradient
      const theme = st.themeDef || Config.getThemeById('deep_void');
      const bg = ctx.createLinearGradient(0, 0, 0, viewH);
      bg.addColorStop(0, theme.bgTop || C.COLORS.bgTop);
      bg.addColorStop(0.55, theme.bgMid || C.COLORS.bgMid);
      bg.addColorStop(1, theme.bgBot || C.COLORS.bgBot);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, sceneWidth, viewH);

      // Optional Cyber Matrix holographic horizon grid or Synthwave scanlines
      if (theme.grid) {
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 245, 255, 0.06)';
        ctx.lineWidth = 1;
        const gridStep = 45;
        const offY = ((-st.cameraY * 0.2) % gridStep + gridStep) % gridStep;
        for (let gx = 0; gx <= sceneWidth; gx += gridStep) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, viewH);
          ctx.stroke();
        }
        for (let gy = offY; gy <= viewH; gy += gridStep) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(sceneWidth, gy);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (theme.scanlines) {
        ctx.save();
        ctx.strokeStyle = theme.goldStars ? 'rgba(255, 209, 102, 0.06)' : 'rgba(255, 46, 147, 0.07)';
        ctx.lineWidth = 1;
        const rowStep = 28;
        const offY = ((-st.cameraY * 0.18) % rowStep + rowStep) % rowStep;
        for (let gy = offY; gy <= viewH; gy += rowStep) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(sceneWidth, gy);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (theme.auroraCurtain) {
        ctx.save();
        const wave = Math.sin(st.timeElapsed * 0.7) * 28;
        const aurGrad = ctx.createLinearGradient(0, viewH * 0.12, sceneWidth, viewH * 0.52);
        aurGrad.addColorStop(0, 'rgba(52, 245, 197, 0)');
        aurGrad.addColorStop(0.45, 'rgba(52, 245, 197, 0.11)');
        aurGrad.addColorStop(0.75, 'rgba(139, 92, 246, 0.09)');
        aurGrad.addColorStop(1, 'rgba(52, 245, 197, 0)');
        ctx.fillStyle = aurGrad;
        ctx.beginPath();
        ctx.moveTo(0, viewH * 0.18 + wave);
        ctx.quadraticCurveTo(sceneWidth * 0.5, viewH * 0.08 - wave, sceneWidth, viewH * 0.28 + wave * 0.5);
        ctx.lineTo(sceneWidth, viewH * 0.48);
        ctx.quadraticCurveTo(sceneWidth * 0.5, viewH * 0.34 - wave * 0.6, 0, viewH * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 2. Parallax nebulas
      for (const neb of nebulas) {
        const ny = (((neb.y - st.cameraY * neb.parallax) % (viewH + 300)) + (viewH + 300)) % (viewH + 300) - 150;
        const grad = ctx.createRadialGradient((neb.x / C.WIDTH * sceneWidth), ny, 10, (neb.x / C.WIDTH * sceneWidth), ny, neb.r);
        grad.addColorStop(0, theme.nebulaColor || neb.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc((neb.x / C.WIDTH * sceneWidth), ny, neb.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Parallax twinkling stars
      for (const s of stars) {
        const sy = (((s.y - st.cameraY * s.speed) % viewH) + viewH) % viewH;
        const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(st.timeElapsed * 2.2 + s.twinklePhase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = theme.goldStars ? '#ffd166' : (theme.starTint || s.tint);
        ctx.beginPath();
        ctx.arc(s.x / C.WIDTH * sceneWidth, sy, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (st.phase === 'idle') {
        const wide = cssW >= 700 && cssW > cssH;
        const cx = sceneWidth * (compactLandscape ? 0.20 : wide ? 0.72 : 0.62);
        const cy = viewH * (compactLandscape ? 0.52 : wide ? 0.49 : 0.39);
        const width = Math.min(sceneWidth * (compactLandscape ? 0.44 : wide ? 0.64 : 1.20), viewH * 1.3);
        const height = width * cover.height / cover.width;
        ctx.drawImage(cover, cx - width / 2, cy - height / 2, width, height);
        const phase = st.timeElapsed * 0.22;
        const x = cx + Math.cos(phase) * width * .36;
        const y = cy + Math.sin(phase) * height * .33;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(Math.cos(phase) * height * .33, -Math.sin(phase) * width * .36));
        drawShipTrail(previewShip, st.shipDef, st.skinDef, st.timeElapsed, 0);
        drawShip({ x: 0, y: 0, angle: 0 }, st.shipDef, st.timeElapsed);
        ctx.restore();
        ctx.restore();
        return;
      }
      ctx.translate(offset, 0);

      // Apply camera & screen shake
      let shakeX = 0;
      let shakeY = 0;
      if (st.shakeTimer > 0) {
        shakeX = (Math.random() - 0.5) * 2 * st.shakeIntensity;
        shakeY = (Math.random() - 0.5) * 2 * st.shakeIntensity;
      }

      ctx.save();
      if (compactLandscape) {
        // Turn the flight path across the phone while preserving the simulation coordinates.
        const worldScale = Math.min(sceneWidth / viewH, viewH / C.WIDTH);
        ctx.translate(C.WIDTH / 2, viewH / 2);
        ctx.rotate(Math.PI / 2);
        ctx.scale(worldScale, worldScale);
        ctx.translate(-C.WIDTH / 2, -viewH / 2);
      }
      ctx.translate(shakeX, -st.cameraY + shakeY);

      // 4. Black holes & gravity tether
      for (const bh of st.blackHoles) {
        drawBlackHole(bh, st.timeElapsed);
        if (st.phase === 'playing' && st.ship.mode === 'flying') {
          const d = Math.hypot(bh.x - st.ship.x, bh.y - st.ship.y);
          if (d < bh.gravityRadius) {
            ctx.save();
            ctx.strokeStyle = 'rgba(199, 125, 255, 0.45)';
            ctx.lineWidth = 1.4;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(st.ship.x, st.ship.y);
            ctx.lineTo(bh.x, bh.y);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // 5. Planets & orbital / capture rings
      for (let i = 0; i < st.planets.length; i += 1) {
        const p = st.planets[i];
        const isCurrent = i === st.currentPlanetIndex;
        const isNext = i === st.currentPlanetIndex + 1;
        drawPlanet(p, isCurrent, isNext, st.timeElapsed, compactLandscape);
        if (isNext && st.tutorialTapReady && st.phase === 'playing') {
          ctx.save();
          const pulse = (Math.sin(st.timeElapsed * 12) + 1) / 2;
          ctx.strokeStyle = '#93ffe2';
          ctx.globalAlpha = 0.65 + pulse * 0.35;
          ctx.lineWidth = 2 + pulse;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.captureRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Magnetic capture snap tether
      if (st.phase === 'playing' && st.ship.mode === 'orbiting') {
        const curP = st.planets[st.currentPlanetIndex];
        if (curP && st.ship.orbitBlendRadius > curP.orbitRadius + 1.5) {
          ctx.save();
          ctx.strokeStyle = curP.palette.rim;
          ctx.globalAlpha = 0.5;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(curP.x, curP.y);
          ctx.lineTo(st.ship.x, st.ship.y);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 6. Tutorial prompt while orbiting in gameplay
      if (st.phase === 'playing' && st.ship.mode === 'orbiting' && st.tutorialTapReady) {
        ctx.save();
        const pulse = 1 + 0.08 * Math.sin(st.timeElapsed * 14);
        ctx.translate(st.ship.x, st.ship.y);
        if (compactLandscape) ctx.rotate(-Math.PI / 2);
        ctx.translate(0, -28);
        ctx.scale(pulse, pulse);
        ctx.font = '900 13px "Bahnschrift", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#34f5c5';
        ctx.shadowColor = '#34f5c5';
        ctx.shadowBlur = 12;
        ctx.fillText(st.tutorialTapLabel || 'TAP NOW!', 0, 0);
        ctx.restore();
      }

      // Speed warp streaks during launch flight
      if (st.phase === 'playing' && st.ship.mode === 'flying') {
        drawFlightStreaks(st.ship, st.timeElapsed);
      }

      // 7. Crystals
      for (const c of st.crystals) {
        if (!c.collected) drawCrystal(c, st.timeElapsed);
      }

      // 7b. Hyper Slingshot Boost Rings
      for (const hg of (st.hyperGates || [])) {
        if (!hg.activated) {
          ctx.save();
          ctx.translate(hg.x, hg.y);
          const pulse = 1 + 0.12 * Math.sin(st.timeElapsed * 6);
          ctx.scale(pulse, pulse);
          ctx.shadowColor = '#ffd166';
          ctx.shadowBlur = 12;
          ctx.strokeStyle = '#ffd166';
          ctx.lineWidth = 2.2;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.arc(0, 0, hg.radius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#00f5ff';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, hg.radius * 0.65, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 8. Asteroids & Laser Gates
      for (const a of st.asteroids) {
        drawAsteroid(a);
      }
      for (const g of st.laserGates) {
        drawLaserGate(g, st.timeElapsed);
      }

      // 9. Shockwave rings
      for (const r of st.rings) {
        const t = 1 - r.life / r.maxLife;
        const radius = r.startR + (r.endR - r.startR) * t;
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.75;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.5 * (1 - t) + 0.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 10. Particles (additive sparks, crystal shards & glowing embers)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const pt of st.particles) {
        const alpha = Math.max(0, pt.life / pt.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = pt.color;
        if (pt.shape === 'spark') {
          ctx.lineWidth = Math.max(1.2, pt.size * 0.65 * alpha);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(pt.x - pt.vx * 0.042, pt.y - pt.vy * 0.042);
          ctx.stroke();
        } else if (pt.shape === 'diamond') {
          const r = pt.size * (0.65 + 0.5 * alpha);
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(alpha * 5);
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * 0.68, 0);
          ctx.lineTo(0, r);
          ctx.lineTo(-r * 0.68, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size * (0.45 + 0.55 * alpha), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 11. Spaceship & trail
      drawShipTrail(st.ship, st.shipDef, st.skinDef, st.timeElapsed, st.bullseyeStreak);
      if (st.phase !== 'gameover') {
        drawShip(st.ship, st.shipDef, st.timeElapsed);
      }

      // 12. Floating score/power-up popups
      for (const pop of st.popups) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, pop.life / pop.maxLife);
        ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = pop.color;
        ctx.shadowColor = pop.color;
        ctx.shadowBlur = 8;
        ctx.translate(pop.x, pop.y);
        if (compactLandscape) ctx.rotate(-Math.PI / 2);
        ctx.fillText(pop.text, 0, 0);
        ctx.restore();
      }

      ctx.restore(); // end world transform

      // 13. Screen-space overlays (warp speedlines, chromatic burst, impact flash, tap hint, sector banner, slowmo tint, miss warning)
      if (st.phase === 'playing') {
        // High-octane Radial Adrenaline Speedlines (Triggered on Quick-Flick or Hyper Ring)
        if (st.speedLinesTimer > 0) {
          ctx.save();
          const burstAlpha = Math.min(0.38, st.speedLinesTimer * 0.6);
          ctx.globalAlpha = burstAlpha;
          ctx.strokeStyle = '#00f5ff';
          ctx.lineWidth = 1.8;
          const centerX = C.WIDTH * 0.5;
          const centerY = viewH * 0.5;
          for (let a = 0; a < Math.PI * 2; a += 0.28) {
            const cos = Math.cos(a);
            const sin = Math.sin(a);
            ctx.beginPath();
            ctx.moveTo(centerX + cos * 140, centerY + sin * 140);
            ctx.lineTo(centerX + cos * 380, centerY + sin * 380);
            ctx.stroke();
          }
          ctx.restore();
        }

        const heatMult = st.heat >= 85 ? 4 : st.heat >= 55 ? 3 : st.heat >= 25 ? 2 : 1;
        if (heatMult >= 2 || st.ship.mode === 'flying') {
          const speedColor =
            heatMult >= 4 ? '#ff2e93' : heatMult >= 3 ? '#ffd166' : 'rgba(0, 245, 255, 0.85)';
          const count = heatMult >= 3 ? 10 : 6;
          ctx.save();
          ctx.strokeStyle = speedColor;
          ctx.lineWidth = heatMult >= 3 ? 1.5 : 1.0;
          ctx.globalAlpha = heatMult >= 2 ? 0.14 + (heatMult - 2) * 0.06 : 0.08;
          for (let i = 0; i < count; i += 1) {
            const sideX = i % 2 === 0 ? 12 + (i * 9) % 34 : C.WIDTH - 12 - (i * 9) % 34;
            const span = 38 + (i % 3) * 18;
            const sy = ((st.timeElapsed * (380 + heatMult * 120) + i * 137) % (viewH + span)) - span;
            ctx.beginPath();
            ctx.moveTo(sideX, sy);
            ctx.lineTo(sideX, sy + span);
            ctx.stroke();
          }
          ctx.restore();
        }

        if (st.ship.slowmoTimer > 0) {
          ctx.fillStyle = 'rgba(139, 92, 246, 0.09)';
          ctx.fillRect(-offset, 0, sceneWidth, viewH);
        }

        if (st.tutorialActive && st.hintAlpha > 0 && st.score === 0) {
          const pulse = 0.55 + 0.45 * Math.sin(st.timeElapsed * 4);
          ctx.save();
          ctx.globalAlpha = st.hintAlpha * pulse;
          ctx.font = `600 ${compactLandscape ? 13 / scale : 13}px "Segoe UI", system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#d7e6ff';
          ctx.fillText(st.launchHintLabel || 'TAP ANYWHERE TO LAUNCH', C.WIDTH * 0.5, viewH - 74);
          ctx.restore();
        }

        if (st.sectorBannerTimer > 0) {
          const alpha = Math.min(1, st.sectorBannerTimer * 1.4);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.font = `700 ${compactLandscape ? 11 / scale : 11}px "Segoe UI", system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.COLORS.cyan;
          ctx.fillText(st.sectorBanner, C.WIDTH * 0.5, 114);
          ctx.restore();
        }
      }

      if (st.phase === 'warning') {
        ctx.save();
        ctx.font = `800 ${compactLandscape ? 16 / scale : 16}px "Segoe UI", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ff6b8b';
        ctx.shadowColor = '#ff2e93';
        ctx.shadowBlur = 3;
        ctx.fillText(st.deathReason || 'Missed the orbit', C.WIDTH * 0.5, viewH * 0.48);
        ctx.restore();
      }

      if (st.flashAlpha > 0) {
        ctx.save();
        ctx.globalAlpha = st.flashAlpha;
        ctx.fillStyle = st.flashColor || '#00f5ff';
        ctx.fillRect(-offset, 0, sceneWidth, viewH);
        ctx.restore();
      }

      ctx.restore(); // end DPR scale
    }

    function drawPlanet(p, isCurrent, isNext, t, compactLandscape) {
      const pal = p.palette;

      // Capture zone ring (highlighted for next planet)
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.captureRadius, 0, Math.PI * 2);
      if (isNext) {
        const pulse = 0.86 + 0.08 * Math.sin(t * 4.2);
        ctx.strokeStyle = `rgba(103, 247, 255, ${pulse})`;
        ctx.setLineDash([8, 6]);
        ctx.lineCap = 'round';
        ctx.lineWidth = 2.8;
        ctx.stroke();
        ctx.fillStyle = 'rgba(0, 245, 255, 0.045)';
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(148, 163, 200, 0.12)';
        ctx.setLineDash([4, 8]);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();

      // Orbit path ring (shows unstable amber/red warning when decaying)
      ctx.save();
      let displayOrbitR = p.orbitRadius;
      let orbitColor = isCurrent ? 'rgba(0, 245, 255, 0.35)' : 'rgba(255, 255, 255, 0.09)';
      if (p.unstable) {
        if (isCurrent && p.decayTimer > 2.0) {
          const frac = Math.min(1, (p.decayTimer - 2.0) / (p.decayDuration - 2.0));
          displayOrbitR = p.orbitRadius - (p.orbitRadius - p.radius - 3) * frac;
          orbitColor = frac > 0.55 ? 'rgba(255, 77, 109, 0.78)' : 'rgba(255, 209, 102, 0.65)';
        } else {
          orbitColor = 'rgba(255, 209, 102, 0.4)';
        }
        ctx.setLineDash([4, 4]);
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, displayOrbitR, 0, Math.PI * 2);
      ctx.strokeStyle = orbitColor;
      ctx.lineWidth = isCurrent ? 1.7 : 1;
      ctx.stroke();
      ctx.restore();

      // Wormhole vortex rings
      if (p.isWormhole) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(t * 2.4);
        ctx.strokeStyle = '#c77dff';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, p.radius + 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.rotate(-t * 4.4);
        ctx.strokeStyle = '#00f5ff';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius + 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Outer atmospheric glow
      const glow = ctx.createRadialGradient(p.x, p.y, p.radius * 0.5, p.x, p.y, p.radius * 2.1);
      glow.addColorStop(0, pal.glow);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Planet sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(
        p.x - p.radius * 0.35,
        p.y - p.radius * 0.35,
        p.radius * 0.15,
        p.x,
        p.y,
        p.radius
      );
      grad.addColorStop(0, pal.rim);
      grad.addColorStop(0.6, pal.core);
      grad.addColorStop(1, '#090a1a');
      ctx.fillStyle = grad;
      ctx.fill();

      // Clip interior stripes / craters by planet style
      ctx.clip();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.spinAngle);
      const style = p.style || 0;
      if (p.isBoss) {
        // High-tech Dreadnought / Boss Core cyber-lattice
        ctx.fillStyle = 'rgba(255, 51, 102, 0.22)';
        ctx.fillRect(-p.radius, -p.radius * 0.2, p.radius * 2, p.radius * 0.4);
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let gx = -p.radius; gx <= p.radius; gx += 12) {
          ctx.moveTo(gx, -p.radius);
          ctx.lineTo(gx, p.radius);
        }
        for (let gy = -p.radius; gy <= p.radius; gy += 12) {
          ctx.moveTo(-p.radius, gy);
          ctx.lineTo(p.radius, gy);
        }
        ctx.stroke();
        ctx.fillStyle = '#ff2e93';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (style === 0) {
        // Curved cloud belts follow the sphere's silhouette.
        for (let belt = -3; belt <= 3; belt++) {
          const y = belt * p.radius * .28;
          ctx.beginPath();
          ctx.moveTo(-p.radius, y);
          ctx.bezierCurveTo(-p.radius * .4, y + 6, p.radius * .3, y + 7, p.radius, y - 2);
          ctx.strokeStyle = belt % 2 ? 'rgba(255,245,215,.27)' : 'rgba(12,15,35,.36)';
          ctx.lineWidth = p.radius * (belt % 2 ? .11 : .07);
          ctx.stroke();
        }
      } else if (style === 1) {
        // Crater terrain with specular rims & cast shadows
        ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
        ctx.beginPath();
        ctx.arc(p.radius * 0.28, -p.radius * 0.14, p.radius * 0.24, 0, Math.PI * 2);
        ctx.arc(-p.radius * 0.26, p.radius * 0.25, p.radius * 0.18, 0, Math.PI * 2);
        ctx.arc(-p.radius * 0.1, -p.radius * 0.45, p.radius * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else if (style === 2) {
        // Volcanic magma veins
        ctx.strokeStyle = pal.rim;
        ctx.lineWidth = 2.2;
        ctx.shadowColor = pal.rim;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(-p.radius, 0);
        ctx.lineTo(-p.radius * 0.2, p.radius * 0.22);
        ctx.lineTo(p.radius * 0.3, -p.radius * 0.18);
        ctx.lineTo(p.radius, 0.1);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -p.radius);
        ctx.lineTo(p.radius * 0.15, 0);
        ctx.lineTo(-p.radius * 0.18, p.radius);
        ctx.stroke();
      } else {
        // Continental landmasses & polar caps
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.beginPath();
        ctx.arc(0, -p.radius * 0.65, p.radius * 0.42, 0, Math.PI * 2);
        ctx.arc(0, p.radius * 0.72, p.radius * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(p.radius * 0.15, 0, p.radius * 0.4, p.radius * 0.28, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Planet rim stroke
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.strokeStyle = pal.rim;
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.7;
      ctx.stroke();
      ctx.restore();

      // Optional tilted ring
      if (p.hasRing) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.ringTilt);
        ctx.strokeStyle = pal.ring;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * 1.55, p.radius * 0.38, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Optional defense sentry moon
      if (p.sentry) {
        const sx = p.x + Math.cos(p.sentry.angle) * p.sentry.radius;
        const sy = p.y + Math.sin(p.sentry.angle) * p.sentry.radius;
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.sentry.radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 77, 109, 0.22)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.shadowColor = '#ff2e93';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#ff4d6d';
        ctx.beginPath();
        ctx.arc(sx, sy, p.sentry.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd6e0';
        ctx.beginPath();
        ctx.arc(sx - 2, sy - 2, p.sentry.size * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Rotating Boss Force-Field Arcs
      if (p.isBoss && !p.bossCracked) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.bossShieldAngle || 0);
        const shieldR = p.radius + 13;
        ctx.shadowColor = '#ff2e93';
        ctx.shadowBlur = 12;
        ctx.strokeStyle = '#ff3366';
        ctx.lineWidth = 3.4;
        for (let s = 0; s < 3; s += 1) {
          const startA = s * ((Math.PI * 2) / 3) + 0.28;
          const endA = startA + 1.48;
          ctx.beginPath();
          ctx.arc(0, 0, shieldR, startA, endA);
          ctx.stroke();
        }
        ctx.restore();

        if (isNext) {
          ctx.save();
          const flash = 0.72 + 0.28 * Math.sin(t * 7);
          ctx.globalAlpha = flash;
          ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ff4d6d';
          ctx.shadowColor = '#ff2e93';
          ctx.shadowBlur = 10;
          ctx.translate(p.x, p.y);
          if (compactLandscape) ctx.rotate(-Math.PI / 2);
          ctx.fillText('⚠️ SECTOR BOSS CORE', 0, -p.orbitRadius - 16);
          ctx.restore();
        }
      }
    }

    function drawFlightStreaks(ship, t) {
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(ship.angle);
      ctx.strokeStyle = 'rgba(200, 248, 255, 0.25)';
      ctx.lineWidth = 1.1;
      for (let i = -1; i <= 1; i += 2) {
        const offset = ((t * 120 + (i > 0 ? 12 : 0)) % 24);
        ctx.beginPath();
        ctx.moveTo(-14 - offset, i * 11);
        ctx.lineTo(-26 - offset, i * 11);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawCrystal(c, t) {
      const bob = Math.sin(c.phase) * 3;
      const cy = c.y + bob;
      ctx.save();
      ctx.translate(c.x, cy);

      if (c.kind === 'special') {
        ctx.rotate(t * 1.8);
        const specColor =
          c.powerType === 'hyper'
            ? '#ffd166'
            : c.powerType === 'emp'
              ? '#00f5ff'
              : c.powerType === 'magnet'
                ? '#ffd166'
                : c.powerType === 'slowmo'
                  ? '#c084fc'
                  : '#38bdf8';
        ctx.strokeStyle = specColor;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius + 5.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      let color = c.kind === 'rare' ? '#ffd166' : '#00f5ff';
      let inner = c.kind === 'rare' ? '#fff3b0' : '#c8fcff';
      if (c.kind === 'special') {
        if (c.powerType === 'hyper') {
          color = '#ffd166';
          inner = '#ffffff';
        } else if (c.powerType === 'emp') {
          color = '#00f5ff';
          inner = '#e0f2fe';
        } else if (c.powerType === 'magnet') {
          color = '#ffd166';
          inner = '#fef08a';
        } else if (c.powerType === 'slowmo') {
          color = '#c084fc';
          inner = '#f3e8ff';
        } else {
          color = '#38bdf8';
          inner = '#ffffff';
        }
      }

      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -c.radius);
      ctx.lineTo(c.radius * 0.72, 0);
      ctx.lineTo(0, c.radius);
      ctx.lineTo(-c.radius * 0.72, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.moveTo(0, -c.radius * 0.5);
      ctx.lineTo(c.radius * 0.32, 0);
      ctx.lineTo(0, c.radius * 0.5);
      ctx.lineTo(-c.radius * 0.32, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawAsteroid(a) {
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.rot);
      ctx.shadowColor = '#ff4d6d';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#2d1e3e';
      ctx.strokeStyle = '#ff6b8b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      a.vertices.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function drawLaserGate(g, t) {
      const charging = g.phase >= 1.5 && g.phase < 2.4;
      const active = g.phase >= 2.4;

      ctx.save();
      if (active) {
        ctx.shadowColor = '#ff2e93';
        ctx.shadowBlur = 14;
        ctx.strokeStyle = '#ff2e93';
        ctx.lineWidth = 4 + Math.sin(t * 40) * 0.8;
        ctx.beginPath();
        ctx.moveTo(g.ax, g.ay);
        ctx.lineTo(g.bx, g.by);
        ctx.stroke();

        ctx.strokeStyle = '#ffd6eb';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(g.ax, g.ay);
        ctx.lineTo(g.bx, g.by);
        ctx.stroke();
      } else if (charging) {
        ctx.strokeStyle = 'rgba(255, 209, 102, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(g.ax, g.ay);
        ctx.lineTo(g.bx, g.by);
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(147, 164, 204, 0.16)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 7]);
        ctx.beginPath();
        ctx.moveTo(g.ax, g.ay);
        ctx.lineTo(g.bx, g.by);
        ctx.stroke();
      }

      // Emitter nodes
      ctx.setLineDash([]);
      ctx.fillStyle = active ? '#ff2e93' : charging ? '#ffd166' : '#8b5cf6';
      for (const [ex, ey] of [[g.ax, g.ay], [g.bx, g.by]]) {
        ctx.beginPath();
        ctx.arc(ex, ey, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawBlackHole(bh, t) {
      ctx.save();
      ctx.translate(bh.x, bh.y);

      // Gravity influence halo
      const grad = ctx.createRadialGradient(0, 0, bh.eventRadius, 0, 0, bh.gravityRadius);
      grad.addColorStop(0, 'rgba(139, 92, 246, 0.36)');
      grad.addColorStop(0.55, 'rgba(139, 92, 246, 0.12)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, bh.gravityRadius, 0, Math.PI * 2);
      ctx.fill();

      // Swirling accretion arcs
      ctx.rotate(bh.phase);
      for (let i = 0; i < 3; i += 1) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(199, 125, 255, 0.6)' : 'rgba(255, 46, 147, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, bh.eventRadius + 10 + i * 7, 0.1, Math.PI * 0.95);
        ctx.stroke();
      }

      // Event horizon core
      ctx.fillStyle = '#030308';
      ctx.shadowColor = '#9d4edd';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, 0, bh.eventRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e0aaff';
      ctx.lineWidth = 1.5 + 0.4 * Math.sin(t * 6);
      ctx.stroke();

      ctx.restore();
    }

    function drawShipTrail(ship, shipDef, skinDef, timeSec, bullseyeStreak) {
      if (ship.trail.length < 2) return;
      const skin = skinDef || { mode: 'ship' };
      ctx.save();
      for (let i = 1; i < ship.trail.length; i += 1) {
        const p0 = ship.trail[i - 1];
        const p1 = ship.trail[i];
        const frac = i / ship.trail.length;
        if (skin.mode === 'comet' || skin.mode === 'binary' || skin.mode === 'eclipse') {
          // Draw in the segment's local coordinates so the pattern follows curved orbits.
          const dx = p1.x - p0.x;
          const dy = p1.y - p0.y;
          const length = Math.hypot(dx, dy);
          ctx.save();
          ctx.translate(p0.x, p0.y);
          ctx.rotate(Math.atan2(dy, dx));
          ctx.globalAlpha = 0.15 + frac * 0.72;
          ctx.lineWidth = 1 + frac * 1.6;
          ctx.lineCap = 'round';
          const stroke = (color, start, end) => {
            ctx.beginPath();
            ctx.strokeStyle = color;
            ctx.moveTo(0, start);
            ctx.lineTo(length, end);
            ctx.stroke();
          };
          if (skin.mode === 'binary') {
            const phase = i * 0.45 - timeSec * 3;
            const a = 4 * Math.sin(phase - 0.45);
            const b = 4 * Math.sin(phase);
            stroke(skin.color, a, b);
            stroke(skin.glow, -a, -b);
          } else {
            stroke(skin.color, 0, 0);
            if (skin.mode === 'comet' && bullseyeStreak > 0) {
              const spread = 1 + 6 * (1 - frac);
              stroke(skin.glow, spread, spread);
              stroke(skin.glow, -spread, -spread);
            }
            if (skin.mode === 'eclipse' && i % 4 === 0) {
              ctx.beginPath();
              ctx.strokeStyle = skin.glow;
              ctx.ellipse(length, 0, 2, 3 + frac * 3, 0, 0, 2 * Math.PI);
              ctx.stroke();
            }
          }
          ctx.restore();
          continue;
        }
        let strokeColor = shipDef.trail;
        if (skin.mode === 'solid') {
          strokeColor = i % 2 === 0 && skin.glow ? skin.glow : skin.color;
        } else if (skin.mode === 'rainbow') {
          const hue = ((i * 22 - (timeSec || 0) * 260) % 360 + 360) % 360;
          strokeColor = `hsl(${hue}, 95%, 64%)`;
        } else if (skin.mode === 'aurora') {
          const blend = 0.5 + 0.5 * Math.sin(i * 0.45 - (timeSec || 0) * 6);
          strokeColor = blend > 0.5 ? '#34f5c5' : '#c77dff';
        } else if (skin.mode === 'void') {
          strokeColor = i % 2 === 0 ? '#8b5cf6' : '#00f5ff';
        } else if (skin.mode === 'starlight') {
          strokeColor = i % 3 === 0 ? '#ffffff' : skin.color || '#ffd166';
        } else if (skin.mode === 'frost') {
          strokeColor = i % 3 === 0 ? '#e0f2fe' : '#38bdf8';
        } else if (skin.mode === 'synth') {
          strokeColor = Math.floor((i + (timeSec || 0) * 10) / 2) % 2 === 0 ? '#ff2e93' : '#00f5ff';
        } else if (skin.mode === 'lightning') {
          strokeColor = i % 2 === 0 ? '#fde047' : '#00f5ff';
        } else if (skin.mode === 'ember') {
          strokeColor = i % 3 === 0 ? '#ffd166' : i % 2 === 0 ? '#ff6b35' : '#ff4d6d';
        }
        ctx.strokeStyle = strokeColor;
        ctx.globalAlpha = frac * 0.65;
        ctx.lineWidth = frac * (skin.mode === 'lightning' ? 3.8 : 4.8);
        ctx.lineCap = 'round';
        ctx.beginPath();
        const jx = skin.mode === 'lightning' ? Math.sin(i * 7 + (timeSec || 0) * 40) * 2.5 * frac : 0;
        const jy = skin.mode === 'lightning' ? Math.cos(i * 5 + (timeSec || 0) * 40) * 2.5 * frac : 0;
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x + jx, p1.y + jy);
        ctx.stroke();

        if ((skin.mode === 'starlight' || skin.mode === 'frost' || skin.mode === 'ember') && i % 3 === 0) {
          ctx.fillStyle = skin.mode === 'frost' ? '#e0f2fe' : skin.mode === 'ember' ? '#ffd166' : '#ffffff';
          ctx.globalAlpha = frac * 0.78;
          ctx.beginPath();
          ctx.arc(p1.x, p1.y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    function drawShip(ship, shipDef, t) {
      ctx.save();
      ctx.translate(ship.x, ship.y);

      // Magnet aura (inward golden gravity pulse)
      if (ship.magnetTimer > 0) {
        ctx.save();
        const wave = ((t * 1.8) % 1);
        const magR = 30 - wave * 14;
        ctx.strokeStyle = '#ffd166';
        ctx.globalAlpha = (1 - wave) * 0.55;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, magR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Shield aura (rotating segmented energy ring + glow)
      if (ship.shieldTimer > 0) {
        ctx.save();
        ctx.strokeStyle = '#00f5ff';
        ctx.fillStyle = 'rgba(0, 245, 255, 0.14)';
        ctx.lineWidth = 1.8;
        const sr = 18 + Math.sin(t * 8) * 1.1;
        ctx.beginPath();
        ctx.arc(0, 0, sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.rotate(t * 2.6);
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.85)';
        ctx.lineWidth = 2.0;
        for (let i = 0; i < 3; i += 1) {
          const a0 = i * ((Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.arc(0, 0, sr + 3.5, a0, a0 + 0.85);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Hyper Overdrive aura (golden blazing corona)
      if (ship.hyperTimer > 0) {
        ctx.save();
        ctx.strokeStyle = '#ffd166';
        ctx.fillStyle = 'rgba(255, 209, 102, 0.22)';
        ctx.shadowColor = '#ffd166';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 2.2;
        const hr = 20 + Math.sin(t * 14) * 2;
        ctx.beginPath();
        ctx.arc(0, 0, hr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      if (ship.invulnTimer > 0 && Math.floor(t * 16) % 2 === 0) {
        ctx.globalAlpha = 0.55;
      }

      ctx.rotate(ship.angle);

      // Thruster flame (deterministic flicker)
      const pulse = 0.5 + 0.5 * Math.sin(t * 52);
      const isHyper = ship.hyperTimer > 0;
      const flameLen = (isHyper ? 24 : ship.mode === 'flying' ? 14 : 8) + pulse * (isHyper ? 7.5 : 4.5);
      ctx.fillStyle = isHyper ? '#ffd166' : shipDef.secondary;
      ctx.beginPath();
      ctx.moveTo(-7, -3.5);
      ctx.lineTo(-7 - flameLen, 0);
      ctx.lineTo(-7, 3.5);
      ctx.closePath();
      ctx.fill();

      // Hull geometry by ship shape
      ctx.shadowColor = shipDef.primary;
      ctx.shadowBlur = 12;
      ctx.fillStyle = shipDef.primary;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.1;

      ctx.beginPath();
      if (shipDef.shape === 'viper') {
        ctx.moveTo(13, 0);
        ctx.lineTo(-5, -10);
        ctx.lineTo(-9, -4);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-9, 4);
        ctx.lineTo(-5, 10);
      } else if (shipDef.shape === 'phantom') {
        ctx.moveTo(14, 0);
        ctx.lineTo(-2, -9);
        ctx.lineTo(-10, -10);
        ctx.lineTo(-6, 0);
        ctx.lineTo(-10, 10);
        ctx.lineTo(-2, 9);
      } else if (shipDef.shape === 'aether') {
        ctx.moveTo(14, 0);
        ctx.lineTo(3, -7);
        ctx.lineTo(-7, -11);
        ctx.lineTo(-10, -4);
        ctx.lineTo(-10, 4);
        ctx.lineTo(-7, 11);
        ctx.lineTo(3, 7);
      } else if (shipDef.shape === 'razor') {
        ctx.moveTo(15, 0);
        ctx.lineTo(-1, -6);
        ctx.lineTo(-10, -12);
        ctx.lineTo(-6, -3);
        ctx.lineTo(-11, 0);
        ctx.lineTo(-6, 3);
        ctx.lineTo(-10, 12);
        ctx.lineTo(-1, 6);
      } else if (shipDef.shape === 'nova') {
        ctx.moveTo(15, 0);
        ctx.lineTo(4, -5);
        ctx.lineTo(-2, -11);
        ctx.lineTo(-9, -7);
        ctx.lineTo(-6, 0);
        ctx.lineTo(-9, 7);
        ctx.lineTo(-2, 11);
        ctx.lineTo(4, 5);
      } else if (shipDef.shape === 'eclipse') {
        ctx.moveTo(14, 0);
        ctx.lineTo(5, -8);
        ctx.lineTo(-4, -11);
        ctx.lineTo(-11, -7);
        ctx.lineTo(-8, 0);
        ctx.lineTo(-11, 7);
        ctx.lineTo(-4, 11);
        ctx.lineTo(5, 8);
      } else if (shipDef.shape === 'omega') {
        ctx.moveTo(16, 0);
        ctx.lineTo(6, -5);
        ctx.lineTo(0, -12);
        ctx.lineTo(-9, -9);
        ctx.lineTo(-7, -3);
        ctx.lineTo(-12, 0);
        ctx.lineTo(-7, 3);
        ctx.lineTo(-9, 9);
        ctx.lineTo(0, 12);
        ctx.lineTo(6, 5);
      } else if (shipDef.shape === 'hyperion') {
        ctx.moveTo(16, 0);
        ctx.lineTo(7, -6);
        ctx.lineTo(2, -13);
        ctx.lineTo(-6, -9);
        ctx.lineTo(-11, -12);
        ctx.lineTo(-8, 0);
        ctx.lineTo(-11, 12);
        ctx.lineTo(-6, 9);
        ctx.lineTo(2, 13);
        ctx.lineTo(7, 6);
      } else {
        // dart
        ctx.moveTo(13, 0);
        ctx.lineTo(-8, -8);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-8, 8);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cockpit highlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(2, 0, 3.5, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    return { render };
  }

  global.OrbitHeist = global.OrbitHeist || {};
  global.OrbitHeist.Renderer = { createRenderer };
})(window);

