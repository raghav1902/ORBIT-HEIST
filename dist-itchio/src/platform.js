(function (global) {
  'use strict';

  function createPlatformBridge(deps) {
    const crazyGames = deps && deps.crazyGames ? deps.crazyGames : null;
    const y8 = deps && deps.y8 ? deps.y8 : null;

    function getCapacitorPlugin(name) {
      try {
        if (global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins[name]) {
          return global.Capacitor.Plugins[name];
        }
      } catch (_) {}
      return null;
    }

    function isNativeAndroid() {
      try {
        return Boolean(
          global.Capacitor &&
            typeof global.Capacitor.getPlatform === 'function' &&
            global.Capacitor.getPlatform() === 'android'
        );
      } catch (_) {
        return false;
      }
    }

    async function showRewardedAd(onRewarded, onUnavailable) {
      // 0. Y8 Web SDK
      if (y8 && y8.isAvailable()) {
        const started = y8.showRewardedAd(onRewarded, onUnavailable);
        if (started) return true;
      }

      // 1. CrazyGames Web SDK
      if (crazyGames && crazyGames.isAvailable()) {
        const started = crazyGames.showRewardedAd(onRewarded, onUnavailable);
        if (started) return true;
      }

      // 2. Native Capacitor AdMob plugin (Android Play Store)
      const admob = getCapacitorPlugin('AdMob');
      if (admob && typeof admob.showRewardVideoAd === 'function') {
        try {
          const result = await admob.showRewardVideoAd();
          if (result && result.type) {
            if (onRewarded) onRewarded();
          } else if (onUnavailable) {
            onUnavailable();
          }
          return true;
        } catch (_) {
          if (onUnavailable) onUnavailable();
          return true;
        }
      }

      // 3. External Web Ad Hook if injected
      if (global.OrbitHeistAds && typeof global.OrbitHeistAds.showRewardedAd === 'function') {
        global.OrbitHeistAds.showRewardedAd(onRewarded, onUnavailable);
        return true;
      }

      return false; // Caller shows simulated 3s fallback modal
    }

    async function scheduleDailyReminder(title, body) {
      const localNotif = getCapacitorPlugin('LocalNotifications');
      if (localNotif && typeof localNotif.schedule === 'function') {
        try {
          await localNotif.requestPermissions();
          const at = new Date(Date.now() + 24 * 60 * 60 * 1000);
          await localNotif.schedule({
            notifications: [
              {
                id: 101,
                title: title || 'ORBIT HEIST Supply Drop Ready!',
                body: body || 'Claim your daily crystal streak and launch a new heist!',
                schedule: { at },
              },
            ],
          });
          return true;
        } catch (_) {
          return false;
        }
      }
      return false;
    }

    async function requestInAppReview() {
      const ratePlugin = getCapacitorPlugin('InAppReview') || getCapacitorPlugin('AppReview');
      if (ratePlugin && typeof ratePlugin.requestReview === 'function') {
        try {
          await ratePlugin.requestReview();
          return true;
        } catch (_) {
          return false;
        }
      }
      return false;
    }

    async function submitLeaderboardScore(score) {
      if (y8 && y8.isAvailable() && typeof y8.submitScore === 'function') {
        try {
          await y8.submitScore(score);
        } catch (_) {}
      }
      const pg = getCapacitorPlugin('PlayGamesServices') || getCapacitorPlugin('GameServices');
      if (pg && typeof pg.submitScore === 'function') {
        try {
          await pg.submitScore({ leaderboardId: 'orbit_heist_endless', score });
          return true;
        } catch (_) {}
      }
      return false;
    }

    function hasNativeShare() {
      if (getCapacitorPlugin('Share') && typeof getCapacitorPlugin('Share').share === 'function') {
        return true;
      }
      return Boolean(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
    }

    async function shareScore(payload) {
      const data = payload || {};
      const title = data.title || 'ORBIT HEIST';
      const text = data.text || '';
      const url = data.url || '';
      const shareObj = url ? { title, text, url } : { title, text };

      const capShare = getCapacitorPlugin('Share');
      if (capShare && typeof capShare.share === 'function') {
        try {
          await capShare.share(shareObj);
          return { ok: true, method: 'native' };
        } catch (err) {
          const msg = err && err.message ? String(err.message) : '';
          if (err && (err.name === 'AbortError' || /cancel/i.test(msg))) {
            return { ok: false, aborted: true };
          }
        }
      }

      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          await navigator.share(shareObj);
          return { ok: true, method: 'webshare' };
        } catch (err) {
          if (err && err.name === 'AbortError') {
            return { ok: false, aborted: true };
          }
        }
      }

      return { ok: false, aborted: false };
    }

    return {
      isNativeAndroid,
      hasAdMob: () => Boolean(getCapacitorPlugin('AdMob')),
      hasPlayGames: () => Boolean(getCapacitorPlugin('PlayGamesServices') || getCapacitorPlugin('GameServices')),
      hasNativeShare,
      showRewardedAd,
      scheduleDailyReminder,
      requestInAppReview,
      submitLeaderboardScore,
      shareScore,
    };
  }

  const api = { createPlatformBridge };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.OrbitHeist = global.OrbitHeist || {};
    global.OrbitHeist.Platform = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

