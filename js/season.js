// ───────── the season card: time waits for the player ─────────
// Each season starts on hold with what is happening and what is worth doing. The player acts, then presses Continue.
// Players who know the game can tick "Auto-continue". The practice always waits.
const autoRun = { get() { try { return localStorage.getItem('rk-auto') === '1'; } catch { return !!this.v; } }, set(v) { this.v = v; try { localStorage.setItem('rk-auto', v ? '1' : '0'); } catch {} } };
const waits = () => (typeof tut !== 'undefined' && tut.on) || !autoRun.get();
function holdSeason() { clock.wait = waits(); }
function seasonGo() { if (!clock.wait || clock.phase === 'over') return; clock.wait = false; updateSeasonCard(); }
// after Continue, the quiet stretches go by faster; the spawning and the summer heat keep their pace
function rush() {
  if (!waits()) return 1;
  if (clock.phase === 'summer') return 1;
  if (clock.phase === 'spring' && reef.spawned && clock.t < YEAR_MS * MOON + 5000) return 1;
  return 4;
}
const plotList = (a) => `${a.length > 1 ? 'plots' : 'plot'} ${a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0]}`;
const algaePlots = (r, min = 0.08) => r.c.A.map((v, i) => [v, i + 1]).filter(([v]) => v > min).sort((a, b) => b[0] - a[0]).slice(0, 2).map(([, i]) => i).sort((a, b) => a - b);

// what: one sentence on what is happening · todo: up to two things worth doing now, each with its icon
function seasonText(r) {
  const algae = algaePlots(r), dives = r.ap > 0, todo = [];
  let title, what;
  if (clock.phase === 'winter') {
    title = 'Winter'; what = 'The water is cold and calm. Baby corals arrive in spring, and they only grow on clean rock.';
    if (r.y === 0 && r.level === LEVELS.jamaica) what = 'Algae took over this reef. You can’t clear it all in one year: start with two plots.';
    if (r.ap === 2 || r.ap === 3) todo.push(['net', 'Keep 2 dives to catch baby corals in spring']);
    if (dives && algae.length) todo.push(['A', `Clear the algae on ${plotList(algae)}`]);
    if (r.y > 0 && r.y < 5 && !r.volunteers && r.ap >= 4) todo.push(['diver', 'Train volunteers: +1 dive every year']);      // the practice no longer teaches it
    if (dives && r.frags > 0) todo.push(['P', 'Plant cuttings: they have time to take root']);
  } else if (clock.phase === 'spring' && !r.spawned) {
    title = 'Spring'; what = 'At the full moon, corals release their babies. They drift down and need clean rock to grow on.';
    if (dives && r.alert && !r.deep) todo.push(['warn', 'Hot summer ahead: lower the nursery (↓)']);
    if (dives && algae.length) todo.push(['A', `Clear the algae on ${plotList(algae)}`]);
    if (r.collecting) todo.push(['net', 'Nets are ready for the full moon']);
    else todo.push(['net', r.ap >= 2 ? 'Catch baby corals with your nets' : `Catching needs 2 dives: you have ${r.ap}`]);
  } else if (clock.phase === 'spring') {
    const by = r._L.spawnBy, best = by.indexOf(Math.max(...by));
    title = 'Full moon'; what = `${r._L.total} baby corals settled on your reef.${by[best] > 0 ? ` Most are on plot ${best + 1}${r._L.cleaned.includes(best) ? ', because you cleared its algae' : ''}.` : ''}`;
    if (r.larvae > 0 && dives) todo.push(['larva', `Place the ${r.larvae} you caught on a clean plot`]);
  } else if (clock.phase === 'summer') {
    title = 'Summer'; what = 'The water heats up. If it stays hot for weeks, corals turn white and some die.';
    if (clock.shown) { const L = r._L, lost = L.heat + L.freshLost; what = `The water reached ${fmtC(toC(L.dhw))}. ${lost > 0.0015 ? `Your reef lost ${ha(lost)} of coral.${L.freshLost > 0.002 ? ' What you planted in spring was too young for the heat.' : ''}` : 'Your corals held on.'}`; }
    if (dives && r.cots) todo.push(['star', 'Remove the starfish: they eat coral']);
    if (dives && r.larvae > 0) todo.push(['larva', `Place your ${r.larvae} baby corals before autumn`]);
    if (!todo.length) todo.push(['heat', (clock.shown ? 'The worst is over. Autumn is next' : 'Nothing to do now. Watch your reef hold on')]);
  } else {
    title = 'Autumn'; what = 'The water cools down and the nursery has new cuttings, small pieces of coral ready to plant.';
    if (dives && r.frags > 0) todo.push(['P', 'Plant now: it is the best moment of the year']);
    if (dives && r.cots) todo.push(['star', 'Remove the starfish']);
  }
  if (!dives && !todo.length) todo.push(['diver', clock.phase === 'autumn' ? 'No dives left. Your team is back in winter' : 'No dives left this year. You can continue']);
  else if (!todo.length) todo.push(['check', 'All done here. You can continue']);
  return { title, what, todo: todo.slice(0, 2) };
}
let cardKey = '';
function updateSeasonCard() {
  const el = $('season'), r = reef;
  const over = clock.phase === 'over' && !!r.level.name && !$('end').open && $('start').hidden;      // the results are closed: the card is the way back to them
  el.classList.toggle('over', over);
  const off = !r || (clock.phase === 'over' && !over) || (typeof tut !== 'undefined' && tut.on && tut.step && !tut.step.card);
  if (el.hidden !== off) el.hidden = off;
  if (off) return;
  $('seasonAuto').parentNode.hidden = over || (typeof tut !== 'undefined' && tut.on);      // the practice always waits, so the box would do nothing there
  const s = over ? { title: '2056', what: 'Thirty years on this reef. Take a last look before you go.', todo: [] } : seasonText(r), html = s.todo.map(([ic, t]) => `<li>${pxIcon(ic, 24)}<span>${t}</span></li>`).join('');
  const key = [s.title, s.what, html, clock.wait].join('|'); if (key === cardKey) return; cardKey = key;
  $('seasonT').textContent = s.title; $('seasonW').textContent = s.what; $('seasonDo').innerHTML = html;
  const go = $('seasonGo'); if (over) { go.disabled = false; go.style.visibility = ''; go.textContent = 'See results ▸'; return; }
  go.disabled = !clock.wait; go.style.visibility = waits() ? '' : 'hidden'; go.textContent = clock.wait ? 'Continue ▸' : 'Time is passing…';
}
$('seasonGo').onclick = () => { if (clock.phase === 'over') { $('end').showModal(); updateSeasonCard(); } else seasonGo(); };
$('end').addEventListener('close', () => { updateSeasonCard(); if ($('season').classList.contains('over')) $('seasonGo').focus({ preventScroll: true }); });      // Escape too
$('seasonAuto').checked = autoRun.get();
$('seasonAuto').onchange = (e) => { autoRun.set(e.target.checked); if (e.target.checked) clock.wait = false; cardKey = ''; e.target.blur(); };
