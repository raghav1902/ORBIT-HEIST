(function (global) {
  'use strict';

  function createCrazyGamesBridge(callbacks) {
    const cb = callbacks || {};
    let sdk = null;
    let initialized = false;
    let gameplayActive = false;
    let sdkMuted = false;
    let adPlaying = false;
    let completedRunsSinceMidgame = 0;

    function getRawSdk() {
      return global.CrazyGames && global.CrazyGames.SDK ? global.CrazyGames.SDK : null;
    }

    function notifyMuteChange() {
      if (cb.onForceMuteChange) {
        cb.onForceMuteChange(isForceMuted());
      }
    }

    function isForceMuted() {
      return Boolean(sdkMuted || adPlaying);
    }

    async function init() {
      const raw = getRawSdk();
      if (!raw) return false;
      sdk = raw;
      try {
        if (typeof sdk.init === 'function') {
          await sdk.init();
        }
        initialized = true;

        if (sdk.game) {
          if (typeof sdk.game.loadingStart === 'function') {
            sdk.game.loadingStart();
          }
          if (sdk.game.settings && typeof sdk.game.settings.muteAudio === 'boolean') {
            sdkMuted = sdk.game.settings.muteAudio;
            notifyMuteChange();
          }
          if (typeof sdk.game.addSettingsChangeListener === 'function') {
            sdk.game.addSettingsChangeListener((newSettings) => {
              if (newSettings && typeof newSettings.muteAudio === 'boolean') {
                sdkMuted = newSettings.muteAudio;
                notifyMuteChange();
              }
            });
          }
          if (typeof sdk.game.loadingStop === 'function') {
            sdk.game.loadingStop();
          }
        }
        return true;
      } catch (_) {
        initialized = false;
        return false;
      }
    }

    function gameplayStart() {
      if (gameplayActive) return;
      gameplayActive = true;
      if (initialized && sdk && sdk.game && typeof sdk.game.gameplayStart === 'function') {
        try { sdk.game.gameplayStart(); } catch (_) {}
      }
    }

    function gameplayStop() {
      if (!gameplayActive) return;
      gameplayActive = false;
      if (initialized && sdk && sdk.game && typeof sdk.game.gameplayStop === 'function') {
        try { sdk.game.gameplayStop(); } catch (_) {}
      }
    }

    function happytime() {
      if (initialized && sdk && sdk.game && typeof sdk.game.happytime === 'function') {
        try { sdk.game.happytime(); } catch (_) {}
      }
    }

    function requestAd(type, onSuccess, onDone) {
      if (!initialized || !sdk || !sdk.ad || typeof sdk.ad.requestAd !== 'function') {
        return false;
      }
      try {
        sdk.ad.requestAd(type, {
          adStarted: () => {
            adPlaying = true;
            gameplayStop();
            notifyMuteChange();
          },
          adFinished: () => {
            adPlaying = false;
            notifyMuteChange();
            if (onSuccess) onSuccess();
            if (onDone) onDone();
          },
          adError: () => {
            adPlaying = false;
            notifyMuteChange();
            if (onDone) onDone();
          },
        });
        return true;
      } catch (_) {
        adPlaying = false;
        notifyMuteChange();
        return false;
      }
    }

    function showRewardedAd(onRewarded, onCancel) {
      if (!initialized || !sdk || !sdk.ad || typeof sdk.ad.requestAd !== 'function') {
        return false;
      }
      let rewarded = false;
      return requestAd(
        'rewarded',
        () => {
          rewarded = true;
          if (onRewarded) onRewarded();
        },
        () => {
          if (!rewarded && onCancel) onCancel();
        }
      );
    }

    function maybeShowMidgameAd(onContinue) {
      completedRunsSinceMidgame += 1;
      if (completedRunsSinceMidgame < 2) {
        onContinue();
        return;
      }
      const started = requestAd('midgame', null, () => {
        completedRunsSinceMidgame = 0;
        onContinue();
      });
      if (!started) {
        onContinue();
      }
    }

    function isAvailable() {
      if (!initialized || !sdk) return false;
      if (sdk.environment === 'disabled') return false;
      if (sdk.environment === 'local') {
        try {
          return Boolean(global.self && global.top && global.self !== global.top);
        } catch (_) {
          return true;
        }
      }
      return true;
    }

    function getDataStorage() {
      if (!isAvailable() || !sdk.data) return null;
      if (typeof sdk.data.getItem !== 'function' || typeof sdk.data.setItem !== 'function') {
        return null;
      }
      return {
        getItem: (k) => sdk.data.getItem(k),
        setItem: (k, v) => sdk.data.setItem(k, v),
        removeItem: (k) => {
          if (typeof sdk.data.removeItem === 'function') {
            sdk.data.removeItem(k);
          }
        },
        clear: () => {
          if (typeof sdk.data.clear === 'function') {
            sdk.data.clear();
          }
        },
      };
    }

    return {
      init,
      isAvailable,
      isForceMuted,
      getDataStorage,
      gameplayStart,
      gameplayStop,
      happytime,
      requestAd,
      showRewardedAd,
      maybeShowMidgameAd,
    };
  }

  const api = { createCrazyGamesBridge };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.OrbitHeist = global.OrbitHeist || {};
    global.OrbitHeist.CrazyGames = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
