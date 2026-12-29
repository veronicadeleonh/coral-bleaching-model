
// ═════════ PIXEL EDITION (direction F) ═════════
// The map is drawn at half resolution (600×330) and scaled up ×2 without smoothing.
// Corals are hand-shaped sprites from an atlas; plot state decides species, size and bleaching.
const PXS = 2, LO = document.createElement('canvas'); LO.width = 1200 / PXS; LO.height = 660 / PXS;
const ATL = new Image(); ATL.onload = () => { if (reef) render(); }; ATL.src = ATLAS_SRC;
const hrnd = (...a) => rnd(reef ? reef.seed : 1, ...a);
const lo = (v) => Math.round(v / PXS);
function pxDiamond(x, cx, cy, hw, fill, hi, sh) {           // a 2:1 iso diamond drawn row by row, crisp
  const hh = hw >> 1;
  for (let dy = -hh; dy <= hh; dy++) {
    const half = Math.round(hw * (1 - Math.abs(dy) / hh)); if (half <= 0) continue;
    x.fillStyle = fill; x.fillRect(cx - half, cy + dy, half * 2, 1);
    if (hi) { x.fillStyle = dy <= 0 ? hi : sh; x.fillRect(cx - half, cy + dy, 2, 1); x.fillStyle = dy < 0 ? hi : sh; x.fillRect(cx + half - 2, cy + dy, 2, 1); }
  }
}
function pxRing(x, cx, cy, hw, color, dash = 0) {          // just the outline of a diamond
  const hh = hw >> 1;
  for (let dy = -hh; dy <= hh; dy++) {
    if (dash && Math.floor((dy + hh) / dash) % 2) continue;
    const half = Math.round(hw * (1 - Math.abs(dy) / hh)); if (half <= 0) continue;
    x.fillStyle = color; x.fillRect(cx - half, cy + dy, 2, 1); x.fillRect(cx + half - 2, cy + dy, 2, 1);
    if (Math.abs(dy) === hh) x.fillRect(cx - 1, cy + dy, 2, 1);
  }
}
function pxColumn(x, cx, cy, hw, h, colL, colR, seam) {    // the two visible sides, down to the sea floor
  for (let i = 0; i < hw; i++) {
    x.fillStyle = colL; x.fillRect(cx - hw + i, cy + (i >> 1), 1, h);
    x.fillStyle = colR; x.fillRect(cx + i, cy + ((hw - i) >> 1), 1, h);
  }
  x.fillStyle = seam; x.fillRect(cx, cy + (hw >> 1), 1, h);
}
function spr(x, key, sx, sy) {                             // bottom-centre anchored sprite
  const a = ATLAS[key]; if (!a || !ATL.complete) return;
  x.drawImage(ATL, a[0], a[1], a[2], a[3], Math.round(sx - a[2] / 2), Math.round(sy - a[3] + 2), a[2], a[3]);
}
const VISOF = (L, k) => (k === 'B' ? L.branch : k === 'M' ? ['brain'] : ['finger']), PALE_K = { B: 1, M: 0.6, T: 0.45 };
// what grows on plot p: colonies of three sizes, fresh fragments on plugs, bleached ones in white
function colonies(r, cc, p) {
  const dh = clock.phase === 'summer' && !clock.shown && heatShown !== null ? heatShown : (r.lastDhw ?? 0), out = [], pale = clip((feels(dh) - 3) / 8, 0, 0.85), L = lookOf(r.level);
  for (const k of 'BMT') {
    const cov = cc[k][p], fr = (!r.view && r.fresh && r.fresh[k]) ? (r.fresh[k][p] || 0) : 0;
    const nF = Math.min(3, Math.round(fr / 0.03)), rest = Math.max(0, cov - fr);
    let nA = Math.floor(rest / 0.11), rem = rest - nA * 0.11, nY = Math.floor(rem / 0.04);
    if (!nA && !nY && rest > 0.012) nY = 1;
    const push = (st, n) => { for (let i = 0; i < n; i++) out.push({ k, st }); };
    push(2, nA); push(1, nY); push(0, nF);
  }
  out.sort((a, b) => b.st - a.st);
  return out.slice(0, 9).map((c, i) => {
    const h = hrnd(700 + p, i, 3), kinds = VISOF(L, c.k), vis = kinds[Math.floor(hrnd(710 + p, i, 4) * kinds.length)];
    const v = Math.floor(h * (vis === 'table' ? 2 : 3)), bl = c.st > 0 && hrnd(720 + p, i, 5) < pale * PALE_K[c.k] * 1.25;
    return { ...c, key: `${vis}_${c.st}_${v}${bl ? '_b' : ''}` };
  });
}
const SLOTS = [[-0.55, -0.55], [0.55, -0.55], [0, -0.1], [-0.55, 0.45], [0.5, 0.5], [0, 0.6], [-0.05, -0.75], [0.7, 0], [-0.7, 0]];
function drawSeabed() {
  const cv = $('seabed'), X = cv.getContext('2d'), W = cv.width, H = cv.height, r = reef, cc = r.view || r.c, L = lookOf(r.level);
  const x = LO.getContext('2d'), full = document.body.classList.contains('playing');
  x.clearRect(0, 0, LO.width, LO.height);
  if (!full) { const g = x.createLinearGradient(0, 0, 0, LO.height); g.addColorStop(0, '#2C6FD6'); g.addColorStop(0.5, '#17438C'); g.addColorStop(1, '#0E2E66'); x.fillStyle = g; x.fillRect(0, 0, LO.width, LO.height); }
  if (full) { drawFloor(L); drawAround(x, L); drawNursery(x, r, L); }
  const C = GRID.cols, Rr = GRID.rows, R = (p, i, k) => rnd(r.seed, 500 + p, k, i);
  const tiles = []; for (let c = 0; c < C; c++) for (let rr = 0; rr < Rr; rr++) tiles.push([c, rr]);
  tiles.sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[0] - b[0]);
  const marks = [];
  for (const [c, rr] of tiles) {
    const p = r.plotAt(c, rr), isSel = selected.t !== 'nursery' && selected.c === c && selected.r === rr, dt = depthT(c, rr);
    const raised = p >= 0, [fx0, fy0] = tileXY(c, rr, raised), cx = lo(fx0), cy = lo(fy0), hw = raised ? 38 : 40, bottom = lo(floorY(c, rr));
    const top = raised ? mixHex(mixHex(L.sand[0], L.sand[1], 1 - dt), L.deep, dt * 0.55) : mixHex(L.rubble, L.deep, dt * 0.6);
    pxColumn(x, cx, cy, hw, bottom - cy, mixHex(top, '#06142e', 0.35), mixHex(top, '#06142e', 0.55), mixHex(top, '#020a1a', 0.7));
    pxDiamond(x, cx, cy, hw, top, mixHex(top, '#ffffff', 0.22), mixHex(top, '#020a1a', 0.35));
    // texture: specks of sand, or broken bits of old coral on the rubble
    for (let i = 0; i < (raised ? 22 : 9); i++) {
      const [px, py] = iso(fx0, fy0, R(c * 9 + rr, i, 1) * 1.5 - 0.75, R(c * 9 + rr, i, 2) * 1.5 - 0.75), qx = lo(px), qy = lo(py);
      if (raised) { x.fillStyle = mixHex(top, i % 2 ? '#ffffff' : '#000000', 0.12); x.fillRect(qx, qy, 1, 1); }
      else { const rk = mixHex(L.bits, L.deep, dt * 0.5); x.fillStyle = mixHex(rk, '#020a1a', 0.45); x.fillRect(qx - 1, qy, 4, 2); x.fillStyle = rk; x.fillRect(qx - 1, qy - 1, 3, 2); x.fillStyle = mixHex(rk, '#ffffff', 0.3); x.fillRect(qx - 1, qy - 1, 1, 1); }
    }
    if (inCurrent(c, rr)) pxDiamond(x, cx, cy, hw, 'rgba(115,233,251,.16)');
    if (!raised) {
      const can = r.expandOpen && r.canStabilize(c, rr);
      if (can) { pxRing(x, cx, cy, hw - 2, '#73E9FB', 3); x.fillStyle = '#73E9FB'; x.fillRect(cx - 4, cy - 1, 9, 3); x.fillRect(cx - 1, cy - 4, 3, 9); }
      if (isSel) pxRing(x, cx, cy, hw, '#F2F6E8');
      continue;
    }
    if (isSel) pxRing(x, cx, cy, hw, '#F2F6E8');
    // what lives here, back to front
    const items = [], col = colonies(r, cc, p);
    col.forEach((o, i) => { const [u, v] = SLOTS[(i + Math.floor(R(p, 0, 30) * 9)) % 9], [px, py] = iso(fx0, fy0, u * 0.85 + (R(p, i, 31) - 0.5) * 0.15, v * 0.85 + (R(p, i, 32) - 0.5) * 0.15); items.push([lo(py), () => { x.fillStyle = 'rgba(6,20,46,.35)'; x.fillRect(lo(px) - 6, lo(py), 12, 2); spr(x, o.key, lo(px), lo(py)); }]); });
    const nA = Math.round((cc.A[p] / K) * 12);
    for (let i = 0; i < nA; i++) { const [px, py] = iso(fx0, fy0, R(p, i, 41) * 1.6 - 0.8, R(p, i, 42) * 1.6 - 0.8); items.push([lo(py), () => spr(x, `algae_${i % 4}`, lo(px), lo(py))]); }
    if (r.cots) for (let i = 0; i < 2; i++) { const [px, py] = iso(fx0, fy0, R(p, i, 9) * 1.4 - 0.7, R(p, i, 29) * 1.4 - 0.7); items.push([lo(py) + 1, () => spr(x, `cots_${i}`, lo(px), lo(py) + 4)]); }
    if (r.broken && r.broken.p === p && r.broken.y === r.y && !r.view) for (let i = 0; i < 14; i++) { const [px, py] = iso(fx0, fy0, R(p, i, 11) * 1.6 - 0.8, R(p, i, 12) * 1.6 - 0.8); items.push([lo(py), () => { x.fillStyle = i % 3 ? '#ec6f3a' : '#d3dbe1'; x.fillRect(lo(px) - 2, lo(py), 4, 1); x.fillRect(lo(px) + 1, lo(py) - 1, 1, 1); }]); }
    const nRec = r.recruits ? Math.min(26, Math.round((r.recruits[p] || 0) * 2000)) : 0;
    for (let i = 0; i < nRec; i++) { const [px, py] = iso(fx0, fy0, R(p, i, 14) * 1.6 - 0.8, R(p, i, 34) * 1.6 - 0.8); items.push([lo(py), () => { x.fillStyle = '#ff8db6'; x.fillRect(lo(px), lo(py), 2, 1); x.fillStyle = '#ffd0e2'; x.fillRect(lo(px), lo(py) - 1, 1, 1); }]); }
    items.sort((A, B) => A[0] - B[0]).forEach(([, f]) => f());
    if (dt > 0.5) pxDiamond(x, cx, cy, hw, `rgba(14,40,100,${((dt - 0.5) * 0.35).toFixed(3)})`);
    marks.push([fx0, fy0, p]);
  }
  // a few fish, more when the reef is healthy
  const nf = Math.min(18, Math.round(r.cover() / 0.06 * (L.fishN || 1)));
  for (let i = 0; i < nf; i++) {
    const px = 20 + rnd(r.seed, 600 + r.y, 1, i) * 400, py = 100 + rnd(r.seed, 600 + r.y, 2, i) * 150, cols = L.fish[1];
    FISH[L.fish[0]](x, Math.round(px), Math.round(py), L === BASE_LOOK ? cols[i % 3 ? 0 : 1] : cols[i % cols.length]);
  }
  // up ×2, crisp
  X.clearRect(0, 0, W, H); X.imageSmoothingEnabled = false; X.drawImage(LO, 0, 0, W, H);
  // plot number + status bar on the front of each plot: coral | algae | free rock
  const alerts = alertPlots();
  for (const [cx, cy, p] of marks) {
    const w = 64, h = 8, bx = Math.round(cx - w / 2), by = Math.round(cy + ISO.hh * 0.42);
    const co = (cc.B[p] + cc.M[p] + cc.T[p]) / K, al = cc.A[p] / K, bad = cc.A[p] > 0.15 && (r !== reef || alerts.includes(p));
    X.fillStyle = '#020A1A'; X.fillRect(bx - 3, by - 3, w + 6, h + 6);
    X.fillStyle = '#163E74'; X.fillRect(bx, by, w, h);
    X.fillStyle = '#7FD3A0'; X.fillRect(bx, by, Math.round(w * co), h);
    X.fillStyle = bad ? '#B5E26A' : '#5E8A3C'; X.fillRect(bx + Math.round(w * co), by, Math.round(w * Math.min(al, 1 - co)), h);
    if (bad) { X.fillStyle = '#FF7A59'; X.fillRect(bx - 3, by - 3, w + 6, 2); X.fillRect(bx - 3, by + h + 1, w + 6, 2); }
    X.fillStyle = '#020A1A'; X.fillRect(bx - 22, by - 5, 18, 18); X.fillStyle = '#163E74'; X.fillRect(bx - 20, by - 3, 14, 14);
    X.fillStyle = '#F2F6E8'; X.font = '16px "Jersey 20", monospace'; X.textAlign = 'center'; X.fillText(String(p + 1), bx - 13, by + 8);
  }
  X.textAlign = 'left';
}

// ───────── effects: shapes go through a half-resolution layer, text stays sharp ─────────
const FXLO = document.createElement('canvas'); FXLO.width = 600; FXLO.height = 330;
const pxFont = (f) => { const m = String(f).match(/(\d+(?:\.\d+)?)px/); return `${Math.round((m ? +m[1] : 13) * 1.45)}px "Jersey 20", monospace`; };
function fxLayer(hi) {
  const x = FXLO.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 600, 330); x.setTransform(0.5, 0, 0, 0.5, 0, 0);
  const sharp = (fn) => (t, a, b) => { hi.save(); hi.setTransform(new DOMMatrix().scale(2).multiply(x.getTransform())); hi.font = pxFont(x.font); hi.textAlign = x.textAlign; hi.globalAlpha = x.globalAlpha; hi.fillStyle = x.fillStyle; hi.strokeStyle = x.strokeStyle; hi.lineWidth = x.lineWidth; hi.lineJoin = 'round'; hi[fn](t, a, b); hi.restore(); };
  x.fillText = sharp('fillText'); x.strokeText = sharp('strokeText');
  x.measureText = (t) => { hi.save(); hi.font = pxFont(x.font); const m = hi.measureText(t); hi.restore(); return m; };
  return x;
}
function drawFx(dt) {
  const cv = $('fx'), hi = cv.getContext('2d'); hi.setTransform(1, 0, 0, 1, 0, 0); hi.clearRect(0, 0, cv.width, cv.height);
  document.body.classList.toggle('armed', !!armed);
  const x = fxLayer(hi); drawCurrents(x); drawFxCore(dt, x); drawTeam(x);
  hi.save(); hi.setTransform(1, 0, 0, 1, 0, 0); hi.globalCompositeOperation = 'destination-over'; hi.imageSmoothingEnabled = false; hi.drawImage(FXLO, 0, 0, cv.width, cv.height); hi.restore();
}

