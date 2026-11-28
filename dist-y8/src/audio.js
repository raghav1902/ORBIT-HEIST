(function (global) {
  'use strict';

  function createAudioManager(getSettings, isForceMuted) {
    let ctx = null;
    let noiseBuffer = null;
    let musicNodes = null;
    let musicActive = false;
    let customAudioEl = null;
    let customTrackUrl = null;
    let intensityLevel = 1;
    let lastVibTs = 0;

    function getSfxScale() {
      const s = getSettings();
      const v = s && Number.isFinite(s.sfxVolume) ? s.sfxVolume : 85;
      return Math.max(0, Math.min(1, v / 100));
    }

    function getMusicScale() {
      const s = getSettings();
      const v = s && Number.isFinite(s.musicVolume) ? s.musicVolume : 75;
      return Math.max(0, Math.min(1, v / 100));
    }

    function forceMuted() {
      return typeof isForceMuted === 'function' && Boolean(isForceMuted());
    }

    function getNoiseBuffer(ac) {
      if (noiseBuffer && noiseBuffer.sampleRate === ac.sampleRate) return noiseBuffer;
      const len = Math.floor(ac.sampleRate * 0.35);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      noiseBuffer = buf;
      return noiseBuffer;
    }

    function ensureContext() {
      if (ctx) {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        return ctx;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        ctx = new AudioCtx();
      } catch (_) {
        ctx = null;
      }
      return ctx;
    }

    function canPlaySfx() {
      if (forceMuted()) return false;
      const s = getSettings();
      return Boolean(s && s.sound);
    }

    function canPlayMusic() {
      if (forceMuted()) return false;
      const s = getSettings();
      return Boolean(s && s.music);
    }

    function vibrate(pattern, style) {
      const s = getSettings();
      if (!s || !s.vibration) return;
      const now = Date.now();
      if (style !== 'error' && style !== 'success' && now - lastVibTs < 26) return;
      lastVibTs = now;
      try {
        const haptics = global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.Haptics;
        if (haptics) {
          if ((style === 'success' || style === 'warning' || style === 'error') && typeof haptics.notification === 'function') {
            haptics.notification({ type: style.toUpperCase() }).catch(() => {});
            return;
          }
          if (typeof haptics.impact === 'function') {
            const impactStyle = style === 'heavy' ? 'HEAVY' : style === 'medium' ? 'MEDIUM' : 'LIGHT';
            haptics.impact({ style: impactStyle }).catch(() => {});
            return;
          }
        }
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(pattern);
        }
      } catch (_) {
        // Ignore unsupported vibration calls
      }
    }

    function playNoiseBurst(filterType, freq, q, duration, gainPeak, delay) {
      if (!canPlaySfx()) return;
      const ac = ensureContext();
      if (!ac) return;
      const scale = getSfxScale();
      if (scale <= 0) return;
      const now = ac.currentTime + (delay || 0);
      const src = ac.createBufferSource();
      src.buffer = getNoiseBuffer(ac);
      const filter = ac.createBiquadFilter();
      filter.type = filterType || 'bandpass';
      filter.frequency.setValueAtTime(freq || 1200, now);
      filter.Q.value = q || 1.2;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime((gainPeak || 0.1) * scale, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      src.start(now);
      src.stop(now + duration + 0.02);
    }

    function playTone(freqStart, freqEnd, duration, type, gainPeak, delay) {
      if (!canPlaySfx()) return;
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime + (delay || 0);
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }
      const scale = getSfxScale();
      if (scale <= 0) return;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime((gainPeak || 0.14) * scale, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    function playClick(withHaptic) {
      playTone(560, 820, 0.055, 'triangle', 0.075);
      if (withHaptic) vibrate(6, 'light');
    }

    function playLaunch() {
      playTone(85, 38, 0.22, 'sine', 0.12);
      playTone(210, 640, 0.16, 'sawtooth', 0.085);
      playTone(430, 920, 0.14, 'sine', 0.07, 0.015);
      playNoiseBurst('bandpass', 1800, 1.5, 0.1, 0.055);
      vibrate(14, 'light');
    }

    function playEmp() {
      playTone(880, 110, 0.42, 'sawtooth', 0.15);
      playTone(440, 55, 0.38, 'sine', 0.14, 0.04);
      playNoiseBurst('lowpass', 1200, 2.5, 0.35, 0.14);
      vibrate([25, 20, 45], 'warning');
    }

    function playHyper() {
      playTone(330, 880, 0.28, 'triangle', 0.12);
      playTone(550, 1320, 0.32, 'sawtooth', 0.1, 0.05);
      playNoiseBurst('highpass', 2200, 1.2, 0.25, 0.08);
      vibrate([16, 20, 25, 20, 30], 'success');
    }

    function playBossDefeated() {
      playTone(130, 32, 0.6, 'sawtooth', 0.18);
      playTone(260, 520, 0.35, 'triangle', 0.14, 0.08);
      playTone(520, 1040, 0.45, 'sine', 0.15, 0.18);
      playTone(1040, 1560, 0.5, 'sine', 0.14, 0.28);
      playNoiseBurst('lowpass', 800, 1.0, 0.5, 0.18);
      vibrate([35, 30, 50, 30, 75], 'heavy');
    }

    function playCapture(streak, isBullseye) {
      const pitchShift = Math.min(1.6, 1 + (streak || 0) * 0.04);
      playTone(340 * pitchShift, 540 * pitchShift, 0.15, 'triangle', 0.11);
      playTone(680 * pitchShift, 860 * pitchShift, 0.19, 'sine', 0.085, 0.035);
      if (isBullseye) {
        playTone(1020 * pitchShift, 1360 * pitchShift, 0.22, 'sine', 0.085, 0.055);
        vibrate([12, 16, 22, 16, 18], 'success');
      } else {
        vibrate([10, 18, 16], 'medium');
      }
    }

    function playNearMiss() {
      playTone(480, 960, 0.11, 'sine', 0.075);
      playNoiseBurst('highpass', 2600, 1.0, 0.07, 0.035);
      vibrate(8, 'light');
    }

    function playCrystal(kind) {
      if (kind === 'rare') {
        playTone(660, 990, 0.12, 'sine', 0.1);
        playTone(990, 1480, 0.17, 'triangle', 0.095, 0.055);
        vibrate(10, 'light');
      } else if (kind === 'special') {
        playTone(520, 780, 0.12, 'triangle', 0.11);
        playTone(780, 1170, 0.14, 'sine', 0.1, 0.06);
        playTone(1170, 1560, 0.2, 'sine', 0.095, 0.12);
        vibrate([12, 16, 18], 'medium');
      } else {
        playTone(760, 1180, 0.1, 'sine', 0.085);
        vibrate(7, 'light');
      }
    }

    function playShieldBreak() {
      playTone(680, 160, 0.26, 'sawtooth', 0.12);
      playNoiseBurst('bandpass', 2400, 0.9, 0.18, 0.1);
      vibrate([22, 18, 36], 'warning');
    }

    function playWarning() {
      playTone(340, 230, 0.14, 'square', 0.065);
      playTone(300, 190, 0.16, 'square', 0.065, 0.15);
      vibrate([18, 35, 18], 'warning');
    }

    function playCrash() {
      playTone(185, 38, 0.42, 'sawtooth', 0.16);
      playTone(110, 28, 0.48, 'triangle', 0.15, 0.02);
      playNoiseBurst('lowpass', 950, 0.8, 0.32, 0.16);
      vibrate([45, 28, 65], 'error');
    }

    function playLevelClear() {
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
      notes.forEach((f, idx) => {
        playTone(f, f * 1.02, 0.2, idx % 2 === 0 ? 'triangle' : 'sine', 0.09, idx * 0.065);
      });
      vibrate([16, 20, 20, 20, 36], 'success');
    }

    // 108 BPM Synthwave / Space-Heist progression: Am7 -> Fmaj7 -> Dm9 -> Em7
    const PROGRESSION = [
      { bass: 55.0, arp: [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63], lead: [659.25, 0, 587.33, 523.25, 440.0, 0, 523.25, 0] },
      { bass: 43.65, arp: [174.61, 220.0, 261.63, 329.63, 349.23, 329.63, 261.63, 220.0], lead: [698.46, 0, 659.25, 587.33, 523.25, 0, 440.0, 0] },
      { bass: 36.71, arp: [146.83, 220.0, 261.63, 329.63, 349.23, 329.63, 261.63, 220.0], lead: [587.33, 0, 659.25, 698.46, 659.25, 0, 523.25, 0] },
      { bass: 41.2, arp: [164.81, 196.0, 246.94, 293.66, 329.63, 293.66, 246.94, 196.0], lead: [659.25, 0, 783.99, 659.25, 587.33, 493.88, 440.0, 0] },
    ];
    const STEP_SEC = 60 / 108 / 2; // 8th-note step (~0.277s)

    function scheduleBass(ac, bus, freq, when) {
      const osc = ac.createOscillator();
      const filter = ac.createBiquadFilter();
      const gain = ac.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, when);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(360, when);
      filter.frequency.exponentialRampToValueAtTime(115, when + STEP_SEC * 0.9);

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(0.28, when + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + STEP_SEC * 0.92);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      osc.start(when);
      osc.stop(when + STEP_SEC);
    }

    function scheduleArp(ac, bus, freq, when) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, when);

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(0.14, when + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + STEP_SEC * 1.45);

      osc.connect(gain);
      gain.connect(bus);
      osc.start(when);
      osc.stop(when + STEP_SEC * 1.5);
    }

    function scheduleLead(ac, bus, freq, when) {
      const osc1 = ac.createOscillator();
      const osc2 = ac.createOscillator();
      const filter = ac.createBiquadFilter();
      const gain = ac.createGain();
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, when);
      osc2.frequency.setValueAtTime(freq * 1.004, when);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1850, when);
      filter.frequency.exponentialRampToValueAtTime(680, when + STEP_SEC * 1.7);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(0.08, when + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + STEP_SEC * 1.75);
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      osc1.start(when);
      osc2.start(when);
      osc1.stop(when + STEP_SEC * 1.8);
      osc2.stop(when + STEP_SEC * 1.8);
    }

    function scheduleKick(ac, bus, when) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(124, when);
      osc.frequency.exponentialRampToValueAtTime(36, when + 0.15);

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(0.34, when + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.19);

      osc.connect(gain);
      gain.connect(bus);
      osc.start(when);
      osc.stop(when + 0.21);
    }

    function scheduleSnare(ac, bus, when) {
      const src = ac.createBufferSource();
      src.buffer = getNoiseBuffer(ac);
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1750, when);
      filter.Q.value = 0.85;
      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.0001, when);
      nGain.gain.linearRampToValueAtTime(0.16, when + 0.006);
      nGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.14);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(bus);
      src.start(when);
      src.stop(when + 0.16);

      const body = ac.createOscillator();
      const bGain = ac.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(185, when);
      body.frequency.exponentialRampToValueAtTime(85, when + 0.09);
      bGain.gain.setValueAtTime(0.0001, when);
      bGain.gain.linearRampToValueAtTime(0.14, when + 0.005);
      bGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.1);
      body.connect(bGain);
      bGain.connect(bus);
      body.start(when);
      body.stop(when + 0.11);
    }

    function scheduleHiHat(ac, bus, when, strong) {
      const src = ac.createBufferSource();
      src.buffer = getNoiseBuffer(ac);
      const filter = ac.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(7600, when);
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(strong ? 0.065 : 0.04, when + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      src.start(when);
      src.stop(when + 0.055);
    }

    function startCustomAudio(url) {
      try {
        if (!customAudioEl) {
          customAudioEl = new Audio();
          customAudioEl.loop = true;
          customAudioEl.volume = 0.35;
        }
        if (customAudioEl.src !== url) {
          customAudioEl.src = url;
        }
        const p = customAudioEl.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        musicActive = true;
      } catch (_) {
        musicActive = false;
      }
    }

    function setCustomTrackUrl(url) {
      if (customTrackUrl && customTrackUrl.startsWith('blob:')) {
        try { URL.revokeObjectURL(customTrackUrl); } catch (_) {}
      }
      customTrackUrl = url || null;
      stopMusic();
      syncMusic();
    }

    function startMusic() {
      if (!canPlayMusic() || musicActive) return;
      if (customTrackUrl) {
        startCustomAudio(customTrackUrl);
        return;
      }
      const ac = ensureContext();
      if (!ac) return;
      try {
        const master = ac.createGain();
        master.gain.setValueAtTime(0.0001, ac.currentTime);
        master.gain.linearRampToValueAtTime(0.16 * getMusicScale(), ac.currentTime + 0.8);
        master.connect(ac.destination);

        // Subtle stereo-style echo bus for dreamy space arp
        const delay = ac.createDelay(0.6);
        delay.delayTime.value = STEP_SEC * 1.5;
        const feedback = ac.createGain();
        feedback.gain.value = 0.28;
        const echoFilter = ac.createBiquadFilter();
        echoFilter.type = 'lowpass';
        echoFilter.frequency.value = 1400;

        delay.connect(echoFilter);
        echoFilter.connect(feedback);
        feedback.connect(delay);
        echoFilter.connect(master);

        const arpBus = ac.createGain();
        arpBus.gain.value = 0.85;
        arpBus.connect(master);
        arpBus.connect(delay);

        // Warm dual-voice pad foundation (root + fifth harmonic)
        const padOsc = ac.createOscillator();
        const padFifth = ac.createOscillator();
        const padFilter = ac.createBiquadFilter();
        const padGain = ac.createGain();
        padOsc.type = 'sine';
        padFifth.type = 'triangle';
        padOsc.frequency.value = 110.0;
        padFifth.frequency.value = 165.0;
        padFilter.type = 'lowpass';
        padFilter.frequency.value = 280;
        padGain.gain.value = 0.12;
        padOsc.connect(padFilter);
        padFifth.connect(padFilter);
        padFilter.connect(padGain);
        padGain.connect(master);
        padOsc.start();
        padFifth.start();

        let step = 0;
        let nextTime = ac.currentTime + 0.05;

        const schedulerId = setInterval(() => {
          if (!musicActive || !ctx) return;
          while (nextTime < ctx.currentTime + 0.22) {
            const phrasePass = Math.floor(step / 32) % 2;
            const bar = Math.floor(step / 8) % PROGRESSION.length;
            const beatInBar = step % 8;
            const chord = PROGRESSION[bar];

            // Warm pad tracks bar root + fifth
            padOsc.frequency.setTargetAtTime(chord.bass * 2, nextTime, 0.18);
            padFifth.frequency.setTargetAtTime(chord.bass * 3, nextTime, 0.18);

            // Driving synthwave 8th-note bass pulse
            scheduleBass(ctx, master, chord.bass, nextTime);

            // Crystalline space arp with syncopated accent
            const arpNote = chord.arp[beatInBar];
            scheduleArp(ctx, arpBus, arpNote, nextTime);

            // Lead synth melody on 2nd 4-bar pass or Heat x2+
            const leadNote = chord.lead && chord.lead[beatInBar];
            if (leadNote && (phrasePass === 1 || intensityLevel >= 2)) {
              scheduleLead(ctx, arpBus, leadNote, nextTime);
            }

            // 4-on-the-floor kick on beats 0, 2, 4, 6 & retro synthwave snare on beats 2, 6
            if (beatInBar % 2 === 0) {
              scheduleKick(ctx, master, nextTime);
            }
            if (beatInBar === 2 || beatInBar === 6) {
              scheduleSnare(ctx, master, nextTime);
            }
            // Crisp off-beat hi-hat groove + 16th energy layer at Heat x2+
            if (beatInBar % 2 === 1) {
              scheduleHiHat(ctx, master, nextTime, intensityLevel >= 2);
            }
            if (intensityLevel >= 2) {
              scheduleHiHat(ctx, master, nextTime + STEP_SEC * 0.5, false);
            }

            // Dynamic Heat Layering: shimmer harmonic at x2+, octave bass at x4
            if (intensityLevel >= 2 && beatInBar % 2 === 1) {
              scheduleArp(ctx, arpBus, arpNote * (intensityLevel >= 3 ? 2 : 1.5), nextTime);
            }
            if (intensityLevel >= 4 && beatInBar % 4 === 2) {
              scheduleBass(ctx, master, chord.bass * 2, nextTime);
            }

            nextTime += STEP_SEC;
            step += 1;
          }
        }, 70);

        musicNodes = { padOsc, padFifth, master, delay, feedback, schedulerId };
        musicActive = true;
      } catch (_) {
        musicActive = false;
      }
    }

    function stopMusic() {
      if (customAudioEl && !customAudioEl.paused) {
        try { customAudioEl.pause(); } catch (_) {}
      }
      if (!musicActive) return;
      if (!musicNodes || !ctx) {
        musicActive = false;
        return;
      }
      try {
        clearInterval(musicNodes.schedulerId);
        const now = ctx.currentTime;
        musicNodes.master.gain.cancelScheduledValues(now);
        musicNodes.master.gain.setValueAtTime(musicNodes.master.gain.value, now);
        musicNodes.master.gain.linearRampToValueAtTime(0.0001, now + 0.35);
        const nodes = musicNodes;
        setTimeout(() => {
          try {
            nodes.padOsc.stop();
            nodes.padFifth.stop();
            nodes.feedback.disconnect();
            nodes.delay.disconnect();
            nodes.master.disconnect();
          } catch (_) {
            // Ignore already-stopped nodes
          }
        }, 400);
      } catch (_) {
        // Ignore teardown issues
      }
      musicNodes = null;
      musicActive = false;
    }

    function setIntensity(mult) {
      intensityLevel = Math.max(1, Math.min(4, mult || 1));
    }

    function applyVolumeSettings() {
      if (customAudioEl) {
        customAudioEl.volume = 0.45 * getMusicScale();
      }
      if (musicActive && musicNodes && ctx) {
        try {
          musicNodes.master.gain.setTargetAtTime(0.16 * getMusicScale(), ctx.currentTime, 0.08);
        } catch (_) {}
      }
    }

    function syncMusic() {
      if (forceMuted()) {
        stopMusic();
        if (ctx && ctx.state === 'running') {
          ctx.suspend().catch(() => {});
        }
        return;
      }
      if (ctx && ctx.state === 'suspended' && canPlaySfx()) {
        ctx.resume().catch(() => {});
      }
      if (canPlayMusic()) {
        startMusic();
        applyVolumeSettings();
      } else {
        stopMusic();
      }
    }

    return {
      unlock: ensureContext,
      playClick,
      playLaunch,
      playCapture,
      playNearMiss,
      playCrystal,
      playShieldBreak,
      playWarning,
      playCrash,
      playLevelClear,
      playEmp,
      playHyper,
      playBossDefeated,
      startMusic,
      stopMusic,
      syncMusic,
      applyVolumeSettings,
      setIntensity,
      setCustomTrackUrl,
    };
  }

  const api = { createAudioManager };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.OrbitHeist = global.OrbitHeist || {};
    global.OrbitHeist.Audio = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

