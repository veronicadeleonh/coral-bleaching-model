// /songs: the game's tunes, one by one. The reef above is drawn with the game's own sprites
const el = (id) => document.getElementById(id), { THEMES, makeMusic, VOLUME } = TUNES;
const SEASONS = ['winter', 'spring', 'summer', 'autumn'];
const SONGS = {      // fixed: [season, live coral you hear, live coral you see]. The reef's tune has controls instead
  garden: { where: 'The cover and the world map.', fixed: ['spring', 0.3, 0.3] },
  tide: { where: 'On your reef. It follows the season and your live coral.' },
  home: { where: 'The end, when your reef is still alive.', fixed: ['spring', 0.4, 0.42] },
  after: { where: 'The end, when the reef is lost.', fixed: ['autumn', 0.35, 0.02] },
};
let song = 'garden', season = 'spring', coral = 32, ctx = null, chip = null, bell = null, timer = 0, n = 0, next = 0;
const now = () => SONGS[song].fixed || [season, coral / 100, coral / 100];

function begin() { n = 0; next = ctx.currentTime + 0.1; if (song === 'home') { chip.flourish(next); next += 1.7; } }
function pump() {
  if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
  while (next < ctx.currentTime + 0.25) { const [s, life] = now(); chip.step(song, n++, next, { season: s, life }); next += 30 / THEMES[song].bpm; }
}
function wake() { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); chip = makeMusic(ctx, ctx.destination); chip.out.gain.value = 0; bell = makeSfx(ctx, ctx.destination); } }
async function play() {
  wake();
  await ctx.resume(); if (timer) return;
  chip.out.gain.setTargetAtTime(VOLUME, ctx.currentTime, 0.05); begin(); timer = setInterval(pump, 40); show();
}
function stop() { clearInterval(timer); timer = 0; chip.out.gain.setTargetAtTime(0, ctx.currentTime, 0.08); show(); }
document.addEventListener('visibilitychange', () => { if (ctx && timer) document.hidden ? ctx.suspend() : ctx.resume(); });

el('list').innerHTML = Object.entries(SONGS).map(([id, s]) => `<button type="button" data-song="${id}"><b>${THEMES[id].name}</b><span>${s.where}</span></button>`).join('');
el('seasons').innerHTML = SEASONS.map((s) => `<button type="button" data-season="${s}">${s[0].toUpperCase()}${s.slice(1)}</button>`).join('');
el('play').onclick = () => (timer ? stop() : play());
el('list').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; song = b.dataset.song; show(); if (timer) begin(); else play(); };
el('seasons').onclick = (e) => { const b = e.target.closest('button'); if (b) { season = b.dataset.season; show(); } };
el('sounds').innerHTML = Object.entries(SFX_NAMES).map(([id, name]) => `<button type="button" data-sfx="${id}">${name}</button>`).join('');
el('sounds').onclick = async (e) => { const b = e.target.closest('button'); if (!b) return; wake(); await ctx.resume(); bell(b.dataset.sfx); };
el('life').oninput = (e) => { coral = +e.target.value; show(); };

function show() {
  for (const b of el('list').children) b.setAttribute('aria-pressed', b.dataset.song === song);
  for (const b of el('seasons').children) b.setAttribute('aria-pressed', b.dataset.season === season);
  el('play').textContent = timer ? 'Stop' : 'Listen'; el('ctl').hidden = !!SONGS[song].fixed; el('lv').textContent = `${coral}%`;
  el('hear').textContent = season === 'summer' && coral >= 20 ? 'The summer tune is there, tense with the heat.' : coral >= 35 ? 'Everything plays, down to the bells and the crackle of a living reef.' : coral >= 20 ? 'The tune is there. A little more coral brings the bells.' : coral >= 8 ? 'The tune is gone. The running notes hold on.' : 'Only the bass and the chords are left.';
  draw();
}

// the reef: one colony per bit of live coral, algae in the gaps. Summer bleaches some
const SEA = { winter: ['#1d5f9a', '#123f78'], spring: ['#2a9fb5', '#176a94'], summer: ['#3fb9b0', '#2b8f92'], autumn: ['#2f7f9c', '#1c4f7c'] };
const KIND = ['branch_2_', 'brain_2_', 'table_2_', 'cauli_2_', 'finger_2_', 'brain_1_', 'branch_1_', 'finger_1_'];
const chance = (i) => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); }, still = matchMedia('(prefers-reduced-motion: reduce)');
const art = new Image(); art.onload = () => draw(); art.src = ATLAS_SRC;
function draw() {
  const c = el('sea'), z = c.clientWidth < 700 ? 2 : 3, w = c.width = Math.ceil(c.clientWidth / z), h = c.height = Math.ceil(c.clientHeight / z), x = c.getContext('2d');
  const [s, , life] = now(), [top, low] = SEA[s], floor = Math.round(h * 0.68), t = still.matches ? 0 : performance.now();
  x.imageSmoothingEnabled = false;
  for (let i = 0; i < 8; i++) { x.globalAlpha = 1; x.fillStyle = top; x.fillRect(0, (i * h) / 8, w, h / 8 + 1); x.globalAlpha = i / 8; x.fillStyle = low; x.fillRect(0, (i * h) / 8, w, h / 8 + 1); }
  x.globalAlpha = 1; x.fillStyle = '#d9c9a0'; x.fillRect(0, floor, w, h); x.fillStyle = '#e9dcb8'; x.fillRect(0, floor, w, 2);
  x.fillStyle = '#bfae86'; for (let i = 0; i < 90; i++) x.fillRect(Math.floor(chance(i) * w), Math.floor(floor + 4 + chance(i + 200) * (h - floor)), 5, 1);
  if (!art.complete) return;
  const all = Math.round(w / 9), alive = Math.round((all * life) / 0.45), items = [];
  for (let i = 0; i < all; i++) {
    const key = i < alive ? KIND[i % 8] + (i % 2) + (s === 'summer' && chance(i + 9) > 0.55 ? '_b' : '') : `algae_${i % 4}`;
    items.push([floor + 4 + chance(i + 50) * (h - floor - 8), ((i * 0.618034 + 0.31) % 1) * w, ATLAS[key]]);
  }
  for (const [py, px, a] of items.sort((p, q) => p[0] - q[0])) if (a) {
    x.fillStyle = 'rgba(20,30,50,.28)'; x.fillRect(Math.round(px - a[2] * 0.4), Math.round(py), Math.round(a[2] * 0.8), 2);
    x.drawImage(art, a[0], a[1], a[2], a[3], Math.round(px - a[2] / 2), Math.round(py - a[3] + 2), a[2], a[3]);
  }
  for (let i = 0; i < Math.round(life * 33); i++) {      // fish
    const d = i % 2 ? 1 : -1, px = Math.floor((((chance(i + 70) * w + d * t * 0.008 * (1 + chance(i))) % w) + w) % w), py = Math.floor(12 + chance(i + 80) * (floor - 34));
    x.fillStyle = ['#FFC94D', '#FF7A59', '#F2F6E8'][i % 3]; x.fillRect(px, py, 7, 4); x.fillRect(d > 0 ? px - 3 : px + 7, py + 1, 3, 2); x.fillStyle = '#020A1A'; x.fillRect(px + (d > 0 ? 5 : 1), py + 1, 1, 1);
  }
}
addEventListener('resize', draw); show();
if (!still.matches) setInterval(() => { if (!document.hidden) draw(); }, 80);
