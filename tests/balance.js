// Balance check: a careful bot and a passive player, 40 seeds per world, on the base reef and on each level.
// Run: node tests/balance.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = vm.createContext({ Math, console });
const src = (f) => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
vm.runInContext(src('levels.js') + src('model.js') + '\nthis.api = { Reef, WORLDS, YEARS, PLOTS, LEVELS, BASE_LEVEL };', ctx);
const { Reef, WORLDS, YEARS, PLOTS, LEVELS, BASE_LEVEL } = ctx.api;

function careful(r) {                       // what a thoughtful player does each season
  const best = (score) => { let b = -1, s = -Infinity; for (let i = 0; i < r.n; i++) { const v = score(i); if (v > s) { s = v; b = i; } } return b; };
  const plant = () => { for (let k = 0; k < 3 && r.ap > 0 && r.frags > 0; k++) { const p = best((i) => r.bare(i) - r.off(i) * 0.05); const t = r.tiles[p]; if (!r.act({ t: 'plant', k: r.tolerant ? 'T' : 'B', tc: t.c, tr: t.r })) break; } };
  const clear = () => { const p = best((i) => r.c.A[i]); if (p >= 0 && r.c.A[p] > 0.05) { const t = r.tiles[p]; r.act({ t: 'algae', tc: t.c, tr: t.r }); } };
  r.startYear();
  if (r.y < 2) r.act({ t: 'volunteers' }); else if (r.y >= 3 && !r.tolerant) r.act({ t: 'research' });
  clear(); clear();
  r.season = 'spring'; if (r.alert) r.act({ t: 'deepen' }); r.spring(); clear();
  r.season = 'summer'; r.summer(); if (r.cots) r.act({ t: 'cots' });
  r.autumn(); plant(); r.endYear();
}
const ha = (r) => r.cover() * PLOTS;
for (const level of [BASE_LEVEL, ...Object.values(LEVELS)]) {
  console.log(level.name || 'Base reef (practice)');
  for (const w of Object.keys(WORLDS)) {
    let sc = 0, sp = 0, alive = 0, n = 40;
    for (let s = 1; s <= n; s++) {
      const a = new Reef(s, w, 'Test', level), b = new Reef(s, w, 'Test', level);
      for (let y = 0; y < YEARS; y++) { careful(a); b.runYear([]); }
      sc += ha(a); sp += ha(b); if (a.cover() >= 0.08) alive++;
    }
    console.log(`+${w} °C  careful ${(sc / n).toFixed(1)} ha (${alive}/${n} alive)  ·  passive ${(sp / n).toFixed(1)} ha`);
  }
}
