// ───────── music: a small chip orchestra written in code, no audio files ─────────
// "Reef garden" on the cover and the map, "Tide pool" on the reef. It follows the season, and loses instruments as coral dies.
(function music() {
// One step = an eighth note, 64 steps = 8 bars. Each theme has a calm tune and a hot-summer one.
// state: { season: winter|spring|summer|autumn, life: 0–1, live coral cover }. Same limits as soundOf() in ui.js.
const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const hz = (n) => { const m = /^([A-G]#?)(\d)$/.exec(n); return 440 * 2 ** ((NOTE[m[1]] + 12 * (+m[2] + 1) - 69) / 12); };
const line = (s) => s.replace(/\|/g, ' ').trim().split(/\s+/);
const chord = (s) => s.split(' | ').map((c) => c.split(' '));
const THEMES = {
  tide: { name: 'Tide pool', bpm: 80, lead: 0.25, cut: 3400, echo: 0.3, drums: 'soft',
    calm: { chords: chord('D3 A3 C#4 F#4 | B2 F#3 A3 D4 | G2 D3 F#3 B3 | A2 E3 A3 C#4 | D3 A3 C#4 F#4 | F#2 C#3 E3 A3 | G2 D3 F#3 B3 | A2 E3 G3 C#4'),
      lead: line('F#5 - - - A5 - F#5 - | E5 - D5 - - - . . | B4 - D5 - F#5 - E5 - | E5 - - - C#5 - . . | F#5 - - - A5 - B5 - | A5 - F#5 - E5 - . . | D5 - E5 - D5 - B4 - | C#5 - - - - - . .') },
    hot: { chords: chord('B2 F#3 B3 D4 | G2 D3 G3 B3 | E2 B2 G3 B3 | F#2 C#3 F#3 A#3 | B2 F#3 B3 D4 | G2 D3 G3 B3 | E2 B2 G3 B3 | F#2 C#3 E3 A#3'),
      lead: line('F#5 - - - - - E5 - | D5 - - - B4 - . . | E5 - - - G5 - F#5 - | F#5 - - - . . . . | F#5 - - - - - E5 - | D5 - - - G5 - . . | E5 - G5 - F#5 - E5 - | C#5 - - - A#4 - . .') } },
  garden: { name: 'Reef garden', bpm: 104, lead: 0.5, cut: 4200, echo: 0.18, drums: 'beat',
    calm: { chords: chord('G2 D3 G3 B3 | E2 B2 G3 B3 | C3 G3 C4 E4 | D3 A3 D4 F#4 | G2 D3 G3 B3 | E2 B2 G3 B3 | A2 E3 A3 C4 | D3 A3 C4 F#4'),
      lead: line('D5 . B4 D5 G5 - D5 . | E5 - D5 B4 G4 - . . | C5 . E5 G5 E5 - C5 . | D5 - - . A4 . B4 C5 | D5 . B4 D5 G5 - A5 . | B5 - G5 . E5 - . . | C5 . E5 . D5 . C5 . | A4 - D5 - - - . .') },
    hot: { chords: chord('E2 B2 G3 B3 | C3 G3 C4 E4 | A2 E3 A3 C4 | B2 F#3 B3 D#4 | E2 B2 G3 B3 | C3 G3 C4 E4 | A2 E3 A3 C4 | B2 F#3 A3 D#4'),
      lead: line('E5 . G5 . F#5 . E5 . | G5 - E5 . C5 - . . | A5 . C5 . E5 . D5 . | D#5 - - - F#5 - . . | E5 . G5 . F#5 . E5 . | G5 - E5 . G5 - . . | A5 . G5 . E5 . C5 . | B4 - D#5 - . . . .') } },
  // the reward: 30 years later, in the key of the reef
  home: { name: 'Thirty years', bpm: 98, lead: 0.25, cut: 4600, echo: 0.24, drums: 'beat',
    calm: { chords: chord('D3 A3 D4 F#4 | A2 E3 A3 C#4 | B2 F#3 B3 D4 | F#2 C#3 F#3 A3 | G2 D3 G3 B3 | D3 A3 D4 F#4 | E2 B2 G3 B3 | A2 E3 A3 C#4'),
      lead: line('D5 - F#5 - A5 - - F#5 | E5 - C#5 E5 A5 - . . | B5 - A5 F#5 D5 - . F#5 | A5 - F#5 - C#5 - . . | B4 - D5 G5 B5 - A5 G5 | A5 - F#5 - D5 - . . | G5 - F#5 E5 B4 - E5 - | E5 - C#5 - A4 - . .') } },
  // the same reef, lost: slow, and it ends on an open question
  after: { name: 'What is left', bpm: 64, lead: 0, cut: 2400, echo: 0.42, drums: '',
    calm: { chords: chord('B2 F#3 B3 D4 | G2 D3 G3 B3 | D3 A3 D4 F#4 | A2 E3 A3 C#4 | E2 B2 G3 B3 | B2 F#3 B3 D4 | G2 D3 F#3 B3 | A2 E3 A3 C#4'),
      lead: line('F#5 - - - D5 - - - | B4 - - - . . D5 - | F#5 - - - E5 - D5 - | C#5 - - - . . . . | G5 - - - E5 - . . | F#5 - - - D5 - . . | B4 - - - D5 - - - | E5 - - - . . . .') } },
};
function makeMusic(ctx, dest) {
  const waves = {};
  const pulse = (d) => waves[d] || (waves[d] = (() => { const n = 32, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) re[i] = (2 / (i * Math.PI)) * Math.sin(Math.PI * i * d); return ctx.createPeriodicWave(re, im); })());
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = noise.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741824 - 1; } }
  const out = ctx.createGain(); out.gain.value = 0;
  const water = ctx.createBiquadFilter(); water.type = 'lowpass'; water.frequency.value = 3000; water.Q.value = 0.4;
  const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -14; limit.ratio.value = 4;
  const dry = ctx.createGain(), echo = ctx.createDelay(2), back = ctx.createGain(), wet = ctx.createGain(); back.gain.value = 0.38; wet.gain.value = 0.3;
  dry.connect(water); dry.connect(echo); echo.connect(back); back.connect(echo); echo.connect(wet); wet.connect(water); water.connect(limit); limit.connect(out); out.connect(dest);
  function voice(t, f, len, vol, wave, att = 0.012, rel = 0.12) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    if (typeof wave === 'number') o.setPeriodicWave(pulse(wave)); else o.type = wave;
    o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setTargetAtTime(vol * 0.55, t + att, len * 0.5); g.gain.setTargetAtTime(0, t + len, rel / 3);
    o.connect(g); g.connect(dry); o.start(t); o.stop(t + len + rel * 2);
  }
  function hiss(t, len, vol, type, f, to = dry) {
    const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; q.type = type; q.frequency.value = f; q.Q.value = 1;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(q); q.connect(g); g.connect(to); s.start(t, (t * 7.3) % 1.5, len + 0.05);
  }
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  // the notes of one step
  function step(id, n, t, st) {
    const T = THEMES[id], hot = st.season === 'summer', part = hot && T.hot ? T.hot : T.calm, i = n % 64, bar = i >> 3, b = i % 8, c = part.chords[bar], s8 = 30 / T.bpm, life = st.life;
    const spring = st.season === 'spring', autumn = st.season === 'autumn', winter = st.season === 'winter';
    if (b === 0 || n === 0) { water.frequency.setTargetAtTime(T.cut * (hot ? 0.75 : winter ? 0.8 : 1) * (0.4 + 0.6 * Math.min(1, life / 0.3)), t, 0.8); echo.delayTime.setValueAtTime(s8 * 3, t); wet.gain.setTargetAtTime(T.echo, t, 0.3); }
    // bass and chords: always there, the sea does not leave
    if (b === 0) voice(t, hz(c[0]), s8 * (T.drums === 'beat' ? 2.4 : 6.5), 0.26, 'triangle', 0.02, 0.4);
    if (b === 4 && T.drums) voice(t, hz(c[1]) / (hz(c[1]) > 200 ? 2 : 1), s8 * 2.4, 0.18, 'triangle', 0.02, 0.3);
    if (b === 0) for (const k of [1, 2, 3]) voice(t, hz(c[k]), s8 * 7.4, T.drums === 'beat' ? 0.028 : 0.05, T.drums ? 'triangle' : 'sine', T.drums === 'beat' ? 0.05 : 0.5, 0.9);
    // running notes: from 8% live coral
    if (life >= 0.08 && !(winter && b % 2)) { const up = [1, 2, 3, 2, 1, 3, 2, 3][b]; if (T.drums || b % 2 === 0) voice(t, hz(c[up]) * (spring || !T.drums ? 2 : 1), s8 * 0.8, T.drums ? 0.05 : 0.04, T.drums ? 0.125 : 'triangle', 0.005, 0.1); }
    // the tune: from 20%. Winter keeps only half of it
    const nt = part.lead[i];
    if (life >= 0.2 && nt !== '.' && nt !== '-' && !(winter && bar % 4 > 1)) {
      let l = 1; while (part.lead[i + l] === '-' && i + l < 64) l++;
      voice(t, hz(nt) * (autumn ? 0.5 : 1), s8 * l * 0.92, autumn ? 0.13 : 0.1, T.lead || 'sine', T.drums ? 0.01 : 0.06, T.drums ? 0.15 : 0.7);
      if (spring) voice(t, hz(nt) / 2, s8 * l * 0.9, 0.035, T.lead || 'sine', 0.02, 0.2);
    }
    // a full reef: bells, percussion
    if (life >= 0.35 && !hot && id !== 'after' && rnd(n) > (spring ? 0.62 : 0.8)) voice(t + s8 / 2, hz(c[1 + (n % 3)]) * 4, 0.08, 0.03, 'sine', 0.003, 0.5);
    if (T.drums === 'beat' && life >= 0.2) { if (b === 0 || b === 4 || (b === 7 && bar % 2)) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.1); g.gain.setValueAtTime(0.28, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g); g.connect(dry); o.start(t); o.stop(t + 0.18); } if (!winter) hiss(t, 0.05, b % 4 === 2 ? 0.1 : 0.03, b % 4 === 2 ? 'bandpass' : 'highpass', b % 4 === 2 ? 1800 : 6000, water); }
    if (T.drums === 'soft' && life >= 0.2 && b % 4 === 2) hiss(t, 0.09, 0.05, 'bandpass', 1400, water);
    // heat: a low heartbeat
    if (hot && (b === 0 || b === 1)) voice(t, hz(c[0]) / 2 < 40 ? hz(c[0]) : hz(c[0]) / 2, 0.12, 0.3, 'sine', 0.008, 0.2);
    // the crackle of a living reef (snapping shrimp): more life, more crackle
    const pops = life < 0.08 || id === 'after' ? 0 : Math.round(life * 9); for (let k = 0; k < pops; k++) if (rnd(n * 13 + k) > 0.55) hiss(t + rnd(n * 17 + k) * s8, 0.012, 0.05 + 0.07 * rnd(n * 5 + k), 'bandpass', 2600 + 2600 * rnd(n * 3 + k), limit);
  }
  // a rising run that opens the reward tune
  function flourish(t) {
    ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6'].forEach((k, i) => voice(t + i * 0.085, hz(k), i === 6 ? 0.9 : 0.1, 0.12, 0.25, 0.005, i === 6 ? 0.7 : 0.1));
    for (const k of ['D3', 'A3', 'F#4']) voice(t + 0.51, hz(k), 0.9, 0.1, 'triangle', 0.01, 0.6);
  }
  return { step, flourish, out };
}

const VOLUME = 0.55, wanted = { get() { try { return localStorage.getItem('rk-music') !== '0'; } catch { return this.v !== false; } }, set(v) { this.v = v; try { localStorage.setItem('rk-music', v ? '1' : '0'); } catch {} } };
let ctx = null, chip = null, timer = 0, n = 0, next = 0, now = null;
const practice = () => document.body.classList.contains('playing') && !reef.level.name;
const scene = () => {
  if (!$('start').hidden || !reef) return { id: 'garden', season: 'spring', life: 0.3 };
  if (clock.phase === 'over') { const c = reef.cover(); return c < 0.08 && !practice() ? { id: 'after', season: 'autumn', life: 0.35 } : { id: 'home', season: c < 0.25 && !practice() ? 'autumn' : 'spring', life: 0.4 }; }      // same limits as the verdict
  return { id: 'tide', season: clock.phase, life: (reef.view ? now && now.life : null) ?? reef.cover() };      // summer: the damage is heard when it is told
};
const fade = (v, t = ctx.currentTime, s = 0.15) => { chip.out.gain.cancelScheduledValues(t); chip.out.gain.setTargetAtTime(v, t, s); };
function pump() {
  if (next < ctx.currentTime) next = ctx.currentTime + 0.05;      // the tab was asleep: carry on from here
  while (next < ctx.currentTime + 0.25) {
    const s = scene();
    if (now && s.id !== now.id) { fade(0, ctx.currentTime, 0.12); next = ctx.currentTime + 0.7; fade(VOLUME, next, s.id === 'home' ? 0.02 : 0.3); n = 0; now = s; if (s.id === 'home') { chip.flourish(next); next += 1.7; } }      // another place, another tune
    else if (n % 8 === 0 || !now) now = s;      // seasons change on the bar
    chip.step(now.id, n, next, now); next += 30 / THEMES[now.id].bpm; n++;
  }
}
async function start() {
  if (timer || !wanted.get()) return;
  try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); chip = makeMusic(ctx, ctx.destination); } await ctx.resume(); } catch { return; }
  if (timer || !wanted.get() || ctx.state !== 'running') return;
  next = ctx.currentTime + 0.08; fade(VOLUME); timer = setInterval(pump, 40); show();
}
function stop() { clearInterval(timer); timer = 0; if (ctx) fade(0, ctx.currentTime, 0.08); }
// on by default. Most browsers hold the sound until the first click or key: until then the button is on, and pressing it starts the music
function show() { const on = wanted.get(), b = $('sound'); b.classList.toggle('off', !on); b.setAttribute('aria-pressed', String(on)); b.title = on ? 'Music on (M)' : 'Music off (M)'; }
function toggle() { const on = !(wanted.get() && timer); wanted.set(on); if (on) start(); else stop(); show(); }
$('sound').onclick = (e) => { toggle(); if (e.detail) e.currentTarget.blur(); };      // so the space bar goes back to the game
document.addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(text|number)$/.test(e.target.type || '')) toggle(); });
// the first press anywhere starts it, if the browser did not let it start by itself
for (const ev of ['pointerdown', 'pointerup', 'keydown', 'keyup']) document.addEventListener(ev, (e) => { if (e.code !== 'KeyM' && !(e.target.closest && e.target.closest('#sound'))) start(); });
document.addEventListener('visibilitychange', () => { if (ctx && timer) document.hidden ? ctx.suspend() : ctx.resume(); });
window.musicNow = () => (timer ? { ...now, state: ctx.state } : null);      // for the tests
show(); start();
})();
