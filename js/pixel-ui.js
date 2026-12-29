// ───────── pixel icons (12×12 maps) ─────────
const PXPAL = { 1: '#FFB067', 2: '#D9A55A', 3: '#FF7A59', 4: '#8FBF6A', 5: '#FFC2CC', 6: '#F6F1D9', 7: '#B7A6E0', 8: '#FF7A59', 9: '#73E9FB', a: '#F2F6E8', b: '#9FE3B0', c: '#8DB4D9', k: '#06142E', w: '#BFF4FF', d: '#2E86B0' };
const PXI = {
  B: ['..1.....1...', '..1..1..1.1.', '.1.1.1.1.1..', '..1.1.11.1..', '...111..1...', '....1.11....', '....111.....', '.....1......', '.....1......', '.....1......', '.....1......', '............'],
  M: ['............', '............', '............', '....2222....', '..22222222..', '.22.22.22.2.', '.2222222222.', '22.22.22.222', '222222222222', '............', '............', '............'],
  T: ['..7.....7...', '..7..7..7.7.', '.7.7.7.7.7..', '..7.7.77.7..', '...777..7...', '....7.77....', '....777.....', '.....7......', '.....7......', '.....7......', '.....7......', '............'],
  A: ['3.........3.', '.3..4..4.3..', '..3.4.4.3...', '..43.4.3....', '..4.33.4....', '..4.33.4....', '..43..3.4...', '.4.3..4.3...', '.4..3.4..3..', '.4...34...3.', '..4...4....3', '............'],
  P: ['....1..1..b.', '.1..1.1..bbb', '..1.11....b.', '...11.1.....', '....1.11....', '.....11.....', '.....1......', '.....1......', '..22222222..', '.2222222222.', '............', '............'],
  N: ['.....11.....', '.....aa.....', '..aaaaaaaa..', '..1..aa..1..', '..1..aa..1..', '.aaaaaaaaaa.', '.1...aa...1.', '.1...aa...1.', '.....aa..b..', '.....aa.bbb.', '...cccc..b..', '............'],
  S: ['....9.......', '....9.......', '..99999.....', '....9.......', '....9.......', '.........c..', '.......ccc..', '.....ccccc..', '...ccccccc..', '.ccccccccc..', 'cccccccccc..', '............'],
  net: ['............', '.5555555555.', '.5.5.5.5.5..', '..5.5.5.5.5.', '..55555555..', '...5.5.5.5..', '...5.5.5.5..', '....55555...', '.....555....', '............', '............', '............'],
  moon: ['....6666....', '..66666666..', '.6666666666.', '.66666666.6.', '666666666666', '666666666666', '6666.6666666', '666666666666', '.6666666666.', '.6666666666.', '..66666666..', '....6666....'],
  heat: ['....aa......', '...a..a.....', '...a..a.....', '...a..a.....', '...a88a.....', '...a88a.....', '...a88a.....', '..a8888a....', '..a8888a....', '...a88a.....', '....aa......', '............'],
  storm: ['............', '...aaaaa....', '..a.....a...', '.a..aaa..a..', '.a.a...a.a..', '.a.a.a.a.a..', '.a.a..a..a..', '.a..aa..a...', '..a....a....', '...aaaa.....', '............', '............'],
  star: ['.....3......', '.....3......', '....333.....', '33333333333.', '.3333333333.', '..3333333...', '..333.333...', '.333...333..', '.33.....33..', '.3.......3..', '............', '............'],
  larva: ['............', '..5...5.....', '.555.555....', '..5...5..5..', '........555.', '....5....5..', '...555......', '....5...5...', '.......555..', '..5.....5...', '.555........', '..5.........'],
  diver: ['....9999....', '..99999999..', '.9999999999.', '.9kkkkkkkk9.', '.kkwwaawwkk.', '.9kwaawwwk9.', '.9kkkddkkk9.', '.d9kkddkk9d.', '..d999999d..', '..dkk99kkd..', '...dk99kd...', '....dddd....'],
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
  [/tree to the nursery/, 'N', () => 'Nursery +2 a year'],
  [/train a group of volunteers/, 'diver', () => '+1 dive every year'],
  [/heat-tolerant coral cuttings/, 'T', () => 'Tolerant corals ready'],
  [/^You lower the nursery/, 'N', () => 'Nursery lowered'],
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
  [/healthy reef attracts volunteer/, 'diver', () => '+1 diver: healthy reef'],
  [/^Your new volunteers/, 'diver', () => '+1 diver: volunteers'],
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
      <div class="lwb"><button id="lwBtn" type="button">${ICN_NET}<span class="ring" id="lwRing"></span><i class="ok" aria-hidden="true">✓</i></button><span class="lwl">Catch</span><span class="cost" id="lwCost">2 dives</span></div>
      <div class="lwb"><button id="lwRel" type="button">${ICN_LARVA}<b id="lwNum"></b><span class="ring" id="lwRing2"></span></button><span class="lwl">Place</span><span class="cost">1 dive</span></div>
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

