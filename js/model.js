// ───────── rules (same as sim.py v0) ─────────
const LARVA = 4000;   // larvae per unit of plot cover, for the counts shown on screen
const YEARS = 30, PLOTS = 6, AP = 5, GRID = { cols: 5, rows: 4 }, EXPAND_AT = 0.35, STAB_COST = 3, K = 0.6, PLANT_N = 5, VOL_MAX = 3, FRESH_LOSS = 0.45, CLEAN_SPAWN = 1.8;
const WORLDS = {
  '1.5': { p: [0.18, 0.24], dhw: [6.5, 8.0] },
  '2.0': { p: [0.24, 0.55], dhw: [7.5, 11.5] },
  '2.7': { p: [0.28, 0.75], dhw: [8.0, 14.0] },
};
const GROW = { B: 0.35, M: 0.10, T: 0.25 }, TOL = { B: 0, M: 0, T: 3 };
// A level is a real reef: its data bends the base game (js/levels.js). BASE_LEVEL is the average reef, and the practice.
const BASE_LEVEL = { name: '', heatP: 1, heatDhw: 1, tol: 0, coral: 1, algae: 1, algaeGrow: 1, base: 28.5, storm: 0.07, cots: 0.05 };
let LEVEL = BASE_LEVEL;                       // the reef being played, for temperatures and texts
const feels = (d) => d - LEVEL.tol;           // heat as these corals feel it
const clip = (v, a, b) => Math.min(b, Math.max(a, v));
function mortality(k, d) { d -= TOL[k]; return k === 'M' ? clip((d - 6) / 19.6, 0, 0.85) : clip((d - 4) / 14, 0, 0.95); }
// the map: plots and rubble on a 5×4 grid. The back of the map is deeper and stays cooler; the front is a shallow lagoon.
const CORE = [[1, 1], [2, 1], [3, 1], [1, 2], [2, 2], [3, 2]];
// the seabed is irregular: a general slope (deep at the back, lagoon at the front), plus a shallow pinnacle,
// a deep hollow and a current channel. Height is in heat units: + shallow and warmer, − deep and cooler.
let TERRAIN = null;
function makeTerrain(seed) {
  const R = (i, k) => rnd(seed, 950, k, i), h = [], cur = [];
  const pc = 1 + Math.floor(R(0, 1) * 3), pr = 1 + Math.floor(R(0, 2) * 2);
  let hc = 0, hr = 0;
  for (let a = 0; a < 20; a++) { hc = Math.floor(R(a, 3) * 5); hr = Math.floor(R(a, 4) * 4); if (Math.abs(hc - pc) + Math.abs(hr - pr) >= 2) break; }
  const row = Math.floor(R(0, 5) * 4);
  for (let c = 0; c < 5; c++) { h[c] = []; cur[c] = []; for (let r = 0; r < 4; r++) {
    const v = 0.5 * (c + r - 3.5) + 2.8 * Math.exp(-((c - pc) ** 2 + (r - pr) ** 2) / 1.1) - 3.0 * Math.exp(-((c - hc) ** 2 + (r - hr) ** 2) / 0.9) + (R(c * 4 + r, 6) - 0.5) * 1.4 - (r === row ? 0.5 : 0);
    h[c][r] = Math.round(clip(v, -3.5, 3.5) * 2) / 2; cur[c][r] = r === row; } }
  TERRAIN = { h, cur, row };
}
const depthOff = (c, r) => (TERRAIN ? TERRAIN.h[c][r] : clip(c + r - 3.5, -3.5, 3.5));
const inCurrent = (c, r) => !!(TERRAIN && TERRAIN.cur[c][r]);
const CURRENT_COOL = 1.2;              // a current flushes ~0.2 °C of heat away
// cyclones hit exposed, shallow plots harder; deep ones are sheltered
const stormMul = (o) => (o >= 1 ? 1.3 : o <= -1 ? 0.55 : 1);
function pickExposed(reef, u) {
  const w = reef.tiles.map((t) => 1 + Math.max(0, depthOff(t.c, t.r)) * 0.5), tot = w.reduce((a, b) => a + b, 0);
  let acc = 0; for (let i = 0; i < w.length; i++) { acc += w[i] / tot; if (u < acc) return i; } return w.length - 1;
}
function terrainChips(r, i) {
  const t = r.tiles[i], o = depthOff(t.c, t.r), out = [];
  if (inCurrent(t.c, t.r)) out.push(['good', 'current: cooler water, more larvae']);
  if (o >= 1) out.push(['warn', 'exposed: cyclones hit harder']); else if (o <= -1) out.push(['good', 'sheltered from cyclones']);
  return out;
}
function depthName(off) { return off <= -2.5 ? 'very deep' : off <= -1 ? 'deep' : off < 1 ? 'mid-depth' : off < 2.5 ? 'shallow' : 'shallow lagoon'; }
function depthChip(off) {
  return off <= -1 ? ['good', `${depthName(off)}: water ${dC(off)} °C cooler`] : off >= 1 ? ['warn', `${depthName(off)}: water ${dC(off)} °C warmer`] : ['', 'mid-depth'];
}
const key = (c, r) => `${c},${r}`;
// Peak summer water temperature, approximated from heat stress: an average reef's warmest normal month is ~28.5 °C (each level has its own),
// and ~8 DHW needs the water ~1.5 °C above that for weeks.
const toC = (d) => LEVEL.base + 0.18 * d, tempSpan = () => 3.5 + 0.18 * Math.max(0, LEVEL.tol), fmtC = (t) => `${t.toFixed(1)} °C`, dC = (d) => (Math.abs(d) * 0.18).toFixed(1);

// Deterministic random streams per (seed, year, channel), so the same seed gives the same weather luck in every world
function hash(...xs) { let h = 2166136261; for (const x of xs) { h ^= x; h = Math.imul(h, 16777619); h ^= h >>> 13; } return h >>> 0; }
function rnd(seed, year, ch, i = 0) { let t = hash(seed, year, ch, i) + 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function normal(seed, year, ch) { const u = Math.max(1e-9, rnd(seed, year, ch, 1)), v = rnd(seed, year, ch, 2); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

class Reef {
  constructor(seed, world, colonyName, level = BASE_LEVEL) {
    makeTerrain(seed); LEVEL = this.level = level;
    this.seed = seed; this.world = world; this.y = 0;
    this.c = { B: [], M: [], T: [], A: [] }; this.tiles = CORE.map(([c, r]) => ({ c, r })); this.expandOpen = false;
    for (let i = 0; i < PLOTS; i++) {
      this.c.B[i] = (0.10 + 0.10 * rnd(seed, 99, 1, i)) * level.coral;
      this.c.M[i] = (0.06 + 0.08 * rnd(seed, 99, 2, i)) * level.coral;
      this.c.T[i] = 0;
      this.c.A[i] = (0.03 + 0.05 * rnd(seed, 99, 3, i)) * level.algae;
    }
    this.nursery = 4; this.frags = 10; this.volunteers = 0; this.season = 'winter'; this.tolerant = false; this.cots = false; this.nurseryHit = false;
    this.colony = { name: colonyName, alive: true, bleached: false };
    this.hist = []; this.ap = 0;
  }
  get n() { return this.tiles.length; }
  off(i) { return depthOff(this.tiles[i].c, this.tiles[i].r); }
  heatOff(i) { const t = this.tiles[i]; return depthOff(t.c, t.r) - (inCurrent(t.c, t.r) ? CURRENT_COOL : 0); }
  plotAt(c, r) { return this.tiles.findIndex((t) => t.c === c && t.r === r); }
  canStabilize(c, r) {
    if (c < 0 || r < 0 || c >= GRID.cols || r >= GRID.rows || this.plotAt(c, r) >= 0) return false;
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => this.plotAt(c + dc, r + dr) >= 0);
  }
  coral(i) { return this.c.B[i] + this.c.M[i] + this.c.T[i]; }
  bare(i) { return clip(K - this.coral(i) - this.c.A[i], 0, K); }
  // measured against the original six hectares, so a bigger reef counts for more
  cover() { let s = 0; for (let i = 0; i < this.n; i++) s += this.coral(i); return s / PLOTS; }
  // a year starts in winter; fragments come from the nursery in autumn
  startYear() {
    this.bonus = this.y > 0 && this.cover() >= 0.30 ? 1 : 0;      // a healthy reef attracts volunteer divers
    this.apMax = AP + this.volunteers + this.bonus; this.ap = this.apMax;
    this.planted = 0; this.startCover = this.cover(); this.season = 'winter'; this.spawned = false; this.collecting = false; this.larvae = 0; this.alert = this.forecast(); this.deep = false;
    this.cleaned = Array(this.n).fill(false); this.fresh = { B: Array(this.n).fill(0), M: Array(this.n).fill(0), T: Array(this.n).fill(0) };
  }
  // this year's summer heat (fixed by the seed, so it can be forecast)
  heatOf(y) {
    const s = this.seed, w = WORLDS[this.world], f = y / (YEARS - 1), p = w.p[0] + (w.p[1] - w.p[0]) * f;
    if (rnd(s, y, 10) < Math.min(0.9, p * this.level.heatP)) { const m = (w.dhw[0] + (w.dhw[1] - w.dhw[0]) * f) * this.level.heatDhw; return Math.max(0, m + m * 0.3 * normal(s, y, 11)); }
    return 3 * rnd(s, y, 12);
  }
  // NOAA's seasonal outlook: right most of the time, with some false alarms and some misses
  forecast() { const d = this.heatOf(this.y) - this.level.tol, u = rnd(this.seed, this.y, 50); return d > 8 ? u < 0.8 : d > 4 ? u < 0.3 : u < 0.08; }
  harvest() { const n = Math.floor(this.nursery / (this.nurseryHit ? 2 : 1)); this.frags += n; this.harvested = n; this.nurseryHit = false; return n; }
  // what an action is worth right now, for the hints on the buttons
  plantFragile() { return this.season === 'spring'; }
  cleanHelpsSpawn() { return (this.season === 'winter' || this.season === 'spring') && !this.spawned; }
  tot(k) { return this.c[k].reduce((a, b) => a + b, 0) / PLOTS; }
  // actions return a message or null if not possible
  act(a) {
    const cost = a.t === 'stabilize' ? STAB_COST : a.t === 'nursery' || a.t === 'research' || a.t === 'volunteers' || a.t === 'collect' ? 2 : 1;
    if (this.ap < cost) return null;
    if (this.season === 'summer' && a.t !== 'cots' && a.t !== 'release') return null;
    if (a.tc !== undefined) { a.p = this.plotAt(a.tc, a.tr); if (a.t !== 'stabilize' && a.p < 0) return null; }
    if (a.t === 'plant') {
      if (this.frags <= 0 || (a.k === 'T' && !this.tolerant)) return null;
      const n = Math.min(PLANT_N, this.frags), room = this.bare(a.p);
      if (room <= 0.001) return null;
      const add = Math.min(n * 0.012, room); this.c[a.k][a.p] += add; if (this.plantFragile()) this.fresh[a.k][a.p] += add; this.planted = (this.planted || 0) + add / PLOTS; this.frags -= n;
    } else if (a.t === 'algae') { if (this.c.A[a.p] <= 0.001) return null; this.c.A[a.p] = Math.max(0, this.c.A[a.p] - 0.2); if (this.cleanHelpsSpawn()) this.cleaned[a.p] = true; }
    else if (a.t === 'stabilize') {
      if (!this.expandOpen || !this.canStabilize(a.tc, a.tr)) return null;
      this.tiles.push({ c: a.tc, r: a.tr });
      for (const k of 'BMT') { this.c[k].push(0); this.fresh[k].push(0); }
      this.c.A.push(0.02); this.cleaned.push(false);
    }
    else if (a.t === 'volunteers') { if (this.volunteers >= VOL_MAX) return null; this.volunteers += 1; }
    else if (a.t === 'nursery') { if (this.nursery >= 12) return null; this.nursery = Math.min(12, this.nursery + 2); }
    else if (a.t === 'research') { if (this.tolerant || this.y < 3) return null; this.tolerant = true; }
    else if (a.t === 'cots') { if (!this.cots) return null; this.cots = false; }
    else if (a.t === 'deepen') { if (this.season !== 'spring' || !this.alert || this.deep) return null; this.deep = true; }
    else if (a.t === 'collect') { if (this.season !== 'spring' || this.spawned || this.collecting) return null; this.collecting = true; }
    else if (a.t === 'release') {
      if (!this.larvae || this.bare(a.p) <= 0.001) return null;
      const add = Math.min(this.bare(a.p), (this.larvae / LARVA) * (1 - this.c.A[a.p] / K));   // algae still get in the way
      this.c.B[a.p] += add * 0.6; this.c.M[a.p] += add * 0.4; this.released = (this.released || 0) + add / PLOTS; this.lastRelease = { p: a.p, n: this.larvae, add }; this.larvae = 0;
    }
    this.ap -= cost;
    return a;
  }
  // spring, summer, autumn. Returns events for the diary.

  spring() {
    const ev = [];
    // spring spawning
    const L = this._L = { planted: this.planted || 0, start: this.startCover ?? this.cover() };
    let c0 = this.cover();
    const rec = 0.04 * this.cover(); L.spawnBy = [];
    for (let i = 0; i < this.n; i++) {
      const ci = this.coral(i), boost = (this.cleaned[i] ? CLEAN_SPAWN : 1) * (inCurrent(this.tiles[i].c, this.tiles[i].r) ? 1.3 : 1);      // larvae only settle on clean rock
      for (const [k, sh] of [['B', 0.6], ['M', 0.4]]) this.c[k][i] += rec * sh * boost * this.bare(i) * (1 - this.c.A[i] / K);
      L.spawnBy[i] = this.coral(i) - ci;
    }
    this.spawned = true;
    if (this.collecting) { this.larvae = Math.round(80 + 120 * Math.min(1, this.cover() / 0.35)); L.collected = this.larvae; }
    L.total = Math.round(L.spawnBy.reduce((a, b) => a + b, 0) * LARVA);
    L.cleaned = this.cleaned.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
    L.algaePlots = this.c.A.map((a, i) => (a > 0.1 ? i : -1)).filter((i) => i >= 0);
    ev.push({ t: 'spawn', v: rec });
    L.spawn = this.cover() - c0;
    return ev;
  }
  summer() {
    const s = this.seed, y = this.y, ev = [], L = this._L;
    let c0;
    // summer heat
    const dhw = this.heatOf(y), felt = dhw - this.level.tol;      // felt: what these corals make of it
    const before = this.cover(), bt = { B: this.tot('B'), M: this.tot('M'), T: this.tot('T') };
    for (let i = 0; i < this.n; i++) for (const k of 'BMT') this.c[k][i] *= 1 - mortality(k, Math.max(0, felt + this.heatOff(i)));
    let freshLost = 0;
    for (let i = 0; i < this.n; i++) for (const k of 'BMT') { const f = this.fresh[k][i] * (1 - mortality(k, Math.max(0, felt + this.heatOff(i)))) * FRESH_LOSS; const l = Math.min(this.c[k][i], f); this.c[k][i] -= l; freshLost += l / PLOTS; this.fresh[k][i] = 0; }
    if (felt > 8 && !this.deep) this.nurseryHit = true;
    L.deepSaved = felt > 8 && this.deep;
    ev.push({ t: 'heat', dhw, lost: before - this.cover() });
    L.dhw = dhw; L.freshLost = freshLost; L.heat = before - this.cover() - freshLost; L.heatBy = { B: bt.B - this.tot('B'), M: bt.M - this.tot('M'), T: bt.T - this.tot('T') };
    L.hadM = bt.M; L.hadB = bt.B;
    c0 = this.cover();
    const col = this.colony;
    if (col.alive) {
      col.bleached = felt >= 4;
      if (rnd(s, y, 20) < mortality('B', felt)) { col.alive = false; ev.push({ t: 'colonyDied', why: 'heat' }); }
      else if (col.bleached) ev.push({ t: 'colonyBleached' });
    }
    // cyclone
    if (rnd(s, y, 30) < this.level.storm) {
      const i = pickExposed(this, rnd(s, y, 31)), sm = stormMul(this.off(i)), pieces = Math.floor(this.c.B[i] * 10 * Math.min(1, sm));
      this.frags += pieces; this.c.B[i] *= 1 - 0.5 * sm; this.c.T[i] *= 1 - 0.5 * sm; this.c.M[i] *= 1 - 0.1 * sm;
      ev.push({ t: 'cyclone', p: i, pieces });
      L.cyclone = c0 - this.cover();
      if (i === 0 && col.alive && rnd(s, y, 32) < 0.5) { col.alive = false; ev.push({ t: 'colonyDied', why: 'cyclone' }); }
    }
    // crown-of-thorns
    if (!this.cots && rnd(s, y, 40) < this.level.cots) { this.cots = true; ev.push({ t: 'cotsStart' }); }
    this.lastDhw = dhw;
    return ev;
  }
  autumn() {
    const ev = [], L = this._L, dhw = this.lastDhw - this.level.tol, col = this.colony;
    this.season = 'autumn'; this.deep = false;
    if (this.cots) {
      const cc = this.cover();
      for (let i = 0; i < this.n; i++) for (const k of 'BTM') this.c[k][i] *= 0.85;
      L.cots = cc - this.cover();
      ev.push({ t: 'cots' });
    }
    // autumn growth
    const cg = this.cover(); let brake = 0;
    for (let i = 0; i < this.n; i++) {
      const free = this.bare(i);
      for (const k of 'BMT') {
        const g = GROW[k] * this.c[k][i] * (free / K);
        brake += g * (this.c.A[i] / K) / PLOTS;   // growth the algae took away
        this.c[k][i] += g * (1 - this.c.A[i] / K);
      }
      this.c.A[i] += 0.6 * this.level.algaeGrow * (this.c.A[i] + 0.03) * this.bare(i) / K - 0.2 * this.c.A[i];
      for (const k of 'BMTA') this.c[k][i] = clip(this.c[k][i], 0, K);
    }
    if (col.alive && col.bleached && dhw < 8) ev.push({ t: 'colonyRecovered' });
    L.released = this.released || 0; this.released = 0; L.growth = this.cover() - cg; L.brake = brake; L.algae = this.tot('A') * PLOTS / this.n; L.end = this.cover(); L.cotsActive = this.cots; L.fragsLeft = this.frags;
    if (!this.expandOpen && this.cover() >= EXPAND_AT) { this.expandOpen = true; ev.push({ t: 'expandOpen' }); }
    ev.push({ t: 'ledger', L });
    this.hist.push({ cover: this.cover(), dhw: this.lastDhw });
    if (this.larvae) { ev.push({ t: 'larvaeLost', n: this.larvae }); this.larvae = 0; }
    ev.push({ t: 'harvest', n: this.harvest() });
    return ev;
  }
  endYear() { this.y += 1; }
  // the whole year at once, with the player's actions at the moment they made them
  runYear(acts) {
    const at = (st) => { for (const a of acts.filter((x) => x.st === st)) this.act(a); };
    this.startYear(); at(0);
    this.season = 'spring'; at(1); this.spring(); at(2);
    this.season = 'summer'; this.summer(); at(3);
    this.autumn(); at(4); this.endYear();
  }
}

// replay the player's exact decisions in another world (same seed = same luck)
function replay(seed, world, actions, name, level) {
  const r = new Reef(seed, world, name, level);
  for (let y = 0; y < YEARS; y++) r.runYear(actions.filter((x) => x.y === y));
  return r;
}

