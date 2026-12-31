/**
 * Procedural WebAudio synthesizer for Medieval Rune Warden.
 * Zero external audio assets; safe in headless/muted environments.
 */

export function createAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let compressor = null;
  let noiseBuffer = null;
  let muted = false;
  let lastDrawTickMs = 0;

  let chargeNodes = null;

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx =
      typeof window !== 'undefined' &&
      (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx) return null;

    try {
      ctx = new AudioCtx();
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(6, ctx.currentTime);
      compressor.attack.setValueAtTime(0.004, ctx.currentTime);
      compressor.release.setValueAtTime(0.18, ctx.currentTime);

      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(muted ? 0 : 0.72, ctx.currentTime);

      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      // Pre-build 2s white noise buffer for wind/fire/thunder/impact synthesis
      const length = Math.floor(ctx.sampleRate * 2);
      noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return ctx;
    } catch {
      ctx = null;
      return null;
    }
  }

  function unlock() {
    const c = ensureContext();
    if (!c) return false;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    return true;
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, now, 0.02);
    }
  }

  function isMuted() {
    return muted;
  }

  function canPlay() {
    if (muted) return false;
    const c = ensureContext();
    if (!c) return false;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    return true;
  }

  function playTone({
    freq = 440,
    endFreq = null,
    type = 'sine',
    gain = 0.2,
    attack = 0.01,
    duration = 0.25,
    delay = 0,
    detune = 0,
  }) {
    if (!canPlay()) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), now);
    if (detune) osc.detune.setValueAtTime(detune, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + Math.min(attack, duration * 0.45));
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise({
    filterType = 'lowpass',
    freq = 1000,
    endFreq = null,
    q = 1.2,
    gain = 0.2,
    attack = 0.01,
    duration = 0.3,
    delay = 0,
  }) {
    if (!canPlay() || !noiseBuffer) return;
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(Math.max(40, freq), now);
    filter.Q.setValueAtTime(q, now);
    if (endFreq !== null) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + Math.min(attack, duration * 0.4));
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start(now, Math.random() * 1.2);
    src.stop(now + duration + 0.03);
  }

  function playDrawTick(speedNorm = 0.5) {
    if (!canPlay()) return;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - lastDrawTickMs < 38) return;
    lastDrawTickMs = nowMs;

    const s = Math.max(0, Math.min(1, speedNorm));
    const baseFreq = 620 + s * 680 + (Math.random() - 0.5) * 90;
    playTone({
      freq: baseFreq,
      endFreq: baseFreq * 1.18,
      type: 'triangle',
      gain: 0.035 + s * 0.04,
      attack: 0.004,
      duration: 0.065,
    });
  }

  const RUNE_CHORD_ROOT = {
    beam: 523.25,
    ice: 659.25,
    slash: 440.0,
    fire: 392.0,
    lightning: 587.33,
    void: 329.63,
    gate: 493.88,
    explosion: 349.23,
  };

  function playRuneRecognized(spellId) {
    if (!canPlay()) return;
    const root = RUNE_CHORD_ROOT[spellId] || 440;
    const ratios = [1, 1.25, 1.5, 2];
    ratios.forEach((r, idx) => {
      playTone({
        freq: root * r,
        endFreq: root * r * 1.015,
        type: idx === 3 ? 'sine' : 'triangle',
        gain: 0.09 - idx * 0.012,
        attack: 0.008,
        duration: 0.34,
        delay: idx * 0.038,
      });
    });
    playNoise({
      filterType: 'bandpass',
      freq: root * 3,
      endFreq: root * 6,
      q: 3.5,
      gain: 0.06,
      duration: 0.22,
    });
  }

  function playRuneFail() {
    if (!canPlay()) return;
    playTone({
      freq: 210,
      endFreq: 115,
      type: 'sawtooth',
      gain: 0.1,
      attack: 0.005,
      duration: 0.18,
    });
    playTone({
      freq: 198,
      endFreq: 98,
      type: 'triangle',
      gain: 0.09,
      attack: 0.005,
      duration: 0.2,
      delay: 0.04,
    });
  }

  function stopChargeLoop() {
    if (!chargeNodes || !ctx) {
      chargeNodes = null;
      return;
    }
    const nodes = chargeNodes;
    chargeNodes = null;
    const now = ctx.currentTime;
    try {
      nodes.gain.gain.cancelScheduledValues(now);
      nodes.gain.gain.setTargetAtTime(0.0001, now, 0.025);
      nodes.oscA.stop(now + 0.12);
      nodes.oscB.stop(now + 0.12);
      if (nodes.noiseSrc) nodes.noiseSrc.stop(now + 0.12);
    } catch {
      // Ignore already-stopped nodes
    }
  }

  function startChargeLoop(spellId) {
    stopChargeLoop();
    if (!canPlay()) return;
    const now = ctx.currentTime;
    const base = (RUNE_CHORD_ROOT[spellId] || 440) * 0.28;

    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    oscA.type = spellId === 'void' || spellId === 'explosion' ? 'sawtooth' : 'triangle';
    oscB.type = 'sine';
    oscA.frequency.setValueAtTime(base, now);
    oscB.frequency.setValueAtTime(base * 1.5, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, now);
    filter.Q.setValueAtTime(3.2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.08);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    oscA.start(now);
    oscB.start(now);

    let noiseSrc = null;
    let noiseFilter = null;
    if (noiseBuffer) {
      noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuffer;
      noiseSrc.loop = true;
      noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(450, now);
      noiseFilter.Q.setValueAtTime(2.0, now);
      noiseSrc.connect(noiseFilter);
      noiseFilter.connect(gain);
      noiseSrc.start(now);
    }

    chargeNodes = {
      spellId,
      base,
      oscA,
      oscB,
      filter,
      gain,
      noiseSrc,
      noiseFilter,
    };
  }

  function updateChargeLoop(progress = 0) {
    if (!chargeNodes || !ctx) return;
    const p = Math.max(0, Math.min(1, progress));
    const now = ctx.currentTime;
    const pitchMult = 1 + p * 1.45;
    chargeNodes.oscA.frequency.setTargetAtTime(chargeNodes.base * pitchMult, now, 0.03);
    chargeNodes.oscB.frequency.setTargetAtTime(chargeNodes.base * 1.5 * pitchMult, now, 0.03);
    chargeNodes.filter.frequency.setTargetAtTime(320 + p * 2400, now, 0.04);
    chargeNodes.gain.gain.setTargetAtTime(muted ? 0 : 0.075 + p * 0.13, now, 0.04);
    if (chargeNodes.noiseFilter) {
      chargeNodes.noiseFilter.frequency.setTargetAtTime(420 + p * 2200, now, 0.04);
    }
  }

  function playSpellCast(spellId, powerRatio = 1) {
    if (!canPlay()) return;
    const p = Math.max(0.6, Math.min(1.8, powerRatio));

    switch (spellId) {
      case 'beam': {
        playTone({ freq: 140, endFreq: 48, type: 'sawtooth', gain: 0.24, duration: 0.45 });
        playTone({ freq: 720, endFreq: 1320, type: 'sine', gain: 0.16, duration: 0.35 });
        playNoise({ filterType: 'bandpass', freq: 1200, endFreq: 2600, q: 1.5, gain: 0.2, duration: 0.42 });
        break;
      }
      case 'ice': {
        playNoise({ filterType: 'highpass', freq: 2400, endFreq: 900, q: 1.4, gain: 0.22 * p, duration: 0.45 });
        [1046, 1318, 1568, 2093].forEach((f, idx) => {
          playTone({
            freq: f,
            endFreq: f * 0.96,
            type: 'triangle',
            gain: 0.09,
            attack: 0.005,
            duration: 0.42,
            delay: idx * 0.035,
          });
        });
        playTone({ freq: 120, endFreq: 46, type: 'sine', gain: 0.24, duration: 0.38 });
        break;
      }
      case 'slash': {
        playNoise({ filterType: 'bandpass', freq: 3800, endFreq: 700, q: 2.2, gain: 0.28, duration: 0.22 });
        playTone({ freq: 1680, endFreq: 280, type: 'sawtooth', gain: 0.18, attack: 0.004, duration: 0.2 });
        playTone({ freq: 920, endFreq: 150, type: 'triangle', gain: 0.15, attack: 0.006, duration: 0.24, delay: 0.03 });
        break;
      }
      case 'fire': {
        playNoise({ filterType: 'lowpass', freq: 1400, endFreq: 260, q: 1.0, gain: 0.28, duration: 0.48 });
        playTone({ freq: 135, endFreq: 48, type: 'sawtooth', gain: 0.22, duration: 0.32 });
        break;
      }
      case 'lightning': {
        playNoise({ filterType: 'highpass', freq: 1800, endFreq: 280, q: 0.8, gain: 0.36 * p, duration: 0.55 });
        playNoise({ filterType: 'lowpass', freq: 360, endFreq: 80, q: 1.2, gain: 0.35, duration: 0.85, delay: 0.06 });
        playTone({ freq: 980, endFreq: 120, type: 'sawtooth', gain: 0.24, attack: 0.002, duration: 0.26 });
        break;
      }
      case 'void': {
        playTone({ freq: 92, endFreq: 38, type: 'sine', gain: 0.34, attack: 0.02, duration: 0.9 });
        playTone({ freq: 440, endFreq: 220, type: 'triangle', gain: 0.14, duration: 0.75 });
        playTone({ freq: 660, endFreq: 330, type: 'sine', gain: 0.12, duration: 0.75, delay: 0.05 });
        playNoise({ filterType: 'bandpass', freq: 620, endFreq: 190, q: 4.0, gain: 0.22, duration: 0.7 });
        break;
      }
      case 'gate': {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          playTone({
            freq: f,
            type: 'triangle',
            gain: 0.1,
            attack: 0.008,
            duration: 0.36,
            delay: idx * 0.04,
          });
        });
        playNoise({ filterType: 'bandpass', freq: 2400, endFreq: 4200, q: 2.5, gain: 0.12, duration: 0.28 });
        break;
      }
      case 'explosion': {
        // Massive anime sub-bass drop + multi-layered detonation roar
        playTone({ freq: 110, endFreq: 28, type: 'sine', gain: 0.45, attack: 0.01, duration: 1.5 });
        playTone({ freq: 88, endFreq: 32, type: 'sawtooth', gain: 0.28, attack: 0.01, duration: 1.2 });
        playNoise({ filterType: 'lowpass', freq: 2200, endFreq: 110, q: 0.9, gain: 0.44, attack: 0.008, duration: 1.45 });
        playNoise({ filterType: 'bandpass', freq: 950, endFreq: 220, q: 1.3, gain: 0.3, attack: 0.02, duration: 1.2, delay: 0.08 });
        break;
      }
      default: {
        playTone({ freq: 440, endFreq: 220, type: 'triangle', gain: 0.18, duration: 0.3 });
      }
    }
  }

  function playHit(type = 'light') {
    if (!canPlay()) return;
    if (type === 'heavy' || type === 'crit' || type === 'explosion') {
      playTone({ freq: 145, endFreq: 42, type: 'sine', gain: 0.2, duration: 0.22 });
      playNoise({ filterType: 'lowpass', freq: 1200, endFreq: 220, gain: 0.16, duration: 0.18 });
    } else if (type === 'freeze') {
      playTone({ freq: 1480, endFreq: 1120, type: 'triangle', gain: 0.09, duration: 0.14 });
    } else if (type === 'lightning') {
      playNoise({ filterType: 'highpass', freq: 2200, endFreq: 800, gain: 0.12, duration: 0.1 });
    } else {
      playTone({ freq: 220, endFreq: 95, type: 'triangle', gain: 0.09, duration: 0.09 });
      playNoise({ filterType: 'bandpass', freq: 1400, gain: 0.07, duration: 0.07 });
    }
  }

  function playWaveHorn(isBoss = false) {
    if (!canPlay()) return;
    const base = isBoss ? 110 : 146.83;
    playTone({ freq: base, endFreq: base * 1.03, type: 'sawtooth', gain: 0.16, attack: 0.14, duration: 1.15 });
    playTone({
      freq: base * 1.5,
      endFreq: base * 1.52,
      type: 'sawtooth',
      gain: 0.12,
      attack: 0.16,
      duration: 1.1,
      detune: 7,
    });
    if (isBoss) {
      playTone({
        freq: base * 0.5,
        type: 'triangle',
        gain: 0.22,
        attack: 0.12,
        duration: 1.35,
      });
    }
  }

  function playGateHit() {
    if (!canPlay()) return;
    playTone({ freq: 92, endFreq: 34, type: 'sine', gain: 0.3, attack: 0.004, duration: 0.36 });
    playNoise({ filterType: 'lowpass', freq: 520, endFreq: 120, gain: 0.26, attack: 0.005, duration: 0.32 });
  }

  return {
    unlock,
    setMuted,
    isMuted,
    playDrawTick,
    playRuneRecognized,
    playRuneFail,
    startChargeLoop,
    updateChargeLoop,
    stopChargeLoop,
    playSpellCast,
    playHit,
    playWaveHorn,
    playGateHit,
  };
}
