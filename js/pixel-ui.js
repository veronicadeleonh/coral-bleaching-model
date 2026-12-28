// ───────── pixel icons (12×12 maps) ─────────
const PXPAL = { 1: '#FFB067', 2: '#D9A55A', 3: '#FF7A59', 4: '#8FBF6A', 5: '#FFC2CC', 6: '#F6F1D9', 7: '#B7A6E0', 8: '#FF7A59', 9: '#73E9FB', a: '#F2F6E8', b: '#9FE3B0', c: '#8DB4D9' };
const PXI = {
  B: ['..1.....1...', '..1..1..1.1.', '.1.1.1.1.1..', '..1.1.11.1..', '...111..1...', '....1.11....', '....111.....', '.....1......', '.....1......', '.....1......', '.....1......', '............'],
  M: ['............', '............', '............', '....2222....', '..22222222..', '.22.22.22.2.', '.2222222222.', '22.22.22.222', '222222222222', '............', '............', '............'],
  T: ['..7.....7...', '..7..7..7.7.', '.7.7.7.7.7..', '..7.7.77.7..', '...777..7...', '....7.77....', '....777.....', '.....7......', '.....7......', '.....7......', '.....7......', '............'],
  A: ['3.........3.', '.3..4..4.3..', '..3.4.4.3...', '..43.4.3....', '..4.33.4....', '..4.33.4....', '..43..3.4...', '.4.3..4.3...', '.4..3.4..3..', '.4...34...3.', '..4...4....3', '............'],
  P: ['....1..1..b.', '.1..1.1..bbb', '..1.11....b.', '...11.1.....', '....1.11....', '.....11.....', '.....1......', '.....1......', '..22222222..', '.2222222222.', '............', '............'],
  N: ['aaaaaaaaaaaa', '.a...a...a..', '.a...a...a..', '.1...a...1..', '.a...1...a..', '.1...a...1..', '.a...1...a..', '.1...a...1..', '.....1...b..', '........bbb.', '.........b..', '............'],
  S: ['....9.......', '....9.......', '..99999.....', '....9.......', '....9.......', '.........c..', '.......ccc..', '.....ccccc..', '...ccccccc..', '.ccccccccc..', 'cccccccccc..', '............'],
  net: ['............', '.5555555555.', '.5.5.5.5.5..', '..5.5.5.5.5.', '..55555555..', '...5.5.5.5..', '...5.5.5.5..', '....55555...', '.....555....', '............', '............', '............'],
  moon: ['....6666....', '..66666666..', '.6666666666.', '.66666666.6.', '666666666666', '666666666666', '6666.6666666', '666666666666', '.6666666666.', '.6666666666.', '..66666666..', '....6666....'],
  heat: ['....aa......', '...a..a.....', '...a..a.....', '...a..a.....', '...a88a.....', '...a88a.....', '...a88a.....', '..a8888a....', '..a8888a....', '...a88a.....', '....aa......', '............'],
  storm: ['............', '...aaaaa....', '..a.....a...', '.a..aaa..a..', '.a.a...a.a..', '.a.a.a.a.a..', '.a.a..a..a..', '.a..aa..a...', '..a....a....', '...aaaa.....', '............', '............'],
  star: ['.....3......', '.....3......', '....333.....', '33333333333.', '.3333333333.', '..3333333...', '..333.333...', '.333...333..', '.33.....33..', '.3.......3..', '............', '............'],
  larva: ['............', '..5...5.....', '.555.555....', '..5...5..5..', '........555.', '....5....5..', '...555......', '....5...5...', '.......555..', '..5.....5...', '.555........', '..5.........'],
  diver: ['....999.....', '...9aaa9....', '...9a9a9....', '...9aaa9....', '....999.....', '..9999999...', '.9.99999.9..', '...99999....', '...9...9....', '...9...9....', '..99...99...', '............'],
  warn: ['.....33.....', '.....33.....', '....3333....', '....3aa3....', '...33aa33...', '...33aa33...', '..333aa333..', '..33333333..', '.3333aa3333.', '.3333aa3333.', '333333333333', '............'],
  plus: ['............', '.....bb.....', '.....bb.....', '.....bb.....', '.bbbbbbbbbb.', '.bbbbbbbbbb.', '.....bb.....', '.....bb.....', '.....bb.....', '............', '............', '............'],
  news: ['............', 'cccccccccc..', 'caaaaaaaac..', 'ca.cc.cc.c..', 'caaaaaaaac..', 'ca.cccc..c..', 'caaaaaaaac..', 'ca.ccc.cc.c.', 'caaaaaaaacc.', 'cccccccccc..', '............', '............'],
  tip: ['....9999....', '...999999...', '..99999999..', '..99999999..', '..99999999..', '...999999...', '....9999....', '....aaaa....', '....aaaa....', '.....aa.....', '............', '............'],
  deep: ['....9999....', '....9..9....', '....9..9....', '....9..9....', '....9..9....', '.9999..9999.', '..9......9..', '...9....9...', '....9..9....', '.....99.....', '............', 'cccccccccccc'],
  shallow: ['.....11.....', '....1..1....', '...1....1...', '..1......1..', '.1111..1111.', '....1..1....', '....1..1....', '....1..1....', '....1..1....', '....1111....', '............', 'cccccccccccc'],
  mid: ['............', '............', '............', '............', '.cccccccccc.', '............', '.cccccccccc.', '............', '............', '............', '............', 'cccccccccccc'],
  wave: ['............', '..99....99..', '.9..9..9..9.', '9....99....9', '............', '..99....99..', '.9..9..9..9.', '9....99....9', '............', '..99....99..', '.9..9..9..9.', '9....99....9'],
  shield: ['.bbbbbbbbbb.', '.b........b.', '.b.bbbbbb.b.', '.b.bbbbbb.b.', '.b.bbbbbb.b.', '.b.bbbbbb.b.', '.b..bbbb..b.', '..b.bbbb.b..', '..b..bb..b..', '...b....b...', '....b..b....', '.....bb.....'],
  mix: ['.1..1.......', '..1.1.1.....', '.1.11.......', '...1.1......', '...11.......', '....1.......', '....1..22...', '....1.2222..', '....1222222.', '...22222222.', '..2222222222', '............'],
  check: ['............', '..........bb', '.........bb.', '........bb..', '.......bb...', 'bb....bb....', '.bb..bb.....', '..bbbb......', '...bb.......', '............', '............', '............'],
  empty: ['............', '............', '............', '............', '....cccc....', '...c....c...', '...c....c...', '....cccc....', '.....cc.....', '..cccccccc..', '.cccccccccc.', '............'],
  reef: ['............', '..1.....7...', '..1.1..777..', '.1.1.1.7.7..', '..111..777..', '...1...7..2.', '...1...7.222', '.222222222..', '222222222222', 'cccccccccccc', '............', '............'],
};
function pxIcon(name, size = 24) {
  const rows = PXI[name] || PXI.tip, n = rows.length; let s = '';
  rows.forEach((row, y) => { let x = 0; while (x < row.length) { const ch = row[x]; if (ch === '.') { x++; continue; } let w = 1; while (row[x + w] === ch) w++; s += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${PXPAL[ch]}"/>`; x += w; } });
  return `<svg viewBox="0 0 ${n} ${n}" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
}
Object.assign(ICON, { B: pxIcon('B'), M: pxIcon('M'), T: pxIcon('T'), A: pxIcon('A'), P: pxIcon('P'), N: pxIcon('N'), S: pxIcon('S') });

// ───────── the feed: an icon and a few words; the full sentence stays in the diary ─────────
const SHORT = [
  [/^\d{4}\. You take over/, 'reef', () => 'Your reef: 6 plots'],
  [/stabilize the rubble/, 'plus', () => 'New plot added'],
  [/^You plant (\d+) (\w+) cuttings on plot (\d+)\.( Careful)?/, (m) => (m[4] ? 'warn' : 'P'), (m) => m[4] ? `Plot ${m[3]}: new and fragile` : `+${m[1]} ${m[2]} · plot ${m[3]}`],
  [/^You clear algae on plot (\d+)\.( Clean rock)?/, 'A', (m) => m[2] ? `Plot ${m[1]} ready for babies` : `Plot ${m[1]} cleared`],
  [/rope to the nursery/, 'N', () => 'Nursery +2 a year'],
  [/train a group of volunteers/, 'diver', () => '+1 dive every year'],
  [/heat-tolerant coral cuttings/, 'T', () => 'Tolerant corals ready'],
  [/lower the nursery/, 'N', () => 'Nursery lowered'],
  [/set the nets/, 'net', () => 'Nets ready'],
  [/^You place (\d+) baby corals on plot (\d+)/, 'larva', (m) => `+${m[1]} babies · plot ${m[2]}`],
  [/remove the crown-of-thorns/, 'star', () => 'Starfish removed'],
  [/^Full moon: (\d+) baby corals/, 'moon', (m) => `${m[1]} baby corals settled`],
  [/^Summer: (.*?)(?:[.:]|$)/, 'heat', (m) => `Summer: ${m[1].split(' ').slice(0, 4).join(' ')}`],
  [/cyclone hits plot (\d+)/, 'storm', (m) => `Cyclone hits plot ${m[1]}`],
  [/starfish outbreak/, 'star', () => 'Starfish outbreak!'],
  [/^Coral planted in spring/, 'warn', () => 'Spring planting died'],
  [/^NOAA bleaching alert/, 'warn', () => 'Heat alert: lower nursery'],
  [/starfish eat part/, 'star', () => 'Starfish ate coral'],
  [/baby corals you didn’t place/, 'larva', () => 'Unplaced babies lost'],
  [/passes .* of live coral/, 'S', () => 'Expand: click grey tiles'],
  [/^The nursery gives you (\d+)/, 'N', (m) => `+${m[1]} cuttings`],
  [/^News from (\d{4})/, 'news', (m) => `News from ${m[1]}`],
  [/healthy reef attracts volunteer/, 'diver', () => '+1 dive: healthy reef'],
];
function feed(text, cls) {
  let ic = cls === 'bad' ? 'warn' : cls === 'good' ? 'plus' : cls === 'news' ? 'news' : 'tip', words = text.split(/[.:]/)[0].split(' ').slice(0, 5).join(' ');
  for (const [re, icn, fn] of SHORT) { const m = text.match(re); if (m) { ic = typeof icn === 'function' ? icn(m) : icn; words = fn(m); break; } }
  const li = document.createElement('li'); if (cls) li.className = cls; li.title = text;
  li.innerHTML = `${ic in ICON && ic.length === 1 ? ICON[ic] : pxIcon(ic)}<span></span>`; li.querySelector('span').textContent = words;
  const f = $('feed'); f.prepend(li); while (f.children.length > 4) f.lastChild.remove();
}

(function pixelInit() {
  const ah = document.createElement('div'); ah.id = 'armHint'; ah.setAttribute('role', 'status'); ah.innerHTML = '▼ Now click a plot<small>to place the baby corals · Esc cancels</small>'; $('lw').appendChild(ah);
  if (document.fonts) document.fonts.ready.then(() => { if (reef) render(); });
})();

// ───────── baby corals (larvae): catch them before the full moon · place them after it ─────────
const ICN_NET = pxIcon('net', 26), ICN_LARVA = pxIcon('larva', 26);
(function larvaGroup() {
  const lw = $('lw'), hint = $('armHint');
  lw.innerHTML = `<div class="lwrow">
      <div class="lwb"><button id="lwBtn" type="button">${ICN_NET}<span class="ring" id="lwRing"></span><i class="ok" aria-hidden="true">✓</i></button><span class="lwl">Catch</span><span class="lwCost" id="lwCost" aria-hidden="true"><i></i><i></i></span></div>
      <div class="lwb"><button id="lwRel" type="button">${ICN_LARVA}<b id="lwNum"></b><span class="ring" id="lwRing2"></span></button><span class="lwl">Place</span><span class="lwCost" aria-hidden="true"><i></i></span></div>
    </div><span class="lwt">Baby corals</span><span class="lwn" id="lwNote"></span>`;
  if (hint) lw.appendChild(hint);
  const closePop = () => { if (popOpen) { popOpen = false; popLevel = 'main'; placePop(reef); } };
  $('lwBtn').onclick = () => { closePop(); if (lwMode === 'collect') doAct({ y: reef.y, st: clock.step, t: 'collect' }); };
  $('lwRel').onclick = () => { closePop(); if (reef && reef.larvae > 0) { armed = !armed; lw.classList.toggle('armed', armed); } };
})();
function updateLarvaWidget() {
  const r = reef, lw = $('lw'); if (!r || clock.phase === 'over') { lw.hidden = true; return; }
  lw.hidden = false;
  const s0 = SEASONS[0][1], full = YEAR_MS * MOON, endSummer = s0 + SEASONS[1][1] + SEASONS[2][1], t = clock.t;
  const netOn = clock.phase === 'spring' && !r.spawned, relOn = r.larvae > 0;
  $('lwRing').style.setProperty('--p', (netOn ? clip((full - t) / (full - s0), 0, 1) : 0).toFixed(3));
  $('lwRing2').style.setProperty('--p', (relOn ? clip((endSummer - t) / (endSummer - full), 0, 1) : 0).toFixed(3));
  lwMode = relOn ? 'release' : netOn ? (r.collecting ? 'wait' : 'collect') : 'off';
  if (!relOn && armed) armed = false;
  lw.classList.toggle('armed', armed);
  $('lwBtn').disabled = !netOn || !!r.collecting || r.ap < 2;
  $('lwBtn').classList.toggle('done', netOn && !!r.collecting);
  $('lwRel').disabled = !relOn || r.ap < 1;
  $('lwNum').textContent = relOn ? r.larvae : '';
  const ln = !netOn ? 'Catch baby corals: in spring, before the full moon' : r.collecting ? 'Nets set for the full moon' : r.ap < 2 ? `Catching needs 2 dives and you have ${r.ap}. Keep 2 when you play winter` : 'Catch baby corals with nets: 2 dives, until the full moon';
  const lr = relOn ? `Place ${r.larvae} baby corals: press, then click a plot. 1 dive, until the end of summer` : 'Place baby corals: after the full moon, if you caught some';
  const note = armed ? '' : relOn ? 'Place them now' : r.collecting && netOn ? 'Nets are ready' : netOn ? (r.ap < 2 ? 'Needs 2 dives' : 'Good time to catch') : clock.phase === 'winter' ? 'In spring' : 'Next spring';
  if ($('lwNote').textContent !== note) { $('lwNote').textContent = note; $('lwNote').classList.toggle('v-good', relOn || (netOn && (r.collecting || r.ap >= 2))); }
  if ($('lwBtn').title !== ln) { $('lwBtn').title = ln; $('lwBtn').setAttribute('aria-label', ln); }
  if ($('lwRel').title !== lr) { $('lwRel').title = lr; $('lwRel').setAttribute('aria-label', lr); }
}

// ───────── summer: the water heats up first, the corals whiten after ─────────
let heatShown = null, heatStep = -1;
function pxHeat(f) {
  const v = reef.lastDhw * clip((f - 0.35) / 0.65, 0, 1), st = Math.round(v * 2);
  heatShown = v; if (st !== heatStep) { heatStep = st; drawSeabed(); }
}

// ───────── the dive team: a boat at the surface, one diver per dive ─────────
// staff (cyan) dive first; dives 6+ come from trained volunteers (orange); a healthy reef brings a visitor (green)
const TEAM_COL = { staff: '#73E9FB', vol: '#FFB067', bonus: '#7FD3A0', next: '#8DB4D9' };
const BOAT = { x: 456, y: 26 };
const boatX = (r) => Math.round((NURS.cx - ((r.apMax + teamNext(r)) * 22 + 22) / 2) / 2) * 2;
function slotKind(r, i) { return i < AP ? 'staff' : i < AP + r.volunteers ? 'vol' : 'bonus'; }
function teamNext(r) { return Math.max(0, AP + Math.min(r.volunteers, VOL_MAX) + r.bonus - r.apMax); }
function diverSVG(col, size = 18, faded = false, dashed = false) {
  const rows = PXI.diver; let s = '';
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') s += `<rect x="${x}" y="${y}" width="1" height="1" fill="${ch === '9' ? col : '#F2F6E8'}"/>`; }));
  return `<svg viewBox="0 0 12 12" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true" style="${faded ? 'opacity:.28;' : ''}${dashed ? 'opacity:.5;outline:1px dashed #8DB4D9;outline-offset:1px;' : ''}">${s}</svg>`;
}
function teamHTML(r) {
  const used = r.apMax - r.ap; let h = '';
  for (let i = 0; i < r.apMax; i++) h += diverSVG(TEAM_COL[slotKind(r, i)], 18, i < used);
  for (let i = 0; i < teamNext(r); i++) h += diverSVG(TEAM_COL.vol, 18, false, true);
  return h;
}
function teamLabel(r) {
  const v = Math.min(r.volunteers, r.apMax - AP - r.bonus), parts = [`${r.ap} of ${r.apMax} dives left`];
  if (v > 0) parts.push(`${v} volunteer${v > 1 ? 's' : ''}`); if (r.bonus) parts.push('1 visitor');
  if (teamNext(r)) parts.push('+1 from next year');
  return parts.join(' · ');
}
const swimmers = [];
function pxDive(a, ap0) {
  const r = reef; let tx, ty;
  if (a.p != null && a.p >= 0 && r.tiles[a.p]) [tx, ty] = plotXY(a.p);
  else if (a.tc != null) [tx, ty] = tileXY(a.tc, a.tr, false);
  else if (a.t === 'nursery' || a.t === 'deepen') { tx = NURS.cx; ty = NURS.top + NURS.len; }
  else if (a.t === 'collect') [tx, ty] = plotXY(Math.floor(r.tiles.length / 2));
  else if (a.t === 'cots') [tx, ty] = plotXY(Math.floor(hrnd(900, r.y, 1) * r.tiles.length));
  else { tx = BOAT.x + 40; ty = BOAT.y + 120; }
  const now = performance.now(), n = ap0 - r.ap; BOAT.x = boatX(r);
  for (let k = 0; k < n; k++) {
    const i = r.apMax - ap0 + k;
    swimmers.push({ i, col: TEAM_COL[slotKind(r, i)], x0: BOAT.x + 12 + i * 22, y0: BOAT.y + 4, x1: tx + (k - (n - 1) / 2) * 26, y1: ty - 34, t0: now + k * 160 });
  }
}
function drawTeam(x) {
  const r = reef; if (!r || clock.phase === 'over') return;
  BOAT.x = boatX(r); const now = performance.now(), used = r.apMax - r.ap, nn = teamNext(r), slots = r.apMax + nn, w = slots * 22 + 22;
  const map = (cx, cy, col, alpha = 1, s = 2) => { x.globalAlpha = alpha; PXI.diver.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch !== '.') { x.fillStyle = ch === '9' ? col : '#F2F6E8'; x.fillRect(cx + xx * s - 12, cy + yy * s - 24, s, s); } })); x.globalAlpha = 1; };
  // surface line + boat hull
  x.fillStyle = 'rgba(191,244,255,.35)'; x.fillRect(BOAT.x - 40, BOAT.y + 8, w + 80, 2);
  x.fillStyle = '#020A1A'; x.fillRect(BOAT.x - 4, BOAT.y - 2, w + 8, 18);
  x.fillStyle = '#F2F6E8'; x.fillRect(BOAT.x, BOAT.y, w, 6); x.fillStyle = '#FF7A59'; x.fillRect(BOAT.x + 4, BOAT.y + 6, w - 8, 6);
  const busy = new Set(swimmers.filter((s) => now - s.t0 < 2600).map((s) => s.i));
  for (let i = 0; i < slots; i++) {
    if (busy.has(i)) continue;
    const kind = i < r.apMax ? slotKind(r, i) : 'next', cx = BOAT.x + 12 + i * 22;
    map(cx, BOAT.y, TEAM_COL[kind === 'next' ? 'vol' : kind], kind === 'next' ? 0.35 : i < used ? 0.35 : 1);
  }
  // swimmers: down, work in a cloud of bubbles, back up
  for (let k = swimmers.length - 1; k >= 0; k--) {
    const s = swimmers[k], t = now - s.t0; if (t < 0) continue; if (t > 2600) { swimmers.splice(k, 1); continue; }
    const ease = (f) => f * f * (3 - 2 * f), down = clip(t / 900, 0, 1), up = clip((t - 1700) / 900, 0, 1), f = ease(down) - ease(up);
    const px = s.x0 + (s.x1 - s.x0) * f + Math.sin(t / 140) * 3 * (f > 0.98 ? 1 : 0), py = s.y0 + (s.y1 - s.y0) * f;
    map(Math.round(px / 2) * 2, Math.round(py / 2) * 2, s.col, 1);
    if (t > 900 && t < 1700) for (let b = 0; b < 4; b++) { const bt = ((t + b * 200) % 800) / 800; x.fillStyle = `rgba(220,240,255,${(0.8 * (1 - bt)).toFixed(2)})`; x.fillRect(Math.round(px + 8 + Math.sin(b * 2 + t / 200) * 6), Math.round(py - 26 - bt * 40), 4, 4); }
  }
}

// ───────── the current: light streaks drifting along the channel ─────────
function drawCurrents(x) {
  if (!reef || !TERRAIN) return;
  const t = performance.now() / 1000;
  for (let c = 0; c < GRID.cols; c++) {
    const r = TERRAIN.row, raised = reef.plotAt(c, r) >= 0, [fx0, fy0] = tileXY(c, r, raised);
    for (let k = 0; k < 6; k++) {
      const u = ((t * 0.35 + k / 6 + c * 0.13) % 1) * 2 - 1, v = ((k * 37) % 9) / 9 * 1.3 - 0.65, [px, py] = iso(fx0, fy0 - 10, u, v);
      x.fillStyle = `rgba(191,244,255,${(0.85 * (1 - Math.abs(u))).toFixed(2)})`;
      x.fillRect(Math.round(px / 2) * 2 - 10, Math.round(py / 2) * 2, 14, 2); x.fillRect(Math.round(px / 2) * 2 + 2, Math.round(py / 2) * 2 + 2, 10, 2); x.fillRect(Math.round(px / 2) * 2 + 10, Math.round(py / 2) * 2 + 4, 6, 2);
    }
  }
}

