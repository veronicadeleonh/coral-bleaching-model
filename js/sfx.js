// ───────── sfx: short sounds written in code, in the key of the reef (D). Quieter than the music on purpose ─────────
// js/music.js owns the switch: the game calls sfx('plant'), and it only sounds when sound is on. /songs lets you try them.
const SFX_NAMES = { plot: 'Pick a plot', plant: 'Plant coral', algae: 'Clear algae', moon: 'Full moon', place: 'Place baby corals', good: 'Good news', alert: 'Heat alert', heat1: 'Bleaching', heat2: 'Heatwave', heat3: 'Extreme heat', cyclone: 'Cyclone', starfish: 'Starfish' };
function makeSfx(ctx, dest) {
  const D3 = 146.83, F3 = 174.61, A3 = 220, Bb3 = 233.08, D4 = 293.66, A4 = 440, D5 = 587.33, Fs5 = 739.99, A5 = 880, D6 = 1174.66, Fs6 = 1479.98;
  const hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = hiss.getChannelData(0); let s = 11; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741824 - 1; } }
  // a note: pitch, start, length, volume, wave, and a pitch to slide to
  function note(f, at, len, vol, wave = 'triangle', to = 0, att = 0.004) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = wave; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + len);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + att); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g); g.connect(dest); o.start(at); o.stop(at + len + 0.02);
  }
  // noise through a filter that moves: brushing, wind, thunder
  function wash(at, len, vol, type, from, to, rise = 0.02, q = 1) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = hiss; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + len);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + rise); g.gain.exponentialRampToValueAtTime(0.0001, at + len); s.connect(f); f.connect(g); g.connect(dest); s.start(at); s.stop(at + len + 0.02);
  }
  const heat = (t, n) => { for (let i = 0; i < n; i++) { note(A3, t + i * 0.42, 0.4, 0.07, 'triangle', 0, 0.05); note(n > 2 ? Bb3 : D4, t + i * 0.42, 0.4, 0.05, 'triangle', 0, 0.05); } wash(t, 0.5 + n * 0.4, 0.02 + n * 0.012, 'bandpass', 500, 1600, 0.3); };
  const S = {
    hover: (t) => note(D6, t, 0.045, 0.022),
    press: (t) => note(A4, t, 0.07, 0.06, 'square'),
    main: (t) => { note(D5, t, 0.07, 0.07, 'square'); note(A5, t + 0.06, 0.13, 0.07, 'square'); },
    plot: (t) => note(D4, t, 0.09, 0.13, 'sine', D3),
    plant: (t) => [D5, Fs5, A5].forEach((f, i) => note(f, t + i * 0.13, 0.16, 0.07)),
    algae: (t) => [0, 0.17, 0.34].forEach((d, i) => wash(t + d, 0.13, 0.07, 'bandpass', 1500 + i * 300, 3200 + i * 300, 0.03, 1.5)),
    moon: (t) => [D5, Fs5, A5, D6, Fs6].forEach((f, i) => note(f, t + i * 0.11, 0.7, 0.045, 'sine', 0, 0.02)),
    place: (t) => [Fs6, D6, A5].forEach((f, i) => note(f, t + i * 0.09, 0.2, 0.05, 'sine')),
    good: (t) => { note(A4, t, 0.12, 0.06); note(D5, t + 0.1, 0.3, 0.06); },
    alert: (t) => [0, 0.36].forEach((d) => { note(A4, t + d, 0.15, 0.05, 'square'); note(F3 * 2, t + d + 0.16, 0.17, 0.05, 'square'); }),
    heat1: (t) => heat(t, 1), heat2: (t) => heat(t, 2), heat3: (t) => heat(t, 3),
    cyclone: (t, len = 4.2) => { wash(t, len, 0.16, 'bandpass', 260, 700, len * 0.35, 0.8); wash(t, len, 0.05, 'highpass', 2500, 3800, len * 0.4); for (const k of [0.3, 0.55]) { wash(t + len * k, 1.2, 0.3, 'lowpass', 170, 50, 0.02); note(62, t + len * k, 0.8, 0.12, 'sine', 36, 0.01); } },
    starfish: (t) => { note(F3, t, 0.22, 0.09); note(D3, t + 0.2, 0.45, 0.09); },
  };
  const last = {};
  return (name, delay = 0, len) => { const now = ctx.currentTime; if (!S[name] || now - (last[name] ?? -9) < 0.04) return; last[name] = now; S[name](now + 0.005 + delay, len); };
}
