(function (global) {
  'use strict';

  const { Storage, Audio, Engine, Renderer, CrazyGames, Y8, Platform, UI } = global.OrbitHeist;

  async function boot() {
    const canvas = document.getElementById('game-canvas');
    const stage = document.getElementById('game-stage');
    if (!canvas || !stage) return;

    let audio = null;

    const crazyGames =
      CrazyGames && typeof CrazyGames.createCrazyGamesBridge === 'function'
        ? CrazyGames.createCrazyGamesBridge({
            onForceMuteChange: () => {
              if (audio) audio.syncMusic();
            },
          })
        : null;
    if (crazyGames) {
      if (window.orbitPortalReady) await Promise.race([window.orbitPortalReady, new Promise(resolve => setTimeout(resolve, 2000))]);
      await crazyGames.init();
    }

    const y8 = Y8 ? Y8.createY8Bridge({ onAdStateChange: () => audio?.syncMusic() }) : null;
    if (y8) y8.init().catch(() => {});

    const storage = Storage.createStorageManager(crazyGames ? crazyGames.getDataStorage() : null);
    const saveStateRef = { current: storage.load() };

    audio = Audio.createAudioManager(
      () => saveStateRef.current.settings,
      () => Boolean(y8?.isAdPlaying() || crazyGames?.isForceMuted())
    );

    let ui = null;

    const engine = Engine.createGameEngine({
      onLaunch: () => audio.playLaunch(),
      onCapture: (score, isBullseye) => {
        if (engine.state.runMode !== 'practice' && !saveStateRef.current.firstOrbitCaptured) {
          saveStateRef.current.firstOrbitCaptured = true;
          storage.save(saveStateRef.current);
        }
        audio.playCapture(score, isBullseye);
      },
      onNearMiss: () => audio.playNearMiss(),
      onCrystal: (kind) => audio.playCrystal(kind),
      onShieldBreak: () => audio.playShieldBreak(),
      onWarning: () => audio.playWarning(),
      onCrash: () => audio.playCrash(),
      onEmp: () => {
        if (audio.playEmp) audio.playEmp();
      },
      onBossDefeated: () => {
        if (audio.playBossDefeated) audio.playBossDefeated();
        if (crazyGames) crazyGames.happytime();
      },
      onHudUpdate: (snap) => {
        if (ui) ui.updateHud(snap);
      },
      onGameOver: (snap) => {
        if (ui) ui.showGameOver(snap);
      },
      onLevelClear: (snap) => {
        audio.playLevelClear();
        if (ui) ui.showLevelClear(snap);
      },
    });

    const renderer = Renderer.createRenderer(canvas);
    const platform = Platform ? Platform.createPlatformBridge({ crazyGames, y8 }) : null;
    ui = UI.createUIController({ storage, saveStateRef, audio, engine, crazyGames, y8, platform });

    // Tap / Click anywhere on canvas (or HUD backdrop) to launch
    stage.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || e.target.closest('button') || e.target.closest('.modal-card, #screen-hud')) {
        return;
      }
      audio.unlock();
      audio.syncMusic();
      if (engine.state.phase === 'playing') {
        e.preventDefault();
        engine.launch();
      }
    });

    // Keyboard controls & scroll prevention (CrazyGames compliant)
    global.addEventListener('keydown', (e) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey ||
          e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      if ((e.code === 'Enter' || e.code === 'Space') &&
          e.target.closest?.('button, summary, a[href]')) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') {
        if (engine.state.phase === 'playing' && e.code !== 'Enter') {
          e.preventDefault();
          audio.unlock();
          engine.launch();
        } else if (engine.state.phase === 'idle' && ui && !ui.isAnyModalOpen()) {
          e.preventDefault();
          const btnPlay = document.getElementById('btn-play');
          if (btnPlay) btnPlay.click();
          else ui.startGameplay();
        } else if (engine.state.phase === 'gameover' && ui) {
          if (ui.isReviveReady && ui.isReviveReady()) {
            e.preventDefault();
            ui.continueRevive();
          } else if (ui.canQuickRetry()) {
            e.preventDefault();
            ui.retryWithAdCheck();
          }
        } else if (engine.state.phase === 'levelclear') {
          e.preventDefault();
          const btnNext = document.getElementById('btn-next-level');
          if (btnNext) btnNext.click();
        }
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        if (engine.state.phase === 'playing' || engine.state.phase === 'paused') {
          document.getElementById('btn-pause').click();
        } else if (ui && ui.isAnyModalOpen()) {
          ui.closeTopModal();
        }
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        if (ui && typeof ui.toggleMute === 'function') {
          ui.toggleMute();
        }
      }
    });

    // Android hardware back / Capacitor backButton support
    document.addEventListener('backbutton', (e) => {
      e.preventDefault();
      if (engine.state.phase === 'playing' || engine.state.phase === 'paused') {
        document.getElementById('btn-pause').click();
      } else if (ui && ui.isAnyModalOpen()) {
        ui.closeTopModal();
      }
    });

    // Pause automatically if tab loses visibility during active run
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        audio.stopMusic();
        if (engine.state.phase === 'playing') {
          document.getElementById('btn-pause').click();
        }
      } else {
        audio.syncMusic();
      }
    });

    let lastTs = 0;
    function frame(ts) {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;

      if (!y8?.isAdPlaying()) engine.update(dt);
      renderer.render(engine);

      // Refresh powerup countdown pills, blitz timer, and heat meter smoothly while active
      if (
        engine.state.phase === 'playing' &&
        (engine.state.heat > 0 ||
          engine.state.timeRemaining !== null ||
          engine.state.ship.shieldTimer > 0 ||
          engine.state.ship.magnetTimer > 0 ||
          engine.state.ship.slowmoTimer > 0)
      ) {
        ui.updateHud(engine.getHudSnapshot());
      }

      global.requestAnimationFrame(frame);
    }

    global.addEventListener('resize', () => {
      if (renderer && engine) {
        renderer.render(engine);
      }
    });

    global.requestAnimationFrame(frame);

    // Register offline PWA service worker when running standalone (not inside platform iframes)
    let inIframe = false;
    try {
      inIframe = Boolean(global.self && global.top && global.self !== global.top);
    } catch (_) {
      inIframe = true;
    }
    if (
      !inIframe &&
      'serviceWorker' in navigator &&
      (global.location.protocol === 'http:' || global.location.protocol === 'https:')
    ) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);

