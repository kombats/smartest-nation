window.SN_SOUND = (() => {
  'use strict';

  const MUTE_KEY = 'smartest_nation_muted';
  let ctx = null;
  let muted = false;

  try {
    muted = localStorage.getItem(MUTE_KEY) === '1';
  } catch {}

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, { type = 'sine', gain = 0.12, delay = 0, endFreq = null } = {}) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function unlock() {
    ensureCtx();
  }

  function isMuted() {
    return muted;
  }

  function toggleMute() {
    muted = !muted;
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch {}
    if (!muted) play('click');
    return muted;
  }

  function play(name) {
    if (muted) return;
    switch (name) {
      case 'click':
        tone(560, 0.06, { type: 'triangle', gain: 0.07, endFreq: 420 });
        break;
      case 'lock':
        tone(440, 0.08, { type: 'sine', gain: 0.06, endFreq: 520 });
        break;
      case 'matchFound':
        tone(523.25, 0.14, { type: 'triangle', gain: 0.11, delay: 0 });
        tone(659.25, 0.14, { type: 'triangle', gain: 0.11, delay: 0.09 });
        tone(783.99, 0.24, { type: 'triangle', gain: 0.12, delay: 0.18 });
        break;
      case 'correct':
        tone(587.33, 0.12, { type: 'triangle', gain: 0.13, delay: 0 });
        tone(880, 0.22, { type: 'triangle', gain: 0.13, delay: 0.08 });
        break;
      case 'wrong':
        tone(220, 0.16, { type: 'sawtooth', gain: 0.06, delay: 0, endFreq: 165 });
        tone(175, 0.22, { type: 'sawtooth', gain: 0.055, delay: 0.1, endFreq: 130 });
        break;
      case 'tick':
        tone(880, 0.045, { type: 'square', gain: 0.025 });
        break;
      case 'victory':
        tone(523.25, 0.14, { type: 'triangle', gain: 0.12, delay: 0 });
        tone(659.25, 0.14, { type: 'triangle', gain: 0.12, delay: 0.1 });
        tone(783.99, 0.14, { type: 'triangle', gain: 0.12, delay: 0.2 });
        tone(1046.5, 0.42, { type: 'triangle', gain: 0.14, delay: 0.3 });
        break;
      case 'defeat':
        tone(392.0, 0.18, { type: 'triangle', gain: 0.1, delay: 0 });
        tone(349.23, 0.18, { type: 'triangle', gain: 0.09, delay: 0.14 });
        tone(293.66, 0.34, { type: 'triangle', gain: 0.09, delay: 0.28 });
        break;
      case 'draw':
        tone(493.88, 0.16, { type: 'triangle', gain: 0.1, delay: 0 });
        tone(493.88, 0.24, { type: 'triangle', gain: 0.1, delay: 0.16 });
        break;
      default:
        break;
    }
  }

  return { unlock, isMuted, toggleMute, play };
})();
