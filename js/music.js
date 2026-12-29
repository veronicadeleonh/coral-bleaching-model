// ───────── music: which tune plays where (the tunes are in js/tunes.js) ─────────
// "Reef garden" on the cover and the map, "Tide pool" on the reef. It follows the season, and loses instruments as coral dies.
(function music() {
const { THEMES, makeMusic, VOLUME } = TUNES, wanted = { get() { try { return localStorage.getItem('rk-music') !== '0'; } catch { return this.v !== false; } }, set(v) { this.v = v; try { localStorage.setItem('rk-music', v ? '1' : '0'); } catch {} } };
let ctx = null, chip = null, bell = null, fxOut = null, timer = 0, n = 0, next = 0, now = null;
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
  try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); chip = makeMusic(ctx, ctx.destination); fxOut = ctx.createGain(); fxOut.connect(ctx.destination); bell = makeSfx(ctx, fxOut); } await ctx.resume(); } catch { return; }
  if (timer || !wanted.get() || ctx.state !== 'running') return;
  next = ctx.currentTime + 0.08; fade(VOLUME); fxOut.gain.setTargetAtTime(1, ctx.currentTime, 0.02); timer = setInterval(pump, 40); show();
}
function stop() { clearInterval(timer); timer = 0; if (ctx) { fade(0, ctx.currentTime, 0.08); fxOut.gain.setTargetAtTime(0, ctx.currentTime, 0.05); } }
// on by default, but browsers hold the sound until the first click or key. Until then the button shows as off, with a word beside it
let settled = false;      // give the browser a moment to say yes, so the note does not flash
function show() {
  const on = !!timer, waiting = wanted.get() && !on, b = $('sound'); if (waiting && !settled) return;
  b.classList.toggle('off', !on); b.setAttribute('aria-pressed', String(on)); b.title = on ? 'Sound on (M)' : 'Sound off (M)'; $('soundTip').hidden = !waiting;
}
setTimeout(() => { settled = true; show(); }, 400);
function toggle() { const on = !(wanted.get() && timer); wanted.set(on); if (on) start(); else stop(); show(); }
$('sound').onclick = (e) => { toggle(); if (e.detail) e.currentTarget.blur(); };      // so the space bar goes back to the game
document.addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(text|number)$/.test(e.target.type || '')) toggle(); });
// the first press anywhere starts it, if the browser did not let it start by itself
for (const ev of ['pointerdown', 'pointerup', 'keydown', 'keyup']) document.addEventListener(ev, (e) => { if (e.code !== 'KeyM' && !(e.target.closest && e.target.closest('#sound'))) start(); });
document.addEventListener('visibilitychange', () => { if (ctx && timer) document.hidden ? ctx.suspend() : ctx.resume(); });

// the sounds of the reef: called from the game as sfx('plant'), silent until sound is on
window.sfx = (name, delay, len) => { if (canSound()) { bell(name, delay, len); window.sfxLog && sfxLog.push(name); } };
// the buttons: a soft tick under the pointer, a short blip when pressed, a rising one for the main action. In the key of the reef
const PRESS = 'button, a[href], .wpin, .wprac', canSound = () => timer && ctx.state === 'running';
const keyOf = (b) => b && `${b.id}${b.dataset.a || ''}${b.dataset.k || ''}${b.textContent.trim()}`;      // a panel redrawn under the pointer is still the same button
let under = '', pressed = -999;
document.addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse') return;
  const b = e.target.closest && e.target.closest(PRESS), k = keyOf(b); if (k === under) return; under = k;
  if (b && !b.disabled && canSound() && performance.now() - pressed > 250) sfx('hover');
});
document.addEventListener('click', (e) => {
  const b = e.isTrusted && e.target.closest && e.target.closest(PRESS); if (!b || !canSound() || performance.now() - pressed < 60) return;      // a label clicks twice: itself and its radio
  pressed = performance.now(); sfx(b.classList.contains('primary') ? 'main' : 'press');
}, true);
window.musicNow = () => (timer ? { ...now, state: ctx.state } : null);      // for the tests
show(); start();
})();
