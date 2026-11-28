(function (global) {
  'use strict';

  const Config =
    typeof module !== 'undefined' && module.exports
      ? require('./config')
      : global.OrbitHeist.Config;

  const STORAGE_KEY = 'orbit_heist_save_v1';
  const ACCOUNTS_KEY = 'orbit_heist_accounts_v1';
  const GUEST_KEY = 'orbit_heist_guest_v1';

  function hashPin(pin) {
    const str = String(pin || '');
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function getTodayKey(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getPrevDayKey(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() - 1);
    return getTodayKey(dt);
  }

  function createMemoryStorage() {
    const map = new Map();
    return {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
      removeItem: (k) => map.delete(k),
    };
  }

  function resolveStorage(customStorage) {
    if (customStorage) return customStorage;
    try {
      if (typeof global.localStorage !== 'undefined') {
        return global.localStorage;
      }
    } catch (_) {
      // Ignore restricted localStorage access
    }
    return createMemoryStorage();
  }

  function buildDailyMissions(dateKey) {
    // Deterministic 3-mission selection per date so refreshing doesn't reroll missions
    const pool = Config.CONFIG.MISSION_POOL;
    let seed = 0;
    for (let i = 0; i < dateKey.length; i += 1) {
      seed = (seed * 31 + dateKey.charCodeAt(i)) >>> 0;
    }
    const chosen = [];
    const usedIndices = new Set();
    let idx = seed % pool.length;
    while (chosen.length < 3 && usedIndices.size < pool.length) {
      if (!usedIndices.has(idx)) {
        usedIndices.add(idx);
        const tpl = pool[idx];
        chosen.push({
          id: tpl.id,
          title: tpl.title,
          desc: tpl.desc,
          type: tpl.type,
          target: tpl.target,
          reward: tpl.reward,
          progress: 0,
          claimed: false,
        });
      }
      idx = (idx + 2) % pool.length;
    }
    return { date: dateKey, items: chosen };
  }

  function createDefaultState(dateKey) {
    const today = dateKey || getTodayKey();
    return {
      bestScore: 0,
      crystals: 0,
      firstOrbitCaptured: false,
      totalRuns: 0,
      totalTransfers: 0,
      totalCrystalsEarned: 0,
      maxStreakEver: 0,
      unlockedShips: ['interceptor'],
      equippedShip: 'interceptor',
      unlockedSkins: ['classic'],
      equippedSkin: 'classic',
      unlockedThemes: ['deep_void'],
      equippedTheme: 'deep_void',
      reviewPrompted: false,
      upgrades: {
        startShield: 0,
        powerDuration: 0,
        magnetRange: 0,
        crystalBoost: 0,
      },
      settings: {
        sound: true,
        music: true,
        vibration: true,
        sfxVolume: 85,
        musicVolume: 75,
        language: 'en',
        endlessMode: 'arcade',
      },
      dailyMissions: buildDailyMissions(today),
      levelProgress: {},
      loginStreak: {
        count: 0,
        lastClaimDate: null,
      },
      claimedAchievements: [],
      pilot: {
        mode: 'guest',
        callsign: 'ACE-01',
        avatar: 'interceptor',
        loggedIn: false,
        nameConfirmed: false,
      },
    };
  }

  function normalizeLoadedState(parsed, today) {
    let state = createDefaultState(today);
    if (parsed && typeof parsed === 'object') {
      state = {
        ...state,
        bestScore: Number.isFinite(parsed.bestScore) ? Math.max(0, parsed.bestScore) : 0,
        crystals: Number.isFinite(parsed.crystals) ? Math.max(0, parsed.crystals) : 0,
        firstOrbitCaptured: parsed.firstOrbitCaptured === true || parsed.bestScore > 0,
        totalRuns: Number.isFinite(parsed.totalRuns) ? Math.max(0, parsed.totalRuns) : 0,
        totalTransfers: Number.isFinite(parsed.totalTransfers) ? Math.max(0, parsed.totalTransfers) : 0,
        totalCrystalsEarned: Number.isFinite(parsed.totalCrystalsEarned)
          ? Math.max(0, parsed.totalCrystalsEarned)
          : Math.max(0, parsed.crystals || 0),
        maxStreakEver: Number.isFinite(parsed.maxStreakEver) ? Math.max(0, parsed.maxStreakEver) : 0,
        unlockedShips: Array.isArray(parsed.unlockedShips) && parsed.unlockedShips.length
          ? Array.from(new Set(['interceptor', ...parsed.unlockedShips]))
          : ['interceptor'],
        equippedShip: typeof parsed.equippedShip === 'string' ? parsed.equippedShip : 'interceptor',
        unlockedSkins: Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length
          ? Array.from(new Set(['classic', ...parsed.unlockedSkins.filter(id => Config.getSkinById(id).id === id)]))
          : ['classic'],
        equippedSkin: typeof parsed.equippedSkin === 'string' ? parsed.equippedSkin : 'classic',
        unlockedThemes: Array.isArray(parsed.unlockedThemes) && parsed.unlockedThemes.length
          ? Array.from(new Set(['deep_void', ...parsed.unlockedThemes]))
          : ['deep_void'],
        equippedTheme: typeof parsed.equippedTheme === 'string' ? parsed.equippedTheme : 'deep_void',
        reviewPrompted: Boolean(parsed.reviewPrompted),
        upgrades: {
          ...state.upgrades,
          ...(parsed.upgrades || {}),
        },
        settings: {
          ...state.settings,
          ...(parsed.settings || {}),
        },
        dailyMissions:
          parsed.dailyMissions && parsed.dailyMissions.date === today && Array.isArray(parsed.dailyMissions.items)
            ? parsed.dailyMissions
            : buildDailyMissions(today),
        levelProgress:
          parsed.levelProgress && typeof parsed.levelProgress === 'object' ? parsed.levelProgress : {},
        loginStreak:
          parsed.loginStreak && typeof parsed.loginStreak === 'object'
            ? {
                count: Number.isFinite(parsed.loginStreak.count) ? Math.max(0, parsed.loginStreak.count) : 0,
                lastClaimDate: parsed.loginStreak.lastClaimDate || null,
              }
            : state.loginStreak,
        claimedAchievements: Array.isArray(parsed.claimedAchievements)
          ? Array.from(new Set(parsed.claimedAchievements))
          : [],
        pilot:
          parsed.pilot && typeof parsed.pilot === 'object'
            ? (() => {
                const savedName = typeof parsed.pilot.callsign === 'string' && parsed.pilot.callsign.trim()
                  ? parsed.pilot.callsign.trim().slice(0, 16)
                  : 'ACE-01';
                const logged = Boolean(parsed.pilot.loggedIn);
                return {
                  mode: parsed.pilot.mode === 'account' ? 'account' : 'guest',
                  callsign: savedName,
                  avatar: typeof parsed.pilot.avatar === 'string' ? parsed.pilot.avatar : 'interceptor',
                  loggedIn: logged,
                  nameConfirmed: Boolean(parsed.pilot.nameConfirmed || logged || savedName !== 'ACE-01'),
                };
              })()
            : state.pilot,
      };
      if (!state.unlockedShips.includes(state.equippedShip)) {
        state.equippedShip = 'interceptor';
      }
      if (!state.unlockedSkins.includes(state.equippedSkin)) {
        state.equippedSkin = 'classic';
      }
      if (!state.unlockedThemes.includes(state.equippedTheme)) {
        state.equippedTheme = 'deep_void';
      }
    }
    return state;
  }

  function createStorageManager(customStorage) {
    const backend = resolveStorage(customStorage);

    function load(dateObj) {
      const today = getTodayKey(dateObj);
      let state = createDefaultState(today);
      try {
        const raw = backend.getItem(STORAGE_KEY);
        if (raw) {
          state = normalizeLoadedState(JSON.parse(raw), today);
        }
      } catch (_) {
        state = createDefaultState(today);
      }
      save(state);
      return state;
    }

    function readJson(key, fallback) {
      try {
        const raw = backend.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : fallback;
      } catch (_) {
        return fallback;
      }
    }

    function writeJson(key, value) {
      try {
        backend.setItem(key, JSON.stringify(value));
      } catch (_) {
        // Ignore quota errors
      }
    }

    function readAccounts() {
      return readJson(ACCOUNTS_KEY, {});
    }

    function writeAccounts(accounts) {
      writeJson(ACCOUNTS_KEY, accounts);
    }

    function save(state) {
      try {
        backend.setItem(STORAGE_KEY, JSON.stringify(state));
        if (state.pilot && state.pilot.loggedIn && state.pilot.callsign) {
          const key = state.pilot.callsign.toUpperCase();
          const accounts = readAccounts();
          if (accounts[key]) {
            accounts[key].state = state;
            writeAccounts(accounts);
          }
        } else {
          writeJson(GUEST_KEY, state);
        }
      } catch (_) {
        // Ignore quota errors
      }
      return state;
    }

    function applyMissionRunStats(state, score, crystals, powerups, maxStreak, dateObj) {
      const today = getTodayKey(dateObj);
      if (!state.dailyMissions || state.dailyMissions.date !== today) {
        state.dailyMissions = buildDailyMissions(today);
      }
      state.crystals += crystals;
      state.totalCrystalsEarned = (state.totalCrystalsEarned || 0) + crystals;
      state.totalRuns += 1;
      state.totalTransfers += score;
      state.maxStreakEver = Math.max(state.maxStreakEver || 0, maxStreak || 0);

      for (const m of state.dailyMissions.items) {
        if (m.claimed) continue;
        if (m.type === 'best_run_score') {
          m.progress = Math.min(m.target, Math.max(m.progress, score));
        } else if (m.type === 'daily_crystals') {
          m.progress = Math.min(m.target, m.progress + crystals);
        } else if (m.type === 'daily_transfers') {
          m.progress = Math.min(m.target, m.progress + score);
        } else if (m.type === 'daily_powerups') {
          m.progress = Math.min(m.target, m.progress + powerups);
        }
      }
    }

    function recordRun(state, runStats, dateObj) {
      const score = Math.max(0, runStats.score || 0);
      const crystals = Math.max(0, runStats.crystals || 0);
      const powerups = Math.max(0, runStats.powerups || 0);
      const maxStreak = Math.max(0, runStats.maxStreak || 0);

      const isNewBest = !runStats.isLevelRun && score > state.bestScore;
      if (isNewBest) {
        state.bestScore = score;
      }
      applyMissionRunStats(state, score, crystals, powerups, maxStreak, dateObj);

      save(state);
      return { isNewBest, state };
    }

    function isLevelUnlocked(state, levelId) {
      if (levelId <= 1) return true;
      const prev = state.levelProgress && state.levelProgress[String(levelId - 1)];
      return Boolean(prev && prev.cleared);
    }

    function getTotalLevelStars(state) {
      if (!state.levelProgress) return 0;
      return Object.values(state.levelProgress).reduce(
        (sum, entry) => sum + (entry && Number.isFinite(entry.stars) ? entry.stars : 0),
        0
      );
    }

    function recordLevelClear(state, levelId, runStats, dateObj) {
      const levelDef = Config.getLevelById(levelId);
      if (!levelDef) {
        return { ok: false, reward: 0, stars: 0 };
      }
      const score = Math.max(0, runStats.score || 0);
      const crystals = Math.max(0, runStats.crystals || 0);
      const powerups = Math.max(0, runStats.powerups || 0);
      const maxStreak = Math.max(0, runStats.maxStreak || 0);
      const stars = Math.max(1, Math.min(3, runStats.stars || 1));

      state.levelProgress = state.levelProgress || {};
      const key = String(levelId);
      const prev = state.levelProgress[key];
      const firstClear = !prev || !prev.cleared;
      const reward = firstClear ? levelDef.reward : Math.max(5, Math.round(levelDef.reward * 0.25));

      state.levelProgress[key] = {
        cleared: true,
        stars: Math.max(prev ? prev.stars : 0, stars),
        bestScore: Math.max(prev ? prev.bestScore : 0, score),
        bestCrystals: Math.max(prev ? prev.bestCrystals : 0, crystals),
      };

      const unlockedRewards = [];
      state.unlockedSkins = state.unlockedSkins || ['classic'];
      state.unlockedShips = state.unlockedShips || ['interceptor'];
      state.unlockedThemes = state.unlockedThemes || ['deep_void'];

      if (levelDef.rewardSkin && !state.unlockedSkins.includes(levelDef.rewardSkin)) {
        const sk = Config.getSkinById(levelDef.rewardSkin);
        if (sk && sk.id === levelDef.rewardSkin) {
          state.unlockedSkins.push(sk.id);
          unlockedRewards.push({ type: 'skin', id: sk.id, name: sk.name });
        }
      }
      if (levelDef.rewardTheme && !state.unlockedThemes.includes(levelDef.rewardTheme)) {
        const th = Config.getThemeById(levelDef.rewardTheme);
        if (th && th.id === levelDef.rewardTheme) {
          state.unlockedThemes.push(th.id);
          unlockedRewards.push({ type: 'theme', id: th.id, name: th.name });
        }
      }
      if (levelDef.rewardShip && !state.unlockedShips.includes(levelDef.rewardShip)) {
        const sh = Config.getShipById(levelDef.rewardShip);
        if (sh && sh.id === levelDef.rewardShip) {
          state.unlockedShips.push(sh.id);
          unlockedRewards.push({ type: 'ship', id: sh.id, name: sh.name });
        }
      }
      const totalStars = getTotalLevelStars(state);
      if (totalStars >= 18 && !state.unlockedSkins.includes('aurora')) {
        const aurora = Config.getSkinById('aurora');
        if (aurora && aurora.id === 'aurora') {
          state.unlockedSkins.push('aurora');
          unlockedRewards.push({ type: 'skin', id: aurora.id, name: aurora.name });
        }
      }
      if (totalStars >= 24 && !state.unlockedThemes.includes('celestial_gold')) {
        const cg = Config.getThemeById('celestial_gold');
        if (cg && cg.id === 'celestial_gold') {
          state.unlockedThemes.push('celestial_gold');
          unlockedRewards.push({ type: 'theme', id: cg.id, name: cg.name });
        }
      }
      if (totalStars >= 30 && !state.unlockedShips.includes('hyperion')) {
        const hyp = Config.getShipById('hyperion');
        if (hyp && hyp.id === 'hyperion') {
          state.unlockedShips.push('hyperion');
          unlockedRewards.push({ type: 'ship', id: hyp.id, name: hyp.name });
        }
      }

      applyMissionRunStats(state, score, crystals + reward, powerups, maxStreak, dateObj);
      save(state);
      return { ok: true, firstClear, reward, stars, unlockedRewards, state };
    }

    function buyCatalogItem(state, itemId, cfg) {
      const item = cfg.lookup(itemId);
      if (!item || item.id !== itemId) {
        return { ok: false, reason: cfg.invalidReason };
      }
      state[cfg.unlockedKey] = state[cfg.unlockedKey] || [cfg.defaultId];
      if (state[cfg.unlockedKey].includes(itemId)) {
        state[cfg.equippedKey] = itemId;
        if (cfg.syncAvatar && state.pilot) state.pilot.avatar = itemId;
        save(state);
        return { ok: true, equipped: true, purchased: false };
      }
      if (item.rewardOnly) {
        return { ok: false, reason: 'reward_only' };
      }
      if (state.crystals < item.price) {
        return { ok: false, reason: 'insufficient_crystals' };
      }
      state.crystals -= item.price;
      state[cfg.unlockedKey].push(itemId);
      state[cfg.equippedKey] = itemId;
      if (cfg.syncAvatar && state.pilot) state.pilot.avatar = itemId;
      save(state);
      return { ok: true, equipped: true, purchased: true };
    }

    function equipCatalogItem(state, itemId, cfg) {
      state[cfg.unlockedKey] = state[cfg.unlockedKey] || [cfg.defaultId];
      if (!state[cfg.unlockedKey].includes(itemId)) {
        return false;
      }
      state[cfg.equippedKey] = itemId;
      if (cfg.syncAvatar && state.pilot) state.pilot.avatar = itemId;
      save(state);
      return true;
    }

    const SHIP_CATALOG = {
      lookup: Config.getShipById,
      unlockedKey: 'unlockedShips',
      equippedKey: 'equippedShip',
      defaultId: 'interceptor',
      invalidReason: 'invalid_ship',
      syncAvatar: true,
    };

    const SKIN_CATALOG = {
      lookup: Config.getSkinById,
      unlockedKey: 'unlockedSkins',
      equippedKey: 'equippedSkin',
      defaultId: 'classic',
      invalidReason: 'invalid_skin',
    };

    const THEME_CATALOG = {
      lookup: Config.getThemeById,
      unlockedKey: 'unlockedThemes',
      equippedKey: 'equippedTheme',
      defaultId: 'deep_void',
      invalidReason: 'invalid_theme',
    };

    const buyShip = (state, shipId) => buyCatalogItem(state, shipId, SHIP_CATALOG);
    const equipShip = (state, shipId) => equipCatalogItem(state, shipId, SHIP_CATALOG);
    const buySkin = (state, skinId) => buyCatalogItem(state, skinId, SKIN_CATALOG);
    const equipSkin = (state, skinId) => equipCatalogItem(state, skinId, SKIN_CATALOG);
    const buyTheme = (state, themeId) => buyCatalogItem(state, themeId, THEME_CATALOG);
    const equipTheme = (state, themeId) => equipCatalogItem(state, themeId, THEME_CATALOG);

    function buyUpgrade(state, upgradeId) {
      const def = Config.getUpgradeById(upgradeId);
      if (!def) {
        return { ok: false, reason: 'invalid_upgrade' };
      }
      state.upgrades = state.upgrades || { startShield: 0, powerDuration: 0, magnetRange: 0 };
      const curLevel = Math.max(0, state.upgrades[upgradeId] || 0);
      if (curLevel >= def.maxLevel) {
        return { ok: false, reason: 'max_level' };
      }
      const cost = Config.getUpgradeCost(def, curLevel);
      if (state.crystals < cost) {
        return { ok: false, reason: 'insufficient_crystals' };
      }
      state.crystals -= cost;
      state.upgrades[upgradeId] = curLevel + 1;
      save(state);
      return { ok: true, level: curLevel + 1, cost };
    }

    function claimMission(state, missionId) {
      const m = state.dailyMissions.items.find((item) => item.id === missionId);
      if (!m || m.claimed || m.progress < m.target) {
        return { ok: false, reward: 0 };
      }
      m.claimed = true;
      state.crystals += m.reward;
      save(state);
      return { ok: true, reward: m.reward };
    }

    function getNextLoginRewardDay(state, dateObj) {
      const today = getTodayKey(dateObj);
      const streak = state.loginStreak || { count: 0, lastClaimDate: null };
      if (!streak.lastClaimDate) return 1;
      if (streak.lastClaimDate === today) return ((streak.count - 1) % 7) + 1;
      const yesterday = getPrevDayKey(today);
      if (streak.lastClaimDate === yesterday) {
        return (streak.count % 7) + 1;
      }
      return 1;
    }

    function canClaimLoginReward(state, dateObj) {
      const today = getTodayKey(dateObj);
      const streak = state.loginStreak || { count: 0, lastClaimDate: null };
      return streak.lastClaimDate !== today;
    }

    function claimLoginReward(state, dateObj) {
      const today = getTodayKey(dateObj);
      if (!canClaimLoginReward(state, dateObj)) {
        return { ok: false, reward: 0, day: getNextLoginRewardDay(state, dateObj), unlockedRewards: [] };
      }
      const day = getNextLoginRewardDay(state, dateObj);
      const reward = Config.CONFIG.LOGIN_REWARDS[day - 1] || 15;
      state.loginStreak = { count: day, lastClaimDate: today };
      state.crystals += reward;
      state.totalCrystalsEarned = (state.totalCrystalsEarned || 0) + reward;
      const unlockedRewards = [];
      state.unlockedSkins = state.unlockedSkins || ['classic'];
      if (day === 7 && !state.unlockedSkins.includes('aurora')) {
        const aurora = Config.getSkinById('aurora');
        if (aurora && aurora.id === 'aurora') {
          state.unlockedSkins.push('aurora');
          unlockedRewards.push({ type: 'skin', id: aurora.id, name: aurora.name });
        }
      }
      save(state);
      return { ok: true, reward, day, unlockedRewards };
    }

    function getAchievementStatValue(state, stat) {
      if (stat === 'unlockedShipsCount') return (state.unlockedShips || []).length;
      if (stat === 'clearedLevelsCount') {
        return Object.values(state.levelProgress || {}).filter((e) => e && e.cleared).length;
      }
      if (stat === 'totalStars') return getTotalLevelStars(state);
      return state[stat] || 0;
    }

    function getAchievementStates(state) {
      const claimed = state.claimedAchievements || [];
      return Config.CONFIG.ACHIEVEMENTS.map((a) => {
        const current = getAchievementStatValue(state, a.stat);
        return {
          ...a,
          progress: Math.min(a.target, current),
          claimed: claimed.includes(a.id),
          ready: !claimed.includes(a.id) && current >= a.target,
        };
      });
    }

    function claimAchievement(state, achievementId) {
      const item = getAchievementStates(state).find((a) => a.id === achievementId);
      if (!item || !item.ready) {
        return { ok: false, reward: 0 };
      }
      state.claimedAchievements = state.claimedAchievements || [];
      state.claimedAchievements.push(achievementId);
      state.crystals += item.reward;
      state.totalCrystalsEarned = (state.totalCrystalsEarned || 0) + item.reward;
      save(state);
      return { ok: true, reward: item.reward };
    }

    function getPilotRank(state) {
      const power = (state.bestScore || 0) + getTotalLevelStars(state) * 3;
      if (power >= 150) return 'GALACTIC LEGEND';
      if (power >= 90) return 'VOID COMMANDER';
      if (power >= 50) return 'APEX ACE';
      if (power >= 25) return 'STAR PHANTOM';
      if (power >= 10) return 'ORBIT RUNNER';
      return 'ROOKIE PILOT';
    }

    function loginPilot(currentState, callsignRaw, pinRaw, dateObj, opts) {
      const mode = (opts && opts.mode) || 'auto'; // 'signin' | 'signup' | 'auto'
      const callsign = String(callsignRaw || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 14);
      const pin = String(pinRaw || '').trim();
      if (callsign.length < 3) {
        return { ok: false, reason: 'Callsign must be at least 3 characters (A-Z, 0-9).' };
      }
      if (pin.length < 4) {
        return { ok: false, reason: 'PIN must be at least 4 digits/characters.' };
      }

      const today = getTodayKey(dateObj);
      if (currentState) save(currentState);
      const accounts = readAccounts();
      const pinHash = hashPin(pin);
      const existing = accounts[callsign];

      if (existing) {
        if (mode === 'signup') {
          return { ok: false, reason: `Callsign ${callsign} already exists. Switch to Sign In.` };
        }
        if (existing.pinHash !== pinHash) {
          return { ok: false, reason: 'Incorrect PIN for this Pilot Callsign.' };
        }
        const restored = normalizeLoadedState(existing.state, today);
        if (currentState && currentState.settings) {
          restored.settings = { ...restored.settings, ...currentState.settings };
        }
        restored.pilot = {
          mode: 'account',
          callsign,
          avatar: restored.equippedShip || 'interceptor',
          loggedIn: true,
        };
        save(restored);
        return { ok: true, created: false, state: restored };
      }

      if (mode === 'signin') {
        return { ok: false, reason: `No Pilot account found for ${callsign}. Switch to Create Account.` };
      }

      const seedSource = currentState && (!currentState.pilot || !currentState.pilot.loggedIn)
        ? currentState
        : createDefaultState(today);
      const migrated = normalizeLoadedState(seedSource, today);
      if (currentState && currentState.settings) {
        migrated.settings = { ...migrated.settings, ...currentState.settings };
      }
      migrated.pilot = {
        mode: 'account',
        callsign,
        avatar: migrated.equippedShip || 'interceptor',
        loggedIn: true,
      };
      accounts[callsign] = { pinHash, state: migrated };
      writeAccounts(accounts);
      save(migrated);
      return { ok: true, created: true, state: migrated };
    }

    function logoutPilot(currentState, dateObj) {
      if (currentState && currentState.pilot && currentState.pilot.loggedIn) {
        save(currentState);
      }
      const today = getTodayKey(dateObj);
      const guestSaved = readJson(GUEST_KEY, null);
      const next = normalizeLoadedState(guestSaved || createDefaultState(today), today);
      if (currentState && currentState.settings) {
        next.settings = { ...next.settings, ...currentState.settings };
      }
      next.pilot = {
        mode: 'guest',
        callsign: 'ACE-01',
        avatar: next.equippedShip || 'interceptor',
        loggedIn: false,
      };
      save(next);
      return next;
    }

    function getSavedAccounts() {
      const accounts = readAccounts();
      return Object.entries(accounts)
        .filter(([, acc]) => acc && acc.state)
        .map(([callsign, acc]) => ({
          callsign,
          bestScore: acc.state.bestScore || 0,
          stars: getTotalLevelStars(acc.state),
          rank: getPilotRank(acc.state),
        }))
        .sort((a, b) => b.bestScore - a.bestScore || b.stars - a.stars);
    }

    function exportSaveCode(state) {
      const payload = JSON.stringify(state);
      if (typeof Buffer !== 'undefined') {
        return Buffer.from(payload, 'utf8').toString('base64');
      }
      return global.btoa(unescape(encodeURIComponent(payload)));
    }

    function importSaveCode(codeRaw, dateObj) {
      try {
        const cleaned = String(codeRaw || '').trim();
        if (!cleaned) return { ok: false, reason: 'Empty save code.' };
        let jsonStr;
        if (typeof Buffer !== 'undefined') {
          jsonStr = Buffer.from(cleaned, 'base64').toString('utf8');
        } else {
          jsonStr = decodeURIComponent(escape(global.atob(cleaned)));
        }
        const parsed = JSON.parse(jsonStr);
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.unlockedShips)) {
          return { ok: false, reason: 'Invalid save code format.' };
        }
        const state = normalizeLoadedState(parsed, getTodayKey(dateObj));
        save(state);
        return { ok: true, state };
      } catch (_) {
        return { ok: false, reason: 'Could not decode save code.' };
      }
    }

    function doubleRunCrystals(state, amount) {
      const bonus = Math.max(0, amount || 0);
      if (bonus <= 0) return 0;
      state.crystals += bonus;
      state.totalCrystalsEarned = (state.totalCrystalsEarned || 0) + bonus;
      save(state);
      return bonus;
    }

    function normalizeCallsign(name) {
      return String(name || '')
        .trim()
        .replace(/\s+/g, '-')
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, '')
        .slice(0, 14);
    }

    function getLeaderboardEntries(state, remoteEntries) {
      const byCallsign = new Map();
      const upsert = (entry, flags) => {
        const clean = normalizeCallsign(entry && entry.callsign);
        if (!clean) return;
        const nextScore = Math.max(0, Math.floor(Number(entry.bestScore) || 0));
        const nextStars = Math.max(0, Math.floor(Number(entry.stars) || 0));
        const prev = byCallsign.get(clean);
        if (!prev) {
          byCallsign.set(clean, {
            callsign: clean,
            bestScore: nextScore,
            stars: nextStars,
            rank: entry.rank || 'ROOKIE PILOT',
            isCurrentUser: Boolean(flags && flags.isCurrentUser),
            isLive: Boolean(flags && flags.isLive),
          });
          return;
        }
        if (nextScore > prev.bestScore) {
          prev.bestScore = nextScore;
          if (entry.rank) prev.rank = entry.rank;
        }
        prev.stars = Math.max(prev.stars, nextStars);
        if (flags && flags.isCurrentUser) prev.isCurrentUser = true;
        if (flags && flags.isLive) prev.isLive = true;
      };

      for (const rival of Config.CONFIG.LEADERBOARD_RIVALS) {
        upsert(rival, { isCurrentUser: false, isLive: false });
      }
      const accounts = readAccounts();
      for (const [key, acc] of Object.entries(accounts)) {
        if (!acc || !acc.state) continue;
        upsert(
          {
            callsign: key,
            bestScore: acc.state.bestScore || 0,
            stars: getTotalLevelStars(acc.state),
            rank: getPilotRank(acc.state),
          },
          { isCurrentUser: false, isLive: true }
        );
      }
      if (Array.isArray(remoteEntries)) {
        for (const remote of remoteEntries) {
          if (!remote || !remote.callsign) continue;
          upsert(remote, { isCurrentUser: false, isLive: true });
        }
      }

      const myCallsign = ((state.pilot && state.pilot.callsign) || 'ACE-01').toUpperCase();
      upsert(
        {
          callsign: myCallsign,
          bestScore: state.bestScore || 0,
          stars: getTotalLevelStars(state),
          rank: getPilotRank(state),
        },
        { isCurrentUser: true, isLive: Boolean(state.pilot && state.pilot.nameConfirmed) }
      );

      const list = Array.from(byCallsign.values());
      list.sort(
        (a, b) =>
          b.bestScore - a.bestScore ||
          b.stars - a.stars ||
          Number(b.isCurrentUser) - Number(a.isCurrentUser)
      );
      return list;
    }

    function setCallsign(state, newCallsign) {
      const clean = normalizeCallsign(newCallsign);
      if (clean.length < 2) return { ok: false, reason: 'invalid_callsign' };
      state.pilot = state.pilot || { mode: 'guest', callsign: 'ACE-01', loggedIn: false, nameConfirmed: false };
      state.pilot.callsign = clean;
      state.pilot.nameConfirmed = true;
      save(state);
      return { ok: true, callsign: clean };
    }

    function resetAll(dateObj) {
      const fresh = createDefaultState(getTodayKey(dateObj));
      save(fresh);
      return fresh;
    }

    return {
      load,
      save,
      recordRun,
      recordLevelClear,
      isLevelUnlocked,
      getTotalLevelStars,
      buyShip,
      equipShip,
      buySkin,
      equipSkin,
      buyTheme,
      equipTheme,
      doubleRunCrystals,
      getLeaderboardEntries,
      buyUpgrade,
      claimMission,
      canClaimLoginReward,
      getNextLoginRewardDay,
      claimLoginReward,
      getAchievementStates,
      claimAchievement,
      getPilotRank,
      setCallsign,
      loginPilot,
      logoutPilot,
      getSavedAccounts,
      exportSaveCode,
      importSaveCode,
      resetAll,
      getTodayKey,
    };
  }

  const api = { createStorageManager, createDefaultState, getTodayKey };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.OrbitHeist = global.OrbitHeist || {};
    global.OrbitHeist.Storage = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

