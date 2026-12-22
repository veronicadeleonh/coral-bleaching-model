// ───────── the world map: choose a real reef before diving in ─────────
// The land mask is in js/world-land.js; rules in js/levels.js; looks in js/places.js.
let chosen = LEVELS[new URLSearchParams(location.search).get('reef')] ? new URLSearchParams(location.search).get('reef') : Object.keys(LEVELS)[0];
const chosenLevel = () => (played.get() > 0 ? LEVELS[chosen] : BASE_LEVEL);      // the first game is always the practice
const WORLD = { w: 360, h: LAND.length, north: 75 };      // one degree a cell
const REEF_CARD = {
  'red-sea': { mood: 'Gentle', hard: 1, line: 'The hottest water of the three, and the corals most used to it.' },
  'jamaica': { mood: 'Tricky', hard: 2, line: 'Little coral left and algae everywhere. Clear first, plant later.' },
  'great-barrier-reef': { mood: 'Harsh', hard: 3, line: 'Plenty of coral to lose: frequent heat, cyclones and hungry starfish.' },
};
// 0 to 3 marks for each threat, straight from the level's numbers
const threats = (l) => {
  const mark = (v, ...steps) => steps.filter((s) => v >= s).length, heat = l.heatP * l.heatDhw;
  return [['heat', 'Heat', mark(heat, 0.01, 0.9, 1.4)], ['A', 'Algae', mark(l.algae, 0.01, 1.5, 3)], ['storm', 'Cyclones', mark(l.storm, 0.01, 0.06, 0.09)], ['star', 'Starfish', mark(l.cots, 0.01, 0.05, 0.09)]];
};
function drawWorld() {
  const cv = $('wmap'), x = cv.getContext('2d'); cv.width = WORLD.w * 2; cv.height = WORLD.h * 2;
  const isLand = (c, r) => r >= 0 && r < WORLD.h && !!((parseInt(LAND[r][c >> 2], 16) >> (3 - (c & 3))) & 1);
  x.fillStyle = '#12376F'; x.fillRect(0, 0, cv.width, cv.height);
  // the tropics, where reefs grow: a lighter, dithered band
  for (let r = 0; r < cv.height; r++) for (let c = 0; c < cv.width; c++) { const lat = WORLD.north - r / 2; if (Math.abs(lat) < 30 && (Math.abs(lat) < 24 || (c + r) % 2)) { x.fillStyle = '#1A4A8C'; x.fillRect(c, r, 1, 1); } }
  for (let r = 0; r < WORLD.h; r++) for (let c = 0; c < WORLD.w; c++) if (isLand(c, r)) {
    x.fillStyle = '#061A38'; x.fillRect(c * 2, r * 2 + 2, 2, 1);
    x.fillStyle = isLand(c, r - 1) ? (rnd(3, r, 1, c) > 0.88 ? '#6E9A78' : '#5C8A6B') : '#8FBF8A'; x.fillRect(c * 2, r * 2, 2, 2);
  }
}
function drawPreview(id) {
  const L = LOOKS[id], x = $('wprev').getContext('2d'), g = x.createLinearGradient(0, 0, 0, 100);
  L.water.forEach((c, i) => g.addColorStop(i / 2, c)); x.fillStyle = g; x.fillRect(0, 0, 160, 100);
  const [a, b, c] = L.branch;
  pxColumn(x, 80, 60, 58, 11, mixHex(L.sand[0], '#06142e', 0.35), mixHex(L.sand[0], '#06142e', 0.55), mixHex(L.sand[0], '#020a1a', 0.7));
  pxDiamond(x, 80, 60, 58, L.sand[0], L.sand[1], mixHex(L.sand[0], '#020a1a', 0.35));
  for (const [k, sx, sy] of [[`${a}_2_0`, 58, 58], ['brain_2_1', 82, 52], [`${c || a}_2_1`, 106, 60], [`${b || a}_1_1`, 72, 74], ['brain_1_0', 94, 78]]) spr(x, k, sx, sy);
  if (id === 'jamaica') for (let i = 0; i < 9; i++) spr(x, `algae_${i % 4}`, 44 + i * 9, 62 + ((i * 7) % 17));
  for (let i = 0; i < 5; i++) FISH[L.fish[0]](x, 14 + i * 30, 12 + ((i * 11) % 19), L.fish[1][i % L.fish[1].length]);
}
function pickReef(id) {
  chosen = id; const l = LEVELS[id], c = REEF_CARD[id], f = l.facts;
  paintPlace(LOOKS[id]); drawPreview(id);
  $('wname').textContent = l.name; $('wmood').textContent = c.mood; $('wmood').className = `hard${c.hard}`; $('wmood').title = `Difficulty ${c.hard} of 3`; $('wwhere').textContent = LOOKS[id].where; $('wline').textContent = c.line;
  $('wstats').innerHTML = threats(l).map(([ic, t, n]) => `<li aria-label="${t}: ${n} of 3">${ic.length === 1 ? ICON[ic] : pxIcon(ic, 24)}<span>${t}</span><i class="pips">${[1, 2, 3].map((k) => `<b class="${k <= n ? 'on' : ''}"></b>`).join('')}</i></li>`).join('');
  $('wsrc').textContent = `Heat, coral and algae from ${f.surveys} Reef Check surveys, ${f.years[0]}–${f.years[1]}`;
}
function openWorld() { drawWorld(); pickReef(chosen); $('wpins').querySelector(`[value="${chosen}"]`).checked = true; }
$('wpins').innerHTML = Object.entries(LEVELS).map(([id, l]) => {
  const px = ((l.facts.lon + 180) / 360) * 100, py = ((WORLD.north - l.facts.lat) / WORLD.h) * 100;
  return `<label class="wpin${px > 80 ? ' left' : ''}" style="left:${px.toFixed(1)}%;top:${py.toFixed(1)}%;--place:${LOOKS[id].accent}"><input type="radio" name="reef" value="${id}"><svg viewBox="0 0 8 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="#020A1A" d="M1 0h6v1h1v5H7v1H6v2H5v1H3V9H2V7H1V6H0V1h1z"/><path fill="var(--place)" d="M2 1h4v1h1v3H6v1H5v2H3V6H2V5H1V2h1z"/><path fill="#020A1A" d="M3 3h2v1H3z"/></svg><span>${l.name}</span></label>`;
}).join('');
$('wpins').onchange = (e) => pickReef(e.target.value);
