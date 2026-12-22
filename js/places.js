// ───────── how each real reef looks: water, sand, corals, fish and what stands around it ─────────
// Only the looks live here; the rules of each level are in js/levels.js. BASE_LOOK is the practice reef.
const BASE_LOOK = { where: '', accent: '#73E9FB', water: ['#2C6FD6', '#17438C', '#0E2E66'], deep: '#1e3c6e', sand: ['#a89270', '#b6a27c'], rubble: '#6a707c', bits: '#b8b2a6', branch: ['branch', 'branch', 'table'], fish: ['small', ['#FFB067', '#73E9FB']] };
const LOOKS = {
  // clear turquoise water over desert sand, pink cauliflower corals, clouds of orange anthias, a wreck
  'red-sea': { where: 'Egypt · 28.4° N, 34.5° E', accent: '#FFB27A', water: ['#2BB3CC', '#12708F', '#0A3B5A'], deep: '#14506e', sand: ['#cf9f5e', '#e3bb7c'], rubble: '#8c6a56', bits: '#d8b08a', branch: ['cauli', 'cauli', 'branch'], fish: ['small', ['#FF8A3C', '#FF8A3C', '#FF6FA8']], fishN: 1.8,
    around: [['mound', 205, 300, 58], ['tube', 176, 292], ['fan', 226, 290], ['mound', 440, 304, 92], ['wreck', 436, 296]] },
  // green, cloudier water, white limestone, elkhorn and brain corals (no table corals in the Caribbean), sea fans and tube sponges
  'jamaica': { where: 'Caribbean Sea · 18.3° N, 77.4° W', accent: '#FFD84A', water: ['#3FA98C', '#1B6A5C', '#0B3C3C'], deep: '#1c5650', sand: ['#cdc6ae', '#e6e0cb'], rubble: '#5f6f5c', bits: '#a9b58f', branch: ['branch'], fish: ['tang', ['#4C7BFF', '#FFD84A']],
    around: [['mound', 205, 300, 58], ['fan', 182, 294], ['fan', 224, 291], ['tube', 204, 299], ['mound', 440, 304, 92], ['fan', 398, 298], ['barrel', 432, 299], ['tube', 462, 296], ['fan', 492, 299]] },
  // deep blue, table and staghorn corals, giant clams and a green turtle
  'great-barrier-reef': { where: 'Australia · 18.6° S, 146.5° E', accent: '#A9BEFF', water: ['#3D6BE6', '#1C3796', '#0D1C55'], deep: '#1c2f78', sand: ['#b9ad96', '#d0c5ad'], rubble: '#666a92', bits: '#a7abd0', branch: ['table', 'table', 'branch'], fish: ['clown', ['#FF7A2F', '#FF7A2F', '#FFE066']],
    around: [['mound', 205, 300, 58], ['clam', 186, 296], ['stag', 222, 292], ['mound', 440, 304, 92], ['stag', 400, 297], ['clam', 436, 301], ['stag', 476, 296], ['turtle', 196, 104]] },
};
const lookOf = (level) => LOOKS[Object.keys(LEVELS).find((k) => LEVELS[k] === level)] || BASE_LOOK;

// small sprites as text: one letter per pixel, '.' is empty
const PLACE_ART = {
  turtle: [{ k: '#071B14', g: '#6FAE5A', d: '#3F7A46', s: '#A8793C', l: '#D9A85A' }, [
    '...........kk.................', '..........kggk................', '..........kgggk...............', '...........kgggk..............', '......kkkkkkkggkkk....kkk.....', '....kksslsslssllsskk.kgggk....', '...kslssllssllssslssskggkgk...', '..kssllsssllsssllsssskggggk...', '.kksslssllssllsslsssskgggk....', 'kgkksssssssssssssskkk.kkk.....', '.kk.kkkkkkkkgggkkk............', '....kgk....kgggk..............', '.....k......kggk..............', '.............kk...............']],
  clam: [{ k: '#0A1330', s: '#E3E6F0', d: '#9AA2C0', b: '#2FD0D8', p: '#7A4BE8' }, [
    '...kkkk......kkkk......kkkk...', '..kssssk....kssssk....kssssk..', '.ksssssskkkkssssssskkkksssssk.', '.kssbbssssssssbbssssssssbbssk.', '.ksbppbbsssbbbppbbbsssbbppbsk.', '.kbbppppbbbbppppppbbbbppppbbk.', '.kkbbppppppppppppppppppppbbkk.', '..kkbbbppbbbbppppbbbbppbbbkk..', '..kskkkbbkkkkbbbbkkkkbbkkksk..', '..kssdskkssdskkkkssdskkssdsk..', '...ksssdssssdssssdssssdsssk...', '....kkssdsssdssssdsssdsskk....', '......kkkssdssssdssskkk.......', '.........kkkkkkkkkkk..........']],
  tube: [{ k: '#241030', y: '#E8C53A', d: '#A8811E', o: '#5A3B10' }, [
    '.....kkkk.....', '....kyooyk....', '....kyyydk.kkk', '.kkkkyyydkkyok', 'kyoykyyydkkydk', 'kyydkyyydkkydk', 'kyydkyyydkyydk', 'kyydkyyydkyydk', 'kyydkyyydkydk.', '.kyydyyydyydk.', '.kkyyyyydydk..', '..kkyyyyddk...', '...kkddddk....']],
  barrel: [{ k: '#2A1016', r: '#B8553E', d: '#7E3228', l: '#E08A66', o: '#3A1512' }, [
    '...kkkkkkkkk...', '..kloooooook...', '.klrrooooordk..', '.klrdrrrdrrdk..', 'klrrdrrrdrrrdk.', 'klrrdrrrdrrrdk.', 'klrrdrrrdrrrddk', 'klrrdrrrdrrrddk', 'klrrdrrrdrrrdk.', '.klrdrrrdrrddk.', '.klrdrrrdrrdk..', '..kkkkkkkkkk...']],
};
const placeCache = {};
function placeSprite(name) {
  if (placeCache[name]) return placeCache[name];
  const [pal, rows] = PLACE_ART[name], c = document.createElement('canvas'); c.width = Math.max(...rows.map((r) => r.length)); c.height = rows.length;
  const g = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((ch, i) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(i, y, 1, 1); } }));
  return (placeCache[name] = c);
}
const DECOR = {
  // a low hill of sand on the sea floor, dark at the edges so it sinks into the water
  mound(x, cx, cy, w, L) {
    for (let dy = -7; dy <= 16; dy++) { const f = dy < 0 ? Math.sqrt(1 - (dy / 7) ** 2) * 0.8 : 1 - (dy / 17) ** 2 * 0.45, half = Math.round(w * f); if (half < 1) continue;
      x.fillStyle = mixHex(mixHex(L.sand[0], L.deep, 0.35), L.water[2], clip((dy + 7) / 24, 0, 0.9)); x.fillRect(cx - half, cy + dy, half * 2, 1);
      if (dy < 0) { x.fillStyle = mixHex(L.sand[1], L.deep, 0.2); x.fillRect(cx - half, cy + dy, 3, 1); x.fillRect(cx + half - 6, cy + dy, 6, 1); } }
    for (let i = 0; i < w; i++) { x.fillStyle = mixHex(L.sand[1], L.deep, 0.25); x.fillRect(Math.round(cx - w * 0.75 + rnd(7, cx, 1, i) * w * 1.5), Math.round(cy - 4 + rnd(7, cx, 2, i) * 9), 2, 1); }
  },
  // a sea fan: a flat purple lattice
  fan(x, cx, cy) {
    const R = 12, P = ['#2A0E3A', '#A24BC8', '#D08BEA']; x.fillStyle = P[0]; x.fillRect(cx - 1, cy - 5, 3, 6);
    for (let dy = -R * 2 + 2; dy <= -3; dy++) for (let dx = -R; dx <= R; dx++) { const d = Math.hypot(dx / R, (dy + R + 1) / (R - 1)); if (d > 1) continue;
      const vein = dx === 0 || Math.abs(Math.abs(dx) + dy * 0.55 + 3) < 0.7, net = (dx + dy) % 3 === 0 || (dx - dy) % 4 === 0;
      if (d > 0.88) x.fillStyle = P[0]; else if (vein) x.fillStyle = P[2]; else if (net) x.fillStyle = P[1]; else continue; x.fillRect(cx + dx, cy + dy, 1, 1); }
  },
  stag: (x, cx, cy) => spr(x, 'branch_1_1', cx, cy),
  // the bow of a sunken ship, tilted, with rust and a mast
  wreck(x, cx, cy) {
    const K = '#1a0f12', A = '#7d4a38', B = '#5b352e', H = '#b06a45';
    for (let i = 0; i < 104; i++) { const px = cx - 58 + i, t = i / 104, top = Math.round(cy - 13 - t * 17 - (i > 84 ? (i - 84) * 0.25 : 0)), bot = Math.round(cy + 3 - (i > 70 ? (i - 70) * 0.62 : 0)); if (bot <= top) continue;
      x.fillStyle = B; x.fillRect(px, top, 1, bot - top); x.fillStyle = A; x.fillRect(px, top + 3, 1, Math.max(0, Math.round((bot - top) * 0.45))); x.fillStyle = H; x.fillRect(px, top, 1, 2); x.fillStyle = K; x.fillRect(px, top - 1, 1, 1); x.fillRect(px, bot, 1, 1);
      if (rnd(5, 1, i) > 0.62) { x.fillStyle = rnd(5, 2, i) > 0.5 ? H : K; x.fillRect(px, top + 4 + Math.floor(rnd(5, 3, i) * Math.max(1, bot - top - 7)), 2, 1); } }
    for (let i = 0; i < 5; i++) { const px = cx - 30 + i * 13, y = Math.round(cy - 12 - ((px - cx + 58) / 104) * 17 + 6); x.fillStyle = K; x.fillRect(px, y, 4, 4); x.fillStyle = '#2f6d80'; x.fillRect(px + 1, y + 1, 2, 2); }
    x.fillStyle = K; x.fillRect(cx - 39, cy - 33, 24, 18); x.fillStyle = A; x.fillRect(cx - 38, cy - 32, 22, 16); x.fillStyle = H; x.fillRect(cx - 38, cy - 32, 22, 2); x.fillStyle = K; for (const d of [-35, -28, -21]) x.fillRect(cx + d, cy - 27, 4, 4);
    x.fillStyle = K; for (let i = 0; i < 24; i++) x.fillRect(cx + 8 + (i >> 3), cy - 46 + i, 3, 1); x.fillRect(cx + 2, cy - 41, 14, 2);
    x.fillStyle = K; x.fillRect(cx - 52, cy - 8, 9, 7); 
  },
};
function drawAround(x, L) {
  for (const [what, cx, cy, w] of L.around || []) {
    if (DECOR[what]) DECOR[what](x, cx, cy, w || L, L); else { const s = placeSprite(what); x.drawImage(s, Math.round(cx - s.width / 2), cy - s.height + 1); }
  }
}
const FISH = {
  small(x, px, py, c) { x.fillStyle = '#06142e'; x.fillRect(px - 1, py - 1, 8, 4); x.fillStyle = c; x.fillRect(px, py, 5, 2); x.fillRect(px + 5, py - 1, 1, 4); x.fillStyle = '#06142e'; x.fillRect(px + 1, py, 1, 1); },
  // taller than long, with a yellow tail
  tang(x, px, py, c) { x.fillStyle = '#06142e'; x.fillRect(px, py - 3, 7, 8); x.fillRect(px - 1, py - 1, 11, 4); x.fillStyle = c; x.fillRect(px + 1, py - 2, 5, 6); x.fillRect(px, py, 7, 2); x.fillStyle = '#FFD84A'; x.fillRect(px + 8, py - 1, 1, 4); x.fillStyle = '#06142e'; x.fillRect(px + 1, py, 1, 1); },
  // two white bands
  clown(x, px, py, c) { x.fillStyle = '#06142e'; x.fillRect(px - 1, py - 2, 10, 6); x.fillStyle = c; x.fillRect(px, py - 1, 7, 4); x.fillRect(px + 7, py, 2, 2); x.fillStyle = '#F2F6E8'; x.fillRect(px + 2, py - 1, 1, 4); x.fillRect(px + 5, py - 1, 1, 4); x.fillStyle = '#06142e'; x.fillRect(px + 1, py, 1, 1); },
};
// the water behind everything follows the reef, and so do the marks on the thermometer
function paintPlace(L) { L.water.forEach((c, i) => document.body.style.setProperty(`--w${i}`, c)); document.body.style.setProperty('--place', L.accent); }
function dressPlace(level) {
  const L = lookOf(level); paintPlace(L); document.body.classList.toggle('placed', L !== BASE_LOOK);
  const span = tempSpan(); $('thMarks').innerHTML = [[4, 'bleaching'], [8, 'die-off'], [12, 'extreme']].map(([f, t]) => { const v = toC(f + LEVEL.tol); return `<i style="bottom:${Math.round(((v - LEVEL.base + 0.5) / span) * 100)}%"><b>${v.toFixed(1)}°</b> ${t}</i>`; }).join('');
}
