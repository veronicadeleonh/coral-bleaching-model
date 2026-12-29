// ───────── the sea floor: the reef stands on it, and it fills the whole window ─────────
// Same half-resolution pixels as the map, on a canvas much larger than the scene so it reaches every edge.
// Near the player it is sand; further back it is lost in the water. Drawn once per reef.
const FLOOR_BOX = { x: -600, y: -100, w: 2400, h: 1800 };      // in scene units (the scene is 1200×660); css/pixel.css places it with the same numbers
const FOG = { from: 160, to: 440 };                           // no sand above, all sand below
let floorKey = '';
function drawFloor(L) {
  const key = `${L.accent}|${L.where}|${ATL.complete}`; if (key === floorKey) return; floorKey = key;
  const cv = $('floor'), W = (cv.width = FLOOR_BOX.w / 2), H = (cv.height = FLOOR_BOX.h / 2), x = cv.getContext('2d');
  const U = (X) => Math.round((X - FLOOR_BOX.x) / 2), V = (Y) => Math.round((Y - FLOOR_BOX.y) / 2);
  const near = (j) => clip((FLOOR_BOX.y + j * 2 - FOG.from) / (FOG.to - FOG.from), 0, 1);
  const sand = mixHex(mixHex(L.sand[0], L.sand[1], 0.4), L.water[1], 0.15), light = mixHex(L.sand[1], L.water[0], 0.06), dark = mixHex(L.sand[0], L.water[1], 0.32);
  // the sand fades into the water in seven dithered steps
  const img = x.createImageData(W, H), [r, g, b] = sand.match(/\d+/g).map(Number), D = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], N = 7;
  for (let j = V(FOG.from) - 20; j < H; j++) for (let i = 0; i < W; i++) {
    const a = clip(near(j + Math.sin(i / 70) * 8 + Math.sin(i / 23 + 2) * 3), 0, 1) * N, step = Math.floor(a), al = Math.min(N, step + ((a - step) * 16 > D[(j & 3) * 4 + (i & 3)] ? 1 : 0));
    if (al) img.data.set([r, g, b, (al / N) * 255], (j * W + i) * 4);
  }
  x.putImageData(img, 0, 0);
  // ripples follow the two directions of the grid
  for (let k = 0; k < 2100; k++) {
    const i = Math.floor(rnd(9, 1, k) * W), j = Math.floor(rnd(9, 2, k) * H), n = 3 + Math.floor(rnd(9, 3, k) * 9);
    x.globalAlpha = near(j - 10) * 0.75; x.fillStyle = k % 3 ? dark : light;
    for (let q = 0; q < n; q++) x.fillRect(i + q * 2, j + (k % 2 ? q : -q), 2, 1);
  }
  // the shadow of the reef
  x.globalAlpha = 1;
  for (let c = 0; c < GRID.cols; c++) for (let rr = 0; rr < GRID.rows; rr++) pxDiamond(x, U(ISO.ox + (c - rr) * ISO.hw) + 7, V(floorY(c, rr)) + 5, 46, 'rgba(4,14,34,.16)');
  // loose rocks and a few wild corals of the place, away from the reef
  const wild = [...new Set(L.branch), 'brain', 'finger'];
  const things = Array.from({ length: 44 }, (_, k) => [FLOOR_BOX.x + rnd(12, 1, k) * FLOOR_BOX.w, 330 + rnd(12, 2, k) * 900, k]).filter(([X, Y]) => X < 60 || X > 1060 || Y > 780).sort((a, b) => a[1] - b[1]);
  for (const [X, Y, k] of things) {
    const u = U(X), v = V(Y); x.globalAlpha = Math.max(0.3, near(v)); x.fillStyle = 'rgba(4,14,34,.3)'; x.fillRect(u - 6, v, 15, 3);
    if (k % 2) spr(x, `${wild[(k >> 1) % wild.length]}_1_${k % 4 > 1 ? 1 : 0}`, u, v + 1);
    else { x.fillStyle = mixHex(L.rubble, L.deep, 0.3); x.fillRect(u - 5, v - 4, 10, 6); x.fillRect(u - 3, v - 6, 6, 2); x.fillStyle = mixHex(L.rubble, '#ffffff', 0.2); x.fillRect(u - 3, v - 6, 4, 1); }
  }
  x.globalAlpha = 1;
}
