(function (global) {
  'use strict';

  function createY8Bridge(deps) {
    let y8Sdk = null;
    let initialized = false;
    let currentUser = null;
    let adPlaying = false;
    let completedRunsSinceMidgame = 0;

    const APP_ID = '6af6e6a22bd3a5a66dd1f1e9';
    const GAME_ID = '292921';

    // Set this to the exact table name once it exists in the Y8 dashboard.
    const leaderboardTable = 'High Scores';

    function init() {
      if (typeof window === 'undefined') return Promise.resolve(false);

      return new Promise((resolve) => {
        function setupSdkInstance() {
          if (initialized) return resolve(true);
          try {
            if (window.y8 && typeof window.y8.sdk === 'function') {
              y8Sdk = window.y8.sdk();
              const isFileOrLocal = typeof window !== 'undefined' && (
                !window.location ||
                window.location.protocol === 'file:' ||
                window.location.hostname === 'localhost' ||
                window.location.hostname === '127.0.0.1' ||
                window.location.origin === 'null'
              );
              const appConfig = { appId: APP_ID, autoLogin: !isFileOrLocal };
              const adConfig = {
                gameId: GAME_ID,
                preloadAdBreaks: !isFileOrLocal ? 'on' : 'off',
                sound: 'on',
                onReady: () => {
                  console.log('[Y8 SDK] Ad engine ready');
                }
              };
              y8Sdk.init(appConfig, adConfig);
              
              // Auth Listener
              y8Sdk.onAuth((user, error) => {
                if (user) {
                  currentUser = user;
                  console.log('[Y8 SDK] Player signed in:', user.nickname, 'PID:', user.pid);
                  const nickname = user.nickname ? user.nickname.toUpperCase() : '';
                  if (nickname) {
                    ['menu-pilot-name', 'pilot-callsign-display', 'dt-pilot-callsign', 'dt-user-callsign'].forEach((id) => {
                      const el = document.getElementById(id);
                      if (el) el.textContent = nickname;
                    });
                  }
                } else if (error) {
                  console.debug('[Y8 SDK] Auth notice:', error);
                }
              });

              initialized = true;
              console.log('[Y8 SDK] Initialized successfully with App ID:', APP_ID);
              resolve(true);
              return;
            }
          } catch (e) {
            console.warn('[Y8 SDK] Init error:', e);
          }
          resolve(false);
        }

        if (window.y8Sdk) {
          y8Sdk = window.y8Sdk;
          initialized = true;
          resolve(true);
          return;
        }

        window.addEventListener('y8sdk.ready', () => {
          setupSdkInstance();
        }, { once: true });

        if (window.y8 && window.y8.emitReadyEvent) {
          window.y8.emitReadyEvent();
        }

        setTimeout(() => {
          if (!initialized) setupSdkInstance();
        }, 1200);
      });
    }

    function isAvailable() {
      return Boolean(initialized && y8Sdk);
    }

    function getUser() {
      return currentUser || (y8Sdk && typeof y8Sdk.getUser === 'function' ? y8Sdk.getUser() : null);
    }

    function login() {
      if (y8Sdk && typeof y8Sdk.login === 'function') {
        return y8Sdk.login();
      }
      return Promise.resolve();
    }

    // Submit Endless score to Y8 Global Leaderboard table
    async function submitScore(score, table = leaderboardTable) {
      if (!table || !isAvailable() || !y8Sdk.saveLeaderboardScore) return false;
      try {
        const user = getUser();
        if (!user) return false; // Y8 requires login for leaderboard save
        await y8Sdk.saveLeaderboardScore({
          table: table,
          points: Math.floor(score),
          highest: true,
          allowDuplicates: false,
          playerName: user.nickname
        });
        console.log('[Y8 Leaderboard] Score submitted:', score);
        return true;
      } catch (err) {
        console.warn('[Y8 Leaderboard] Submit score error:', err);
        return false;
      }
    }

    // Show Y8 Leaderboard modal overlay
    async function showLeaderboard(table = leaderboardTable) {
      if (!table || !isAvailable() || !y8Sdk.showLeaderboard) return false;
      try {
        await y8Sdk.showLeaderboard({ table, mode: 'alltime', highest: true });
        return true;
      } catch (err) {
        console.warn('[Y8 Leaderboard] Show error:', err);
        return false;
      }
    }

    // Award Y8 Achievement
    async function awardAchievement(achievementName, achievementKey) {
      if (!isAvailable() || !y8Sdk.awardAchievement) return false;
      try {
        const user = getUser();
        if (!user) return false;
        await y8Sdk.awardAchievement({
          achievement: achievementName,
          achievementKey: achievementKey,
          overwrite: false,
          allowDuplicates: false
        });
        console.log('[Y8 Achievement] Awarded:', achievementName);
        return true;
      } catch (err) {
        console.warn('[Y8 Achievement] Error:', err);
        return false;
      }
    }

    let breakPending = false;

    function setAdPlaying(value) {
      adPlaying = value;
      if (deps?.onAdStateChange) deps.onAdStateChange();
    }

    function requestBreak(options, onDone) {
      if (!isAvailable() || breakPending) return false;
      breakPending = true;
      let finished = false;
      let viewed = false;
      // A blocked provider may never send its first callback.
      const startupTimer = setTimeout(() => finish(false), 10000);
      function finish(earned) {
        if (finished) return;
        finished = true;
        clearTimeout(startupTimer);
        breakPending = false;
        setAdPlaying(false);
        onDone(earned);
      }
      const callbacks = {
        ...options,
        beforeAd: () => {
          if (finished) return;
          clearTimeout(startupTimer);
          setAdPlaying(true);
        },
        afterAd: () => {
          if (finished) return;
          setAdPlaying(false);
          if (viewed) finish(true);
        },
        adBreakDone: info => finish(viewed || info?.breakStatus === 'viewed'),
      };
      if (options.type === 'reward') {
        callbacks.beforeReward = show => { if (!finished) show(); };
        callbacks.adViewed = () => { viewed = true; };
        callbacks.adDismissed = () => { viewed = false; };
      }
      try {
        Promise.resolve(y8Sdk.showAd(callbacks)).catch(() => finish(viewed));
      } catch (_) {
        finish(false);
      }
      return true;
    }

    function showRewardedAd(onRewarded, onUnavailable) {
      return requestBreak({ type: 'reward', name: 'extra-life' }, earned => {
        if (earned) onRewarded?.();
        else onUnavailable?.();
      });
    }

    function maybeShowMidgameAd(onContinue) {
      if (++completedRunsSinceMidgame < 2 || !isAvailable()) {
        onContinue?.();
        return;
      }
      completedRunsSinceMidgame = 0;
      if (!requestBreak({ type: 'next', name: 'level-complete' }, () => onContinue?.())) {
        onContinue?.();
      }
    }

    return {
      init,
      isAvailable,
      getUser,
      login,
      submitScore,
      showLeaderboard,
      awardAchievement,
      showRewardedAd,
      maybeShowMidgameAd,
      isAdPlaying: () => adPlaying,
      getRawSdk: () => y8Sdk
    };
  }

  const api = { createY8Bridge };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.OrbitHeist = global.OrbitHeist || {};
    global.OrbitHeist.Y8 = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
