// ───────── music: which tune plays where (the tunes are in js/tunes.js) ─────────
// "Reef garden" on the cover and the map, "Tide pool" on the reef. It follows the season, and loses instruments as coral dies.
(function music() {
const { THEMES, makeMusic, VOLUME } = TUNES, wanted = { get() { try { return localStorage.getItem('rk-music') !== '0'; } catch { return this.v !== false; } }, set(v) { this.v = v; try { localStorage.setItem('rk-music', v ? '1' : '0'); } catch {} } };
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
