(function (global) {
  'use strict';

  const CONFIG = {
    // Logical portrait resolution (9:16)
    WIDTH: 450,
    HEIGHT: 800,

    // Gameplay & orbital tuning
    BASE_ORBIT_RADIUS: 54,
    MIN_PLANET_RADIUS: 22,
    MAX_PLANET_RADIUS: 34,
    CAPTURE_RADIUS_MULT: 1.95,
    BASE_ANGULAR_SPEED: 2.35, // radians/sec
    BASE_LAUNCH_SPEED: 520,   // logical px/sec
    PLANET_STEP_Y_MIN: 185,
    PLANET_STEP_Y_MAX: 255,
    PLANET_MARGIN_X: 78,

    // Timing
    WARNING_DURATION: 0.45,
    INVULN_DURATION: 1.4,
    SHIELD_DURATION: 10.0,
    MAGNET_DURATION: 8.5,
    SLOWMO_DURATION: 6.5,
    SLOWMO_FACTOR: 0.62,
    HYPER_DURATION: 4.5,
    EMP_RADIUS: 240,

    // Palette
    COLORS: {
      bgTop: '#050612',
      bgMid: '#0b0924',
      bgBot: '#150d34',
      cyan: '#00f5ff',
      violet: '#8b5cf6',
      magenta: '#ff2e93',
      gold: '#ffd166',
      mint: '#34f5c5',
      danger: '#ff4d6d',
      text: '#f4f7ff',
      muted: '#94a3c8',
    },

    // Spaceship catalog (Hangar & Shop)
    SHIPS: [
      {
        id: 'interceptor',
        name: 'NEON DART',
        tagline: 'Balanced stealth orbiter',
        price: 0,
        primary: '#00f5ff',
        secondary: '#8b5cf6',
        trail: '#00f5ff',
        shape: 'dart',
        bonusText: 'Standard Core',
        captureBonus: 1.0,
        magnetBonus: 0,
      },
      {
        id: 'viper',
        name: 'SOLAR VIPER',
        tagline: 'Twin-wing plasma thief',
        price: 35,
        primary: '#ffd166',
        secondary: '#ff6b35',
        trail: '#ffd166',
        shape: 'viper',
        bonusText: '+8% Capture Radius',
        captureBonus: 1.08,
        magnetBonus: 0,
      },
      {
        id: 'phantom',
        name: 'VOID PHANTOM',
        tagline: 'Sleek magenta delta',
        price: 80,
        primary: '#ff2e93',
        secondary: '#9d4edd',
        trail: '#ff2e93',
        shape: 'phantom',
        bonusText: '+12% Capture + Crystal Pull',
        captureBonus: 1.12,
        magnetBonus: 22,
      },
      {
        id: 'aether',
        name: 'AETHER CROWN',
        tagline: 'Experimental quantum hull',
        price: 150,
        primary: '#34f5c5',
        secondary: '#00f5ff',
        trail: '#34f5c5',
        shape: 'aether',
        bonusText: '+15% Capture + Wide Pull',
        captureBonus: 1.15,
        magnetBonus: 36,
      },
      {
        id: 'razor',
        name: 'CRIMSON RAZOR',
        tagline: 'Twin-blade interceptor',
        price: 220,
        primary: '#ff3b5c',
        secondary: '#ffd166',
        trail: '#ff3b5c',
        shape: 'razor',
        bonusText: '+18% Capture + 40px Pull',
        captureBonus: 1.18,
        magnetBonus: 40,
      },
      {
        id: 'nova',
        name: 'STARLIGHT NOVA',
        tagline: 'Overclocked heat thruster',
        price: 320,
        primary: '#38bdf8',
        secondary: '#f472b6',
        trail: '#38bdf8',
        shape: 'nova',
        bonusText: '+20% Capture +20% Heat',
        captureBonus: 1.2,
        magnetBonus: 48,
        heatBonus: 1.2,
      },
      {
        id: 'eclipse',
        name: 'ECLIPSE CROWN',
        tagline: 'Armored royal dreadnought',
        price: 450,
        primary: '#facc15',
        secondary: '#a855f7',
        trail: '#facc15',
        shape: 'eclipse',
        bonusText: '+22% Capture + Start Shield',
        captureBonus: 1.22,
        magnetBonus: 54,
        startShieldBonus: 3.5,
      },
      {
        id: 'omega',
        name: 'OMEGA PRIME',
        tagline: 'Apex prismatic heist craft',
        price: 650,
        primary: '#e2f1ff',
        secondary: '#00f5ff',
        trail: '#00f5ff',
        shape: 'omega',
        bonusText: '+25% Capture + Bonus ◆',
        captureBonus: 1.25,
        magnetBonus: 65,
        crystalBonus: 1,
      },
      {
        id: 'hyperion',
        name: 'HYPERION APEX',
        tagline: 'Mastery reward flagship',
        price: 0,
        rewardOnly: true,
        unlockLabel: 'Earn 30 ★ or Clear Lvl 18',
        primary: '#38bdf8',
        secondary: '#ffd166',
        trail: '#ffd166',
        shape: 'hyperion',
        bonusText: '+28% Capture + Shield + ◆',
        captureBonus: 1.28,
        magnetBonus: 72,
        startShieldBonus: 4.5,
        crystalBonus: 1,
      },
    ],

    // Exhaust trail skins (Hangar & Shop -> Skins)
    SKINS: [
      {
        id: 'classic',
        name: 'PLASMA STREAM',
        desc: 'Matches your equipped ship color',
        price: 0,
        mode: 'ship',
        previewColor: '#00f5ff',
      },
      {
        id: 'inferno',
        name: 'SOLAR FLARE',
        desc: 'Blazing amber-gold plasma wake',
        price: 40,
        mode: 'solid',
        color: '#ff6b35',
        glow: '#ffd166',
        previewColor: '#ff6b35',
      },
      {
        id: 'prism',
        name: 'PRISM SPECTRUM',
        desc: 'Shifting neon rainbow exhaust',
        price: 90,
        mode: 'rainbow',
        previewColor: '#ff2e93',
      },
      {
        id: 'starlight',
        name: 'STARLIGHT DUST',
        desc: 'Gilded stardust shimmer trail',
        price: 120,
        mode: 'starlight',
        color: '#ffd166',
        glow: '#ffffff',
        previewColor: '#ffd166',
      },
      {
        id: 'void_rift',
        name: 'VOID RIFT',
        desc: 'Singularity violet-magenta arc',
        price: 160,
        mode: 'solid',
        color: '#c77dff',
        glow: '#ff2e93',
        previewColor: '#c77dff',
      },
      {
        id: 'emerald',
        name: 'QUANTUM FLUX',
        desc: 'Hyper-charged mint neon stream',
        price: 200,
        mode: 'solid',
        color: '#34f5c5',
        glow: '#00f5ff',
        previewColor: '#34f5c5',
      },
      {
        id: 'ion_comet',
        name: 'ION COMET',
        desc: 'An ice-blue wake splits into three streams after a bullseye.',
        price: 450,
        mode: 'comet',
        color: '#71d9ff',
        glow: '#eefaff',
      },
      {
        id: 'binary_star',
        name: 'BINARY STAR',
        desc: 'Twin gold and rose ribbons twist around each other in flight.',
        price: 750,
        mode: 'binary',
        color: '#ffcf76',
        glow: '#ff83aa',
      },
      {
        id: 'eclipse_gate',
        name: 'ECLIPSE GATE',
        desc: 'Violet rings hang in a slender mint exhaust stream.',
        price: 1100,
        mode: 'eclipse',
        color: '#77fbd5',
        glow: '#c49aff',
      },
      {
        id: 'cyber_pulse',
        name: 'CYBER PULSE',
        desc: 'High-voltage electric cyan arc',
        price: 0,
        rewardOnly: true,
        unlockLabel: 'Clear Level 3 (Asteroid Alley)',
        mode: 'solid',
        color: '#00f5ff',
        glow: '#38bdf8',
        previewColor: '#00f5ff',
      },
      {
        id: 'crimson_nova',
        name: 'CRIMSON SUPERNOVA',
        desc: 'Solar crimson & gold flare wake',
        price: 0,
        rewardOnly: true,
        unlockLabel: 'Clear Level 6 (Unstable Core)',
        mode: 'solid',
        color: '#ff3b5c',
        glow: '#ffd166',
        previewColor: '#ff3b5c',
      },
      {
        id: 'aurora',
        name: 'AURORA BOREALIS',
        desc: 'Shimmering mint-violet sky stream',
        price: 0,
        rewardOnly: true,
        unlockLabel: 'Day 7 Login Drop or 18 ★',
        mode: 'aurora',
        previewColor: '#34f5c5',
      },
      {
        id: 'dark_matter',
        name: 'DARK MATTER',
        desc: 'Deep cosmic obsidian-cyan wake',
        price: 0,
        rewardOnly: true,
        unlockLabel: 'Clear Level 12 (Horizon Drift)',
        mode: 'void',
        color: '#8b5cf6',
        glow: '#00f5ff',
        previewColor: '#8b5cf6',
      },
      {
        id: 'glacial_frost',
        name: 'GLACIAL FROST',
        desc: 'Crystalline sub-zero sapphire wake',
        price: 75,
        mode: 'frost',
        color: '#38bdf8',
        glow: '#e0f2fe',
        previewColor: '#38bdf8',
      },
      {
        id: 'synth_laser',
        name: 'SYNTHWAVE BEAM',
        desc: 'Retro neon magenta-cyan laser trail',
        price: 140,
        mode: 'synth',
        color: '#ff2e93',
        glow: '#00f5ff',
        previewColor: '#ff2e93',
      },
      {
        id: 'hyper_volt',
        name: 'HYPER VOLT',
        desc: 'Crackling high-voltage arc wake',
        price: 180,
        mode: 'lightning',
        color: '#fde047',
        glow: '#00f5ff',
        previewColor: '#fde047',
      },
      {
        id: 'supernova_phoenix',
        name: 'PHOENIX EMBER',
        desc: 'Blazing crimson-gold solar ember trail',
        price: 0,
        rewardOnly: true,
        unlockLabel: 'Clear Level 15 (Overdrive Alpha)',
        mode: 'ember',
        color: '#ff4d6d',
        glow: '#ffd166',
        previewColor: '#ff6b35',
      },
    ],

    // Consumable Run Boosters (Crystal Sink for endless re-investment)
    BOOSTERS: [
      {
        id: 'overdrive',
        name: 'HYPER OVERDRIVE CORE',
        desc: 'Start run with 3.5s indestructible Hyper Overdrive',
        price: 15,
        color: '#ffd166',
      },
      {
        id: 'magnetSurge',
        name: 'MAGNETIC SURGE',
        desc: 'Start run with 12s supercharged crystal vacuum',
        price: 12,
        color: '#00f5ff',
      },
      {
        id: 'aegisSurge',
        name: 'AEGIS FORCE SHIELD',
        desc: 'Start run with +6s emergency kinetic deflector',
        price: 18,
        color: '#34f5c5',
      },
    ],

    // Permanent core upgrades (Shop -> Upgrades)
    UPGRADES: [
      {
        id: 'startShield',
        name: 'AEGIS CAPACITOR',
        desc: 'Start each run with an emergency shield',
        maxLevel: 3,
        basePrice: 25,
        priceStep: 25,
        perLevelLabel: '+3.5s Start Shield',
      },
      {
        id: 'powerDuration',
        name: 'QUANTUM BATTERY',
        desc: 'Extends Shield, Magnet & Time Dilation',
        maxLevel: 3,
        basePrice: 30,
        priceStep: 30,
        perLevelLabel: '+20% Duration',
      },
      {
        id: 'magnetRange',
        name: 'TRACTOR COIL',
        desc: 'Expands passive crystal pull radius',
        maxLevel: 3,
        basePrice: 20,
        priceStep: 25,
        perLevelLabel: '+18px Pull Range',
      },
      {
        id: 'crystalBoost',
        name: 'CRYSTAL EXTRACTOR',
        desc: 'Adds bonus value to rare & special crystals',
        maxLevel: 3,
        basePrice: 35,
        priceStep: 35,
        perLevelLabel: '+1 Rare ◆ Bonus',
      },
    ],

    // Endless difficulty presets
    ENDLESS_MODES: {
      chill: { id: 'chill', label: 'CHILL', speedMult: 0.86, crystalMult: 1 },
      arcade: { id: 'arcade', label: 'ARCADE', speedMult: 1.0, crystalMult: 1 },
      hyper: { id: 'hyper', label: 'HYPER', speedMult: 1.18, crystalMult: 2 },
    },

    // 18 Campaign Sector Levels with Difficulty Tiers & Skin Rewards
    LEVELS: [
      { id: 1, name: 'ORBIT ROOKIE', sectorLabel: 'SECTOR I', difficulty: 'EASY', speedMult: 0.92, subtitle: 'Master clean tangent launches', difficultyScoreOffset: 0, targetScore: 6, targetCrystals: 0, reward: 15, seed: 1001 },
      { id: 2, name: 'CRYSTAL RUN', sectorLabel: 'SECTOR I', difficulty: 'EASY', speedMult: 0.95, subtitle: 'Steal 6 crystals along the lane', difficultyScoreOffset: 2, targetScore: 8, targetCrystals: 6, reward: 20, seed: 1002 },
      { id: 3, name: 'ASTEROID ALLEY', sectorLabel: 'SECTOR II', difficulty: 'EASY', speedMult: 0.98, subtitle: 'Slip past moving asteroid belts', difficultyScoreOffset: 12, targetScore: 10, targetCrystals: 0, reward: 25, rewardSkin: 'cyber_pulse', seed: 2001 },
      { id: 4, name: 'BELT RUNNER', sectorLabel: 'SECTOR II', difficulty: 'NORMAL', speedMult: 1.0, subtitle: 'Collect 10 crystals in debris', difficultyScoreOffset: 16, targetScore: 12, targetCrystals: 10, reward: 30, seed: 2002 },
      { id: 5, name: 'SENTRY ORBIT', sectorLabel: 'SECTOR III', difficulty: 'NORMAL', speedMult: 1.02, subtitle: 'Evade rotating planetary guards', difficultyScoreOffset: 28, targetScore: 13, targetCrystals: 0, reward: 35, seed: 3001 },
      { id: 6, name: 'UNSTABLE CORE', sectorLabel: 'SECTOR III', difficulty: 'NORMAL', speedMult: 1.04, blitz: true, timeLimitSec: 30, subtitle: 'BLITZ: Escape collapsing orbits in 30s', difficultyScoreOffset: 36, targetScore: 15, targetCrystals: 12, reward: 45, rewardSkin: 'crimson_nova', seed: 3002 },
      { id: 7, name: 'CRIMSON BELT', sectorLabel: 'SECTOR III', difficulty: 'NORMAL', speedMult: 1.05, subtitle: 'High-tempo sentry corridors', difficultyScoreOffset: 42, targetScore: 16, targetCrystals: 12, reward: 50, seed: 3003 },
      { id: 8, name: 'EVENT HORIZON', sectorLabel: 'SECTOR IV', difficulty: 'HARD', speedMult: 1.06, subtitle: 'Ride black hole gravity curves', difficultyScoreOffset: 52, targetScore: 16, targetCrystals: 0, reward: 55, seed: 4001 },
      { id: 9, name: 'GRAVITY SLING', sectorLabel: 'SECTOR IV', difficulty: 'HARD', speedMult: 1.08, subtitle: 'Unlock Crimson Abyss Sky Theme', difficultyScoreOffset: 58, targetScore: 17, targetCrystals: 12, reward: 60, rewardTheme: 'crimson_abyss', seed: 4002 },
      { id: 10, name: 'SINGULARITY DRIFT', sectorLabel: 'SECTOR IV', difficulty: 'HARD', speedMult: 1.1, subtitle: 'Weave through gravity & lasers', difficultyScoreOffset: 64, targetScore: 18, targetCrystals: 14, reward: 65, seed: 4003 },
      { id: 11, name: 'CROSSFIRE', sectorLabel: 'SECTOR V', difficulty: 'HARD', speedMult: 1.1, subtitle: 'Survive dual hazard corridors', difficultyScoreOffset: 78, targetScore: 19, targetCrystals: 0, reward: 75, seed: 5001 },
      { id: 12, name: 'HORIZON DRIFT', sectorLabel: 'SECTOR V', difficulty: 'EXPERT', speedMult: 1.12, blitz: true, timeLimitSec: 38, subtitle: 'BLITZ: Beat 38s timer for Dark Matter skin', difficultyScoreOffset: 84, targetScore: 20, targetCrystals: 15, reward: 85, rewardSkin: 'dark_matter', seed: 5002 },
      { id: 13, name: 'LASER GAUNTLET', sectorLabel: 'SECTOR V', difficulty: 'EXPERT', speedMult: 1.14, subtitle: 'Time every beam cycle cleanly', difficultyScoreOffset: 90, targetScore: 22, targetCrystals: 16, reward: 95, seed: 5003 },
      { id: 14, name: 'PULSAR BREACH', sectorLabel: 'SECTOR VI', difficulty: 'EXPERT', speedMult: 1.15, subtitle: 'High-speed orbital slingshots', difficultyScoreOffset: 102, targetScore: 23, targetCrystals: 0, reward: 105, seed: 6001 },
      { id: 15, name: 'OVERDRIVE ALPHA', sectorLabel: 'SECTOR VI', difficulty: 'EXPERT', speedMult: 1.17, subtitle: 'Relentless asteroid & beam gauntlet', difficultyScoreOffset: 108, targetScore: 25, targetCrystals: 18, reward: 120, rewardSkin: 'supernova_phoenix', seed: 6002 },
      { id: 16, name: 'NEBULA FURY', sectorLabel: 'SECTOR VI', difficulty: 'INSANE', speedMult: 1.19, subtitle: 'Extreme speed, narrow captures', difficultyScoreOffset: 114, targetScore: 26, targetCrystals: 18, reward: 135, seed: 6003 },
      { id: 17, name: 'VOID APEX', sectorLabel: 'SECTOR VI', difficulty: 'INSANE', speedMult: 1.21, subtitle: 'Master-class run for Galactic Apex Theme', difficultyScoreOffset: 120, targetScore: 28, targetCrystals: 20, reward: 150, rewardTheme: 'galactic_apex', seed: 6004 },
      { id: 18, name: 'GRAND HEIST', sectorLabel: 'SECTOR VI', difficulty: 'INSANE', speedMult: 1.24, blitz: true, timeLimitSec: 52, subtitle: 'FINAL BLITZ: Beat 52s for Hyperion Apex', difficultyScoreOffset: 126, targetScore: 30, targetCrystals: 22, reward: 200, rewardShip: 'hyperion', seed: 6005 },
    ],

    // Unlockable Space Background Themes (Skyboxes)
    THEMES: [
      {
        id: 'deep_void',
        name: 'DEEP VOID',
        desc: 'Classic indigo-violet deep space',
        price: 0,
        bgTop: '#050612',
        bgMid: '#0b0924',
        bgBot: '#150d34',
        starTint: '#9bf6ff',
        nebulaColor: 'rgba(139, 92, 246, 0.13)',
      },
      {
        id: 'solar_nebula',
        name: 'SOLAR NEBULA',
        desc: 'Warm ember dusk & amber cosmos',
        price: 60,
        bgTop: '#120514',
        bgMid: '#260b24',
        bgBot: '#3d1322',
        starTint: '#ffd166',
        nebulaColor: 'rgba(255, 107, 53, 0.14)',
      },
      {
        id: 'cyber_matrix',
        name: 'CYBER MATRIX',
        desc: 'Holographic grid & emerald void',
        price: 110,
        bgTop: '#030f14',
        bgMid: '#061d26',
        bgBot: '#092b36',
        starTint: '#34f5c5',
        nebulaColor: 'rgba(0, 245, 255, 0.12)',
        grid: true,
      },
      {
        id: 'crimson_abyss',
        name: 'CRIMSON ABYSS',
        desc: 'Blood-moon singularity sector',
        price: 0,
        rewardOnly: true,
        unlockLabel: 'Clear Level 9 (Gravity Sling)',
        bgTop: '#14040a',
        bgMid: '#290714',
        bgBot: '#420c1d',
        starTint: '#ff85c0',
        nebulaColor: 'rgba(255, 46, 147, 0.15)',
      },
      {
        id: 'celestial_gold',
        name: 'CELESTIAL GOLD',
        desc: 'Royal stardust gilded expanse',
        price: 0,
        rewardOnly: true,
        unlockLabel: 'Earn 24 ★ in Sector Levels',
        bgTop: '#090b1a',
        bgMid: '#1b1634',
        bgBot: '#302246',
        starTint: '#ffe8a3',
        nebulaColor: 'rgba(255, 209, 102, 0.14)',
        goldStars: true,
      },
      {
        id: 'glacial_rift',
        name: 'GLACIAL RIFT',
        desc: 'Sub-zero sapphire ice crystal sector',
        price: 85,
        bgTop: '#030b1a',
        bgMid: '#09223d',
        bgBot: '#0f395e',
        starTint: '#bae6fd',
        nebulaColor: 'rgba(56, 189, 248, 0.15)',
      },
      {
        id: 'synthwave_sunset',
        name: 'SYNTHWAVE GRID',
        desc: 'Retro neon horizon & magenta scanlines',
        price: 150,
        bgTop: '#120520',
        bgMid: '#2a0b3c',
        bgBot: '#4c144a',
        starTint: '#ff85c0',
        nebulaColor: 'rgba(255, 46, 147, 0.16)',
        scanlines: true,
      },
      {
        id: 'emerald_aurora',
        name: 'EMERALD AURORA',
        desc: 'Northern cosmic ribbons in deep mint',
        price: 210,
        bgTop: '#031214',
        bgMid: '#062726',
        bgBot: '#0c3d31',
        starTint: '#6ee7b7',
        nebulaColor: 'rgba(52, 245, 197, 0.14)',
        auroraCurtain: true,
      },
      {
        id: 'galactic_apex',
        name: 'GALACTIC APEX',
        desc: 'Royal obsidian-gold sovereign expanse',
        price: 0,
        rewardOnly: true,
        unlockLabel: 'Clear Level 17 (Void Apex)',
        bgTop: '#060312',
        bgMid: '#15082e',
        bgBot: '#29104a',
        starTint: '#fde68a',
        nebulaColor: 'rgba(192, 132, 252, 0.18)',
        goldStars: true,
        scanlines: true,
      },
    ],

    // Optional public Firebase RTDB (.json) or REST API endpoint for global web ranks
    CLOUD_LEADERBOARD_URL: '',

    // Modest early-player starter ranks merged cleanly with real player scores
    LEADERBOARD_RIVALS: [
      { callsign: 'AARAV-09', bestScore: 46, stars: 18, rank: 'STAR PHANTOM' },
      { callsign: 'LEOPLAYZ', bestScore: 34, stars: 13, rank: 'ORBIT RUNNER' },
      { callsign: 'MIA-SKY', bestScore: 25, stars: 9, rank: 'ORBIT RUNNER' },
      { callsign: 'ROHAN-7', bestScore: 17, stars: 6, rank: 'ROOKIE PILOT' },
      { callsign: 'SAM-K', bestScore: 11, stars: 3, rank: 'ROOKIE PILOT' },
      { callsign: 'KIRA-V', bestScore: 6, stars: 1, rank: 'ROOKIE PILOT' },
    ],

    // 7-Day Daily Login Streak Rewards (crystals)
    LOGIN_REWARDS: [15, 25, 40, 60, 85, 120, 200],

    // Persistent Achievements
    ACHIEVEMENTS: [
      { id: 'first_heist', title: 'First Launch', desc: 'Complete your first planetary transfer', stat: 'totalTransfers', target: 1, reward: 10 },
      { id: 'streak_4', title: 'Laser Precision', desc: 'Hit a 4x Bullseye streak in one run', stat: 'maxStreakEver', target: 4, reward: 25 },
      { id: 'score_25', title: 'Belt Survivor', desc: 'Reach a best score of 25 in Endless', stat: 'bestScore', target: 25, reward: 35 },
      { id: 'score_60', title: 'Event Horizon', desc: 'Reach a best score of 60 in Endless', stat: 'bestScore', target: 60, reward: 65 },
      { id: 'crystals_150', title: 'Vault Hunter', desc: 'Steal 150 total crystals across runs', stat: 'totalCrystalsEarned', target: 150, reward: 40 },
      { id: 'ships_4', title: 'Fleet Commander', desc: 'Unlock 4 different spaceships', stat: 'unlockedShipsCount', target: 4, reward: 50 },
      { id: 'levels_6', title: 'Sector Captain', desc: 'Clear 6 Sector Campaign levels', stat: 'clearedLevelsCount', target: 6, reward: 60 },
      { id: 'stars_24', title: 'Cosmic Legend', desc: 'Earn 24 Stars in Sector Levels', stat: 'totalStars', target: 24, reward: 100 },
    ],

    // Planet visual themes
    PLANET_PALETTES: [
      { core: '#1b3b6f', rim: '#00f5ff', glow: 'rgba(0, 245, 255, 0.35)', ring: '#64dfdf' },
      { core: '#3c1874', rim: '#c77dff', glow: 'rgba(199, 125, 255, 0.35)', ring: '#e0aaff' },
      { core: '#5a1046', rim: '#ff2e93', glow: 'rgba(255, 46, 147, 0.35)', ring: '#ff85c0' },
      { core: '#124e4c', rim: '#34f5c5', glow: 'rgba(52, 245, 197, 0.32)', ring: '#80ffdb' },
      { core: '#4a2c11', rim: '#ffd166', glow: 'rgba(255, 209, 102, 0.32)', ring: '#ffe8a3' },
    ],
    BOSS_PALETTE: {
      core: '#350616',
      rim: '#ff3366',
      glow: 'rgba(255, 51, 102, 0.48)',
      ring: '#ffd166',
      accent: '#ff2e93',
    },

    // Daily mission templates
    MISSION_POOL: [
      { id: 'transfers_12', title: 'Orbit Hopper', desc: 'Complete 12 transfers in one run', type: 'best_run_score', target: 12, reward: 15 },
      { id: 'transfers_30', title: 'Deep Space Runner', desc: 'Complete 30 transfers in one run', type: 'best_run_score', target: 30, reward: 30 },
      { id: 'crystals_20', title: 'Crystal Thief', desc: 'Collect 20 energy crystals today', type: 'daily_crystals', target: 20, reward: 20 },
      { id: 'crystals_50', title: 'Vault Breaker', desc: 'Collect 50 energy crystals today', type: 'daily_crystals', target: 50, reward: 40 },
      { id: 'total_transfers_40', title: 'Gravity Dancer', desc: 'Complete 40 total transfers today', type: 'daily_transfers', target: 40, reward: 25 },
      { id: 'powerups_3', title: 'Quantum Surge', desc: 'Collect 3 special power-up crystals', type: 'daily_powerups', target: 3, reward: 25 },
    ],
  };

  /**
   * Returns difficulty parameters for a given score tier:
   * 0-10: Basic planets
   * 10-25: Moving asteroids
   * 25-50: Rotating/hazard planets
   * 50-75: Black holes
   * 75-100: Multiple obstacles
   * 100+: Faster orbital systems
   */
  function getDifficultyProfile(score) {
    const s = Math.max(0, score || 0);
    if (s < 10) {
      return {
        tier: 1,
        label: 'SECTOR I · BASIC ORBITS',
        angularMult: 1.0 + s * 0.015,
        launchMult: 1.0 + s * 0.008,
        captureScale: 1.0,
        asteroidChance: 0,
        planetHazardChance: 0,
        blackHoleChance: 0,
        unstableChance: 0,
        wormholeChance: s >= 5 ? 0.05 : 0,
        laserChance: 0,
        maxObstacles: 0,
      };
    }
    if (s < 25) {
      return {
        tier: 2,
        label: 'SECTOR II · ASTEROID BELT',
        angularMult: 1.15 + (s - 10) * 0.015,
        launchMult: 1.08 + (s - 10) * 0.008,
        captureScale: 0.96,
        asteroidChance: 0.65,
        planetHazardChance: 0,
        blackHoleChance: 0,
        unstableChance: 0,
        wormholeChance: 0.08,
        laserChance: 0,
        maxObstacles: 1,
      };
    }
    if (s < 50) {
      return {
        tier: 3,
        label: 'SECTOR III · ROTATING SYSTEMS',
        angularMult: 1.38 + (s - 25) * 0.012,
        launchMult: 1.2 + (s - 25) * 0.006,
        captureScale: 0.92,
        asteroidChance: 0.65,
        planetHazardChance: 0.55,
        blackHoleChance: 0,
        unstableChance: s >= 35 ? 0.25 : 0,
        wormholeChance: 0.09,
        laserChance: 0,
        maxObstacles: 2,
      };
    }
    if (s < 75) {
      return {
        tier: 4,
        label: 'SECTOR IV · SINGULARITY ZONE',
        angularMult: 1.65 + (s - 50) * 0.01,
        launchMult: 1.32 + (s - 50) * 0.005,
        captureScale: 0.89,
        asteroidChance: 0.6,
        planetHazardChance: 0.5,
        blackHoleChance: 0.45,
        unstableChance: 0.3,
        wormholeChance: 0.1,
        laserChance: s >= 60 ? 0.35 : 0,
        maxObstacles: 2,
      };
    }
    if (s < 100) {
      return {
        tier: 5,
        label: 'SECTOR V · CROSSFIRE',
        angularMult: 1.88 + (s - 75) * 0.01,
        launchMult: 1.42 + (s - 75) * 0.005,
        captureScale: 0.86,
        asteroidChance: 0.85,
        planetHazardChance: 0.65,
        blackHoleChance: 0.55,
        unstableChance: 0.38,
        wormholeChance: 0.1,
        laserChance: 0.45,
        maxObstacles: 3,
      };
    }
    return {
      tier: 6,
      label: 'SECTOR VI · OVERDRIVE',
      angularMult: Math.min(2.6, 2.15 + (s - 100) * 0.008),
      launchMult: Math.min(1.75, 1.55 + (s - 100) * 0.004),
      captureScale: 0.83,
      asteroidChance: 0.92,
      planetHazardChance: 0.75,
      blackHoleChance: 0.65,
      unstableChance: 0.45,
      wormholeChance: 0.11,
      laserChance: 0.55,
      maxObstacles: 4,
    };
  }

  function getShipById(id) {
    return CONFIG.SHIPS.find((ship) => ship.id === id) || CONFIG.SHIPS[0];
  }

  function getSkinById(id) {
    return CONFIG.SKINS.find((skin) => skin.id === id) || CONFIG.SKINS[0];
  }

  function getThemeById(id) {
    return CONFIG.THEMES.find((theme) => theme.id === id) || CONFIG.THEMES[0];
  }

  function getLevelById(id) {
    return CONFIG.LEVELS.find((lvl) => lvl.id === id) || null;
  }

  function getUpgradeById(id) {
    return CONFIG.UPGRADES.find((u) => u.id === id) || null;
  }

  function getUpgradeCost(upgradeDef, currentLevel) {
    return upgradeDef.basePrice + currentLevel * upgradeDef.priceStep;
  }

  function getHeatMultiplier(heat) {
    if (heat >= 85) return 4;
    if (heat >= 55) return 3;
    if (heat >= 25) return 2;
    return 1;
  }

  const api = {
    CONFIG,
    getDifficultyProfile,
    getShipById,
    getSkinById,
    getThemeById,
    getLevelById,
    getUpgradeById,
    getUpgradeCost,
    getHeatMultiplier,
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.OrbitHeist = global.OrbitHeist || {};
    global.OrbitHeist.Config = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

