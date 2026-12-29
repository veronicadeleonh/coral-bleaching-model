// ───────── the nursery: coral trees tied to a bank of sand behind the reef ─────────
// One tree per 2 cuttings of yearly harvest (2 to 6). Every cutting hanging from a branch is one ready to plant;
// the empty anchors on the sand are the room left to grow. Before a very hot summer the trees go down to the deep floor.
// Drawn with the map, before the tiles, so the reef stands in front of it.
const BANK = { cells: [[-1, -1], [-1, 0]], dx: -14, dy: -4, lift: 34 };
const NURS = { cx: 504, cy: 170, deepX: 164, deepY: 34 };        // centre of the bank, and how far the trees travel: right and down
const nursAnim = { f: 0, t: 0, bub: [] };                        // f: 0 on the bank … 1 on the deep floor
const nursMoving = () => !!reef && Math.abs((reef.deep ? 1 : 0) - nursAnim.f) > 0.01;
const nursPos = () => [NURS.cx + NURS.deepX * nursAnim.f, NURS.cy + NURS.deepY * nursAnim.f];
const bankXY = (c, r) => [ISO.ox + (c - r) * ISO.hw + BANK.dx, ISO.oy + (c + r) * ISO.hh + BANK.dy];
const ANCHORS = BANK.cells.flatMap(([c, r]) => { const [X, Y] = bankXY(c, r); return [[-0.45, -0.45], [0.5, -0.4], [-0.1, 0.35]].map(([a, b]) => [X + (a - b) * 40, Y + (a + b) * 20]); });
const TREE_ORDER = [1, 4, 0, 5, 2, 3];                           // where each new tree goes

function drawAnchor(x, u, v) { x.fillStyle = 'rgba(4,14,34,.35)'; x.fillRect(u - 4, v, 10, 3); x.fillStyle = '#2A3644'; x.fillRect(u - 3, v - 2, 7, 4); x.fillStyle = '#9AA6B0'; x.fillRect(u - 2, v - 2, 5, 1); }
function drawTree(x, u, v, n, hurt) {
  const h = 44;
  x.fillStyle = '#020A1A'; x.fillRect(u - 1, v - h, 3, h - 2); x.fillStyle = '#D3DBE1'; x.fillRect(u, v - h, 1, h - 2);
  [[-34, 11], [-23, 13], [-12, 11]].forEach(([dy, w], k) => {
    x.fillStyle = '#020A1A'; x.fillRect(u - w - 1, v + dy - 1, w * 2 + 3, 3); x.fillStyle = '#F2F6E8'; x.fillRect(u - w, v + dy, w * 2 + 1, 1);
    for (const s of [0, 1]) if (k * 2 + s < n) spr(x, `frag_${s}${hurt ? '_b' : ''}`, u + (s ? w - 1 : 1 - w), v + dy + 11);
  });
  spr(x, 'buoy', u, v - h + 2);
}
function drawNursery(x, r, L) {
  const top = mixHex(L.sand[1], L.deep, 0.12), on = selected.t === 'nursery', f = nursAnim.f, trees = r.nursery / 2, shown = Math.min(r.frags, trees * 6);
  for (const [c, rr] of BANK.cells) { const [X, Y] = bankXY(c, rr); pxDiamond(x, lo(X) + 7, lo(Y) + BANK.lift + 5, 44, 'rgba(4,14,34,.25)'); }
  for (const [c, rr] of BANK.cells) {
    const [X, Y] = bankXY(c, rr), u = lo(X), v = lo(Y);
    pxColumn(x, u, v, 40, BANK.lift, mixHex(top, '#06142e', 0.35), mixHex(top, '#06142e', 0.55), mixHex(top, '#020a1a', 0.7));
    pxDiamond(x, u, v, 40, top, mixHex(top, '#ffffff', 0.25), mixHex(top, '#020a1a', 0.35));
    for (let i = 0; i < 18; i++) { const [px, py] = iso(X, Y, rnd(21, c + 9, rr + 9, i) * 1.5 - 0.75, rnd(22, c + 9, rr + 9, i) * 1.5 - 0.75); x.fillStyle = mixHex(top, i % 2 ? '#ffffff' : '#000000', 0.14); x.fillRect(lo(px), lo(py), 2, 1); }
    if (on) pxRing(x, u, v, 40, '#73E9FB');
  }
  ANCHORS.forEach(([X, Y]) => drawAnchor(x, lo(X), lo(Y)));
  // the trees, back to front, wherever they are between the bank and the deep floor
  const list = TREE_ORDER.slice(0, trees).map((a, i) => [...ANCHORS[a], Math.floor(shown / trees) + (i < shown % trees ? 1 : 0)]).sort((a, b) => a[1] - b[1]);
  for (const [X, Y, n] of list) {
    const u = lo(X + NURS.deepX * f), v = lo(Y + NURS.deepY * f + (f > 0 ? BANK.lift * 0.6 * f : 0));
    if (f > 0.02) drawAnchor(x, u, v);
    drawTree(x, u, v, n, r.nurseryHit);
  }
}
// moves the trees and lets bubbles go. Runs on the effects layer
function stepNursery(x) {
  const now = performance.now(), dt = Math.min(100, now - (nursAnim.t || now)); nursAnim.t = now;
  if (nursMoving()) {
    nursAnim.f += ((reef.deep ? 1 : 0) - nursAnim.f) * Math.min(1, dt / 420); if (!nursMoving()) nursAnim.f = reef.deep ? 1 : 0;
    if (Math.random() < 0.25) { const [bx, by] = nursPos(); nursAnim.bub.push({ x: bx + (Math.random() - 0.5) * 130, y: by - 20 - Math.random() * 50, r: 2 + Math.random() * 3, a: 0.8 }); }
    drawSeabed();
  }
  for (const b of nursAnim.bub) { b.y -= dt * 0.12; b.a -= dt / 1400; const c = `rgba(220,240,255,${Math.max(0, b.a).toFixed(3)})`, k = b.r > 3.5 ? 3 : 2; fxLo(x, () => { const X = Math.round(b.x / 2), Y = Math.round(b.y / 2); x.fillStyle = c; x.fillRect(X, Y - 1, k, 1); x.fillRect(X, Y + k, k, 1); x.fillRect(X - 1, Y, 1, k); x.fillRect(X + k, Y, 1, k); }); }
  nursAnim.bub = nursAnim.bub.filter((b) => b.a > 0);
}
const onNursery = (mx, my) => { const [cx, cy] = nursPos(); return (Math.abs(mx - NURS.cx) < 128 && my > 60 && my < 235) || (Math.abs(mx - cx) < 100 && my > cy - 110 && my < cy + 50); };
