// ───────── the map ─────────
function mixHex(a, b, t) {
  const p = (h) => { h = h.trim(); if (h.startsWith('rgb')) return h.match(/[\d.]+/g).slice(0, 3).map(Number); return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
}
// isometric grid: tile (c, r) → centre of its top face on screen
const ISO = { ox: 559, oy: 236, hw: 82, hh: 41, lift: 26 };
// the seabed slopes: shallow at the front (higher), deep at the back (lower), in steps
const STEP = 11, elev = (c, r) => depthOff(c, r) * STEP, FLOOR = 3.5 * STEP + 6;
const depthT = (c, r) => clip(0.5 - depthOff(c, r) / 7, 0, 1);   // 0 shallowest … 1 deepest
function tileXY(c, r, raised = true) { return [ISO.ox + (c - r) * ISO.hw, ISO.oy + (c + r) * ISO.hh - elev(c, r) - (raised ? ISO.lift : 0)]; }
const floorY = (c, r) => ISO.oy + (c + r) * ISO.hh + FLOOR;
function column(x, cx, top, bottom, s, colL, colR) {   // the two visible sides of a tile, down to the sea floor
  const bw = ISO.hw * s, bh = ISO.hh * s;
  x.fillStyle = colL; x.beginPath(); x.moveTo(cx - bw, top); x.lineTo(cx, top + bh); x.lineTo(cx, bottom + bh); x.lineTo(cx - bw, bottom); x.closePath(); x.fill();
  x.fillStyle = colR; x.beginPath(); x.moveTo(cx + bw, top); x.lineTo(cx, top + bh); x.lineTo(cx, bottom + bh); x.lineTo(cx + bw, bottom); x.closePath(); x.fill();
}
function plotXY(i) { const t = reef.tiles[i]; return tileXY(t.c, t.r); }
function iso(cx, cy, u, v) { return [cx + ((u - v) * ISO.hw) / 2, cy + ((u + v) * ISO.hh) / 2]; }
function diamond(x, cx, cy, s = 1) { const { hw, hh } = ISO; x.beginPath(); x.moveTo(cx, cy - hh * s); x.lineTo(cx + hw * s, cy); x.lineTo(cx, cy + hh * s); x.lineTo(cx - hw * s, cy); x.closePath(); }
// the nursery: a floating frame; one rope per 2 fragments of yearly harvest; the fragments ready to plant hang on the ropes
const NURS = { cx: 660, top: 56, len: 82 };
function ropeX(i, ropes) { return NURS.cx + (i - (ropes - 1) / 2) * 34; }
const NURS_DEEP = 95, nursAnim = { y: 0, t: 0, bub: [] };
const nursMoving = () => Math.abs((reef && reef.deep ? NURS_DEEP : 0) - nursAnim.y) > 1;
function stepNursery(x) {
  const now = performance.now(), dt = Math.min(100, now - (nursAnim.t || now)); nursAnim.t = now;
  const target = reef.deep ? NURS_DEEP : 0, before = nursAnim.y;
  nursAnim.y += (target - nursAnim.y) * Math.min(1, dt / 450);
  if (Math.abs(nursAnim.y - before) > 0.3 && Math.random() < 0.18) { const side = Math.random() < 0.5 ? -1 : 1, s = 1 - 0.22 * clip(nursAnim.y / NURS_DEEP, 0, 1); nursAnim.bub.push({ x: NURS.cx + side * (34 * 6 + 20) / 2 * s + (Math.random() - 0.5) * 16, y: NURS.top + nursAnim.y, r: 2 + Math.random() * 3, a: 0.8 }); }
  for (const b of nursAnim.bub) { b.y -= dt * 0.12; b.a -= dt / 1400; const c = `rgba(220,240,255,${Math.max(0, b.a).toFixed(3)})`, k = b.r > 3.5 ? 3 : 2; fxLo(x, () => { const X = Math.round(b.x / 2), Y = Math.round(b.y / 2); x.fillStyle = c; x.fillRect(X, Y - 1, k, 1); x.fillRect(X, Y + k, k, 1); x.fillRect(X - 1, Y, 1, k); x.fillRect(X + k, Y, 1, k); }); }
  nursAnim.bub = nursAnim.bub.filter((b) => b.a > 0);
  drawNursery(x, reef);
}
// pixel drawing on the effects layer: positions in screen units (1200×660), snapped to the half-resolution grid
function fxLo(x, fn) { const t = x.getTransform(); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false; fn(); x.setTransform(t); }
function fxSpr(x, key, X, Y) {            // bottom-centre anchored, like spr() on the map
  const a = ATLAS[key]; if (!a || !ATL.complete) return;
  fxLo(x, () => x.drawImage(ATL, a[0], a[1], a[2], a[3], Math.round(X / 2 - a[2] / 2), Math.round(Y / 2 - a[3] + 1), a[2], a[3]));
}
function fxRect(x, X, Y, w, h, col) { fxLo(x, () => { x.fillStyle = col; x.fillRect(Math.round(X / 2), Math.round(Y / 2), w, h); }); }
function fxBox(x, X0, Y0, X1, Y1, col, dash = 0) {   // 1-px outline, optionally dashed
  fxLo(x, () => {
    x.fillStyle = col; const a = Math.round(X0 / 2), b = Math.round(Y0 / 2), c = Math.round(X1 / 2), d = Math.round(Y1 / 2);
    for (let i = a; i <= c; i++) if (!dash || ((i - a) % (dash * 2)) < dash) { x.fillRect(i, b, 1, 1); x.fillRect(i, d, 1, 1); }
    for (let j = b; j <= d; j++) if (!dash || ((j - b) % (dash * 2)) < dash) { x.fillRect(a, j, 1, 1); x.fillRect(c, j, 1, 1); }
  });
}
function fxLine(x, X0, Y0, X1, Y1, col, dash = 0) {   // 1-px line, stepped
  fxLo(x, () => {
    x.fillStyle = col; const a = X0 / 2, b = Y0 / 2, n = Math.max(Math.abs(X1 / 2 - a), Math.abs(Y1 / 2 - b)) | 0;
    for (let i = 0; i <= n; i++) if (!dash || (i % (dash * 2)) < dash) x.fillRect(Math.round(a + (X1 / 2 - a) * i / n), Math.round(b + (Y1 / 2 - b) * i / n), 1, 1);
  });
}
function drawNursery(x, r) {
  const { cx, len, top } = NURS, ropes = r.nursery / 2, w = 34 * 6 + 20, d = clip(nursAnim.y / NURS_DEEP, 0, 1);
  // where it hangs at the surface, while it is down below
  if (d > 0.95 && !nursMoving()) {
    x.save(); x.globalAlpha = 0.6;
    fxBox(x, cx - w / 2 - 6, top - 22, cx + w / 2 + 6, top + len + 8, 'rgba(220,235,245,.55)', 3);
    x.restore();
  }
  // sinks and recedes: positions shrink towards the centre, sprites keep their pixel size
  const s = 1 - 0.22 * d, oy = nursAnim.y, P = (hx, hy) => [cx + (hx - cx) * s, top + oy + (hy - top) * s];
  x.save(); x.globalAlpha = 1 - 0.3 * d;
  const [L, T] = P(cx - w / 2, top), [Rx] = P(cx + w / 2, top), [, B] = P(cx, top + len);
  if (selected.t === 'nursery') { const [sx0, sy0] = P(cx - w / 2 - 14, top - 26), [sx1, sy1] = P(cx + w / 2 + 14, top + len + 58); fxBox(x, sx0, sy0, sx1, sy1, '#73E9FB'); fxBox(x, sx0 + 2, sy0 + 2, sx1 - 2, sy1 - 2, '#73E9FB'); }
  // mooring lines down to the reef
  fxLine(x, L, T, L - 30, 250, 'rgba(220,235,245,.35)', 2); fxLine(x, Rx, T, Rx + 30, 250, 'rgba(220,235,245,.35)', 2);
  // the frame: a bevelled pipe with a float at each end
  fxLo(x, () => {
    const a = Math.round(L / 2), b = Math.round(Rx / 2), y = Math.round(T / 2) - 1;
    x.fillStyle = '#2A3644'; x.fillRect(a - 1, y - 1, b - a + 2, 5);
    x.fillStyle = '#F2FAFC'; x.fillRect(a, y, b - a, 1); x.fillStyle = '#D3DBE1'; x.fillRect(a, y + 1, b - a, 1); x.fillStyle = '#9AA6B0'; x.fillRect(a, y + 2, b - a, 1);
  });
  for (const bx of [L, Rx]) fxSpr(x, 'buoy', bx, T + 2);
  for (let i = ropes; i < 6; i++) { const [ex] = P(cx + (i - 2.5) * 34, top); fxRect(x, ex - 1, T + 4, 2, 2, 'rgba(217,228,236,.35)'); }   // empty slots: room to grow
  const per = 6, shown = Math.min(r.frags, ropes * per), bl = r.nurseryHit ? '_b' : '';
  for (let i = 0; i < ropes; i++) {
    const [rx] = P(ropeX(i, ropes), top);
    fxLine(x, rx, T + 4, rx, B, 'rgba(217,228,236,.85)');
    const n = Math.floor(shown / ropes) + (i < shown % ropes ? 1 : 0);
    for (let j = 0; j < n; j++) fxSpr(x, `frag_${j % 2}${bl}`, rx, P(cx, top + 22 + j * 12)[1]);
  }
  // label: a flat retro strip
  const [, ly] = P(cx, top + len + 12), txt1 = d > 0.5 ? 'NURSERY · DEEP WATER' : 'NURSERY', txt2 = d > 0.5 ? '' : `${r.frags} ready · +${r.nurseryHit ? Math.floor(r.nursery / 2) : r.nursery} in autumn`;
  const deepLbl = d > 0.5, bh = deepLbl ? 12 : 21;   // in deep water the label is one line
  x.font = '700 13px "Jersey 20", monospace'; const w1 = x.measureText(txt1).width; x.font = '600 13px "Jersey 20", monospace';
  const tw = Math.ceil((Math.max(x.measureText(txt2).width, w1, 80) + 24) / 4) * 4;
  fxRect(x, cx - tw / 2, ly, tw / 2, bh, 'rgba(6,22,52,.85)'); fxBox(x, cx - tw / 2, ly, cx + tw / 2 - 2, ly + bh * 2 - 2, '#4A76B4');
  x.textAlign = 'center'; x.fillStyle = '#F2FAFC'; x.font = '700 13px "Jersey 20", monospace'; x.fillText(txt1, cx, ly + 17);
  if (!deepLbl) {
    x.font = '500 12px "Jersey 20", monospace'; x.fillStyle = r.frags ? 'rgba(242,250,252,.85)' : '#FFB067';
    x.fillText(r.frags ? txt2 : `empty · +${r.nurseryHit ? Math.floor(r.nursery / 2) : r.nursery} in autumn`, cx, ly + 34);
  }
  x.restore();
}
const HEAT_SHORT = (d, f = feels(d)) => (f < 2 ? 'calm summer' : f < 4 ? 'warm summer: the coral holds' : f < 8 ? 'weeks of heat: bleaching' : f < 12 ? 'strong heatwave: many branching corals die' : 'extreme heatwave: widespread die-off');
function thermo(d, final = null, lost = 0) {
  $('thFill').style.height = `${clip((toC(d) - LEVEL.base + 0.5) / tempSpan(), 0, 1) * 100}%`;
  $('thVal').textContent = fmtC(toC(d)); $('thVal').title = `${d.toFixed(1)} DHW of accumulated heat stress`;
  $('thermo').classList.toggle('hot', feels(d) >= 8);
  $('thTxt').textContent = final === null ? 'the water is warming…' : `${HEAT_SHORT(final)}${lost > 0.01 ? ` · −${ha(lost)}` : ''}`;
}
function plotHeat(d) {
  const box = $('plotHeat');
  if (d === null) { box.innerHTML = ''; return; }
  box.innerHTML = reef.tiles.map((_, i) => { const [px, py] = plotXY(i), v = Math.max(0, d + reef.heatOff(i) * Math.min(1, d / 4)), f = feels(v); return `<span style="left:${(px / 1200) * 100}%;top:${((py - 50) / 660) * 100}%;color:${f >= 8 ? '#FF8A6A' : f >= 4 ? '#FFB067' : '#9FE3B0'}">${toC(v).toFixed(1)}°</span>`; }).join('');
}
// planting: fragments travel from the nursery to the plot
function flyFragments(p) {
  const [tx, ty] = plotXY(p);
  for (let i = 0; i < 5; i++) fx.parts.push({ fly: true, x0: NURS.cx + (Math.random() - 0.5) * 60, y0: NURS.top + 40 + Math.random() * 40, x1: tx + (Math.random() - 0.5) * 70, y1: ty + (Math.random() - 0.5) * 30, delay: i * 70, age: 0, life: 900 });
}
// spawning: pink-white eggs rise from every block, more where there is more coral
const fx = { parts: [] };
// spawning: eggs rise from every coral, drift, then larvae settle where the rock is clean — more on cleaned plots
function startSpawn(by, algae, cleaned = []) {
  fx.parts = [];
  const max = Math.max(1e-6, ...by);
  reef.tiles.forEach((_, p) => {
    const [tx, cy] = plotXY(p), n = Math.round((reef.coral(p) / K) * 60);
    for (let i = 0; i < n; i++) {
      const [px, py] = iso(tx, cy, Math.random() * 1.6 - 0.8, Math.random() * 1.6 - 0.8);
      fx.parts.push({ x: px, y: py - 10, vx: (Math.random() - 0.5) * 14, vy: -(22 + Math.random() * 30), delay: Math.random() * 900, age: 0, life: 2600 + Math.random() * 900, r: 1.5 + Math.random() * 2, c: Math.random() < 0.6 ? '255,182,193' : '255,244,236' });
    }
    // larvae coming down to settle on this plot
    const m = Math.round((by[p] / max) * 46);
    for (let i = 0; i < m; i++) {
      const [ex, ey] = iso(tx, cy, Math.random() * 1.6 - 0.8, Math.random() * 1.6 - 0.8);
      fx.parts.push({ settle: true, x0: ex + (Math.random() - 0.5) * 160, y0: ey - 170 - Math.random() * 60, x1: ex, y1: ey, delay: 1800 + Math.random() * 1400, age: 0, life: 2200, hold: 2600, r: 1.8 + Math.random() * 1.6 });
    }
    const nL = Math.round(by[p] * 4000), clean = cleaned.includes(p), label = nL > 0 || algae.includes(p) ? [`+${nL}`, clean ? '#9FE3B0' : algae.includes(p) ? '#FF9C80' : '#FFC2CC', clean ? 'clean rock' : algae.includes(p) ? 'algae' : ''] : null;
    if (label) for (const [k, txt] of [label[0], label[2]].entries()) if (txt) fx.parts.push({ txt, color: label[1], x: tx, y: cy - 8 + k * 19, delay: 2600, age: 0, life: 7000, small: k > 0, larva: !k, still: true });
  });
}
function releaseFx(p, n, add = 0) {
  const [tx, cy] = plotXY(p);
  for (let i = 0; i < Math.min(80, n / 2); i++) {
    const [ex, ey] = iso(tx, cy, Math.random() * 1.6 - 0.8, Math.random() * 1.6 - 0.8);
    fx.parts.push({ settle: true, x0: ex + (Math.random() - 0.5) * 60, y0: ey - 120 - Math.random() * 40, x1: ex, y1: ey, delay: Math.random() * 500, age: 0, life: 1400, hold: 1800, r: 1.8 + Math.random() * 1.6 });
  }
  fx.parts.push({ txt: `+${n} baby corals`, x: tx, y: cy - 24, color: '#020A1A', delay: 0, age: 0, life: 3400, real: true, badge: '#FFC2CC' });
  if (add > 0.0005) setTimeout(() => floatText(tx, cy + 22, `+${(add).toFixed(2)} ha coral`, '#9FE3B0', 3200), 700);
}
function floatText(x0, y0, txt, color, life = 2200) { fx.parts.push({ txt, x: x0, y: y0, color, delay: 0, age: 0, life, real: true }); }
// plots that need you, pulsing red: algae choking the coral (and, before the full moon, algae that will block the larvae)
function alertPlots() {
  const r = reef; if (!r || r.view) return [];
  const before = (r.season === 'winter' || r.season === 'spring') && !r.spawned;
  return r.tiles.map((_, i) => i).filter((i) => r.c.A[i] > (before ? 0.08 : 0.15));
}
function drawAlerts(x) {
  const pulse = 0.6 + 0.4 * Math.sin(performance.now() / 260);
  for (const i of alertPlots()) {
    const [cx, cy] = plotXY(i);
    diamond(x, cx, cy, 0.92); x.strokeStyle = `rgba(255,80,50,${pulse.toFixed(3)})`; x.lineWidth = 5; x.stroke();
    x.fillStyle = `rgba(232,69,42,${(pulse * 0.25).toFixed(3)})`; x.fill();
    const by = cy - ISO.hh - 12 - pulse * 3;      // a red badge above the plot
    x.fillStyle = '#E8452A'; x.beginPath(); x.arc(cx, by, 11, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#FFFFFF'; x.font = '800 15px "Jersey 20", monospace'; x.textAlign = 'center'; x.fillText('!', cx, by + 5);
  }
}
const STORM_LO = document.createElement('canvas'); STORM_LO.width = 600; STORM_LO.height = 330;
function startStorm(p) {
  const [px, py] = plotXY(p);
  fx.storm = { p, x: px, y: py, age: 0, life: 4200, hit: false };
}
function drawStorm(x, dt) {
  const S = fx.storm; S.age += dt; const t = S.age, W = 1200, H = 660;
  const env = Math.min(1, t / 600) * Math.min(1, (S.life - t) / 900);
  if (t >= S.life) { fx.storm = null; $('seabed').style.transform = ''; return; }
  // dark sky
  x.fillStyle = `rgba(8,16,34,${(0.55 * env).toFixed(3)})`; x.fillRect(0, 0, W, H);
  // the spiral, in square pixels, turning over the plot it hits; then the rain, in short stepped streaks
  const sx = STORM_LO.getContext('2d'), cxl = Math.round(S.x / 2), cyl = Math.round((S.y - 90) / 2);
  sx.clearRect(0, 0, 600, 330); sx.fillStyle = '#E6F0FA';
  for (let arm = 0; arm < 4; arm++) for (let q = 0; q <= 200; q++) {
    const k = q / 5, a = (k / 40) * 3.2 + arm * Math.PI / 2 - t / 380, rr = (18 + k * 6.5) / 2, sz = Math.max(1, Math.round((7 - arm) * (1 - k / 60)));
    sx.fillRect(Math.round(cxl + Math.cos(a) * rr - sz / 2), Math.round(cyl + Math.sin(a) * rr * 0.55 - sz / 2), sz, sz);
  }
  sx.fillStyle = '#081022'; sx.fillRect(cxl - 7, cyl - 3, 14, 6); sx.fillRect(cxl - 5, cyl - 4, 10, 8);   // the eye
  fxLo(x, () => { x.globalAlpha = 0.38 * env; x.drawImage(STORM_LO, 0, 0); });
  sx.clearRect(0, 0, 600, 330); sx.fillStyle = '#C8E1F5';
  for (let i = 0; i < 140; i++) {
    const rx = Math.round((((i * 97 + t * 0.6) % (W + 200)) - 100) / 2), ry = Math.round((((i * 53 + t * 1.4) % (H + 60)) - 30) / 2);
    for (let k = 0; k < 6; k++) sx.fillRect(rx - (k >> 1), ry + k * 2, 1, 2);
  }
  fxLo(x, () => { x.globalAlpha = 0.5 * env; x.drawImage(STORM_LO, 0, 0); });
  x.globalAlpha = 1;
  // the hit: the plot shakes, branches break off and fly
  if (t > 1400 && t < 2400) $('seabed').style.transform = `translate(${(Math.random() - 0.5) * 6}px, ${(Math.random() - 0.5) * 4}px)`;
  else $('seabed').style.transform = '';
  if (!S.hit && t > 1500) {
    S.hit = true; delete reef.view; render();
    const col = getComputedStyle(document.documentElement).getPropertyValue('--cB').trim();
    for (let i = 0; i < 34; i++) fx.parts.push({ deb: true, x: S.x + (Math.random() - 0.5) * 80, y: S.y + (Math.random() - 0.5) * 30, vx: (Math.random() - 0.3) * 260, vy: -(120 + Math.random() * 220), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, delay: Math.random() * 300, age: 0, life: 1600, c: i % 3 ? col : '#C9C2B4' });
  }
}
const MOON_CRATERS = [[-4, -2, 2.2], [3, 3, 1.8], [2, -5, 1.2], [-2, 5, 1.3], [6, -1, 1]];
function drawMoon(x) {
  const s0 = SEASONS[0][1], s1 = s0 + SEASONS[1][1], full = YEAR_MS * MOON, t = clock.t;
  if (clock.phase !== 'spring' || t < s0 || t > s1) return;
  const lit = clip(0.2 + 0.8 * (t - s0) / (full - s0), 0, 1), fade = t > full ? 1 - (t - full) / (s1 - full) : Math.min(1, (t - s0) / 800);
  const mx = 860, my = 74, R = 22;
  // a pixel moon: stepped halo, lit side with a few craters, the shadow sliding away as it waxes
  x.save(); x.globalAlpha = fade;
  fxLo(x, () => {
    const cx = Math.round(mx / 2), cy = Math.round(my / 2), r = R / 2, sh = cx - lit * 2 * r, glow = lit >= 1 ? 1 : 0.6;
    for (let dy = -r - 6; dy <= r + 6; dy++) for (let dx = -r - 6; dx <= r + 6; dx++) {
      const d = Math.hypot(dx + 0.5, dy + 0.5);
      if (d > r) {                                   // halo: two stepped rings, the outer one dithered
        if (d <= r + 3) { x.fillStyle = `rgba(246,241,217,${(0.22 * glow).toFixed(3)})`; x.fillRect(cx + dx, cy + dy, 1, 1); }
        else if (d <= r + 6 && (dx + dy) % 2 === 0) { x.fillStyle = `rgba(246,241,217,${(0.14 * glow).toFixed(3)})`; x.fillRect(cx + dx, cy + dy, 1, 1); }
        continue;
      }
      const lit1 = lit >= 1 || Math.hypot(cx + dx + 0.5 - sh, dy + 0.5) > r;
      const rim = d > r - 1, crater = MOON_CRATERS.some(([u, v, k]) => Math.hypot(dx - u, dy - v) < k);
      x.fillStyle = !lit1 ? (rim ? '#2A4D86' : '#1E3C6E') : rim ? '#C9C2A4' : crater ? '#D8D0AE' : dx + dy < -6 ? '#FFFBEA' : '#F6F1D9';
      x.fillRect(cx + dx, cy + dy, 1, 1);
    }
  });
  x.restore();
  x.save(); x.globalAlpha = fade; x.textAlign = 'center'; x.font = '600 13px "Jersey 20", monospace'; x.fillStyle = '#F6F1D9';
  x.fillText(t < full ? 'full moon soon' : 'full moon', mx, my + R + 20); x.restore();
}
let lastFx = 0;
function drawFxCore(dt, x) {
  const nowFx = performance.now(), realDt = Math.min(100, nowFx - (lastFx || nowFx)); lastFx = nowFx;
  if (reef && clock.phase !== 'over') { drawMoon(x); stepNursery(x); }
  if (reef && clock.phase !== 'over') drawAlerts(x);
  if (armed && reef) { const a = 0.45 + 0.35 * Math.sin(performance.now() / 200); reef.tiles.forEach((_, i) => { const [cx, cy] = plotXY(i); diamond(x, cx, cy, 0.92); x.strokeStyle = `rgba(255,194,204,${a.toFixed(3)})`; x.lineWidth = 3; x.stroke(); }); }
  if (fx.storm) drawStorm(x, dt);
  if (!fx.parts.length) return;
  for (const q of fx.parts) {
    q.age += q.real ? realDt : dt; const t = q.age - q.delay; if (t < 0) continue;
    if (q.fly) {
      const f = clip(t / q.life, 0, 1), e = f * f * (3 - 2 * f), px = q.x0 + (q.x1 - q.x0) * e, py = q.y0 + (q.y1 - q.y0) * e - Math.sin(f * Math.PI) * 60;
      x.globalAlpha = f > 0.85 ? (1 - f) / 0.15 : 1; fxSpr(x, `frag_${f < 0.5 ? 0 : 1}`, px, py); x.globalAlpha = 1; continue;
    }
    if (q.settle) {
      const f = clip(t / q.life, 0, 1), e = 1 - (1 - f) * (1 - f), px = q.x0 + (q.x1 - q.x0) * e + Math.sin(t / 300 + q.r) * 6 * (1 - f), py = q.y0 + (q.y1 - q.y0) * e;
      const fade = t > q.life + q.hold ? 0 : t > q.life ? 1 - (t - q.life) / q.hold : Math.min(1, t / 300);
      x.globalAlpha = 0.9 * fade; fxSpr(x, `larva_${Math.floor(t / 180 + q.r * 3) % 2}`, px, py); x.globalAlpha = 1; continue;
    }
    if (q.txt && q.badge) { const f = clip(t / q.life, 0, 1), yy = q.y - f * 40; x.globalAlpha = f < 0.1 ? f / 0.1 : 1 - Math.max(0, (f - 0.7) / 0.3); x.font = '700 22px "Jersey 20", monospace'; const w = x.measureText(q.txt).width + 28; x.fillStyle = '#020A1A'; x.fillRect(q.x - w / 2 + 5, yy - 25, w, 40); x.fillRect(q.x - w / 2 - 3, yy - 33, w + 6, 46); x.fillStyle = q.badge; x.fillRect(q.x - w / 2, yy - 30, w, 40); x.fillStyle = '#FFFFFF'; x.fillRect(q.x - w / 2, yy - 30, w, 4); x.textAlign = 'center'; x.fillStyle = q.color; x.fillText(q.txt, q.x, yy - 1); x.globalAlpha = 1; continue; }
    if (q.txt) {
      const f = clip(t / q.life, 0, 1);
      x.globalAlpha = f < 0.15 ? f / 0.15 : 1 - Math.max(0, (f - 0.55) / 0.45); x.textAlign = 'center';
      x.font = q.small ? '700 18px "Jersey 20", monospace' : '700 26px "Jersey 20", monospace'; x.lineWidth = 4; x.strokeStyle = 'rgba(6,22,52,.85)';
      const up = q.still ? 0 : f * 50; x.strokeText(q.txt, q.x, q.y - up); x.fillStyle = q.color; x.fillText(q.txt, q.x, q.y - up); if (q.larva) fxSpr(x, 'larva_0', q.x - x.measureText(q.txt).width / 2 - 12, q.y - up - 8); x.globalAlpha = 1; continue;
    }
    if (q.deb) {
      const s2 = t / 1000, px = q.x + q.vx * s2, py = q.y + q.vy * s2 + 260 * s2 * s2;
      x.globalAlpha = clip(1 - t / q.life, 0, 1); fxSpr(x, `debris_${Math.floor(q.rot + q.vr * s2) & 1}${q.c === '#C9C2B4' ? '_b' : ''}`, px, py); x.globalAlpha = 1; continue;
    }
    const s = t / 1000; const a = clip(1 - t / q.life, 0, 1) * Math.min(1, t / 300);
    x.globalAlpha = a; fxSpr(x, q.c === '255,244,236' ? 'egg_1' : 'egg_0', q.x + q.vx * s + 6 * Math.sin(s * 2 + q.r), q.y + q.vy * s); x.globalAlpha = 1;
  }
  fx.parts = fx.parts.filter((q) => q.age - q.delay < q.life + (q.hold || 0));
}
// clicking the map: the nursery, a plot or a rubble tile
function hitTest(e) {
  const b = $('seabed').getBoundingClientRect(), mx = ((e.clientX - b.left) / b.width) * 1200, my = ((e.clientY - b.top) / b.height) * 660;
  if (Math.abs(mx - NURS.cx) < 130 && my > NURS.top - 30 && my < NURS.top + NURS.len + 56) return { t: 'nursery' };
  let hit = null;
  for (let c = 0; c < GRID.cols; c++) for (let rr = 0; rr < GRID.rows; rr++) {
    const raised = reef.plotAt(c, rr) >= 0, [cx, cy] = tileXY(c, rr, raised);
    const inside = Math.abs(mx - cx) / ISO.hw + Math.abs(my - cy) / ISO.hh <= 1 || (raised && Math.abs(mx - cx) / ISO.hw + Math.abs(my - cy - ISO.lift) / ISO.hh <= 1);
    if (inside && (!hit || c + rr > hit.c + hit.r)) hit = { t: 'plot', c, r: rr };
  }
  return hit;
}
$('seabed').addEventListener('click', (e) => {
  if (!reef) return; const h = hitTest(e); if (!h) { if (popOpen) { popOpen = false; render(); } return; }
  if (armed && h.t === 'plot' && reef.plotAt(h.c, h.r) >= 0) { armed = false; $('lw').classList.remove('armed'); selected = h; doAct({ y: reef.y, st: clock.step, t: 'release', tc: h.c, tr: h.r }); return; }
  const same = selected.t === h.t && (h.t === 'nursery' || (selected.c === h.c && selected.r === h.r));
  popOpen = !(same && popOpen); if (!same) popLevel = 'main'; if (!popOpen) popLevel = 'main'; selected = h; render();
});
$('seabed').addEventListener('mousemove', (e) => { if (reef) $('seabed').style.cursor = hitTest(e) ? 'pointer' : 'default'; });

function drawChart(extra) {
  const cv = $('chart'), x = cv.getContext('2d'), W = cv.width, H = cv.height, css = getComputedStyle(document.documentElement);
  x.clearRect(0, 0, W, H);
  const top = Math.max(K, ...reef.hist.map((h) => h.cover)), px = (i) => 30 + (i / (YEARS - 1)) * (W - 40), py = (v) => H - 20 - (v / top) * (H - 30);
  x.fillStyle = 'rgba(232,69,42,.18)'; x.fillRect(30, py(0.08), W - 40, py(0) - py(0.08));
  x.fillStyle = css.getPropertyValue('--muted'); x.font = '18px "Jersey 20", monospace';
  x.fillText(ha(top), 0, py(top) + 12); x.fillText('0', 8, py(0));
  for (let i = 0; i < reef.hist.length; i++) {
    const d = feels(reef.hist[i].dhw); x.fillStyle = d >= 8 ? 'rgba(232,69,42,.7)' : d >= 4 ? 'rgba(255,138,76,.6)' : 'rgba(169,200,230,.25)';
    const h = Math.min(1, d / 16) * (H - 40); x.fillRect(px(i) - 8, H - 20 - h, 16, h);
  }
  const line = (pts, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); pts.forEach((v, i) => (i ? x.lineTo(px(i), py(v)) : x.moveTo(px(i), py(v)))); x.stroke(); };
  if (extra) for (const [pts, col, dash] of extra) { x.setLineDash(dash || []); line(pts, col, 2); x.setLineDash([]); }
  line(reef.hist.map((h) => h.cover), css.getPropertyValue('--sun'), 4);
}

function finish() {
  const r = reef, fin = r.cover();
  const n = r.colony.name, label = fin >= 0.25 ? [`${n} thrives`, 'good'] : fin >= 0.08 ? [`${n} survives, wounded`, ''] : [`${n} has collapsed`, 'bad'];
  const others = Object.keys(WORLDS).map((w) => [w, w === r.world ? r : replay(r.seed, w, actions, r.colony.name, r.level)]);
  const passive = replay(r.seed, r.world, [], r.colony.name, r.level);
  const wl = (w) => `+${w} °C`;
  const practice = played.get() === 0 && !$('dbgWorld').value; played.add(); firstNote();
  const fall = (x) => { const h = x.hist.map((v) => v.cover); let last = -1; h.forEach((c, i) => { if (c >= 0.08) last = i; }); return last === h.length - 1 ? null : 2027 + last + 1; };
  const youY = fall(r), noneY = fall(passive), you = fin, none = passive.cover();
  const versus = noneY && !youY ? [`Without you, ${n} would have collapsed in ${noneY}. With you it reaches 2056 alive.`, 'good']
    : noneY && youY && youY > noneY + 1 ? [`Without you, ${n} would have collapsed in ${noneY}. With you it held on until ${youY}: ${youY - noneY} more years of living reef.`, 'good']
    : noneY && youY && r.world !== '1.5' && actions.length >= 40 ? [`Without you, ${n} would also have collapsed, in ${noneY}. In this world the heat beat your care.`, 'bad']
    : noneY && youY ? [`${n} collapsed in ${youY}, almost the same as doing nothing (${noneY}). Try what the hints say: plant in autumn, clear algae before the full moon, branching corals on deep plots.`, 'bad']
    : you > none + 0.02 ? [`Doing nothing, ${n} would have ended with ${ha(none)} of coral. With you it has ${ha(you)}.`, 'good']
    : [`Doing nothing, ${n} would have ended the same or better (${ha(none)}). Check the hints in the diary: when to plant and where.`, ''];
  $('game').hidden = false;
  $('end').innerHTML = endScreenHTML(r, label, others, passive, practice, youY, noneY);
  $('end').showModal(); drawEndMinis(others);
  $('endDiary').onclick = () => $('diaryDlg').showModal();
  const css = getComputedStyle(document.documentElement);
  drawChart([...others.filter(([w]) => w !== r.world).map(([w, x]) => [x.hist.map((h) => h.cover), w === '1.5' ? css.getPropertyValue('--good') : css.getPropertyValue('--bad')]), [passive.hist.map((h) => h.cover), css.getPropertyValue('--muted'), [8, 6]]]);
  cancelAnimationFrame(clock.raf);
  for (const b of document.querySelectorAll('#plots button, #globalBtns button, #endWinter, #pause, #speed')) b.disabled = true;
  $('again').onclick = () => { for (const b of document.querySelectorAll('#pause, #speed')) b.disabled = false; $('heat').style.opacity = 0; $('end').close(); $('game').hidden = true; $('start').hidden = false; document.body.classList.remove('playing'); };
}
