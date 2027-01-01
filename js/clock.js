// ───────── the clock: four seasons; each one starts on hold (js/season.js) until the player continues ─────────
const SEASONS = [['winter', 15000], ['spring', 15000], ['summer', 15000], ['autumn', 15000]];
const YEAR_MS = SEASONS.reduce((a, [, d]) => a + d, 0), MOON = 0.4;   // full moon: spawning, 60 % into spring
const SEASON_TIP = {
  winter: 'Winter: cold water. A good time to plant and to clear algae before the baby corals arrive.',
  spring: 'Spring: at the full moon corals release their babies. They only grow on clean rock.',
  summer: 'Summer: the water warms up. You can only remove starfish and place baby corals; the rest is holding on.',
  autumn: 'Autumn: the water cools and the nursery has new cuttings. The best time to plant.',
};
const clock = { phase: 'winter', step: 0, t: 0, paused: false, wait: false, speed: 1, raf: 0, last: 0, held: [], shown: false };
function seasonAt(t) { let acc = 0; for (const [n, d] of SEASONS) { if (t < acc + d) return [n, acc, d]; acc += d; } return ['end', YEAR_MS, 0]; }
function startClock() { Object.assign(clock, { phase: 'winter', step: 0, t: 0, paused: false, moonHeld: false, last: performance.now() }); holdSeason(); $('pause').setAttribute('aria-pressed', 'false'); for (const id of ['pause', 'speed', 'endWinter']) $(id).disabled = false; cancelAnimationFrame(clock.raf); clock.raf = requestAnimationFrame(tick); updateClockUI(); }
const mult = () => ($('dbgFast').checked ? 20 : clock.speed * rush()), fxMult = () => ($('dbgFast').checked ? 20 : clock.speed);
function tick(now) {
  const dt = Math.min(100, now - clock.last); clock.last = now;
  if (!clock.paused && !clock.wait && reef) {
    clock.t += dt * mult();
    const [name, s0, dur] = seasonAt(clock.t);
    if (name !== clock.phase) enterSeason(name);
    if (clock.phase === 'spring' && !reef.spawned && clock.t >= YEAR_MS * MOON) { clock.moonHeld = false; spawnNow(); }
    if (clock.phase === 'spring' && reef.spawned && !clock.moonHeld && clock.t >= YEAR_MS * MOON + 5000) { clock.moonHeld = true; if (reef.larvae > 0 || reef.y < 3) holdSeason(); }   // babies to place, or still learning: time waits
    if (clock.phase === 'summer') {          // the water warms up to this summer's heat, the news comes at the peak
      const f = clip((clock.t - s0) / (dur * 0.6), 0, 1), d = reef.lastDhw * f;
      $('heat').style.opacity = clip(d / 14, 0, 0.85);
      thermo(d, f >= 1 ? reef.lastDhw : null);
      plotHeat(d); pxHeat(f);
      { const h = feels(d), lv = h >= 12 ? 3 : h >= 8 ? 2 : h >= 4 ? 1 : 0; if (lv > clock.heard) { clock.heard = lv; sfx(`heat${lv}`); } }      // heard as the water crosses each line of the thermometer
      if (f >= 1 && !clock.shown) { clock.shown = true; showSummer(); }
    }
  }
  drawFx(clock.paused && !clock.wait ? 0 : dt * fxMult());
  updateClockUI();
  if (reef && clock.phase !== 'over') clock.raf = requestAnimationFrame(tick);
}
const tipsSeen = {};
function seasonTip(name) { tipsSeen[name] = (tipsSeen[name] || 0) + 1; if (tipsSeen[name] <= 1) say(SEASON_TIP[name], 'tip', false, true); }   // in the diary; on screen, the season card says it
function spawnNow() {
  const r = reef; r.spring(); sfx('moon'); startSpawn(r._L.spawnBy, r._L.algaePlots, r._L.cleaned); r.recruits = r._L.spawnBy.slice(); clock.step = 2; const L = r._L;
  const cl = L.cleaned.map((i) => i + 1), dirty = L.algaePlots.filter((i) => !L.cleaned.includes(i)).map((i) => i + 1);
  const pl = (a) => `${a.length > 1 ? 'plots' : 'plot'} ${a.join(' and ')}`;
  if (L.collected) floatText(820, 150, `+${L.collected} caught`, '#FFC2CC', 3600);
  say(`Full moon: ${L.total} baby corals settle on the reef.${L.collected ? ` Your nets catch ${L.collected} more for you to place.` : ''}${cl.length ? ` Many land on ${pl(cl)}, because you cleared the algae in time.` : ' They only grow on rock without algae.'}${dirty.length ? ` On ${pl(dirty)} the algae leave them no room.` : ''}`, cl.length ? 'good' : dirty.length ? 'bad' : '');
  render();
}
function showSummer() {
  const cyc = clock.held.find((e) => e.t === 'cyclone');
  if (cyc) { reef.broken = { p: cyc.p, y: reef.y }; startStorm(cyc.p); sfx('cyclone', 0, Math.max(0.8, fx.storm.life / 1000 / fxMult())); } else delete reef.view;
  for (const e of clock.held) {
    if (e.t === 'heat') { const [t, c] = heatText(e.dhw); say(`Summer: ${t}${e.lost > 0.01 ? ` ${ha(e.lost)} of coral lost.` : ''}`, c, false, true); thermo(e.dhw, e.dhw, e.lost); }
    if (e.t === 'cyclone') say(`A cyclone hits plot ${e.p + 1}. It breaks the branching corals${e.pieces ? `, but you collect ${e.pieces} cuttings to replant` : ''}.`, 'bad');
    if (e.t === 'cotsStart') sfx('starfish', cyc ? 3.4 / fxMult() : 0.5), say('A crown-of-thorns starfish outbreak appears. Remove them before autumn or they will eat coral.', 'bad');
  }
  if (reef._L.freshLost > 0.002) for (const i of clock.fresh) { const [x, y] = plotXY(i); for (const [k, txt] of ['new coral died', 'planted in spring'].entries()) fx.parts.push({ txt, color: '#FF9C80', x, y: y + 2 + k * 18, delay: 0, age: 0, life: 6000, small: true, still: true, real: true }); }
  if (reef._L.freshLost > 0.002) say(`Coral planted in spring doesn’t survive its first summer: ${pp(reef._L.freshLost)} of coral lost. Planting in autumn or winter gives it time to take root.`, 'tip');
  render();
}
function enterSeason(name) {
  const r = reef;
  if (name === 'spring') {
    clock.phase = 'spring'; clock.step = 1; r.season = 'spring'; seasonTip('spring');
    holdSeason();
    if (r.alert) sfx('alert', 0.4), say('NOAA bleaching alert: a very hot summer is expected. You can lower the nursery into deep water.', 'bad');
    const dirty = r.c.A.map((a, i) => (a > 0.1 ? i + 1 : 0)).filter(Boolean);
    if (dirty.length && tipsSeen.spring > 2) say(`The full moon is coming and there are algae on ${dirty.length > 1 ? 'plots' : 'plot'} ${dirty.join(', ')}: baby corals won’t grow there.`, 'tip', false, true);
    render();
  } else if (name === 'summer') {
    if (!r.spawned) spawnNow();
    clock.phase = 'summer'; clock.step = 3; clock.shown = false; clock.heard = 0; r.season = 'summer'; seasonTip('summer'); holdSeason();
    fx.parts = fx.parts.filter((q) => !q.still);
    r.view = JSON.parse(JSON.stringify(r.c));  // the map keeps showing the reef before the damage until it is told
    clock.fresh = r.tiles.map((_, i) => i).filter((i) => 'BMT'.split('').some((k) => r.fresh[k][i] > 0.001));   // told with the damage
    clock.held = r.summer();                 // computed now, told when the heat peaks
    render();
  } else if (name === 'autumn') {
    if (!clock.shown) showSummer();
    if (reef.view && !fx.storm) delete reef.view;
    clock.phase = 'autumn'; clock.step = 4;
    $('heat').style.opacity = clip(r.lastDhw / 14, 0, 0.85) * 0.3; plotHeat(null);
    $('thTxt').textContent = `last summer: ${HEAT_SHORT(r.lastDhw)}`;
    for (const e of r.autumn()) {
      if (e.t === 'cots') say('The crown-of-thorns starfish eat part of the coral.', 'bad');
      if (e.t === 'larvaeLost') say(`The ${e.n} baby corals you didn’t place don’t survive into autumn.`, 'bad');
      if (e.t === 'expandOpen') sfx('good', 0.4), say(`Your reef passes ${ha(EXPAND_AT)} of live coral. You can now stabilize the rubble next to your plots and add new ones: click a grey tile. Deeper tiles warm up less.`, 'tip');
      if (e.t === 'ledger') { const [sum, tip] = yearSummary(e.L); say(sum, 'sum'); if (tip && tip !== lastTip) say(tip, 'tip'); lastTip = tip; }
      if (e.t === 'harvest' && e.n) floatText(NURS.cx, NURS.cy - 60, `+${e.n} cuttings`, '#9FE3B0');
      if (e.t === 'harvest') say(`The nursery gives you ${e.n} cuttings${r._L.deepSaved ? ': in deep water it escaped the heat' : r._L.dhw > 8 ? ', half the usual because of the heat' : ''}.`, e.n ? 'good' : '');
    }
    seasonTip('autumn'); holdSeason();
    render();
  } else if (name === 'end') {
    $('heat').style.opacity = 0;
    r.endYear();
    if (r.y >= YEARS) { clock.phase = 'over'; return finish(); }
    newBlock(`── ${2027 + r.y} ──`);
    saveReef();
    if (r.y === 10 || r.y === 20) say(`News from ${2027 + r.y}: ${NEWS[r.world][r.y === 10 ? 0 : 1]}`, 'news');
    r.startYear(); clock.t = 0; clock.phase = 'winter'; clock.step = 0;
    if (r.bonus) say('A healthy reef attracts volunteer divers: +1 dive this year.', 'good');
    if (r.volunteers > (r.volSeen || 0)) { r.volSeen = r.volunteers; say('Your new volunteers start diving: +1 dive every year.', 'good'); }
    seasonTip('winter'); holdSeason();
    render();
  }
}
let armed = false, lwMode = '';
$('lwBtn').onclick = () => {
  if (lwMode === 'collect') doAct({ y: reef.y, st: clock.step, t: 'collect' });
  else if (lwMode === 'release') { armed = !armed; $('lw').classList.toggle('armed', armed); }
};
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && armed) { armed = false; $('lw').classList.remove('armed'); } });
function updateNurseryWidget() {
  const r = reef; if (!r) return;
  const s0 = SEASONS[0][1], s1 = s0 + SEASONS[1][1], t = clock.t;
  const on = clock.phase === 'spring' && r.alert && !r.deep, p = on ? clip((s1 - t) / (s1 - s0), 0, 1) : 0;
  $('nw').hidden = !on; $('nw').classList.toggle('on', on); $('nw').classList.toggle('wait', !on && !r.deep);
  $('nwDown').style.display = r.deep ? 'none' : ''; $('nwDone').style.display = r.deep ? '' : 'none';
  $('nwRing').style.setProperty('--p', p.toFixed(3));
  $('nwBtn').disabled = !on || r.ap < 1;
  const label = r.deep ? 'The nursery is in deep water this summer' : on ? 'Bleaching alert: lower the nursery into deep water before summer (1 dive)' : 'Lower the nursery into deep water: available in spring when NOAA issues a bleaching alert';
  if ($('nwBtn').title !== label) { $('nwBtn').title = label; $('nwBtn').setAttribute('aria-label', label); }
}
$('nwBtn').onclick = () => doAct({ y: reef.y, st: clock.step, t: 'deepen' });
function updateClockUI() {
  updateLarvaWidget(); updateNurseryWidget(); updateSeasonCard();
  { const still = clock.paused || clock.wait, t = clock.wait ? 'Continue (space)' : clock.paused ? 'Play (space)' : 'Pause (space)'; if ($('pause').title !== t) { $('pause').title = t; $('pause').setAttribute('aria-label', t); } $('pause').setAttribute('aria-pressed', String(still)); }
  $('tlMark').style.left = `${clip(clock.t / YEAR_MS, 0, 1) * 100}%`;
  $('tlMoon').classList.toggle('done', !!(reef && reef.spawned));
  for (const i of document.querySelectorAll('.tl i')) i.classList.toggle('now', i.dataset.s === clock.phase);
  const next = { winter: 'to spring', spring: 'to summer', summer: 'to autumn', autumn: 'to next winter' }[clock.phase];
  $('endWinter').disabled = !next;
  if (next) { const t = `Skip ${next}`; if ($('endWinter').title !== t) { $('endWinter').title = t; $('endWinter').setAttribute('aria-label', t); } }
}
$('endWinter').onclick = () => { clock.wait = false; const [, s0, dur] = seasonAt(clock.t); if (clock.phase !== 'over') clock.t = s0 + dur; };
$('pause').onclick = () => { if (clock.wait) return seasonGo(); clock.paused = !clock.paused; };
$('speed').onclick = () => { clock.speed = clock.speed === 1 ? 2 : 1; $('speed').setAttribute('aria-pressed', String(clock.speed === 2)); };
document.addEventListener('keydown', (e) => { if (e.code === 'Space' && reef && !document.querySelector('dialog[open]') && clock.phase !== 'over' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('pause').click(); } });

