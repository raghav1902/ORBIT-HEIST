(function (global) {
  'use strict';

  const Config = global.OrbitHeist.Config;
  const I18n = global.OrbitHeist.I18n;

  function createUIController(deps) {
    const { storage, saveStateRef, audio, engine, crazyGames, y8, platform } = deps;

    const els = {
      // Screens
      mainMenu: document.getElementById('screen-menu'),
      hud: document.getElementById('screen-hud'),
      pauseModal: document.getElementById('modal-pause'),
      gameoverModal: document.getElementById('modal-gameover'),
      levelclearModal: document.getElementById('modal-levelclear'),
      levelsModal: document.getElementById('modal-levels'),
      hangarModal: document.getElementById('modal-hangar'),
      shopModal: document.getElementById('modal-shop'),
      missionsModal: document.getElementById('modal-missions'),
      pilotModal: document.getElementById('modal-pilot'),
      ranksModal: document.getElementById('modal-ranks'),
      pilotNameModal: document.getElementById('modal-pilot-name'),
      reviewModal: document.getElementById('modal-review'),
      settingsModal: document.getElementById('modal-settings'),
      privacyModal: document.getElementById('modal-privacy'),
      guideModal: document.getElementById('modal-guide'),
      practiceModal: document.getElementById('modal-practice'),
      adModal: document.getElementById('modal-ad'),

      // Menu values
      toastBanner: document.getElementById('toast-banner'),
      menuPilotName: document.getElementById('menu-pilot-name'),
      menuLoadoutShip: document.getElementById('menu-loadout-ship'),
      menuLoadoutSkin: document.getElementById('menu-loadout-skin'),
      menuLoadoutTheme: document.getElementById('menu-loadout-theme'),
      endlessDiffRow: document.getElementById('endless-diff-row'),
      menuLevelStars: document.getElementById('menu-level-stars'),
      menuLevelBar: document.getElementById('menu-level-bar'),
      menuBest: document.getElementById('menu-best-score'),
      menuCrystals: document.getElementById('menu-crystals'),
      menuMissionBadge: document.getElementById('mission-badge'),

      // HUD values
      hudScore: document.getElementById('hud-score'),
      hudCrystals: document.getElementById('hud-crystals'),
      hudPowerups: document.getElementById('hud-powerups'),
      hudHeatMult: document.getElementById('hud-heat-mult'),
      hudHeatBar: document.getElementById('hud-heat-bar'),
      hudBlitzTimer: document.getElementById('hud-blitz-timer'),
      hudLevelGoal: document.getElementById('hud-level-goal'),
      hudLevelProgressWrap: document.getElementById('hud-level-progress-wrap'),
      hudLevelBar: document.getElementById('hud-level-bar'),

      // Level Clear values
      lcLevelName: document.getElementById('lc-level-name'),
      lcStars: document.getElementById('lc-stars'),
      lcUnlockReward: document.getElementById('lc-unlock-reward'),
      lcScore: document.getElementById('lc-score'),
      lcCrystals: document.getElementById('lc-crystals'),
      lcReward: document.getElementById('lc-reward'),
      btnNextLevel: document.getElementById('btn-next-level'),

      // Levels values
      levelsList: document.getElementById('levels-list'),
      levelsStarsTotal: document.getElementById('levels-stars-total'),
      levelsStarBar: document.getElementById('levels-star-bar'),
      levelsDiffTabs: document.getElementById('levels-diff-tabs'),

      // Game Over values
      goReason: document.getElementById('go-reason'),
      goScore: document.getElementById('go-score'),
      goBest: document.getElementById('go-best'),
      goCrystals: document.getElementById('go-crystals'),
      goNewBest: document.getElementById('go-new-best'),
      goHighlights: document.getElementById('go-highlights'),
      goUnlockLabel: document.getElementById('go-unlock-label'),
      goUnlockCount: document.getElementById('go-unlock-count'),
      goUnlockBar: document.getElementById('go-unlock-bar'),
      btnRevive: document.getElementById('btn-revive'),
      btnDoubleCrystals: document.getElementById('btn-double-crystals'),

      // Lists & toggles
      hangarList: document.getElementById('hangar-list'),
      hangarSkinsList: document.getElementById('hangar-skins-list'),
      hangarThemesList: document.getElementById('hangar-themes-list'),
      tabHangarShips: document.getElementById('tab-hangar-ships'),
      tabHangarSkins: document.getElementById('tab-hangar-skins'),
      tabHangarThemes: document.getElementById('tab-hangar-themes'),
      shopList: document.getElementById('shop-list'),
      shopSkinsList: document.getElementById('shop-skins-list'),
      shopThemesList: document.getElementById('shop-themes-list'),
      shopUpgradesList: document.getElementById('shop-upgrades-list'),
      tabShopShips: document.getElementById('tab-shop-ships'),
      tabShopSkins: document.getElementById('tab-shop-skins'),
      tabShopThemes: document.getElementById('tab-shop-themes'),
      tabShopUpgrades: document.getElementById('tab-shop-upgrades'),
      shopCrystals: document.getElementById('shop-crystals'),
      missionsList: document.getElementById('missions-list'),
      streakList: document.getElementById('streak-list'),
      medalsList: document.getElementById('medals-list'),
      ranksList: document.getElementById('ranks-list'),
      ranksSubtitle: document.getElementById('ranks-subtitle'),
      tabRewDaily: document.getElementById('tab-rew-daily'),
      tabRewStreak: document.getElementById('tab-rew-streak'),
      tabRewMedals: document.getElementById('tab-rew-medals'),
      pilotAvatarBox: document.getElementById('pilot-avatar-box'),
      btnPilot: document.getElementById('btn-pilot'),
      pilotCallsignDisplay: document.getElementById('pilot-callsign-display'),
      pilotRankDisplay: document.getElementById('pilot-rank-display'),
      pilotModeBadge: document.getElementById('pilot-mode-badge'),
      pilotStatBest: document.getElementById('pilot-stat-best'),
      pilotStatRuns: document.getElementById('pilot-stat-runs'),
      pilotStatStars: document.getElementById('pilot-stat-stars'),
      pilotStatCrystals: document.getElementById('pilot-stat-crystals'),
      pilotAuthSection: document.getElementById('pilot-auth-section'),
      pilotSignedInPanel: document.getElementById('pilot-signedin-panel'),
      pilotActiveName: document.getElementById('pilot-active-name'),
      btnPilotSwitchToggle: document.getElementById('btn-pilot-switch-toggle'),
      pilotAuthFormCard: document.getElementById('pilot-auth-form-card'),
      tabAuthSignIn: document.getElementById('tab-auth-signin'),
      tabAuthSignUp: document.getElementById('tab-auth-signup'),
      pilotAuthHint: document.getElementById('pilot-auth-hint'),
      inputPilotCallsign: document.getElementById('input-pilot-callsign'),
      inputPilotPin: document.getElementById('input-pilot-pin'),
      inputPilotPinConfirm: document.getElementById('input-pilot-pin-confirm'),
      pilotPinConfirmWrap: document.getElementById('pilot-pin-confirm-wrap'),
      btnTogglePin: document.getElementById('btn-toggle-pin'),
      btnPilotLogin: document.getElementById('btn-pilot-login'),
      btnPilotLogout: document.getElementById('btn-pilot-logout'),
      pilotAuthMsg: document.getElementById('pilot-auth-msg'),
      pilotSavedWrap: document.getElementById('pilot-saved-wrap'),
      pilotSavedAccounts: document.getElementById('pilot-saved-accounts'),
      btnExportSave: document.getElementById('btn-export-save'),
      btnImportSave: document.getElementById('btn-import-save'),
      inputImportSave: document.getElementById('input-import-save'),
      toggleSound: document.getElementById('toggle-sound'),
      rangeSfxVol: document.getElementById('range-sfx-vol'),
      valSfxVol: document.getElementById('val-sfx-vol'),
      toggleMusic: document.getElementById('toggle-music'),
      rangeMusicVol: document.getElementById('range-music-vol'),
      valMusicVol: document.getElementById('val-music-vol'),
      toggleVibration: document.getElementById('toggle-vibration'),
      labelSoundFx: document.getElementById('label-sound-fx'),
      labelSfxVol: document.getElementById('label-sfx-vol'),
      labelMusicToggle: document.getElementById('label-music-toggle'),
      labelMusicVol: document.getElementById('label-music-vol'),
      labelVibration: document.getElementById('label-vibration'),
      inputCustomMusic: document.getElementById('input-custom-music'),
      btnClearMusic: document.getElementById('btn-clear-music'),
      togglePauseSound: document.getElementById('btn-pause-sound'),
      btnResetSave: document.getElementById('btn-reset-save'),
      adCountdown: document.getElementById('ad-countdown'),
      adBar: document.getElementById('ad-progress-bar'),
    };

    let resetConfirmArmed = false;
    let adTimerId = null;
    let rewardPending = false;
    let reviveReady = false;
    let retryPending = false;
    let navigationId = 0;
    let lastPowerupsHtml = '';
    let lastScoreText = '';
    let lastCrystalsText = '';
    let lastGoalText = '';
    let gameOverOpenedAt = 0;
    let activeLevelId = null;
    let activeDiffFilter = 'ALL';
    let authMode = 'signin';
    let switchFormOpen = false;
    let toastTimerId = null;
    let shareResetTimerId = null;
    let shareInFlight = false;
    let remoteLeaderboardEntries = [];
    let leaderboardSynced = false;

    function resolveLeaderboardEndpoint() {
      const configured = (Config.CONFIG && Config.CONFIG.CLOUD_LEADERBOARD_URL) || '';
      if (configured && /^https?:\/\//i.test(configured)) return configured;
      if (typeof location !== 'undefined' && location.protocol === 'http:') {
        const host = location.hostname || '';
        if (
          host === 'localhost' ||
          host === '127.0.0.1' ||
          /^192\.168\./.test(host) ||
          /^10\./.test(host) ||
          /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
        ) {
          return '/api/leaderboard';
        }
      }
      return '';
    }

    function parseRemoteEntries(raw) {
      if (!raw) return [];
      if (Array.isArray(raw)) return raw;
      if (Array.isArray(raw.entries)) return raw.entries;
      if (typeof raw === 'object') {
        return Object.entries(raw)
          .filter(([, v]) => v && typeof v === 'object')
          .map(([k, v]) => ({ callsign: v.callsign || k, ...v }));
      }
      return [];
    }

    async function syncRemoteLeaderboard(opts) {
      const endpoint = resolveLeaderboardEndpoint();
      if (!endpoint || typeof fetch !== 'function') return false;
      const shouldSubmit = Boolean(opts && opts.submit);
      const s = saveStateRef.current;
      const callsign = ((s.pilot && s.pilot.callsign) || 'ACE-01').toUpperCase();
      const canSubmit = Boolean(
        shouldSubmit &&
        callsign.length >= 2 &&
        ((s.pilot && s.pilot.nameConfirmed) || (s.bestScore || 0) > 0)
      );

      try {
        if (canSubmit) {
          const payload = {
            callsign,
            bestScore: s.bestScore || 0,
            stars: storage.getTotalLevelStars(s),
            rank: storage.getPilotRank(s),
            updatedAt: Date.now(),
          };
          const isFirebase = /\.json(\?.*)?$/i.test(endpoint);
          const submitUrl = isFirebase
            ? endpoint.replace(/\.json(\?.*)?$/i, `/${encodeURIComponent(callsign)}.json$1`)
            : endpoint;
          const res = await fetch(submitUrl, {
            method: isFirebase ? 'PATCH' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (res.ok && !isFirebase) {
            const json = await res.json().catch(() => null);
            const entries = parseRemoteEntries(json);
            if (entries.length) {
              remoteLeaderboardEntries = entries;
              leaderboardSynced = true;
              renderRanks();
              return true;
            }
          }
        }

        const listRes = await fetch(endpoint, { method: 'GET' });
        if (!listRes.ok) return false;
        const json = await listRes.json().catch(() => null);
        remoteLeaderboardEntries = parseRemoteEntries(json);
        leaderboardSynced = true;
        renderRanks();
        return true;
      } catch (_) {
        return false;
      }
    }

    function showToast(msg) {
      if (!els.toastBanner) return;
      clearTimeout(toastTimerId);
      els.toastBanner.textContent = msg;
      els.toastBanner.classList.remove('hidden');
      toastTimerId = setTimeout(() => {
        els.toastBanner.classList.add('hidden');
      }, 2800);
    }

    function copyTextSync(text) {
      if (typeof document === 'undefined' || !document.body) return false;
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      const sel = typeof global.getSelection === 'function' ? global.getSelection() : null;
      const prevRange = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
      try {
        ta.focus({ preventScroll: true });
      } catch (_) {
        ta.focus();
      }
      ta.select();
      ta.setSelectionRange(0, text.length);
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (_) {
        ok = false;
      }
      document.body.removeChild(ta);
      if (sel && prevRange) {
        try {
          sel.removeAllRanges();
          sel.addRange(prevRange);
        } catch (_) {}
      }
      return ok;
    }

    async function copyText(text) {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function' &&
        global.isSecureContext !== false
      ) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch (_) {}
      }
      return copyTextSync(text);
    }

    function resolveShareUrl() {
      if (platform && typeof platform.isNativeAndroid === 'function' && platform.isNativeAndroid()) {
        return 'https://play.google.com/store/apps/details?id=com.orbitheist.game';
      }
      const isY8Build =
        typeof document !== 'undefined' &&
        document.documentElement &&
        document.documentElement.hasAttribute('data-y8-build');
      const fallbackUrl = isY8Build ? 'https://www.y8.com' : 'https://voidpixell.itch.io/orbit-heist';
      if (typeof location === 'undefined') return fallbackUrl;
      try {
        const ref = typeof document !== 'undefined' ? document.referrer : '';
        if (global.top === global.self) {
          if (
            location.protocol === 'https:' &&
            !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)
          ) {
            return location.origin + location.pathname;
          }
          return fallbackUrl;
        }
        if (ref && ref.startsWith('https://')) {
          const refUrl = new URL(ref);
          if (!isY8Build || /(^|\.)y8\.com$|(^|\.)pog\.com$/i.test(refUrl.hostname)) {
            return refUrl.origin + refUrl.pathname;
          }
        }
      } catch (_) {}
      return fallbackUrl;
    }

    function buildScoreSharePayload() {
      const s = saveStateRef.current;
      const score = els.goScore ? els.goScore.textContent || '0' : '0';
      const best = Math.max(Number(s.bestScore) || 0, Number(score) || 0);
      const name = (s.pilot && s.pilot.callsign) || 'ACE-01';
      const url = resolveShareUrl();
      const bestSuffix = best > (Number(score) || 0) ? ` (Best: ${best})` : '';
      const text = `🚀 ${name} scored ${score} in ORBIT HEIST!${bestSuffix} Can you beat my orbit record?`;
      const copyMessage = url ? `${text} Play free: ${url}` : text;
      return { title: 'ORBIT HEIST Score', text, url, copyMessage };
    }

    function showShareFallbackBox(text) {
      const box = document.getElementById('go-share-fallback');
      const input = document.getElementById('input-share-fallback');
      if (!box || !input) return;
      input.value = text;
      box.classList.remove('hidden');
      try {
        input.focus({ preventScroll: true });
      } catch (_) {
        input.focus();
      }
      input.select();
      input.setSelectionRange(0, text.length);
    }

    function createSeededRng(seed) {
      let s = (seed || 1) >>> 0;
      return function rng() {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    }

    function getAllModals() {
      return [
        els.pauseModal,
        els.gameoverModal,
        els.levelclearModal,
        els.levelsModal,
        els.hangarModal,
        els.shopModal,
        els.missionsModal,
        els.pilotModal,
        els.ranksModal,
        els.pilotNameModal,
        els.reviewModal,
        els.settingsModal,
        els.privacyModal,
        els.guideModal,
        els.adModal,
        els.practiceModal,
      ];
    }

    function isAnyModalOpen() {
      return getAllModals().some((m) => !m.classList.contains('hidden'));
    }

    function hideAllModals() {
      getAllModals().forEach((m) => m.classList.add('hidden'));
    }

    function applyLanguage() {
      if (!I18n) return;
      const lang = (saveStateRef.current.settings && saveStateRef.current.settings.language) || 'en';
      const t = (k) => I18n.getText(lang, k);
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const val = t(el.getAttribute('data-i18n'));
        if (val) el.textContent = val;
      });
      if (els.labelSoundFx) els.labelSoundFx.textContent = t('soundFx');
      if (els.labelSfxVol) els.labelSfxVol.textContent = t('sfxVolume');
      if (els.labelMusicToggle) els.labelMusicToggle.textContent = t('musicToggle');
      if (els.labelMusicVol) els.labelMusicVol.textContent = t('musicVolume');
      if (els.labelVibration) els.labelVibration.textContent = t('vibration');
    }

    function showMenu() {
      navigationId++;
      retryPending = rewardPending = reviveReady = false;
      if (crazyGames) crazyGames.gameplayStop();
      hideAllModals();
      els.hud.classList.add('hidden');
      els.mainMenu.classList.remove('hidden');
      audio.setIntensity(1);
      engine.initPreview(
        saveStateRef.current.equippedShip,
        saveStateRef.current.equippedSkin,
        saveStateRef.current.equippedTheme
      );
      applyLanguage();
      refreshMenuStats();
      syncRemoteLeaderboard({ submit: false });
    }

    function refreshMenuStats() {
      const s = saveStateRef.current;
      const totalStars = storage.getTotalLevelStars(s);
      const maxStars = Config.CONFIG.LEVELS.length * 3;
      const shipDef = Config.getShipById(s.equippedShip);
      const skinDef = Config.getSkinById(s.equippedSkin);
      const themeDef = Config.getThemeById(s.equippedTheme);
      const endlessMode = (s.settings && s.settings.endlessMode) || 'arcade';

      els.menuPilotName.textContent = (s.pilot && s.pilot.callsign) || 'ACE-01';
      if (els.btnPilot) {
        els.btnPilot.classList.toggle('signed-in', Boolean(s.pilot && s.pilot.loggedIn));
      }
      document.getElementById('preview-ship').innerHTML = renderShipSvg(shipDef);
      document.getElementById('preview-skin').innerHTML = renderSkinSwatch(skinDef);
      document.getElementById('preview-theme').innerHTML = renderThemeSwatch(themeDef);
      els.menuLoadoutShip.textContent = shipDef.name;
      els.menuLoadoutSkin.textContent = skinDef.name;
      els.menuLoadoutTheme.textContent = themeDef.name;
      els.menuLevelStars.textContent = `${totalStars} / ${maxStars} ★`;
      if (els.menuLevelBar) {
        els.menuLevelBar.style.width = `${Math.round((totalStars / maxStars) * 100)}%`;
      }
      els.menuBest.textContent = s.bestScore;
      els.menuCrystals.textContent = s.crystals;
      els.shopCrystals.textContent = s.crystals;

      const dtPilotCallsign = document.getElementById('dt-pilot-callsign');
      if (dtPilotCallsign) dtPilotCallsign.textContent = (s.pilot && s.pilot.callsign) || 'ACE-01';
      const dtCraftName = document.getElementById('dt-craft-name');
      if (dtCraftName) dtCraftName.textContent = shipDef.name;
      const dtUserCallsign = document.getElementById('dt-user-callsign');
      if (dtUserCallsign) dtUserCallsign.textContent = (s.pilot && s.pilot.callsign) || 'ACE-01';
      const dtUserScore = document.getElementById('dt-user-score');
      if (dtUserScore) dtUserScore.textContent = String(s.bestScore || 0);
      const dtVelocity = document.getElementById('dt-velocity');
      if (dtVelocity) dtVelocity.textContent = `${Math.round(520 * (shipDef.captureBonus || 1))} KM/S`;

      els.endlessDiffRow.querySelectorAll('[data-endless-mode]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.endlessMode === endlessMode);
      });

      const dailyClaimable = s.dailyMissions.items.filter(
        (m) => !m.claimed && m.progress >= m.target
      ).length;
      const loginClaimable = storage.canClaimLoginReward(s) ? 1 : 0;
      const achClaimable = storage.getAchievementStates(s).filter((a) => a.ready).length;
      const totalClaimable = dailyClaimable + loginClaimable + achClaimable;

      if (totalClaimable > 0) {
        els.menuMissionBadge.textContent = totalClaimable;
        els.menuMissionBadge.classList.remove('hidden');
      } else {
        els.menuMissionBadge.classList.add('hidden');
      }
    }

    function startGameplay(levelDef, practice = false) {
      navigationId++;
      retryPending = rewardPending = reviveReady = false;
      audio.unlock();
      audio.playClick();
      audio.syncMusic();
      audio.setIntensity(1);
      hideAllModals();
      els.mainMenu.classList.add('hidden');
      els.hud.classList.remove('hidden');
      activeLevelId = levelDef ? levelDef.id : null;
      const s = saveStateRef.current;
      const lang = (s.settings && s.settings.language) || 'en';
      const modeKey = (s.settings && s.settings.endlessMode) || 'arcade';
      const endlessCfg = Config.CONFIG.ENDLESS_MODES[modeKey] || Config.CONFIG.ENDLESS_MODES.arcade;
      const keyboardHint = window.matchMedia('(pointer: fine)').matches;
      const opts = {
        mode: practice ? 'practice' : levelDef ? 'level' : 'endless',
        levelDef: levelDef || null,
        skinId: s.equippedSkin,
        themeId: s.equippedTheme,
        speedMult: practice ? 1 : levelDef ? levelDef.speedMult : endlessCfg.speedMult,
        crystalMult: levelDef ? 1 : endlessCfg.crystalMult,
        showTutorial: practice || (!s.firstOrbitCaptured && s.bestScore === 0),
        tapNowLabel: keyboardHint ? I18n.getText(lang, 'pressSpace') : I18n.getText(lang, 'tapNow'),
        launchHintLabel: I18n.getText(lang, 'aimRing'),
        nearRingMissLabel: I18n.getText(lang, 'nearRingMiss'),
        wideMissLabel: I18n.getText(lang, 'wideRingMiss'),
        boosters: practice ? {} : { ...activeBoosters },
      };
      // Consume active boosters for crystals
      if (!practice && !levelDef) {
        if (activeBoosters.overdrive && s.crystals >= 15) { s.crystals -= 15; storage.save(s); }
        if (activeBoosters.magnetSurge && s.crystals >= 12) { s.crystals -= 12; storage.save(s); }
        if (activeBoosters.aegisSurge && s.crystals >= 18) { s.crystals -= 18; storage.save(s); }
      }
      if (!practice) {
        activeBoosters.overdrive = false;
        activeBoosters.magnetSurge = false;
        activeBoosters.aegisSurge = false;
        document.querySelectorAll('.booster-chip').forEach((c) => { c.classList.remove('active'); c.setAttribute('aria-pressed', 'false'); });
      }
      const rng = practice ? createSeededRng(7) : levelDef ? createSeededRng(levelDef.seed) : undefined;
      engine.startRun(s.equippedShip, practice ? {} : s.upgrades, rng, opts);
      updateHud(engine.getHudSnapshot());
      if (crazyGames) crazyGames.gameplayStart();
    }

    function startPractice() {
      startGameplay(null, true);
    }

    function finishPractice(message) {
      if (crazyGames) crazyGames.gameplayStop();
      audio.setIntensity(1);
      hideAllModals();
      document.getElementById('practice-feedback').textContent = message;
      els.practiceModal.classList.remove('hidden');
    }

    function retryWithAdCheck() {
      if (rewardPending || retryPending) return;
      if (engine.state.runMode === 'practice') return startPractice();
      retryPending = true;
      const origin = navigationId;
      const levelDef = activeLevelId ? Config.getLevelById(activeLevelId) : null;
      const launchFn = () => { if (origin === navigationId) startGameplay(levelDef); };
      if (y8 && y8.isAvailable()) {
        y8.maybeShowMidgameAd(launchFn);
      } else if (crazyGames) {
        crazyGames.maybeShowMidgameAd(launchFn);
      } else {
        launchFn();
      }
    }

    let lastHeatVal = -1;
    let lastHeatMult = 0;
    const activeBoosters = { overdrive: false, magnetSurge: false, aegisSurge: false };

    function updateHud(snap) {
      const scoreStr = String(snap.score);
      if (scoreStr !== lastScoreText) {
        lastScoreText = scoreStr;
        els.hudScore.textContent = scoreStr;
      }
      const crystalStr = String(snap.runCrystals);
      if (crystalStr !== lastCrystalsText) {
        lastCrystalsText = crystalStr;
        els.hudCrystals.textContent = crystalStr;
      }

      const heat = snap.heat || 0;
      const mult = snap.heatMultiplier || 1;
      if (heat !== lastHeatVal || mult !== lastHeatMult) {
        lastHeatVal = heat;
        lastHeatMult = mult;
        els.hudHeatMult.textContent = `x${mult}`;
        els.hudHeatMult.classList.toggle('hot', mult > 1);
        els.hudHeatBar.style.width = `${heat}%`;
        audio.setIntensity(mult);

        const dtHeatVal = document.getElementById('dt-heat-val');
        if (dtHeatVal) dtHeatVal.textContent = `x${mult}`;
        const dtHeatPct = document.getElementById('dt-heat-pct');
        if (dtHeatPct) dtHeatPct.textContent = `${heat}%`;
        const dtHeatFill = document.getElementById('dt-heat-fill');
        if (dtHeatFill) dtHeatFill.style.width = `${heat}%`;
      }

      const dtUserScore = document.getElementById('dt-user-score');
      if (dtUserScore) dtUserScore.textContent = scoreStr;

      if (snap.timeRemaining !== null && snap.timeRemaining !== undefined) {
        els.hudBlitzTimer.textContent = `⏱ ${snap.timeRemaining.toFixed(1)}s`;
        els.hudBlitzTimer.classList.toggle('urgent', snap.timeRemaining <= 8);
        els.hudBlitzTimer.classList.remove('hidden');
      } else {
        els.hudBlitzTimer.classList.add('hidden');
      }

      const pills = [];
      if (snap.shieldTimer > 0) {
        pills.push(`<span class="power-pill cyan">SHIELD ${snap.shieldTimer.toFixed(1)}s</span>`);
      }
      if (snap.magnetTimer > 0) {
        pills.push(`<span class="power-pill gold">MAGNET ${snap.magnetTimer.toFixed(1)}s</span>`);
      }
      if (snap.slowmoTimer > 0) {
        pills.push(`<span class="power-pill violet">SLOW-MO ${snap.slowmoTimer.toFixed(1)}s</span>`);
      }
      if (snap.hyperTimer > 0) {
        pills.push(`<span class="power-pill gold">HYPER ${snap.hyperTimer.toFixed(1)}s</span>`);
      }
      const html = pills.join('');
      if (html !== lastPowerupsHtml) {
        lastPowerupsHtml = html;
        els.hudPowerups.innerHTML = html;
      }

      let goalText = '';
      let goalPct = 0;
      if (snap.runMode === 'level' && snap.levelDef) {
        const tgtS = snap.levelDef.targetScore;
        const tgtC = snap.levelDef.targetCrystals || 0;
        goalPct = Math.min(100, Math.round((snap.score / Math.max(1, tgtS)) * 100));
        goalText =
          tgtC > 0
            ? `LVL ${snap.levelDef.id} [${snap.levelDef.difficulty}] · ${Math.min(snap.score, tgtS)}/${tgtS} · ◆${Math.min(snap.runCrystals, tgtC)}/${tgtC}`
            : `LVL ${snap.levelDef.id} [${snap.levelDef.difficulty}] · ${Math.min(snap.score, tgtS)}/${tgtS}`;
      }
      if (goalText !== lastGoalText) {
        lastGoalText = goalText;
        els.hudLevelGoal.textContent = goalText;
        els.hudLevelGoal.classList.toggle('hidden', !goalText);
        els.hudLevelProgressWrap.classList.toggle('hidden', !goalText);
      }
      if (goalText) {
        els.hudLevelBar.style.width = `${goalPct}%`;
      }
    }

    let lastRunCrystalsForDouble = 0;
    let doubleClaimedForRun = false;

    function maybePromptReview() {
      const s = saveStateRef.current;
      if (s.reviewPrompted || (crazyGames && crazyGames.isAvailable())) return;
      if (s.bestScore >= 20 || storage.getTotalLevelStars(s) >= 6) {
        s.reviewPrompted = true;
        storage.save(s);
        if (platform) {
          platform.requestInAppReview().then((handled) => {
            if (!handled && els.reviewModal) els.reviewModal.classList.remove('hidden');
          });
        } else if (els.reviewModal) {
          els.reviewModal.classList.remove('hidden');
        }
      }
    }

    function showGameOver(snap) {
      if (snap.runMode === 'practice') return finishPractice(snap.deathReason);
      if (crazyGames) crazyGames.gameplayStop();
      audio.setIntensity(1);
      const isLevelRun = snap.runMode === 'level';
      const res = storage.recordRun(saveStateRef.current, {
        score: snap.score,
        crystals: snap.runCrystals,
        powerups: snap.runPowerups,
        maxStreak: snap.maxStreak,
        isLevelRun,
      });
      if (res.isNewBest && snap.score >= 5 && crazyGames) {
        crazyGames.happytime();
      }
      if (!isLevelRun && platform) {
        platform.submitLeaderboardScore(saveStateRef.current.bestScore);
      }
      if (!isLevelRun) {
        syncRemoteLeaderboard({ submit: true });
      }

      lastRunCrystalsForDouble = snap.runCrystals || 0;
      doubleClaimedForRun = false;
      els.goReason.textContent = snap.deathReason || 'Orbit Lost';
      els.goScore.textContent = snap.score;
      els.goBest.textContent = saveStateRef.current.bestScore;
      els.goCrystals.textContent = `+${snap.runCrystals}`;
      els.goNewBest.classList.toggle('hidden', !res.isNewBest);
      els.btnRevive.disabled = false;
      els.btnRevive.classList.remove('btn-disabled');
      els.btnRevive.textContent = '▶ REVIVE (REWARDED AD)';
      els.btnRevive.classList.toggle('hidden', snap.reviveUsed);
      els.btnDoubleCrystals.disabled = false;
      els.btnDoubleCrystals.classList.remove('btn-disabled');
      els.btnDoubleCrystals.textContent = `◆ 2X CRYSTALS (+${lastRunCrystalsForDouble}◆ AD)`;
      els.btnDoubleCrystals.classList.toggle('hidden', lastRunCrystalsForDouble <= 0);
      clearTimeout(shareResetTimerId);
      shareInFlight = false;
      const btnShareScore = document.getElementById('btn-share-score');
      if (btnShareScore) {
        btnShareScore.textContent = 'Share score';
        btnShareScore.classList.remove('copied');
      }
      const shareFallback = document.getElementById('go-share-fallback');
      if (shareFallback) shareFallback.classList.add('hidden');

      const tags = [];
      if (snap.maxStreak >= 2) tags.push(`<span class="power-pill cyan">STREAK x${snap.maxStreak}</span>`);
      if (snap.nearMisses > 0) tags.push(`<span class="power-pill gold">${snap.nearMisses} CLOSE CALL</span>`);
      if (snap.skips > 0) tags.push(`<span class="power-pill violet">${snap.skips} SKIP</span>`);
      if (tags.length > 0) {
        els.goHighlights.innerHTML = tags.join('');
        els.goHighlights.classList.remove('hidden');
      } else {
        els.goHighlights.classList.add('hidden');
      }

      const nextLocked = Config.CONFIG.SHIPS.find(
        (ship) => !ship.rewardOnly && !saveStateRef.current.unlockedShips.includes(ship.id)
      );
      if (nextLocked) {
        const have = saveStateRef.current.crystals;
        const pct = Math.min(100, Math.round((have / nextLocked.price) * 100));
        els.goUnlockLabel.textContent =
          have >= nextLocked.price ? `READY: ${nextLocked.name}!` : `NEXT: ${nextLocked.name}`;
        els.goUnlockCount.textContent = `${have} / ${nextLocked.price} ◆`;
        els.goUnlockBar.style.width = `${pct}%`;
      } else {
        els.goUnlockLabel.textContent = 'ALL SHIPS UNLOCKED';
        els.goUnlockCount.textContent = '★ 100%';
        els.goUnlockBar.style.width = '100%';
      }

      gameOverOpenedAt = Date.now();
      hideAllModals();
      els.gameoverModal.classList.remove('hidden');
      refreshMenuStats();
    }

    function showLevelClear(snap) {
      if (snap.runMode === 'practice') {
        const lang = saveStateRef.current.settings.language || 'en';
        return finishPractice(I18n.getText(lang, 'practiceLanded'));
      }
      if (crazyGames) crazyGames.gameplayStop();
      const levelDef = snap.levelDef || Config.getLevelById(activeLevelId);
      const res = storage.recordLevelClear(saveStateRef.current, levelDef ? levelDef.id : activeLevelId, {
        score: snap.score,
        crystals: snap.runCrystals,
        powerups: snap.runPowerups,
        maxStreak: snap.maxStreak,
        stars: snap.stars,
      });
      audio.playCrystal('special');
      if (snap.stars >= 3 && crazyGames) {
        crazyGames.happytime();
      }
      els.lcLevelName.textContent = levelDef ? `LVL ${levelDef.id} · ${levelDef.name}` : 'SECTOR CLEARED';
      els.lcStars.textContent = '★'.repeat(snap.stars || 1).padEnd(3, '☆').split('').join(' ');
      els.lcScore.textContent = snap.score;
      els.lcCrystals.textContent = `+${snap.runCrystals}`;
      els.lcReward.textContent = res.firstClear ? `+${res.reward} ◆ FIRST CLEAR` : `+${res.reward} ◆ REPLAY`;

      if (res.unlockedRewards && res.unlockedRewards.length > 0) {
        const names = res.unlockedRewards
          .map((r) => `${r.type === 'ship' ? 'SHIP' : r.type === 'theme' ? 'THEME' : 'SKIN'}: ${r.name}`)
          .join(' · ');
        els.lcUnlockReward.textContent = `NEW REWARD UNLOCKED — ${names}`;
        els.lcUnlockReward.classList.remove('hidden');
        showToast(`UNLOCKED ${names}!`);
      } else {
        els.lcUnlockReward.classList.add('hidden');
      }

      const nextLvl = levelDef ? Config.getLevelById(levelDef.id + 1) : null;
      els.btnNextLevel.classList.toggle('hidden', !nextLvl);

      hideAllModals();
      els.levelclearModal.classList.remove('hidden');
      refreshMenuStats();
      syncRemoteLeaderboard({ submit: true });
      if (snap.stars >= 3) {
        maybePromptReview();
      }
    }

    function renderShipSvg(ship) {
      const p = ship.primary;
      const s = ship.secondary;
      let path = 'M30 16 L10 8 L14 16 L10 24 Z';
      if (ship.shape === 'viper') path = 'M30 16 L12 6 L8 12 L12 16 L8 20 L12 26 Z';
      if (ship.shape === 'phantom') path = 'M31 16 L14 7 L7 6 L11 16 L7 26 L14 25 Z';
      if (ship.shape === 'aether') path = 'M31 16 L20 9 L10 5 L7 12 L7 20 L10 27 L20 23 Z';
      if (ship.shape === 'razor') path = 'M32 16 L17 10 L8 4 L12 13 L7 16 L12 19 L8 28 L17 22 Z';
      if (ship.shape === 'nova') path = 'M32 16 L21 11 L15 5 L8 9 L11 16 L8 23 L15 27 L21 21 Z';
      if (ship.shape === 'eclipse') path = 'M31 16 L22 8 L13 5 L6 9 L9 16 L6 23 L13 27 L22 24 Z';
      if (ship.shape === 'omega') path = 'M33 16 L23 11 L17 4 L8 7 L10 13 L5 16 L10 19 L8 25 L17 28 L23 21 Z';
      if (ship.shape === 'hyperion') path = 'M33 16 L22 8 L16 3 L9 7 L5 5 L8 16 L5 27 L9 25 L16 29 L22 24 Z';
      return `<svg viewBox="0 0 38 32" class="ship-preview-svg" aria-hidden="true">
        <path d="${path}" fill="${p}" stroke="#ffffff" stroke-width="1.3"/>
        <circle cx="19" cy="16" r="2.5" fill="${s}"/>
      </svg>`;
    }

    function renderShipStatBars(ship) {
      const capPct = Math.min(100, Math.round(((ship.captureBonus - 0.95) / 0.35) * 100));
      const pullPct = Math.min(100, Math.round(((ship.magnetBonus || 0) / 72) * 100));
      return `<div class="ship-stat-bars">
        <div class="mini-stat"><span>CAP</span><div class="mini-bar-track"><div class="mini-bar-fill" style="width:${capPct}%"></div></div></div>
        <div class="mini-stat"><span>PULL</span><div class="mini-bar-track"><div class="mini-bar-fill" style="width:${Math.max(12, pullPct)}%"></div></div></div>
      </div>`;
    }

    function renderSkinSwatch(skin) {
      const designs = {
        comet: '<path d="M3 23 Q20 21 42 9 M6 29 Q23 23 42 9 M5 17 Q20 18 42 9"/>',
        binary: '<path d="M2 26 C14 26 12 7 25 13 S37 20 44 7"/><path stroke="var(--trail-glow)" d="M2 18 C14 7 17 30 28 17 S38 8 44 7"/>',
        eclipse: '<path d="M2 26 L43 8"/><g stroke="var(--trail-glow)" transform="rotate(-24 22 17)"><ellipse cx="12" cy="17" rx="2" ry="4"/><ellipse cx="23" cy="17" rx="3" ry="6"/><ellipse cx="35" cy="17" rx="3" ry="7"/></g>',
      };
      if (designs[skin.mode]) {
        return `<svg class="trail-preview" viewBox="0 0 48 34" fill="none" stroke="${skin.color}" stroke-width="2" stroke-linecap="round" style="--trail-glow:${skin.glow}" aria-hidden="true">${designs[skin.mode]}</svg>`;
      }
      if (skin.mode === 'rainbow') {
        return `<div class="skin-swatch rainbow" aria-hidden="true"></div>`;
      }
      const c1 = skin.mode === 'ship' ? Config.getShipById(saveStateRef.current.equippedShip).trail : (skin.previewColor || skin.color);
      const c2 = skin.glow || '#8b5cf6';
      return `<div class="skin-swatch" style="background:linear-gradient(135deg,${c1},${c2});box-shadow:0 0 12px ${c1}44" aria-hidden="true"></div>`;
    }

    function renderThemeSwatch(theme) {
      const tint = theme.starTint || '#00f5ff';
      return `<div class="skin-swatch theme-swatch" style="background:radial-gradient(circle at 68% 36%, ${tint}66 0%, transparent 45%), linear-gradient(160deg,${theme.bgTop},${theme.bgBot});border-color:${tint}88" aria-hidden="true"><span class="theme-mini-orb" style="background:${tint};box-shadow:0 0 6px ${tint}"></span></div>`;
    }

    function getItemAccentColor(item) {
      return item.primary || item.previewColor || item.color || item.starTint || '#00f5ff';
    }

    function renderUpgradeIcon(id) {
      const icons = {
        startShield: '<path d="M10 2.5 16 5.2v4.6c0 4-2.5 6.8-6 7.9-3.5-1.1-6-3.9-6-7.9V5.2z"/>',
        powerDuration: '<polygon points="11,2.5 5,11 10,11 9,17.5 15,9 10,9"/>',
        magnetRange: '<path d="M6 4v5a4 4 0 0 0 8 0V4"/><path d="M4.5 7h3M12.5 7h3"/>',
        crystalBoost: '<polygon points="10,2.5 16.5,8.5 10,17.5 3.5,8.5"/><path d="M3.5 8.5h13M10 2.5v15"/>',
      };
      return `<svg class="ui-svg upgrade-svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id] || icons.crystalBoost}</svg>`;
    }

    function refreshPreview() {
      const s = saveStateRef.current;
      engine.initPreview(s.equippedShip, s.equippedSkin, s.equippedTheme);
    }

    function activateTabGroup(entries, activeKey) {
      let renderFn = null;
      entries.forEach(([key, tabEl, panelEl, fn]) => {
        const active = key === activeKey;
        tabEl.classList.toggle('active', active);
        tabEl.setAttribute('aria-pressed', String(active));
        tabEl.setAttribute('aria-controls', panelEl.id);
        panelEl.classList.toggle('hidden', !active);
        if (active) renderFn = fn;
      });
      if (renderFn) renderFn();
    }

    function renderOwnedCatalogList(containerEl, items, equippedId, renderVisual, getMeta, getExtraHtml, attrName, onEquip) {
      containerEl.innerHTML = items
        .map((item) => {
          const equipped = equippedId === item.id;
          const accent = getItemAccentColor(item);
          return `
            <div class="ship-card ${equipped ? 'active' : ''}">
              <div class="ship-card-left">
                <div class="catalog-visual-box" style="--item-glow:${accent}">
                  ${renderVisual(item)}
                </div>
                <div>
                  <div class="ship-name">${item.name}</div>
                  <div class="ship-meta">${getMeta(item)}</div>
                  ${getExtraHtml ? getExtraHtml(item) : ''}
                </div>
              </div>
              ${equipped
                ? '<span class="catalog-status">✓ Equipped</span>'
                : `<button class="btn-sm btn-primary" data-${attrName}="${item.id}">Equip</button>`}
            </div>
          `;
        })
        .join('');

      containerEl.querySelectorAll(`[data-${attrName}]`).forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.playClick();
          onEquip(btn.getAttribute(`data-${attrName}`));
        });
      });
    }

    function renderShopCatalogList(containerEl, items, unlockedIds, equippedId, renderVisual, getMeta, getExtraHtml, prefix, onEquip, onBuy) {
      const s = saveStateRef.current;
      els.shopCrystals.textContent = s.crystals;
      containerEl.innerHTML = items
        .map((item) => {
          const owned = unlockedIds.includes(item.id);
          const equipped = equippedId === item.id;
          const canAfford = s.crystals >= item.price;
          const accent = getItemAccentColor(item);
          let btnHtml = '';
          if (equipped) {
            btnHtml = `<span class="catalog-status">✓ Equipped</span>`;
          } else if (owned) {
            btnHtml = `<button class="btn-sm btn-secondary" data-${prefix}-equip="${item.id}">EQUIP</button>`;
          } else if (item.rewardOnly) {
            btnHtml = `<button class="btn-sm btn-disabled" disabled>REWARD</button>`;
          } else {
            if (prefix === 'skin') {
              const shortfall = item.price - s.crystals;
              btnHtml = `<div class="skin-purchase"><button class="btn-sm ${canAfford ? 'btn-gold' : 'btn-disabled'}" data-skin-buy="${item.id}" aria-label="Buy and equip ${item.name} for ${item.price} crystals" ${canAfford ? '' : 'disabled'}>Buy ◆ ${item.price}</button>${canAfford ? '' : `<small>${shortfall} more needed</small>`}</div>`;
            } else btnHtml = `<button class="btn-sm ${canAfford ? 'btn-gold' : 'btn-disabled'}" data-${prefix}-buy="${item.id}" ${canAfford ? '' : 'disabled'}>◆ ${item.price}</button>`;
          }
          return `
            <div class="ship-card ${equipped ? 'active' : ''}">
              <div class="ship-card-left">
                <div class="catalog-visual-box" style="--item-glow:${accent}">
                  ${renderVisual(item)}
                </div>
                <div>
                  <div class="ship-name">${item.name}</div>
                  <div class="ship-meta">${getMeta(item, owned)}</div>
                  ${getExtraHtml ? getExtraHtml(item) : ''}
                </div>
              </div>
              ${btnHtml}
            </div>
          `;
        })
        .join('');

      containerEl.querySelectorAll(`[data-${prefix}-equip]`).forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.playClick();
          onEquip(btn.getAttribute(`data-${prefix}-equip`));
        });
      });

      containerEl.querySelectorAll(`[data-${prefix}-buy]`).forEach((btn) => {
        btn.addEventListener('click', () => {
          onBuy(btn.getAttribute(`data-${prefix}-buy`));
        });
      });
    }

    function renderHangar() {
      const s = saveStateRef.current;
      const owned = Config.CONFIG.SHIPS.filter((ship) => s.unlockedShips.includes(ship.id));
      renderOwnedCatalogList(
        els.hangarList,
        owned,
        s.equippedShip,
        renderShipSvg,
        (ship) => `${ship.tagline} · ${ship.bonusText}`,
        renderShipStatBars,
        'equip',
        (id) => {
          storage.equipShip(saveStateRef.current, id);
          refreshMenuStats();
          refreshPreview();
          renderHangar();
        }
      );
    }

    function renderHangarSkins() {
      const s = saveStateRef.current;
      const unlocked = s.unlockedSkins || ['classic'];
      const owned = Config.CONFIG.SKINS.filter((sk) => unlocked.includes(sk.id));
      renderOwnedCatalogList(
        els.hangarSkinsList,
        owned,
        s.equippedSkin,
        renderSkinSwatch,
        (sk) => sk.desc,
        null,
        'equip-skin',
        (id) => {
          storage.equipSkin(saveStateRef.current, id);
          refreshMenuStats();
          refreshPreview();
          renderHangarSkins();
        }
      );
    }

    function renderHangarThemes() {
      const s = saveStateRef.current;
      const unlocked = s.unlockedThemes || ['deep_void'];
      const owned = Config.CONFIG.THEMES.filter((t) => unlocked.includes(t.id));
      renderOwnedCatalogList(
        els.hangarThemesList,
        owned,
        s.equippedTheme,
        renderThemeSwatch,
        (th) => th.desc,
        null,
        'equip-theme',
        (id) => {
          storage.equipTheme(saveStateRef.current, id);
          refreshMenuStats();
          refreshPreview();
          renderHangarThemes();
        }
      );
    }

    function setHangarTab(tab) {
      const browse = document.getElementById('btn-browse-catalog');
      browse.dataset.category = tab;
      browse.textContent = { ships: 'Browse ships', skins: 'Browse skins', themes: 'Browse themes' }[tab];
      activateTabGroup(
        [
          ['ships', els.tabHangarShips, els.hangarList, renderHangar],
          ['skins', els.tabHangarSkins, els.hangarSkinsList, renderHangarSkins],
          ['themes', els.tabHangarThemes, els.hangarThemesList, renderHangarThemes],
        ],
        tab
      );
    }

    function renderShop() {
      const s = saveStateRef.current;
      renderShopCatalogList(
        els.shopList,
        Config.CONFIG.SHIPS,
        s.unlockedShips,
        s.equippedShip,
        renderShipSvg,
        (ship, owned) => (ship.rewardOnly && !owned ? ship.unlockLabel : `${ship.tagline} · ${ship.bonusText}`),
        renderShipStatBars,
        'shop',
        (id) => {
          storage.equipShip(saveStateRef.current, id);
          refreshMenuStats();
          refreshPreview();
          renderShop();
        },
        (id) => {
          const res = storage.buyShip(saveStateRef.current, id);
          if (res.ok) {
            audio.playCrystal('rare');
            refreshMenuStats();
            refreshPreview();
            renderShop();
          }
        }
      );
    }

    function renderShopSkins() {
      const s = saveStateRef.current;
      renderShopCatalogList(
        els.shopSkinsList,
        [...Config.CONFIG.SKINS].sort((a, b) => Number(!!a.rewardOnly) - Number(!!b.rewardOnly) || a.price - b.price),
        s.unlockedSkins || ['classic'],
        s.equippedSkin,
        renderSkinSwatch,
        (sk, owned) => (sk.rewardOnly && !owned ? `Unlock: ${sk.unlockLabel}` : sk.desc),
        null,
        'skin',
        (id) => {
          storage.equipSkin(saveStateRef.current, id);
          refreshMenuStats();
          refreshPreview();
          renderShopSkins();
        },
        (id) => {
          const res = storage.buySkin(saveStateRef.current, id);
          if (res.ok) {
            audio.playCrystal('rare');
            refreshMenuStats();
            refreshPreview();
            renderShopSkins();
          }
        }
      );
    }

    function renderUpgrades() {
      const s = saveStateRef.current;
      els.shopCrystals.textContent = s.crystals;
      const upgrades = s.upgrades || {};
      els.shopUpgradesList.innerHTML = Config.CONFIG.UPGRADES.map((u) => {
        const lvl = Math.max(0, upgrades[u.id] || 0);
        const maxed = lvl >= u.maxLevel;
        const cost = maxed ? 0 : Config.getUpgradeCost(u, lvl);
        const canAfford = !maxed && s.crystals >= cost;
        const pipsHtml = Array.from({ length: u.maxLevel }, (_, idx) => `<span class="upgrade-pip ${idx < lvl ? 'filled' : ''}"></span>`).join('');
        const btnHtml = maxed
          ? `<button class="btn-sm btn-equipped" disabled>MAX LVL</button>`
          : `<button class="btn-sm ${canAfford ? 'btn-gold' : 'btn-disabled'}" data-upgrade-buy="${u.id}" ${canAfford ? '' : 'disabled'}>◆ ${cost}</button>`;
        return `
          <div class="ship-card ${maxed ? 'active' : ''}">
            <div class="ship-card-left">
              <div class="catalog-visual-box" style="--item-glow:${maxed ? '#34f5c5' : '#ffd166'}">
                ${renderUpgradeIcon(u.id)}
              </div>
              <div>
                <div class="ship-name">${u.name}</div>
                <div class="ship-meta">${u.desc} · <span class="upgrade-perk">${u.perLevelLabel}</span></div>
                <div class="upgrade-pips-row">
                  <div class="upgrade-pips">${pipsHtml}</div>
                  <span class="upgrade-lvl-txt">LV ${lvl}/${u.maxLevel}</span>
                </div>
              </div>
            </div>
            ${btnHtml}
          </div>
        `;
      }).join('');

      els.shopUpgradesList.querySelectorAll('[data-upgrade-buy]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = storage.buyUpgrade(saveStateRef.current, btn.dataset.upgradeBuy);
          if (res.ok) {
            audio.playCrystal('special');
            refreshMenuStats();
            renderUpgrades();
          }
        });
      });
    }

    function renderShopThemes() {
      const s = saveStateRef.current;
      renderShopCatalogList(
        els.shopThemesList,
        Config.CONFIG.THEMES,
        s.unlockedThemes || ['deep_void'],
        s.equippedTheme,
        renderThemeSwatch,
        (th, owned) => (th.rewardOnly && !owned ? `Unlock: ${th.unlockLabel}` : th.desc),
        null,
        'theme',
        (id) => {
          storage.equipTheme(saveStateRef.current, id);
          refreshMenuStats();
          refreshPreview();
          renderShopThemes();
        },
        (id) => {
          const res = storage.buyTheme(saveStateRef.current, id);
          if (res.ok) {
            audio.playCrystal('rare');
            refreshMenuStats();
            refreshPreview();
            renderShopThemes();
          }
        }
      );
    }

    function setShopTab(tab) {
      activateTabGroup(
        [
          ['ships', els.tabShopShips, els.shopList, renderShop],
          ['skins', els.tabShopSkins, els.shopSkinsList, renderShopSkins],
          ['themes', els.tabShopThemes, els.shopThemesList, renderShopThemes],
          ['upgrades', els.tabShopUpgrades, els.shopUpgradesList, renderUpgrades],
        ],
        tab
      );
    }

    function renderLevels() {
      const s = saveStateRef.current;
      const totalStars = storage.getTotalLevelStars(s);
      const maxStars = Config.CONFIG.LEVELS.length * 3;
      els.levelsStarsTotal.textContent = `${totalStars} / ${maxStars}`;
      els.levelsStarBar.style.width = `${Math.min(100, Math.round((totalStars / maxStars) * 100))}%`;

      els.levelsDiffTabs.querySelectorAll('[data-diff-filter]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.diffFilter === activeDiffFilter);
      });

      const visibleLevels = Config.CONFIG.LEVELS.filter(
        (lvl) => activeDiffFilter === 'ALL' || lvl.difficulty === activeDiffFilter
      );

      els.levelsList.innerHTML = visibleLevels.map((lvl) => {
        const unlocked = storage.isLevelUnlocked(s, lvl.id);
        const prog = s.levelProgress && s.levelProgress[String(lvl.id)];
        const stars = prog ? prog.stars : 0;
        const starsHtml = stars > 0 ? `<span class="level-stars-inline">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>` : '';
        const diffClass = String(lvl.difficulty || 'NORMAL').toLowerCase();
        const goalLine = lvl.targetCrystals > 0
          ? `${lvl.targetScore} Transfers · ${lvl.targetCrystals}◆`
          : `${lvl.targetScore} Transfers`;
        let rewardBadge = '';
        if (lvl.blitz) {
          rewardBadge += `<span class="reward-skin-pill">⚡ BLITZ ${lvl.timeLimitSec}s</span> `;
        }
        if (lvl.rewardSkin) {
          const sk = Config.getSkinById(lvl.rewardSkin);
          rewardBadge += `<span class="reward-skin-pill">SKIN: ${sk.name}</span>`;
        } else if (lvl.rewardTheme) {
          const th = Config.getThemeById(lvl.rewardTheme);
          rewardBadge += `<span class="reward-skin-pill">THEME: ${th.name}</span>`;
        } else if (lvl.rewardShip) {
          const sh = Config.getShipById(lvl.rewardShip);
          rewardBadge += `<span class="reward-skin-pill">SHIP: ${sh.name}</span>`;
        }
        const rewardWrap = rewardBadge ? `<div>${rewardBadge}</div>` : '';
        const btnHtml = unlocked
          ? `<button class="btn-sm btn-primary" data-play-level="${lvl.id}">PLAY</button>`
          : `<button class="btn-sm btn-disabled" disabled>LOCKED</button>`;
        return `
          <div class="ship-card ${prog && prog.cleared ? 'active' : ''}">
            <div>
              <div class="ship-name">${starsHtml}${lvl.id}. ${lvl.name} <span class="diff-badge ${diffClass}">${lvl.difficulty}</span></div>
              <div class="ship-meta">${lvl.sectorLabel} · ${goalLine} · +${lvl.reward}◆</div>
              ${rewardWrap}
            </div>
            ${btnHtml}
          </div>
        `;
      }).join('');

      els.levelsList.querySelectorAll('[data-play-level]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const lvl = Config.getLevelById(Number(btn.dataset.playLevel));
          if (lvl) startGameplay(lvl);
        });
      });
    }

    function renderProgressRewardList(containerEl, items, attrName, claimedLabel, iconSvg, onClaim) {
      containerEl.innerHTML = items
        .map((item) => {
          const pct = Math.min(100, Math.round((item.progress / item.target) * 100));
          const ready = !item.claimed && item.progress >= item.target;
          let action = `<span class="mission-reward">◆ +${item.reward}</span>`;
          if (item.claimed) {
            action = `<span class="mission-claimed">✓ ${claimedLabel}</span>`;
          } else if (ready) {
            action = `<button class="btn-sm btn-gold" data-${attrName}="${item.id}">CLAIM ◆${item.reward}</button>`;
          }
          return `
            <div class="mission-card ${ready ? 'ready' : ''} ${item.claimed ? 'done' : ''}">
              <div class="mission-top">
                <div class="mission-title-group">
                  <div class="reward-icon-well ${ready ? 'ready' : ''}">${iconSvg}</div>
                  <div>
                    <div class="mission-title">${item.title}</div>
                    <div class="mission-desc">${item.desc}</div>
                  </div>
                </div>
                ${action}
              </div>
              <div class="mission-progress-foot">
                <div class="mission-bar-wrap">
                  <div class="mission-bar" style="width:${pct}%"></div>
                </div>
                <div class="mission-count">${item.progress} / ${item.target}</div>
              </div>
            </div>
          `;
        })
        .join('');

      containerEl.querySelectorAll(`[data-${attrName}]`).forEach((btn) => {
        btn.addEventListener('click', () => {
          onClaim(btn.getAttribute(`data-${attrName}`));
        });
      });
    }

    function renderMissions() {
      const iconSvg = '<svg class="ui-svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><circle cx="10" cy="10" r="2.2"/></svg>';
      renderProgressRewardList(
        els.missionsList,
        saveStateRef.current.dailyMissions.items,
        'claim',
        'CLAIMED',
        iconSvg,
        (id) => {
          const res = storage.claimMission(saveStateRef.current, id);
          if (res.ok) {
            audio.playCrystal('special');
            refreshMenuStats();
            renderMissions();
          }
        }
      );
    }

    function renderLoginStreak() {
      const s = saveStateRef.current;
      const canClaim = storage.canClaimLoginReward(s);
      const nextDay = storage.getNextLoginRewardDay(s);
      els.streakList.innerHTML = Config.CONFIG.LOGIN_REWARDS.map((reward, idx) => {
        const day = idx + 1;
        const claimedBefore = !canClaim ? day <= nextDay : day < nextDay;
        const isToday = canClaim && day === nextDay;
        const isMega = day === 7;
        let actionHtml = `<span class="streak-status">LOCKED</span>`;
        if (claimedBefore) {
          actionHtml = `<span class="mission-claimed">✓ CLAIMED</span>`;
        } else if (isToday) {
          actionHtml = `<button class="btn-sm btn-gold full" data-claim-streak>CLAIM ◆${reward}</button>`;
        }
        return `
          <div class="streak-card ${isMega ? 'mega' : ''} ${isToday ? 'today' : ''} ${claimedBefore ? 'claimed' : ''}">
            <div class="streak-card-head">
              <span class="streak-day-tag">DAY ${day}</span>
              <span class="streak-amount">◆ +${reward}</span>
            </div>
            <div class="streak-card-desc">${isMega ? 'MEGA VAULT · AURORA BOREALIS SKIN' : 'Daily Pilot Supply'}</div>
            <div class="streak-card-foot">${actionHtml}</div>
          </div>
        `;
      }).join('');

      els.streakList.querySelectorAll('[data-claim-streak]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = storage.claimLoginReward(saveStateRef.current);
          if (res.ok) {
            audio.playCrystal('special');
            refreshMenuStats();
            renderLoginStreak();
            if (platform) platform.scheduleDailyReminder();
            if (res.unlockedRewards && res.unlockedRewards.length > 0) {
              showToast(`DAY 7 BONUS: UNLOCKED ${res.unlockedRewards[0].name}!`);
            } else {
              showToast(`DAY ${res.day} CLAIMED: +${res.reward} ◆`);
            }
          }
        });
      });
    }

    function renderMedals() {
      const iconSvg = '<svg class="ui-svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="10,2.5 12.2,7 17.2,7.7 13.6,11.2 14.5,16.2 10,13.8 5.5,16.2 6.4,11.2 2.8,7.7 7.8,7"/></svg>';
      renderProgressRewardList(
        els.medalsList,
        storage.getAchievementStates(saveStateRef.current),
        'claim-medal',
        'UNLOCKED',
        iconSvg,
        (id) => {
          const res = storage.claimAchievement(saveStateRef.current, id);
          if (res.ok) {
            audio.playCrystal('special');
            refreshMenuStats();
            renderMedals();
          }
        }
      );
    }

    function setRewardsTab(tab) {
      activateTabGroup(
        [
          ['daily', els.tabRewDaily, els.missionsList, renderMissions],
          ['streak', els.tabRewStreak, els.streakList, renderLoginStreak],
          ['medals', els.tabRewMedals, els.medalsList, renderMedals],
        ],
        tab
      );
    }

    function showPilotMessage(text, isError) {
      els.pilotAuthMsg.textContent = text;
      els.pilotAuthMsg.classList.toggle('error', Boolean(isError));
      els.pilotAuthMsg.classList.toggle('hidden', !text);
    }

    function setAuthMode(mode) {
      authMode = mode === 'signup' ? 'signup' : 'signin';
      const isSignup = authMode === 'signup';
      if (els.tabAuthSignIn) els.tabAuthSignIn.classList.toggle('active', !isSignup);
      if (els.tabAuthSignUp) els.tabAuthSignUp.classList.toggle('active', isSignup);
      if (els.pilotPinConfirmWrap) els.pilotPinConfirmWrap.classList.toggle('hidden', !isSignup);
      if (els.inputPilotPin) els.inputPilotPin.autocomplete = isSignup ? 'new-password' : 'current-password';
      if (els.pilotAuthHint) {
        els.pilotAuthHint.textContent = isSignup
          ? 'Enter your desired Player Name and PIN to create your save profile.'
          : 'Enter your Player Name and PIN to load your save profile.';
      }
      if (els.btnPilotLogin) {
        const lang = (saveStateRef.current.settings && saveStateRef.current.settings.language) || 'en';
        const key = isSignup ? 'createAccountBtn' : 'signInBtn';
        els.btnPilotLogin.setAttribute('data-i18n', key);
        els.btnPilotLogin.textContent = I18n ? I18n.getText(lang, key) : (isSignup ? 'CREATE PILOT ACCOUNT' : 'SIGN IN');
      }
      showPilotMessage('', false);
    }

    function renderSavedAccounts() {
      if (!els.pilotSavedWrap || !els.pilotSavedAccounts || !storage.getSavedAccounts) return;
      const s = saveStateRef.current;
      const currentName = s.pilot && s.pilot.loggedIn ? (s.pilot.callsign || '').toUpperCase() : '';
      const accounts = storage.getSavedAccounts().filter((a) => a.callsign !== currentName);
      els.pilotSavedWrap.classList.toggle('hidden', accounts.length === 0);
      if (accounts.length === 0) {
        els.pilotSavedAccounts.innerHTML = '';
        return;
      }
      els.pilotSavedAccounts.innerHTML = accounts
        .map(
          (acc) =>
            `<button type="button" class="saved-pilot-chip" data-saved-callsign="${acc.callsign}"><span>${acc.callsign}</span><span class="saved-pilot-meta">${acc.bestScore} PTS · ${acc.stars}★</span></button>`
        )
        .join('');
      els.pilotSavedAccounts.querySelectorAll('[data-saved-callsign]').forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.playClick();
          switchFormOpen = true;
          setAuthMode('signin');
          if (els.pilotAuthFormCard) els.pilotAuthFormCard.classList.remove('hidden');
          els.inputPilotCallsign.value = btn.getAttribute('data-saved-callsign');
          els.inputPilotPin.focus();
        });
      });
    }

    function renderPilotModal() {
      const s = saveStateRef.current;
      const pilot = s.pilot || { callsign: 'ACE-01', loggedIn: false };
      const loggedIn = Boolean(pilot.loggedIn);
      if (els.pilotAvatarBox) {
        els.pilotAvatarBox.innerHTML = renderShipSvg(Config.getShipById(pilot.avatar || s.equippedShip));
      }
      els.pilotCallsignDisplay.textContent = pilot.callsign || 'ACE-01';
      els.pilotRankDisplay.textContent = storage.getPilotRank(s);
      els.pilotModeBadge.textContent = loggedIn ? 'SIGNED IN' : ((crazyGames && crazyGames.isAvailable()) || (y8 && y8.isAvailable())) ? 'PORTAL' : 'GUEST';
      els.pilotModeBadge.className = `power-pill ${loggedIn ? 'mint' : 'cyan'}`;
      els.pilotStatBest.textContent = s.bestScore;
      els.pilotStatRuns.textContent = s.totalRuns;
      els.pilotStatStars.textContent = storage.getTotalLevelStars(s);
      els.pilotStatCrystals.textContent = s.totalCrystalsEarned || s.crystals;

      // Hide external login form when running inside a portal platform
      const isPortal = Boolean((crazyGames && crazyGames.isAvailable()) || (y8 && y8.isAvailable()));
      els.pilotAuthSection.classList.toggle('hidden', isPortal);
      if (els.pilotSignedInPanel) els.pilotSignedInPanel.classList.toggle('hidden', !loggedIn);
      if (els.pilotActiveName) els.pilotActiveName.textContent = pilot.callsign || 'ACE-01';
      if (els.pilotAuthFormCard) els.pilotAuthFormCard.classList.toggle('hidden', loggedIn && !switchFormOpen);
      setAuthMode(authMode);
      renderSavedAccounts();
      showPilotMessage('', false);
    }

    function escHtml(v) {
      return String(v || '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    }

    function renderDesktopTopRanks(entries) {
      const wrap = document.getElementById('desktop-ranks-list');
      if (!wrap || !entries || !entries.length) return;
      const medals = ['gold', 'silver', 'bronze'];
      const top3 = entries.slice(0, 3);
      const userRow = entries.find((e) => e.isCurrentUser) || {
        callsign: (saveStateRef.current.pilot && saveStateRef.current.pilot.callsign) || 'ACE-01',
        bestScore: saveStateRef.current.bestScore || 0,
      };
      const rows = top3.map((r, i) =>
        `<div class="dt-rank-row ${medals[i] || ''}"><span class="dt-pos">#${i + 1}</span><span class="dt-pilot-name">${escHtml(r.callsign)}</span><span class="dt-score">${r.bestScore}</span></div>`
      );
      rows.push(
        `<div class="dt-rank-row user"><span class="dt-pos">YOU</span><span id="dt-user-callsign" class="dt-pilot-name">${escHtml(userRow.callsign)}</span><span id="dt-user-score" class="dt-score">${userRow.bestScore}</span></div>`
      );
      wrap.innerHTML = rows.join('');
    }

    function renderRanks() {
      const entries = storage.getLeaderboardEntries(saveStateRef.current, remoteLeaderboardEntries);
      if (els.ranksSubtitle) {
        els.ranksSubtitle.textContent = leaderboardSynced
          ? 'Live leaderboard · Real players & starter ranks'
          : 'Saved pilot scores & starter community ranks';
      }
      renderDesktopTopRanks(entries);
      els.ranksList.innerHTML = entries
        .map((row, idx) => {
          const pos = idx + 1;
          const liveTag = row.isLive && !row.isCurrentUser ? ' <span class="live-rank-tag">REAL</span>' : '';
          return `
            <div class="ship-card ${row.isCurrentUser ? 'active' : ''}">
              <div class="ship-card-left">
                <div class="rank-num ${pos <= 3 ? 'top' : ''}">#${pos}</div>
                <div>
                  <div class="ship-name">${escHtml(row.callsign)}${row.isCurrentUser ? ' (YOU)' : ''}${liveTag}</div>
                  <div class="ship-meta">${escHtml(row.rank)} · ${row.stars} ★</div>
                </div>
              </div>
              <div class="mission-reward">${row.bestScore} PTS</div>
            </div>
          `;
        })
        .join('');
    }

    function syncSettingsUI() {
      const cfg = saveStateRef.current.settings;
      const sfxVol = Number.isFinite(cfg.sfxVolume) ? cfg.sfxVolume : 85;
      const musicVol = Number.isFinite(cfg.musicVolume) ? cfg.musicVolume : 75;
      els.toggleSound.checked = Boolean(cfg.sound);
      els.toggleMusic.checked = Boolean(cfg.music);
      els.toggleVibration.checked = Boolean(cfg.vibration);
      els.rangeSfxVol.value = sfxVol;
      els.rangeMusicVol.value = musicVol;
      if (els.valSfxVol) els.valSfxVol.textContent = `${sfxVol}%`;
      if (els.valMusicVol) els.valMusicVol.textContent = `${musicVol}%`;
      if (els.selectLanguage) els.selectLanguage.value = cfg.language || 'en';
      els.togglePauseSound.textContent = cfg.sound ? 'SOUND: ON' : 'SOUND: OFF';
      resetConfirmArmed = false;
      els.btnResetSave.textContent = I18n ? I18n.getText(cfg.language || 'en', 'resetProgress') : 'RESET PROGRESS';
    }

    function runSimulatedRewarded(onSuccess) {
      els.adModal.classList.remove('hidden');
      let left = 3;
      els.adCountdown.textContent = `${left}s`;
      els.adBar.style.width = '0%';
      clearInterval(adTimerId);
      const startTime = Date.now();
      adTimerId = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        const pct = Math.min(100, (elapsed / 3) * 100);
        els.adBar.style.width = `${pct}%`;
        const rem = Math.max(0, Math.ceil(3 - elapsed));
        if (rem !== left) {
          left = rem;
          els.adCountdown.textContent = `${left}s`;
        }
        if (elapsed >= 3) {
          clearInterval(adTimerId);
          els.adModal.classList.add('hidden');
          if (onSuccess) onSuccess();
        }
      }, 60);
    }

    function runRewardedAdAction(success, failure) {
      if (rewardPending || retryPending) return;
      rewardPending = true;
      const origin = navigationId;
      function finish(callback) {
        if (!rewardPending || origin !== navigationId) return;
        rewardPending = false;
        callback();
      }
      const onRewarded = () => finish(success);
      const onUnavailable = () => finish(failure);
      if (platform) {
        platform.showRewardedAd(onRewarded, onUnavailable).then((handled) => {
          if (handled) return;
          if (document.documentElement.hasAttribute('data-y8-build') || (crazyGames && crazyGames.isAvailable())) {
            if (onUnavailable) onUnavailable();
          } else {
            runSimulatedRewarded(onRewarded);
          }
        }).catch(onUnavailable);
        return;
      }
      if (crazyGames && crazyGames.showRewardedAd(onRewarded, onUnavailable)) {
        return;
      }
      if (document.documentElement.hasAttribute('data-y8-build') || (crazyGames && crazyGames.isAvailable())) {
        if (onUnavailable) onUnavailable();
        return;
      }
      runSimulatedRewarded(onRewarded);
    }

    function startReviveFlow() {
      if (rewardPending || retryPending || engine.state.phase !== 'gameover') return;
      audio.playClick();
      if (reviveReady) {
        if (document.hidden || y8?.isAdPlaying()) return;
        reviveReady = false;
        if (engine.revive()) {
          els.gameoverModal.classList.add('hidden');
          crazyGames?.gameplayStart();
        }
        return;
      }
      els.btnRevive.disabled = true;
      els.btnRevive.textContent = 'LOADING AD...';
      runRewardedAdAction(() => {
        reviveReady = true;
        els.btnRevive.disabled = false;
        els.btnRevive.textContent = 'CONTINUE FLIGHT';
      }, () => {
        els.btnRevive.disabled = false;
        els.btnRevive.textContent = 'TRY REVIVE AD AGAIN';
        showToast('Ad unavailable or closed early.');
      });
    }

    function startDoubleCrystalsFlow() {
      if (rewardPending || retryPending || doubleClaimedForRun || lastRunCrystalsForDouble <= 0) return;
      audio.playClick();
      els.btnDoubleCrystals.disabled = true;
      els.btnDoubleCrystals.textContent = 'LOADING AD...';
      runRewardedAdAction(
        () => {
          doubleClaimedForRun = true;
          const added = storage.doubleRunCrystals(saveStateRef.current, lastRunCrystalsForDouble);
          audio.playCrystal('special');
          els.goCrystals.textContent = `+${lastRunCrystalsForDouble + added}`;
          els.btnDoubleCrystals.disabled = true;
          els.btnDoubleCrystals.classList.add('btn-disabled');
          els.btnDoubleCrystals.textContent = `DOUBLED (+${added}◆ CLAIMED)`;
          els.gameoverModal.classList.remove('hidden');
          refreshMenuStats();
          showToast(`2X BONUS: +${added} ◆ ADDED!`);
        },
        () => {
          els.btnDoubleCrystals.disabled = false;
          els.btnDoubleCrystals.textContent = 'TRY 2X AD AGAIN';
          showToast('Ad unavailable or closed early.');
          els.gameoverModal.classList.remove('hidden');
        }
      );
    }

    function bindEvents() {
      document.getElementById('btn-practice-jump').addEventListener('click', startPractice);
      document.getElementById('btn-practice-again').addEventListener('click', startPractice);
      document.getElementById('btn-practice-menu').addEventListener('click', showMenu);
      document.getElementById('btn-play').addEventListener('click', () => {
        const pilot = saveStateRef.current && saveStateRef.current.pilot;
        if (pilot && !pilot.nameConfirmed && els.pilotNameModal) {
          audio.unlock();
          audio.playClick();
          const inp = document.getElementById('input-quick-name');
          const errEl = document.getElementById('quick-name-err');
          if (errEl) errEl.classList.add('hidden');
          if (inp) {
            inp.value = pilot.callsign && pilot.callsign !== 'ACE-01' ? pilot.callsign : '';
          }
          els.pilotNameModal.classList.remove('hidden');
          if (inp) inp.focus();
          return;
        }
        startGameplay(null);
      });

      const btnQuickLaunch = document.getElementById('btn-quick-name-launch');
      const inputQuickName = document.getElementById('input-quick-name');
      const submitQuickName = () => {
        const val = inputQuickName ? inputQuickName.value : '';
        const errEl = document.getElementById('quick-name-err');
        const res = storage.setCallsign(saveStateRef.current, val);
        if (!res.ok) {
          audio.playCrash('asteroid');
          if (errEl) {
            errEl.textContent = 'Enter 2-14 letters, numbers, - or _';
            errEl.classList.remove('hidden');
          }
          if (inputQuickName) inputQuickName.focus();
          return;
        }
        if (errEl) errEl.classList.add('hidden');
        if (els.pilotNameModal) els.pilotNameModal.classList.add('hidden');
        refreshMenuStats();
        renderRanks();
        syncRemoteLeaderboard({ submit: true });
        showToast(`WELCOME PILOT ${res.callsign}!`);
        startGameplay(null);
      };
      if (btnQuickLaunch) {
        btnQuickLaunch.addEventListener('click', submitQuickName);
      }
      if (inputQuickName) {
        inputQuickName.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submitQuickName();
          }
        });
      }

      document.getElementById('btn-browse-catalog').addEventListener('click', (event) => {
        els.hangarModal.classList.add('hidden');
        setShopTab(event.currentTarget.dataset.category);
        els.shopModal.classList.remove('hidden');
        els.shopModal.querySelector('.shop-tab.active').focus();
      });

      document.querySelectorAll('[data-loadout-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.unlock();
          audio.playClick();
          setHangarTab(btn.dataset.loadoutTab);
          els.hangarModal.classList.remove('hidden');
        });
      });

      els.endlessDiffRow.querySelectorAll('[data-endless-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.playClick();
          saveStateRef.current.settings = saveStateRef.current.settings || {};
          saveStateRef.current.settings.endlessMode = btn.dataset.endlessMode;
          storage.save(saveStateRef.current);
          refreshMenuStats();
        });
      });

      els.levelsDiffTabs.querySelectorAll('[data-diff-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.playClick();
          activeDiffFilter = btn.dataset.diffFilter;
          renderLevels();
        });
      });

      document.getElementById('btn-levels').addEventListener('click', () => {
        audio.unlock();
        audio.playClick();
        renderLevels();
        els.levelsModal.classList.remove('hidden');
      });

      document.getElementById('btn-pilot').addEventListener('click', () => {
        audio.unlock();
        audio.playClick();
        renderPilotModal();
        els.pilotModal.classList.remove('hidden');
      });

      document.getElementById('btn-hangar').addEventListener('click', () => {
        audio.unlock();
        audio.playClick();
        setHangarTab('ships');
        els.hangarModal.classList.remove('hidden');
      });

      els.tabHangarShips.addEventListener('click', () => {
        audio.playClick();
        setHangarTab('ships');
      });

      els.tabHangarSkins.addEventListener('click', () => {
        audio.playClick();
        setHangarTab('skins');
      });

      els.tabHangarThemes.addEventListener('click', () => {
        audio.playClick();
        setHangarTab('themes');
      });

      document.getElementById('btn-shop').addEventListener('click', () => {
        audio.unlock();
        audio.playClick();
        setShopTab('ships');
        els.shopModal.classList.remove('hidden');
      });

      els.tabShopShips.addEventListener('click', () => {
        audio.playClick();
        setShopTab('ships');
      });

      els.tabShopSkins.addEventListener('click', () => {
        audio.playClick();
        setShopTab('skins');
      });

      els.tabShopThemes.addEventListener('click', () => {
        audio.playClick();
        setShopTab('themes');
      });

      els.tabShopUpgrades.addEventListener('click', () => {
        audio.playClick();
        setShopTab('upgrades');
      });

      document.getElementById('btn-missions').addEventListener('click', () => {
        audio.unlock();
        audio.playClick();
        const defaultTab = storage.canClaimLoginReward(saveStateRef.current) ? 'streak' : 'daily';
        setRewardsTab(defaultTab);
        els.missionsModal.classList.remove('hidden');
      });

      els.tabRewDaily.addEventListener('click', () => {
        audio.playClick();
        setRewardsTab('daily');
      });

      document.querySelectorAll('.booster-chip').forEach((chip) => {
        chip.setAttribute('aria-pressed', 'false');
        chip.addEventListener('click', () => {
          const bType = chip.dataset.booster;
          const costs = { overdrive: 15, magnetSurge: 12, aegisSurge: 18 };
          const reserved = Object.keys(costs).reduce((sum, key) => sum + (activeBoosters[key] ? costs[key] : 0), 0);
          const s = saveStateRef.current;
          if (!activeBoosters[bType]) {
            if (s.crystals - reserved < costs[bType]) {
              audio.playCrash('asteroid');
              showToast(`Need ${costs[bType]}◆ crystals!`);
              return;
            }
            activeBoosters[bType] = true;
            chip.setAttribute('aria-pressed', 'true');
            chip.classList.add('active');
            audio.playCrystal('special');
          } else {
            activeBoosters[bType] = false;
            chip.setAttribute('aria-pressed', 'false');
            chip.classList.remove('active');
            audio.playClick();
          }
        });
      });

      els.tabRewStreak.addEventListener('click', () => {
        audio.playClick();
        setRewardsTab('streak');
      });

      els.tabRewMedals.addEventListener('click', () => {
        audio.playClick();
        setRewardsTab('medals');
      });

      els.btnNextLevel.addEventListener('click', () => {
        const nextLvl = activeLevelId ? Config.getLevelById(activeLevelId + 1) : null;
        if (nextLvl) startGameplay(nextLvl);
        else showMenu();
      });

      document.getElementById('btn-lc-retry').addEventListener('click', retryWithAdCheck);
      document.getElementById('btn-lc-menu').addEventListener('click', () => {
        audio.playClick();
        showMenu();
        renderLevels();
        els.levelsModal.classList.remove('hidden');
      });

      if (els.tabAuthSignIn) {
        els.tabAuthSignIn.addEventListener('click', () => {
          audio.playClick();
          setAuthMode('signin');
        });
      }

      if (els.tabAuthSignUp) {
        els.tabAuthSignUp.addEventListener('click', () => {
          audio.playClick();
          setAuthMode('signup');
        });
      }

      if (els.btnPilotSwitchToggle) {
        els.btnPilotSwitchToggle.addEventListener('click', () => {
          audio.playClick();
          switchFormOpen = !switchFormOpen;
          if (els.pilotAuthFormCard) els.pilotAuthFormCard.classList.toggle('hidden', !switchFormOpen);
        });
      }

      if (els.btnTogglePin) {
        els.btnTogglePin.addEventListener('click', () => {
          const nextType = els.inputPilotPin.type === 'password' ? 'text' : 'password';
          els.inputPilotPin.type = nextType;
          if (els.inputPilotPinConfirm) els.inputPilotPinConfirm.type = nextType;
          els.btnTogglePin.textContent = nextType === 'text' ? 'HIDE' : 'SHOW';
        });
      }

      [els.inputPilotCallsign, els.inputPilotPin, els.inputPilotPinConfirm].forEach((inp) => {
        if (!inp) return;
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            els.btnPilotLogin.click();
          }
        });
      });

      els.btnPilotLogin.addEventListener('click', () => {
        audio.playClick(true);
        if (authMode === 'signup' && els.inputPilotPinConfirm) {
          if (els.inputPilotPin.value !== els.inputPilotPinConfirm.value) {
            showPilotMessage('PIN and Confirm PIN do not match.', true);
            return;
          }
        }
        const res = storage.loginPilot(
          saveStateRef.current,
          els.inputPilotCallsign.value,
          els.inputPilotPin.value,
          undefined,
          { mode: authMode }
        );
        if (!res.ok) {
          showPilotMessage(res.reason, true);
          return;
        }
        saveStateRef.current = res.state;
        switchFormOpen = false;
        els.inputPilotPin.value = '';
        if (els.inputPilotPinConfirm) els.inputPilotPinConfirm.value = '';
        audio.playCrystal('rare');
        refreshMenuStats();
        refreshPreview();
        renderPilotModal();
        const msg = res.created ? `Account created: ${res.state.pilot.callsign}` : `Signed in as ${res.state.pilot.callsign}`;
        showPilotMessage(msg, false);
        showToast(msg.toUpperCase());
      });

      els.btnPilotLogout.addEventListener('click', () => {
        audio.playClick(true);
        switchFormOpen = false;
        saveStateRef.current = storage.logoutPilot(saveStateRef.current);
        refreshMenuStats();
        refreshPreview();
        renderPilotModal();
        showPilotMessage('Signed out · Switched to Guest (ACE-01).', false);
        showToast('SIGNED OUT · GUEST MODE');
      });

      els.btnExportSave.addEventListener('click', async () => {
        audio.playClick();
        const code = storage.exportSaveCode(saveStateRef.current);
        els.inputImportSave.value = code;
        const ok = await copyText(code);
        showPilotMessage(
          ok ? 'Save code copied to box/clipboard!' : 'Save code generated in box below — copy it!',
          false
        );
      });

      els.btnImportSave.addEventListener('click', () => {
        audio.playClick();
        const res = storage.importSaveCode(els.inputImportSave.value);
        if (!res.ok) {
          showPilotMessage(res.reason, true);
          return;
        }
        saveStateRef.current = res.state;
        refreshMenuStats();
        refreshPreview();
        renderPilotModal();
        showPilotMessage('Save data restored successfully!', false);
      });

      document.getElementById('btn-settings').addEventListener('click', () => {
        audio.unlock();
        audio.playClick();
        syncSettingsUI();
        els.settingsModal.classList.remove('hidden');
      });

      document.getElementById('btn-ranks').addEventListener('click', async () => {
        audio.unlock();
        audio.playClick();
        if (y8 && y8.isAvailable() && await y8.showLeaderboard()) {
          return;
        }
        renderRanks();
        els.ranksModal.classList.remove('hidden');
        syncRemoteLeaderboard({ submit: false });
      });

      const btnRanksEdit = document.getElementById('btn-ranks-edit-name');
      if (btnRanksEdit) {
        btnRanksEdit.addEventListener('click', () => {
          audio.playClick();
          hideAllModals();
          renderPilotModal();
          els.pilotModal.classList.remove('hidden');
          const editor = document.getElementById('pilot-callsign-editor');
          const input = document.getElementById('input-edit-callsign');
          if (editor && input) {
            editor.classList.remove('hidden');
            input.value = saveStateRef.current.pilot.callsign || 'ACE-01';
            input.focus();
          }
        });
      }

      const btnEditCallsign = document.getElementById('btn-edit-callsign');
      const btnSaveCallsign = document.getElementById('btn-save-callsign');
      const btnCancelCallsign = document.getElementById('btn-cancel-callsign');
      const editorWrap = document.getElementById('pilot-callsign-editor');
      const inputEdit = document.getElementById('input-edit-callsign');

      if (btnEditCallsign) {
        btnEditCallsign.addEventListener('click', () => {
          audio.playClick();
          if (editorWrap && inputEdit) {
            editorWrap.classList.toggle('hidden');
            inputEdit.value = saveStateRef.current.pilot.callsign || 'ACE-01';
            inputEdit.focus();
          }
        });
      }

      if (btnCancelCallsign) {
        btnCancelCallsign.addEventListener('click', () => {
          audio.playClick();
          if (editorWrap) editorWrap.classList.add('hidden');
        });
      }

      if (btnSaveCallsign) {
        btnSaveCallsign.addEventListener('click', () => {
          const newName = inputEdit ? inputEdit.value : '';
          const res = storage.setCallsign(saveStateRef.current, newName);
          if (res.ok) {
            audio.playCrystal('special');
            refreshMenuStats();
            renderPilotModal();
            renderRanks();
            syncRemoteLeaderboard({ submit: true });
            if (editorWrap) editorWrap.classList.add('hidden');
            showToast(`PILOT CALLSIGN UPDATED TO ${res.callsign}!`);
          } else {
            audio.playCrash('asteroid');
            showToast('Invalid name (use 2-14 letters/numbers)');
          }
        });
      }

      const btnShareScore = document.getElementById('btn-share-score');
      const inputShareFallback = document.getElementById('input-share-fallback');
      if (inputShareFallback) {
        inputShareFallback.addEventListener('click', () => inputShareFallback.select());
      }
      if (btnShareScore) {
        const setShareFeedback = (label, toastMsg) => {
          clearTimeout(shareResetTimerId);
          btnShareScore.textContent = label;
          btnShareScore.classList.add('copied');
          if (toastMsg) showToast(toastMsg);
          shareResetTimerId = setTimeout(() => {
            btnShareScore.textContent = 'Share score';
            btnShareScore.classList.remove('copied');
          }, 2200);
        };

        btnShareScore.addEventListener('click', async () => {
          if (shareInFlight) return;
          audio.playClick();
          const { title, text, url, copyMessage } = buildScoreSharePayload();

          const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
          const isMobileOrCap = Boolean(
            (platform && typeof platform.isNativeAndroid === 'function' && platform.isNativeAndroid()) ||
            /Android|iPhone|iPad|iPod/i.test(ua)
          );
          const canNativeShare = Boolean(
            isMobileOrCap &&
            ((platform && typeof platform.hasNativeShare === 'function' && platform.hasNativeShare()) ||
              (typeof navigator !== 'undefined' && typeof navigator.share === 'function'))
          );

          if (canNativeShare) {
            shareInFlight = true;
            try {
              const res = platform && typeof platform.shareScore === 'function'
                ? await platform.shareScore({ title, text, url })
                : await navigator.share(url ? { title, text, url } : { title, text }).then(() => ({ ok: true })).catch((err) => ({
                    ok: false,
                    aborted: Boolean(err && err.name === 'AbortError'),
                  }));
              if (res && res.ok) {
                setShareFeedback('SHARED ✓', 'SCORE SHARED!');
                return;
              }
              if (res && res.aborted) {
                return;
              }
            } finally {
              shareInFlight = false;
            }
          }

          const copied = await copyText(copyMessage);
          if (copied) {
            setShareFeedback('COPIED TO CLIPBOARD ✓', 'SCORE COPIED! PASTE TO SHARE');
          } else {
            showShareFallbackBox(copyMessage);
            showToast('COPY YOUR SCORE TEXT BELOW');
          }
        });
      }

      document.getElementById('btn-review-rate').addEventListener('click', async () => {
        audio.playCrystal('rare');
        els.reviewModal.classList.add('hidden');
        const handled = platform && platform.requestInAppReview ? await platform.requestInAppReview() : false;
        if (!handled && global.open) {
          global.open('https://play.google.com/store/apps/details?id=com.orbitheist.game', '_blank', 'noopener');
        }
        showToast('THANK YOU FOR THE 5★ SUPPORT!');
      });

      document.getElementById('btn-review-later').addEventListener('click', () => {
        audio.playClick();
        els.reviewModal.classList.add('hidden');
      });

      document.getElementById('btn-guide').addEventListener('click', () => {
        audio.unlock();
        audio.playClick();
        els.guideModal.classList.remove('hidden');
      });

      document.getElementById('btn-privacy').addEventListener('click', () => {
        audio.playClick();
        els.settingsModal.classList.add('hidden');
        els.privacyModal.classList.remove('hidden');
      });

      document.querySelectorAll('[data-close-modal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.playClick();
          hideAllModals();
        });
      });

      document.getElementById('btn-pause').addEventListener('click', (e) => {
        e.stopPropagation();
        audio.playClick();
        const next = engine.togglePause();
        if (next === 'paused') {
          if (crazyGames) crazyGames.gameplayStop();
          syncSettingsUI();
          els.pauseModal.classList.remove('hidden');
        } else {
          if (crazyGames) crazyGames.gameplayStart();
          els.pauseModal.classList.add('hidden');
        }
      });

      document.getElementById('btn-resume').addEventListener('click', () => {
        audio.playClick();
        els.pauseModal.classList.add('hidden');
        if (engine.state.phase === 'paused') {
          engine.togglePause();
          if (crazyGames) crazyGames.gameplayStart();
        }
      });

      document.getElementById('btn-pause-restart').addEventListener('click', retryWithAdCheck);
      document.getElementById('btn-pause-menu').addEventListener('click', () => {
        audio.playClick();
        showMenu();
      });

      els.togglePauseSound.addEventListener('click', () => {
        saveStateRef.current.settings.sound = !saveStateRef.current.settings.sound;
        storage.save(saveStateRef.current);
        syncSettingsUI();
        audio.playClick();
      });

      document.getElementById('btn-retry').addEventListener('click', retryWithAdCheck);
      document.getElementById('btn-go-menu').addEventListener('click', () => {
        audio.playClick();
        showMenu();
      });
      els.btnRevive.addEventListener('click', startReviveFlow);
      els.btnDoubleCrystals.addEventListener('click', startDoubleCrystalsFlow);

      els.toggleSound.addEventListener('change', () => {
        saveStateRef.current.settings.sound = els.toggleSound.checked;
        storage.save(saveStateRef.current);
        audio.playClick(true);
      });

      els.rangeSfxVol.addEventListener('input', () => {
        const val = Number(els.rangeSfxVol.value);
        saveStateRef.current.settings.sfxVolume = val;
        if (els.valSfxVol) els.valSfxVol.textContent = `${val}%`;
        storage.save(saveStateRef.current);
      });

      els.toggleMusic.addEventListener('change', () => {
        saveStateRef.current.settings.music = els.toggleMusic.checked;
        storage.save(saveStateRef.current);
        audio.playClick(true);
        audio.syncMusic();
      });

      els.rangeMusicVol.addEventListener('input', () => {
        const val = Number(els.rangeMusicVol.value);
        saveStateRef.current.settings.musicVolume = val;
        if (els.valMusicVol) els.valMusicVol.textContent = `${val}%`;
        storage.save(saveStateRef.current);
        audio.applyVolumeSettings();
      });

      els.toggleVibration.addEventListener('change', () => {
        saveStateRef.current.settings.vibration = els.toggleVibration.checked;
        storage.save(saveStateRef.current);
        audio.playClick(true);
      });

      if (els.selectLanguage) {
        els.selectLanguage.addEventListener('change', () => {
          saveStateRef.current.settings.language = els.selectLanguage.value;
          storage.save(saveStateRef.current);
          applyLanguage();
          audio.playClick();
        });
      }

      els.inputCustomMusic.addEventListener('change', () => {
        const file = els.inputCustomMusic.files && els.inputCustomMusic.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        audio.setCustomTrackUrl(url);
        els.btnClearMusic.classList.remove('hidden');
      });

      els.btnClearMusic.addEventListener('click', () => {
        audio.playClick();
        els.inputCustomMusic.value = '';
        els.btnClearMusic.classList.add('hidden');
        audio.setCustomTrackUrl(null);
      });

      let resetArmTimer = null;
      els.btnResetSave.addEventListener('click', () => {
        if (!resetConfirmArmed) {
          resetConfirmArmed = true;
          els.btnResetSave.textContent = 'TAP AGAIN TO CONFIRM';
          clearTimeout(resetArmTimer);
          resetArmTimer = setTimeout(() => {
            resetConfirmArmed = false;
            const lang = (saveStateRef.current.settings && saveStateRef.current.settings.language) || 'en';
            els.btnResetSave.textContent = I18n ? I18n.getText(lang, 'resetProgress') : 'RESET PROGRESS';
          }, 4000);
          return;
        }
        clearTimeout(resetArmTimer);
        resetConfirmArmed = false;
        saveStateRef.current = storage.resetAll();
        audio.syncMusic();
        syncSettingsUI();
        applyLanguage();
        refreshMenuStats();
        refreshPreview();
      });
    }

    // Keep keyboard navigation in the visible dialog, even when a reward opens over a result.
    const dialogs = Array.from(document.querySelectorAll('.modal-backdrop'));
    let lastDialog = null;
    let opener = null;
    function syncDialogFocus() {
      const top = dialogs.filter(dialog => !dialog.classList.contains('hidden')).pop();
      if (top === lastDialog) return;
      if (top && !lastDialog) opener = document.activeElement;
      els.mainMenu.inert = Boolean(top);
      const hud = document.getElementById('screen-hud');
      hud.inert = Boolean(top);
      dialogs.forEach(dialog => { dialog.inert = Boolean(top && dialog !== top); });
      if (top) {
        const initial = top.querySelector('#btn-resume, #btn-retry, #btn-next-level, .shop-tab.active') ||
          top.querySelector('button:not(:disabled)');
        initial?.focus({ preventScroll: true });
      } else if (opener?.getClientRects().length) {
        opener.focus({ preventScroll: true });
      }
      lastDialog = top;
    }
    const dialogChanges = new MutationObserver(syncDialogFocus);
    dialogs.forEach(dialog => {
      const title = dialog.querySelector('h2');
      if (title) {
        title.id ||= dialog.id + '-title';
        dialog.setAttribute('role', 'dialog');
        dialog.setAttribute('aria-modal', 'true');
        dialog.setAttribute('aria-labelledby', title.id);
      }
      dialogChanges.observe(dialog, { attributes: true, attributeFilter: ['class'] });
    });
    bindEvents();
    showMenu();

    return {
      updateHud,
      showGameOver,
      showLevelClear,
      showMenu,
      startGameplay,
      retryWithAdCheck,
      isAnyModalOpen,
      closeTopModal: () => {
        if (!isAnyModalOpen()) return false;
        const open = [...document.querySelectorAll('.modal-backdrop:not(.hidden)')].pop();
        const close = open?.querySelector('[data-close-modal], #btn-review-later, #btn-go-menu, #btn-lc-menu, #btn-practice-menu');
        if (!close) return false;
        if (close.hasAttribute('data-close-modal')) open.classList.add('hidden');
        else close.click();
        return true;
      },
      isReviveReady: () => Boolean(reviveReady),
      continueRevive: startReviveFlow,
      canQuickRetry: () => !reviveReady && !rewardPending && !retryPending && Date.now() - gameOverOpenedAt > 450,
      toggleMute: () => {
        const s = saveStateRef.current;
        if (!s.settings) s.settings = {};
        const nextSound = !s.settings.sound;
        s.settings.sound = nextSound;
        s.settings.music = nextSound;
        storage.save(s);
        audio.syncMusic();
        syncSettingsUI();
        showToast(nextSound ? 'AUDIO: UNMUTED' : 'AUDIO: MUTED');
      },
    };
  }

  global.OrbitHeist = global.OrbitHeist || {};
  global.OrbitHeist.UI = { createUIController };
})(window);

