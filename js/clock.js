// ───────── the clock: four seasons run on their own ─────────
const SEASONS = [['winter', 15000], ['spring', 15000], ['summer', 15000], ['autumn', 15000]];
const YEAR_MS = SEASONS.reduce((a, [, d]) => a + d, 0), MOON = 0.4;   // full moon: spawning, 60 % into spring
const SEASON_TIP = {
  winter: 'Winter: cold water. A good time to plant and to clear algae before spawning.',
  spring: 'Spring: the full-moon spawning is coming. Larvae only settle on clean rock.',
  summer: 'Summer: the water warms up. You can only remove starfish and release larvae; the rest is holding on.',
  autumn: 'Autumn: the water cools and nursery fragments arrive. The best time to plant.',
};
const clock = { phase: 'winter', step: 0, t: 0, paused: false, speed: 1, raf: 0, last: 0, held: [], shown: false };
function seasonAt(t) { let acc = 0; for (const [n, d] of SEASONS) { if (t < acc + d) return [n, acc, d]; acc += d; } return ['end', YEAR_MS, 0]; }
function startClock() { Object.assign(clock, { phase: 'winter', step: 0, t: 0, paused: false, last: performance.now() }); $('pause').setAttribute('aria-pressed', 'false'); for (const id of ['pause', 'speed', 'endWinter']) $(id).disabled = false; cancelAnimationFrame(clock.raf); clock.raf = requestAnimationFrame(tick); updateClockUI(); }
const mult = () => ($('dbgFast').checked ? 20 : clock.speed);
function tick(now) {
  const dt = Math.min(100, now - clock.last); clock.last = now;
  if (!clock.paused && reef) {
    clock.t += dt * mult();
    const [name, s0, dur] = seasonAt(clock.t);
    if (name !== clock.phase) enterSeason(name);
    if (clock.phase === 'spring' && !reef.spawned && clock.t >= YEAR_MS * MOON) spawnNow();
    if (clock.phase === 'summer') {          // the water warms up to this summer's heat, the news comes at the peak
      const f = clip((clock.t - s0) / (dur * 0.6), 0, 1), d = reef.lastDhw * f;
      $('heat').style.opacity = clip(d / 14, 0, 0.85);
      thermo(d, f >= 1 ? reef.lastDhw : null);
      plotHeat(d); pxHeat(f);
      if (f >= 1 && !clock.shown) { clock.shown = true; showSummer(); }
    }
  }
  drawFx(clock.paused ? 0 : dt * mult());
  updateClockUI();
  if (reef && clock.phase !== 'over') clock.raf = requestAnimationFrame(tick);
}
const tipsSeen = {};
function seasonTip(name) { tipsSeen[name] = (tipsSeen[name] || 0) + 1; if (tipsSeen[name] <= 1) say(SEASON_TIP[name], 'tip'); }
function spawnNow() {
  const r = reef; r.spring(); startSpawn(r._L.spawnBy, r._L.algaePlots); r.recruits = r._L.spawnBy.slice(); clock.step = 2; const L = r._L;
  const cl = L.cleaned.map((i) => i + 1), dirty = L.algaePlots.filter((i) => !L.cleaned.includes(i)).map((i) => i + 1);
  const pl = (a) => `${a.length > 1 ? 'plots' : 'plot'} ${a.join(' and ')}`;
  if (L.collected) floatText(820, 150, `+${L.collected} larvae`, '#FFC2CC');
  say(`Full moon: spawning (${L.total} larvae settle on the reef).${L.collected ? ` Your nets collect spawn: you rear ${L.collected} larvae.` : ''}${cl.length ? ` Many larvae reach ${pl(cl)}, because you cleared the algae in time.` : ' Larvae only settle on rock without algae.'}${dirty.length ? ` On ${pl(dirty)} the algae keep them from settling.` : ''}`, cl.length ? 'good' : dirty.length ? 'bad' : '');
  render();
}
function showSummer() {
  const cyc = clock.held.find((e) => e.t === 'cyclone');
  if (cyc) { reef.broken = { p: cyc.p, y: reef.y }; startStorm(cyc.p); } else delete reef.view;
  for (const e of clock.held) {
    if (e.t === 'heat') { const [t, c] = heatText(e.dhw); say(`Summer: ${t}${e.lost > 0.01 ? ` ${ha(e.lost)} of coral lost.` : ''}`, c, false, true); thermo(e.dhw, e.dhw, e.lost); }
    if (e.t === 'cyclone') say(`A cyclone hits plot ${e.p + 1}. It breaks the branching corals${e.pieces ? `, but you collect ${e.pieces} fragments to replant` : ''}.`, 'bad');
    if (e.t === 'cotsStart') say('A crown-of-thorns starfish outbreak appears. Remove them before autumn or they will eat coral.', 'bad');
  }
  if (reef._L.freshLost > 0.002) say(`Fragments planted in spring don’t survive their first summer: ${pp(reef._L.freshLost)} of coral lost. Planting in autumn or winter gives them time to take hold.`, 'tip');
  render();
}
function enterSeason(name) {
  const r = reef;
  if (name === 'spring') {
    clock.phase = 'spring'; clock.step = 1; r.season = 'spring'; seasonTip('spring');
    if (r.alert) say('NOAA bleaching alert: a very hot summer is expected. You can lower the nursery into deep water.', 'bad');
    const dirty = r.c.A.map((a, i) => (a > 0.1 ? i + 1 : 0)).filter(Boolean);
    if (dirty.length && tipsSeen.spring > 2) say(`Spawning is coming and there are algae on ${dirty.length > 1 ? 'plots' : 'plot'} ${dirty.join(', ')}: larvae won’t settle there.`, 'tip');
    render();
  } else if (name === 'summer') {
    if (!r.spawned) spawnNow();
    clock.phase = 'summer'; clock.step = 3; clock.shown = false; r.season = 'summer'; seasonTip('summer');
    r.view = JSON.parse(JSON.stringify(r.c));  // the map keeps showing the reef before the damage until it is told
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
      if (e.t === 'larvaeLost') say(`The ${e.n} reared larvae you didn’t release don’t survive into autumn.`, 'bad');
      if (e.t === 'expandOpen') say(`Your reef passes ${ha(EXPAND_AT)} of live coral. You can now stabilize the rubble next to your plots and add new ones: click a grey tile. Deeper tiles warm up less.`, 'tip');
      if (e.t === 'ledger') { const [sum, tip] = yearSummary(e.L); say(sum, 'sum'); if (tip && tip !== lastTip) say(tip, 'tip'); lastTip = tip; }
      if (e.t === 'harvest' && e.n) floatText(NURS.cx, NURS.top + NURS.len + 6, `+${e.n} fragments`, '#9FE3B0');
      if (e.t === 'harvest') say(`The nursery gives you ${e.n} fragments${r._L.deepSaved ? ': in deep water it escaped the heat' : r._L.dhw > 8 ? ', half the usual because of the heat' : ''}.`, e.n ? 'good' : '');
    }
    seasonTip('autumn');
    render();
  } else if (name === 'end') {
    $('heat').style.opacity = 0;
    r.endYear();
    if (r.y >= YEARS) { clock.phase = 'over'; return finish(); }
    newBlock(`── ${2027 + r.y} ──`);
    if (r.y === 10 || r.y === 20) say(`News from ${2027 + r.y}: ${NEWS[r.world][r.y === 10 ? 0 : 1]}`, 'news');
    r.startYear(); clock.t = 0; clock.phase = 'winter'; clock.step = 0;
    if (r.bonus) say('A healthy reef attracts volunteer divers: +1 dive this year.', 'good');
    seasonTip('winter');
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
  $('nw').classList.toggle('on', on); $('nw').classList.toggle('wait', !on && !r.deep);
  $('nwDown').style.display = r.deep ? 'none' : ''; $('nwDone').style.display = r.deep ? '' : 'none';
  $('nwRing').style.setProperty('--p', p.toFixed(3));
  $('nwBtn').disabled = !on || r.ap < 1;
  const label = r.deep ? 'The nursery is in deep water this summer' : on ? 'Bleaching alert: lower the nursery into deep water before summer (1 dive)' : 'Lower the nursery into deep water: available in spring when NOAA issues a bleaching alert';
  if ($('nwBtn').title !== label) { $('nwBtn').title = label; $('nwBtn').setAttribute('aria-label', label); }
}
$('nwBtn').onclick = () => doAct({ y: reef.y, st: clock.step, t: 'deepen' });
function updateClockUI() {
  updateLarvaWidget(); updateNurseryWidget();
  $('tlMark').style.left = `${clip(clock.t / YEAR_MS, 0, 1) * 100}%`;
  $('tlMoon').classList.toggle('done', !!(reef && reef.spawned));
  for (const i of document.querySelectorAll('.tl i')) i.classList.toggle('now', i.dataset.s === clock.phase);
  const [, s0, dur] = seasonAt(clock.t), rem = Math.ceil((s0 + dur - clock.t) / 1000 / mult());
  const next = { winter: 'to spring', spring: 'to summer', summer: 'to autumn', autumn: 'to next winter' }[clock.phase];
  $('endWinter').disabled = !next;
  if (next) { const t = `Skip ${next} (${rem} s left)`; if ($('endWinter').title !== t) { $('endWinter').title = t; $('endWinter').setAttribute('aria-label', t); } }
}
$('endWinter').onclick = () => { const [, s0, dur] = seasonAt(clock.t); if (clock.phase !== 'over') clock.t = s0 + dur; };
$('pause').onclick = () => { clock.paused = !clock.paused; const t = clock.paused ? 'Seguir (espacio)' : 'Pausa (espacio)'; $('pause').title = t; $('pause').setAttribute('aria-label', t); $('pause').setAttribute('aria-pressed', String(clock.paused)); };
$('speed').onclick = () => { clock.speed = clock.speed === 1 ? 2 : 1; $('speed').setAttribute('aria-pressed', String(clock.speed === 2)); };
document.addEventListener('keydown', (e) => { if (e.code === 'Space' && reef && clock.phase !== 'over' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('pause').click(); } });

