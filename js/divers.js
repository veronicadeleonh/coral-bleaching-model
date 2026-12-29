// ───────── the dive team ─────────
// One diver per dive. The HUD counts them; on the map, each action sends one down from the surface to work on the spot.
const DIVER_W = 40, DIVER_H = 24;
const diverPic = [];
function diverSprite(f, left) {      // drawn as filled shapes, then outlined in one go, like the corals. f: which leg kicks
  const id = f * 2 + (left ? 1 : 0); if (diverPic[id]) return diverPic[id];
  const W = DIVER_W, H = DIVER_H, px = Array.from({ length: H }, () => Array(W).fill(null));
  const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (y >= 0 && y < H && x >= 0 && x < W) px[y][x] = c; };
  const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c); };
  const limb = (x0, y0, x1, y1, t, c, under) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 1, t, c), under && put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n + t - 1, under); };
  const C = '#73E9FB', L = '#C4F7FF', S = '#3FB4D6', D = '#1F6E98', K = '#06142E', dy = f ? 3 : -2;
  // far leg and fin, then the near ones
  limb(14, 12, 8, 12 - dy, 3, D); limb(8, 12 - dy, 2, 11 - dy * 1.6, 3, '#17577A'); put(1, 11 - dy * 1.6, '#17577A'); put(1, 13 - dy * 1.6, '#17577A');
  limb(15, 12, 9, 13 + dy * 0.7, 3, C, S); limb(8, 13 + dy * 0.7, 2, 13 + dy * 1.3, 3, S, D); put(1, 12 + dy * 1.3, S); put(1, 16 + dy * 1.3, D);
  // body: light on the back, shade on the belly
  box(14, 9, 13, 6, C); box(13, 10, 15, 4, C); box(15, 9, 10, 1, L); box(14, 13, 12, 2, S); box(18, 10, 1, 5, D); box(18, 13, 1, 2, K);
  // tank on the back
  box(14, 4, 11, 4, '#D3DBE1'); box(14, 4, 11, 1, '#F2F6E8'); box(14, 7, 11, 1, '#8FA3B5'); box(17, 4, 1, 4, '#8FA3B5'); box(25, 5, 2, 2, '#8FA3B5');
  // head: hood, mask, face, regulator and its hose
  box(28, 5, 7, 9, C); box(27, 6, 9, 7, C); box(29, 5, 5, 1, L); box(27, 11, 4, 2, S);
  box(31, 7, 6, 4, K); box(32, 8, 4, 2, '#BFF4FF'); put(32, 8, '#FFFFFF'); put(35, 9, '#7FC4E0');
  box(32, 11, 3, 2, '#F0B48A'); box(33, 12, 4, 2, '#2A3644'); put(34, 12, '#9AA6B0'); limb(27, 8, 28, 12, 1, K); limb(28, 13, 32, 13, 1, K);
  // the arm that works
  limb(23, 13, 27, 17, 3, C, S); limb(27, 17, 32, 18, 2, C, S); box(32, 17, 3, 3, '#F0B48A');
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), X = (i) => (left ? W - 1 - i : i);
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) {
    const v = px[y][i], edge = !v && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => px[y + b] && px[y + b][i + a]);
    if (v || edge) { g.fillStyle = v || K; g.fillRect(X(i), y, 1, 1); }
  }
  return (diverPic[id] = c);
}

// the HUD: one face per dive, dimmed once used; a dashed one is joining next year
function teamNext(r) { return Math.max(0, AP + Math.min(r.volunteers, VOL_MAX) + r.bonus - r.apMax); }
// the same diver, face to face: she looks at you, blinks and waves. Used by the welcome
const HELLO_W = 56, HELLO_H = 78, helloPic = {};
function diverFront(wave, blink, kick) {
  const id = `${wave}${blink}${kick}`; if (helloPic[id]) return helloPic[id];
  const W = HELLO_W, H = HELLO_H, px = Array.from({ length: H }, () => Array(W).fill(null));
  const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (y >= 0 && y < H && x >= 0 && x < W) px[y][x] = c; };
  const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c); };
  const tube = (x0, y0, x1, y1, r, c, dark) => { const n = 6 * Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (const [d, k] of [[1, dark], [0, c]]) for (let i = 0; i <= n; i++) { const cx = x0 + (x1 - x0) * i / n, cy = y0 + (y1 - y0) * i / n; for (let v = -r; v <= r; v++) for (let u = -r; u <= r - (d ? 0 : 1); u++) if (u * u + v * v <= r * r + 1) put(cx + u, cy + v, k); } };
  const C = '#73E9FB', L = '#C4F7FF', S = '#3FB4D6', D = '#1F6E98', K = '#06142E', F = '#F0B48A', G = '#D3DBE1';
  // fins and legs, treading water
  for (const [side, up] of [[-1, kick], [1, 1 - kick]]) {
    const x = 27.5 + side * 5.5, fy = 62 - up * 2;
    for (let j = 0; j < 13; j++) { const half = 2.5 + j * 0.32, cx = x + side * (2 + j * 0.25); box(Math.round(cx - half), fy + j, Math.round(half * 2), 1, j > 10 ? D : S); put(cx, fy + j, D); }
    tube(x, 46, x + side * 2, fy - 1, 3, C, S);
  }
  // the tank behind the shoulders
  box(18, 20, 20, 8, G); box(18, 20, 20, 1, '#F2F6E8');
  // body, straps and belt
  box(17, 27, 22, 19, C); box(16, 28, 24, 6, C); box(18, 27, 9, 1, L); box(35, 29, 4, 17, S); box(20, 27, 2, 15, D); box(33, 27, 2, 15, D); box(22, 36, 11, 1, D);
  box(17, 43, 22, 3, K); box(25, 43, 6, 3, '#FFC94D'); box(26, 44, 4, 1, K);
  // the arm at rest, and the one that waves
  tube(17, 30, 11, 38, 3, C, S); tube(11, 38, 14, 45, 2, C, S); box(12, 46, 5, 4, F); put(17, 47, F);
  const hx = wave ? 51 : 46; tube(38, 30, 45, 27, 3, C, S); tube(45, 27, hx - 1, 17, 2, C, S);
  box(hx - 4, 9, 6, 6, F); box(hx - 4, 6, 1, 3, F); box(hx - 2, 5, 1, 4, F); box(hx, 5, 1, 4, F); box(hx + 2, 7, 1, 4, F); box(hx - 6, 11, 2, 2, F);
  // head: hood, face, mask with the eyes on you
  box(18, 3, 20, 22, C); box(17, 5, 22, 18, C); box(20, 2, 16, 1, C); box(20, 3, 10, 2, L); box(36, 7, 3, 15, S); box(20, 25, 16, 2, S);
  box(21, 9, 14, 14, F); box(22, 23, 12, 1, F); box(33, 16, 2, 7, '#D9946A');
  box(18, 8, 20, 9, K); box(19, 9, 18, 7, '#BFF4FF'); box(19, 14, 18, 2, '#8FDDF0'); box(26, 14, 4, 3, K); box(27, 15, 2, 3, '#D9946A');
  if (blink) { box(21, 12, 4, 1, K); box(31, 12, 4, 1, K); }
  else for (const e of [21, 31]) { box(e, 10, 4, 5, '#FFFFFF'); box(e + 1, 11, 2, 3, K); }
  put(24, 19, '#7A2F2A'); put(31, 19, '#7A2F2A'); box(25, 20, 6, 1, '#7A2F2A'); box(22, 18, 2, 1, '#F59A7C'); box(32, 18, 2, 1, '#F59A7C');
  // the regulator, resting on the chest
  for (const [x, y] of [[36, 26], [37, 27], [37, 28], [37, 29], [36, 30], [35, 31], [34, 32], [33, 32]]) put(x, y, K); box(26, 30, 7, 5, K); box(27, 31, 5, 3, '#2A3644'); box(28, 31, 3, 1, '#9AA6B0');
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const v = px[y][i], edge = !v && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => px[y + b] && px[y + b][i + a]); if (v || edge) { g.fillStyle = v || K; g.fillRect(i, y, 1, 1); } }
  return (helloPic[id] = c);
}
const diverIcon = (size, style = '') => pxIcon('diver', size).replace('<svg ', `<svg style="${style}" `);
function teamHTML(r) {
  const used = r.apMax - r.ap; let h = '';
  for (let i = 0; i < r.apMax; i++) h += diverIcon(18, i < used ? 'opacity:.28' : '');
  for (let i = 0; i < teamNext(r); i++) h += diverIcon(18, 'opacity:.5;outline:1px dashed var(--text-muted);outline-offset:1px');
  return h;
}
function teamLabel(r) {
  const v = Math.min(r.volunteers, r.apMax - AP - r.bonus), parts = [`${r.ap} of ${r.apMax} dives left this year`];
  if (v > 0) parts.push(`${v} volunteer${v > 1 ? 's' : ''}`); if (r.bonus) parts.push('1 visitor');
  if (teamNext(r)) parts.push('+1 from next year');
  return parts.join(' · ');
}

const swimmers = [], DIVE = { down: 1100, work: 1500, up: 1000 };
function pxDive(a, ap0) {
  const r = reef, n = ap0 - r.ap, now = performance.now(); let tx, ty;
  if (a.p != null && a.p >= 0 && r.tiles[a.p]) [tx, ty] = plotXY(a.p);
  else if (a.tc != null) [tx, ty] = tileXY(a.tc, a.tr, false);
  else if (a.t === 'nursery' || a.t === 'deepen') { [tx, ty] = nursPos(); ty -= 20; }
  else if (a.t === 'collect') return castNet(now);
  else if (a.t === 'cots') [tx, ty] = plotXY(Math.floor(hrnd(900, r.y, 1) * r.tiles.length));
  else return;      // training happens on land
  for (let k = 0; k < n; k++) {
    const x1 = tx + (k - (n - 1) / 2) * 70, side = k % 2 ? 1 : -1;
    swimmers.push({ x0: x1 + side * 190, y0: -20, x1, y1: ty - 22, x2: x1 - side * 150, left: side > 0, t0: now + k * 260 });
  }
}
// the net: two divers stretch it over the whole reef, because the babies come from every plot. It fills at the full moon and goes up
let net = null;
function netEnds() { const q = reef.tiles.map((_, i) => plotXY(i)), xs = q.map((p) => p[0]); return { a: Math.max(300, Math.min(...xs) - 50), b: Math.min(860, Math.max(...xs) + 6), y: Math.min(...q.map((p) => p[1])) - 78 }; }
function castNet(now) {
  const e = netEnds(); net = { ...e, t0: now, full: 0, n: 0 };
  for (const [x1, side] of [[e.a, -1], [e.b, 1]]) swimmers.push({ x0: x1 + side * 170, y0: -20, x1: x1 + side * 26, y1: e.y, x2: x1 + side * 190, left: side > 0, t0: now, water: true });
}
function drawNet(x, now) {
  if (!net) return;
  if (!reef.collecting && !net.full && !reef.larvae) { net = null; return; }
  if (reef.spawned && !net.full) { net.full = now; net.n = Math.min(60, Math.round(reef.larvae / 3)); }
  const open = clip((now - net.t0 - DIVE.down) / 900, 0, 1), up = net.full ? clip((now - net.full - 4200) / 1200, 0, 1) : 0;
  if (up === 1) { net = null; return; } if (!open) return;
  const a = Math.round(net.a / 2), b = Math.round(net.b / 2), w = b - a, y0 = Math.round(net.y / 2 - up * 60), H = 15, sag = (i) => Math.round(Math.sin((i / w) * Math.PI) * 11 + Math.sin(now / 700 + i / 14) * 1.2);
  fxLo(x, () => {
    x.globalAlpha = 1 - up;
    for (let i = 0; i <= w; i++) {
      if (Math.min(i, w - i) > open * w / 2) continue;      // it unrolls from both ends
      const y = y0 + sag(i), h = Math.round(H * Math.min(1, Math.min(i, w - i) / 12 + 0.25));
      x.fillStyle = 'rgba(214,240,255,.13)'; x.fillRect(a + i, y, 1, h);
      x.fillStyle = 'rgba(235,248,255,.75)'; for (let j = 1; j < h; j++) if ((i + j) % 6 === 0 || (i - j + 600) % 6 === 0) x.fillRect(a + i, y + j, 1, 1);
      x.fillStyle = '#06142E'; x.fillRect(a + i, y - 1, 1, 1); x.fillRect(a + i, y + h + 1, 1, 1); x.fillStyle = '#FFE2A0'; x.fillRect(a + i, y, 1, 1); x.fillRect(a + i, y + h, 1, 1);
      if (i % 22 === 11) { x.fillStyle = '#06142E'; x.fillRect(a + i - 2, y - 3, 5, 5); x.fillStyle = '#FF7A59'; x.fillRect(a + i - 1, y - 2, 3, 3); x.fillStyle = '#FFB59E'; x.fillRect(a + i - 1, y - 2, 1, 1); }
    }
    const got = net.full ? Math.round(net.n * clip((now - net.full - 500) / 2200, 0, 1)) : 0;
    for (let k = 0; k < got; k++) { const i = Math.round(12 + rnd(31, k) * (w - 24)), y = y0 + sag(i) + 3 + Math.floor(rnd(32, k) * (H - 6)); x.fillStyle = '#FF8DB6'; x.fillRect(a + i, y, 2, 2); x.fillStyle = '#FFD0E2'; x.fillRect(a + i, y, 1, 1); }
    x.globalAlpha = 1;
  });
}
function drawTeam(x) {
  if (!reef || clock.phase === 'over') { swimmers.length = 0; net = null; return; }
  drawNet(x, performance.now());
  const now = performance.now(), ease = (f) => f * f * (3 - 2 * f), all = DIVE.down + DIVE.work + DIVE.up;
  for (let k = swimmers.length - 1; k >= 0; k--) {
    const s = swimmers[k], t = now - s.t0; if (t < 0) continue; if (t > all) { swimmers.splice(k, 1); continue; }
    const down = ease(clip(t / DIVE.down, 0, 1)), up = ease(clip((t - DIVE.down - DIVE.work) / DIVE.up, 0, 1)), working = down === 1 && up === 0;
    const px = s.x0 + (s.x1 - s.x0) * down + (s.x2 - s.x1) * up + (working ? Math.sin((t - DIVE.down) / 260) * 8 : 0), py = s.y0 + (s.y1 - s.y0) * down + (s.y0 - s.y1) * up + Math.sin(t / 200) * 2;
    const pic = diverSprite(Math.floor(t / (working ? 260 : 130)) % 2, s.left);
    fxLo(x, () => { x.globalAlpha = Math.min(1, t / 200, (all - t) / 200); x.drawImage(pic, Math.round(px / 2) - DIVER_W / 2, Math.round(py / 2) - DIVER_H / 2); x.globalAlpha = 1; });
    for (let b = 0; b < 4; b++) { const bt = ((t + b * 210) % 840) / 840; fxRect(x, px + (s.left ? -32 : 32) + Math.sin(b * 2 + t / 200) * 5, py - 14 - bt * 46, b % 2 ? 2 : 1, b % 2 ? 2 : 1, `rgba(220,240,255,${(0.85 * (1 - bt)).toFixed(2)})`); }
    if (working && !s.water) for (let b = 0; b < 5; b++) { const bt = ((t + b * 130) % 650) / 650; fxRect(x, s.x1 + (s.left ? -26 : 26) + (b - 2) * 7 * (0.5 + bt), s.y1 + 20 - bt * 12, 1, 1, `rgba(214,190,150,${(0.9 * (1 - bt)).toFixed(2)})`); }      // sand stirred up by the hands
  }
}
