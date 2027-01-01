// ───────── text ─────────
const NEWS = {
  '1.5': ['Global emissions have been falling for five years. Renewables beat coal almost everywhere.', 'Warming levels off near +1.5 °C. Marine summers are still hard, but no longer getting worse.'],
  '2.0': ['Emissions stall. Countries keep only half their promises.', 'The world stays above +1.5 °C. Scientists talk of a "lost decade".'],
  '2.7': ['Record CO₂ emissions, for the third year in a row.', 'Marine heatwaves are now almost yearly in the tropics. The Great Barrier Reef has its worst decade.'],
};
const KIND = { B: 'branching', M: 'massive', T: 'tolerant' };
const pct = (v) => `${Math.round(v * 100)} %`;
const ha = (v) => `${(v * PLOTS).toFixed(1)} ha`;   // cover is measured against six hectares
function heatText(d) {
  const f = feels(d);
  if (f < 2) return d < 4 ? ['A calm summer.', 'good'] : [`Water at ${fmtC(toC(d))} for weeks, but these corals are used to it.`, 'good'];
  if (f < 4) return [`A warm summer, water at ${fmtC(toC(d))}. The coral holds on.`, ''];
  if (f < 8) return [`Heatwave: water at ${fmtC(toC(d))} for weeks. Sensitive corals bleach.`, 'bad'];
  if (f < 12) return [`Strong heatwave: water at ${fmtC(toC(d))} for weeks. Many branching corals die; the nursery suffers too.`, 'bad'];
  return [`Extreme heatwave: water at ${fmtC(toC(d))} for weeks. Almost every species dies back.`, 'bad'];
}
function soundOf(c) {
  if (c >= 0.35) return 'The reef crackles and pops: it is full of life.';
  if (c >= 0.2) return 'You can hear fish and shrimp.';
  if (c >= 0.08) return 'The sound of the reef has grown faint.';
  return 'Silence. Almost no fish are left.';
}

// ───────── UI ─────────
const $ = (id) => document.getElementById(id);
let reef, actions = [], selected = { t: 'plot', c: 1, r: 1 };
const logEl = $('log');
// The diary: one block per year, newest year on top, events in order inside each block
let block = null, lastTip = '';
function newBlock(label) { block = document.createElement('div'); block.style.display = 'grid'; block.style.gap = '6px'; const h = document.createElement('p'); h.className = 'yr'; h.textContent = label; block.appendChild(h); logEl.prepend(block); }
function clearCaptions() { $('feed').innerHTML = ''; }
function say(text, cls = '', now = false, quiet = false) { if (cls !== 'sum' && !quiet) feed(text, cls); const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls; (block || logEl).appendChild(p); }

// the first game is a practice run in the gentlest world; from the second on, the world is a mystery
const played = { get() { try { return +localStorage.getItem('rk-played') || 0; } catch { return 0; } }, add() { try { localStorage.setItem('rk-played', String(this.get() + 1)); } catch {} }, reset() { try { localStorage.removeItem('rk-played'); localStorage.removeItem('rk-practice'); } catch {} } };
const practised = { get() { try { return localStorage.getItem('rk-practice') === '1'; } catch { return !!this.v; } }, set() { this.v = true; try { localStorage.setItem('rk-practice', '1'); } catch {} } };
$('dbgForget').onclick = () => played.reset();
// A game in progress, one per real reef. Seed, world and the player's actions rebuild it exactly (replay, js/model.js),
// so only those are kept. Written at the start of each year; gone when the game ends or the player starts over.
const saved = {
  key: (id) => `rk-save-${id}`,
  get(id) { try { const s = JSON.parse(localStorage.getItem(this.key(id))); return s && s.v === 1 && s.y > 0 && s.y < YEARS ? s : null; } catch { return null; } },
  put(id, r) { try { localStorage.setItem(this.key(id), JSON.stringify({ v: 1, seed: r.seed, world: r.world, name: r.colony.name, y: r.y, actions: actions.filter((a) => a.y < r.y) })); } catch {} },
  drop(id) { try { localStorage.removeItem(this.key(id)); } catch {} },
};
let playing = null;      // the reef id of the game on screen
const saveReef = () => { if (playing && playing !== PRACTICE && !tut.on && reef && reef.y < YEARS) saved.put(playing, reef); };
let wasPaused = false;
for (const [btn, dlg] of [['openGuide', 'guideDlg'], ['openDiary', 'diaryDlg'], ['hudGuide', 'guideDlg'], ['hudDiary', 'diaryDlg'], ['reefWhere', 'aboutDlg'], ['hudMap', 'leaveDlg']]) {
  $(btn).onclick = () => { wasPaused = clock.paused || clock.wait; if (!wasPaused && reef && clock.phase !== 'over') $('pause').click(); $(dlg).showModal(); };
  $(dlg).addEventListener('close', () => { if (!wasPaused && clock.paused && clock.phase !== 'over') $('pause').click(); });
}
// back to the map in the middle of a game. Nothing is saved, so it asks first; once the game is over there is nothing to lose
function leaveReef() {
  if (tut.on) tutEnd(true);
  clock.phase = 'over'; cancelAnimationFrame(clock.raf); popOpen = false; $('heat').style.opacity = 0;
  $('start').hidden = false; $('game').hidden = true; document.body.classList.remove('playing'); $('leaveDlg').close(); updateSeasonCard();
  $('world').querySelector(':checked').focus({ preventScroll: true });
}
{ const ask = $('hudMap').onclick; $('hudMap').onclick = (e) => {
  if (clock.phase === 'over') return leaveReef();
  $('leaveT').textContent = tut.on ? 'Leave the practice?' : 'Leave this reef?';
  $('leaveP').textContent = tut.on ? 'You can come back to it from the map whenever you want.' : reef.y === 0 ? `You are in year 1 of ${YEARS}. Your reef is saved at the start of every year, from 2028.` : `You are in year ${reef.y + 1} of ${YEARS}. Your reef is saved: next time you continue from the start of ${2027 + reef.y}.`;
  ask(e);
}; }
$('leaveYes').onclick = leaveReef;
for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => b.closest('dialog').close();
$('go').onclick = () => {
  document.body.classList.add('playing'); $('openDiary').hidden = false;
  const forced = $('dbgWorld').value, seedIn = parseInt($('dbgSeed').value, 10);
  const back = chosen !== PRACTICE && saved.get(chosen);      // a game left halfway: it goes on where it was saved
  const world = back ? back.world : forced || (chosen === PRACTICE ? '1.5' : ['1.5', '2.0', '2.7'][Math.floor(Math.random() * 3)]);
  const seed = back ? back.seed : Number.isFinite(seedIn) ? seedIn : Math.floor(Math.random() * 1e6);
  const lv = chosenLevel();
  const name = back ? back.name : lv.name || $('colony').value;
  playing = chosen;
  $('thFill').style.height = '0'; $('thVal').textContent = '—'; $('thTxt').textContent = 'no summer yet'; $('thermo').classList.remove('hot');
  fx.storm = null; fx.parts = []; $('seabed').style.transform = '';
  reef = new Reef(seed, world, name, lv); dressPlace(lv); actions = []; selected = { t: 'plot', c: 1, r: 1 }; logEl.innerHTML = ''; clearCaptions(); lastTip = '';
  if (back) { actions = back.actions.slice(); for (let y = 0; y < back.y; y++) reef.runYear(actions.filter((a) => a.y === y)); reef.volSeen = reef.volunteers; }
  newBlock(`── ${2027 + reef.y} ──`);
  $('start').hidden = true; if ($('end').open) $('end').close(); $('game').hidden = false;
  if (back) { $('thTxt').textContent = `last summer: ${HEAT_SHORT(reef.lastDhw)}`; say(`Welcome back to ${lv.name ? 'the ' : ''}${name}. You continue in ${2027 + reef.y}, year ${reef.y + 1} of ${YEARS}.`, 'news'); }
  else say(`2026. You take over ${lv.name ? 'the ' : ''}${name}, a reef of six plots surrounded by rubble. Click a plot to see what you can do.`, 'news');
  reef.startYear(); render(); startClock();
  seasonTip('winter');
};

function render() {
  const r = reef;
  updateLiveChart();
  $('reefName').textContent = r.colony.name;
  { const w = lookOf(r.level).where; $('reefWhere').hidden = !w; $('reefWhere').innerHTML = w && `<svg viewBox="0 0 6 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="#FF7A59" d="M1 0h4v1h1v3H5v1H4v2H2V5H1V4H0V1h1z"/><path fill="#F2F6E8" d="M2 2h2v1H2z"/></svg><span>${w}</span><i class="q" aria-hidden="true">?</i><span class="sr">. About this reef</span>`; }
  $('years').innerHTML = Array.from({ length: YEARS }, (_, i) => { const h = r.hist[i]; return `<i class="${h ? (feels(h.dhw) >= 8 ? 'y2' : feels(h.dhw) >= 4 ? 'y1' : 'y0') : i === r.y ? 'now' : ''}" title="${2027 + i}${h ? ` · water at ${fmtC(toC(h.dhw))}` : ''}"></i>`; }).join('');
  { const y = Math.min(r.y, YEARS - 1); $('year').textContent = 2027 + y; $('yn').textContent = `year ${y + 1} of ${YEARS}`; }
  $('cov').textContent = ha(r.cover());
  $('apDots').innerHTML = teamHTML(r); $('apDots').setAttribute('aria-label', teamLabel(r)); $('apDots').title = teamLabel(r);
  $('teamNote').textContent = `${r.ap}/${r.apMax}`; $('teamNote').title = teamLabel(r);
  $('frags').textContent = r.frags;
  $('parc').textContent = `· ${r.n} plots`;
  const gi = (n) => (n.length === 1 ? ICON[n] : pxIcon(n, 22));
  $('globalBtns').innerHTML = `<span class="gh">Projects</span>
    ${r.volunteers >= VOL_MAX ? `<div class="gdone">${diverIcon(22)}<span>Volunteers trained · ${VOL_MAX}/${VOL_MAX}</span></div>`
      : `<button data-a="volunteers" class="act" title="Each group of volunteers adds 1 dive every year, from next year">${diverIcon(24)}<span class="t">Train volunteers<small>+1 dive every year · ${r.volunteers}/${VOL_MAX} trained</small></span><span class="cost">2 dives</span></button>`}
    ${r.tolerant ? `<div class="gdone">${gi('T')}<span>Tolerant corals ready</span></div>`
      : `<button data-a="research" class="act" title="Branching corals that take water ~0.5 °C warmer"${r.y < 3 ? ' disabled' : ''}>${gi('T')}<span class="t">Tolerant corals<small>take ~0.5 °C more heat</small></span><span class="cost">${r.y < 3 ? 'from 2030' : '2 dives'}</span></button>`}
    ${r.cots ? `<button data-a="cots" class="act alert">${gi('star')}<span class="t">Remove starfish${clock.phase === 'summer' ? '<small>you can do this in summer</small>' : '<small>they eat coral every year</small>'}</span><span class="cost">1 dive</span></button>` : ''}`;
  $('panel').innerHTML = panelHTML(r);
  placePop(r);
  for (const b of document.querySelectorAll('[data-a]')) {
    const a = { y: r.y, st: clock.step, t: b.dataset.a, k: b.dataset.k };
    if (b.dataset.tc !== undefined) { a.tc = +b.dataset.tc; a.tr = +b.dataset.tr; }
    const probe = Object.assign(Object.create(Reef.prototype), JSON.parse(JSON.stringify(r)));
    b.disabled = !probe.act({ ...a });
    b.onclick = () => doAct(a);
  }
  drawChart();
  drawSeabed();
}
function doAct(a) {
  if (clock.phase === 'over') return;
  const c0 = reef.cover(), ap0 = reef.ap;
  { const done = reef.act(a); if (done) { popOpen = false; popLevel = 'main'; pxDive(a, ap0);      // the menu closes, so the diver can be seen at work
    flashDelta(reef.cover() - c0); if (a.t === 'release' && reef.recruits) reef.recruits[a.p] = (reef.recruits[a.p] || 0) + reef.lastRelease.n / LARVA; actions.push(a); describe(a); render(); } }
}
let deltaT = 0;
function flashDelta(v) {
  if (Math.abs(v) < 0.0002) return;
  const el = $('covDelta'); el.textContent = `${v > 0 ? '+' : ''}${(v * PLOTS).toFixed(2)} ha`; el.classList.add('on');
  clearTimeout(deltaT); deltaT = setTimeout(() => el.classList.remove('on'), 2200);
}
// what the selected thing on the map is, and what you can do with it
// the action menu that pops up over the plot, rubble or nursery you clicked
const ICON = {
  B: '<svg viewBox="0 0 24 24"><path d="M12 21v-8M12 13l-5-5M12 13l5-6M7 8l-2-4M7 8l3-4M17 7l-1-4M17 7l3-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  M: '<svg viewBox="0 0 24 24"><path d="M3 19a9 8 0 0 1 18 0z" fill="currentColor"/><path d="M7 16c2-2 8-2 10 0M9 13c2-1 4-1 6 0" stroke="rgba(0,0,0,.35)" stroke-width="1.4" fill="none"/></svg>',
  T: '<svg viewBox="0 0 24 24"><path d="M12 21v-8M12 13l-5-5M12 13l5-6M7 8l-2-4M7 8l3-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="18.5" cy="5" r="2.6" fill="#FFB067"/></svg>',
  A: '<svg viewBox="0 0 24 24"><path d="M6 20c0-5 3-6 2-12M11 20c0-6-2-8 0-14M16 20c0-4 2-6 1-10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M3 4l18 16" stroke="#FF8A6A" stroke-width="2.4" stroke-linecap="round"/></svg>',
  S: '<svg viewBox="0 0 24 24"><path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 21 12 17.2 6.5 21 8 13.4 3 9l6.4-.6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  P: '<svg viewBox="0 0 24 24"><path d="M12 19v-7M12 12l-4-4M12 12l4-5M8 8l-1-3M16 7l1-3" fill="none" stroke="#FFB067" stroke-width="2" stroke-linecap="round"/><path d="M4 20h16" stroke="#C9A46A" stroke-width="2.2" stroke-linecap="round"/><path d="M19 3v6M16 6h6" stroke="#9FE3B0" stroke-width="2.2" stroke-linecap="round"/></svg>',
  N: '<svg viewBox="0 0 24 24"><path d="M3 4h18M7 4v13M12 4v13M17 4v13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M19 15v6M16 18h6" stroke="#9FE3B0" stroke-width="2.4" stroke-linecap="round"/></svg>',
};
let popOpen = false, popLevel = 'main';
// each button says what it does and, in words, whether now is a good moment: verdict = [good | warn | no | '', text]
function popBtn(attrs, icon, color, label, cost, [tone, note], title = '') {
  return `<button ${attrs} style="--ic:${color}"${title ? ` title="${title}"` : ''}>
    <span class="ico">${icon}</span><span class="lbl">${label}</span><span class="cost">${cost} dive${cost > 1 ? 's' : ''}</span><span class="why${tone ? ` v-${tone}` : ''}">${note}</span></button>`;
}
function plantVerdict(r, i) {
  if (clock.phase === 'summer') return ['no', 'Not in summer: the water is too hot'];
  if (r.ap < 1) return ['no', 'No dives left this year'];
  if (r.frags <= 0) return ['no', 'No cuttings left. More in autumn'];
  if (r.bare(i) <= 0.001) return ['no', 'No free rock here'];
  if (r.plantFragile()) return ['warn', '<b>Risky now:</b> summer heat kills new coral'];
  return ['good', '<b>Good now:</b> it takes root before summer'];
}
function algaeVerdict(r, i) {
  if (r.c.A[i] <= 0.001) return ['no', 'No algae here'];
  if (clock.phase === 'summer') return ['no', 'Not in summer: the water is too hot'];
  if (r.ap < 1) return ['no', 'No dives left this year'];
  if (r.cleanHelpsSpawn()) return ['good', `<b>Good now:</b> baby corals ${clock.phase === 'winter' ? 'arrive in spring' : 'need clean rock'}`];
  return ['', '<b>Helps a bit:</b> best before the full moon'];
}
function popHTML(r) {
  const sel = selected;
  if (sel.t === 'nursery') return r.nursery >= 12 ? '' : popBtn('data-a="nursery"', ICON.N, '#D9E4EC', 'Add a nursery tree', 2, ['', '+2 cuttings every autumn']);
  const i = r.plotAt(sel.c, sel.r), t = `data-tc="${sel.c}" data-tr="${sel.r}"`;
  if (i < 0) return r.expandOpen && r.canStabilize(sel.c, sel.r) ? popBtn(`data-a="stabilize" ${t}`, ICON.S, '#73E9FB', 'Build a new plot', STAB_COST, ['', 'Steel frames hold the loose rock']) : '';
  const css = getComputedStyle(document.documentElement), c = (n) => css.getPropertyValue(n).trim();
  // two main actions; Plant opens the three kinds of coral
  if (popLevel === 'plant') return `<button id="popBack" class="back" type="button">◂ Back</button>`
    + popBtn(`data-a="plant" data-k="B" ${t}`, ICON.B, c('--coral-branching'), 'Branching', 1, ['', 'Grows fast, dies first in heat'])
    + popBtn(`data-a="plant" data-k="M" ${t}`, ICON.M, c('--coral-massive'), 'Massive', 1, ['', 'Grows slowly, stands the heat'])
    + (r.tolerant ? popBtn(`data-a="plant" data-k="T" ${t}`, ICON.T, c('--coral-tolerant'), 'Tolerant', 1, ['', 'Grows fast, stands ~0.5 °C more'])
      : `<button class="locked" disabled style="--ic:${c('--coral-tolerant')}"><span class="ico">${ICON.T}</span><span class="lbl">Tolerant</span><span></span><span class="why v-no">Unlock it in Projects, from 2030</span></button>`);
  const pv = plantVerdict(r, i);
  return popBtn(`id="popPlant" type="button"${pv[0] === 'no' ? ' disabled' : ''}`, ICON.P, '#FFB067', `Plant coral ▸${r.frags ? ` <small>${r.frags} cutting${r.frags > 1 ? 's' : ''}</small>` : ''}`, 1, pv)
    + popBtn(`data-a="algae" ${t}`, ICON.A, c('--algae'), 'Clear algae', 1, algaeVerdict(r, i));
}
function placePop(r) {
  const el = $('pop'); const html = popOpen ? popHTML(r) : '';
  if (!html) { el.hidden = true; el.innerHTML = ''; return; }
  let px, py;
  if (selected.t === 'nursery') { [px, py] = nursPos(); py += 74; el.classList.add('below'); }
  else { const raised = r.plotAt(selected.c, selected.r) >= 0; [px, py] = tileXY(selected.c, selected.r, raised); py -= ISO.hh + (raised ? 34 : 4); el.classList.remove('below'); }
  el.style.left = `${(px / 1200) * 100}%`; el.style.top = `${(py / 660) * 100}%`;
  el.innerHTML = html; el.hidden = false;
  if (!el.classList.contains('below')) {   // no room above: open under the plot
    const box = el.offsetParent.getBoundingClientRect(), top = el.getBoundingClientRect().top;
    if (top < Math.max(box.top, 0) + 4) { el.classList.add('below'); const [, y] = tileXY(selected.c, selected.r, reef.plotAt(selected.c, selected.r) >= 0); el.style.top = `${((y + ISO.hh) / 660) * 100}%`; }
  }
  if ($('popPlant')) $('popPlant').onclick = () => { popLevel = 'plant'; render(); };
  if ($('popBack')) $('popBack').onclick = () => { popLevel = 'main'; render(); };
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && popOpen) { popOpen = false; render(); } });
// one entry per kind of coral on the plot, in the colours of the bar above it; a bare plot shows 0 % coral
const CORAL_COL = { B: '--coral-branching', M: '--coral-massive', T: '--coral-tolerant' };
function coralKey(r, i) {
  const on = 'BMT'.split('').filter((k) => Math.round(r.c[k][i] * 100) >= 1);
  return on.length ? on.map((k) => `<span><i style="background:var(${CORAL_COL[k]})"></i>${Math.round(r.c[k][i] * 100)}% ${KIND[k]}</span>`).join('')
    : '<span><i style="background:var(--coral-branching)"></i>0% coral</span>';
}
function panelHTML(r) {
  const sel = selected;
  if (sel.t === 'nursery') return `<h3>Nursery</h3>
    <p class="small">Small pieces of coral grow here until you plant them. New ones every autumn.</p>
    <p class="num">${r.frags} cuttings ready · +${r.nurseryHit ? Math.floor(r.nursery / 2) : r.nursery} every autumn${r.nurseryHit ? ' (heat-damaged)' : ''}</p>
`;
  const i = r.plotAt(sel.c, sel.r), off = depthOff(sel.c, sel.r), [dc, dt] = depthChip(off);
  if (i < 0) {
    const touching = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => r.plotAt(sel.c + a, sel.r + b) >= 0);
    const why = !r.expandOpen ? `You can stabilize it once your reef has ${ha(EXPAND_AT)} of live coral (now ${ha(r.cover())}).`
      : !touching ? 'It has to touch one of your plots.' : '';
    return `<h3>Rubble</h3>
      <p class="small">Broken coral that shifts with the waves and buries baby corals.</p>
      <span class="chips">${(([ic, v]) => `<i class="chip tagi ${dc}" title="${dt}" aria-label="${dt}">${pxIcon(ic, 20)}${v ? `<b>${v}</b>` : ''}</i>`)(chipIcon(dt))}</span>
      ${why ? `<p class="lock">${why}</p>` : ''}`;
  }
  const seg = (k, col) => `<span style="width:${(r.c[k][i] / K) * 100}%;background:var(${col})"></span>`;
  return `<h3>Plot ${i + 1}</h3>
    <div class="stack">${seg('B', '--coral-branching')}${seg('M', '--coral-massive')}${seg('T', '--coral-tolerant')}${seg('A', '--algae')}</div>
    <span class="pstat num">${coralKey(r, i)}<span><i style="background:var(--algae)"></i>${Math.round(r.c.A[i] * 100)}% algae</span><span><i class="free"></i>${Math.round(r.bare(i) * 100)}% free</span></span>
    <span class="chips">${plotChips(r, i)}</span>`;
}
const pp = (v) => `${(v * PLOTS).toFixed(2)} ha`;
function yearSummary(L) {
  const plus = [], minus = [];
  if (L.planted > 0.001) plus.push(`+${pp(L.planted)} planted`);
  if (L.spawn > 0.001) plus.push(`+${pp(L.spawn)} baby corals`);
  if (L.released > 0.001) plus.push(`+${pp(L.released)} baby corals you placed`);
  if (L.growth > 0.001) plus.push(`+${pp(L.growth)} growth`);
  if (L.heat > 0.001) {
    const by = [['B', 'branching'], ['M', 'massive'], ['T', 'tolerant']].filter(([k]) => L.heatBy[k] > 0.001).map(([k, n]) => `${n} −${pp(L.heatBy[k])}`).join(', ');
    minus.push(`−${pp(L.heat)} heat (${by})`);
  }
  if (L.cyclone > 0.001) minus.push(`−${pp(L.cyclone)} cyclone`);
  if (L.freshLost > 0.001) minus.push(`−${pp(L.freshLost)} planted in spring`);
  if (L.cots > 0.001) minus.push(`−${pp(L.cots)} starfish`);
  const sum = `The year in live coral: ${[...plus, ...minus].join(' · ') || 'no change'}. Live coral ${ha(L.start)} → ${ha(L.end)}.`;
  // one tip: the thing that mattered most this year
  const rateB = L.hadB > 0 ? L.heatBy.B / L.hadB : 0, rateM = L.hadM > 0 ? L.heatBy.M / L.hadM : 0;
  let tip = '';
  const best = L.spawnBy ? L.spawnBy.indexOf(Math.max(...L.spawnBy)) : -1;
  if (L.freshLost > 0.004) tip = 'Hint: what you planted in spring died more. In autumn and winter a cutting has months to take root before the heat.';
  else if (L.cleaned && L.cleaned.length && L.spawn > 0.004 && L.cleaned.includes(best)) tip = `Hint: most baby corals landed on plot ${best + 1}, which you cleared before the full moon.`;
  else if (L.spawn > 0.002 && L.algaePlots && L.algaePlots.length >= 3 && !(L.cleaned || []).length) tip = 'Hint: baby corals don’t grow on algae. Clear them in winter or spring, before the full moon, and many more will stay.';
  else   if (L.heat > 0.01 && rateB > rateM + 0.15 && L.hadM > 0.005) tip = `Hint: the heat killed ${Math.round(rateB * 100)} % of your branching corals and only ${Math.round(rateM * 100)} % of your massive ones. Massive corals hold up better.`;
  else if (L.heat > 0.01 && L.hadM <= 0.005) tip = 'Hint: you have almost no massive corals, which take much more heat than branching ones.';
  else if (L.cotsActive) tip = 'Hint: the starfish will keep eating coral every year until you remove them.';
  else if (L.brake > 0.004) tip = `Hint: algae (${pct(L.algae)} of the reef) cost the coral ${pp(L.brake)} of growth. Clearing them helps.`;
  else if (L.dhw < 4 && L.growth > 0.01) tip = 'Hint: a year without strong heat. That’s when fast-growing branching corals add the most.';
  else if (L.fragsLeft >= 10) tip = `Hint: ${L.fragsLeft} cuttings are still waiting in the nursery.`;
  return [sum, tip];
}
// each tag as a pixel icon; the full sentence stays in the tooltip and for screen readers
function chipIcon(t) {
  const deg = (t.match(/([\d.]+) °C (cooler|warmer)/) || []), v = deg[1] ? `${deg[2] === 'cooler' ? '−' : '+'}${deg[1]}°` : '';
  if (/cooler/.test(t) && /deep/.test(t)) return ['deep', v];
  if (/warmer/.test(t)) return ['shallow', v];
  if (t === 'mid-depth') return ['mid', ''];
  if (/^current/.test(t)) return ['wave', ''];
  if (/^exposed/.test(t)) return ['storm', ''];
  if (/^sheltered/.test(t)) return ['shield', ''];
  if (/^algae/.test(t)) return ['A', ''];
  if (/branching/.test(t)) return ['warn', ''];
  if (/^mixed/.test(t)) return ['mix', ''];
  if (/^room/.test(t)) return ['plus', ''];
  if (t === 'full') return ['check', ''];
  return ['empty', ''];
}
function plotChips(r, i) {
  const out = [depthChip(r.off(i)), ...terrainChips(r, i)], coral = r.coral(i);
  if (r.c.A[i] > 0.15) out.push(['bad', 'algae smothering the coral: clear them']);
  else if (r.c.A[i] > 0.08 && r.cleanHelpsSpawn()) out.push(['bad', 'algae: baby corals won’t grow here']);
  if (coral > 0.03 && r.c.B[i] / coral > 0.7) out.push(['warn', 'almost only branching: fragile in heat']);
  if (coral > 0.05 && r.c.M[i] / coral > 0.35 && r.c.B[i] / coral > 0.25) out.push(['good', 'mixed species']);
  if (r.bare(i) > 0.15) out.push(['', 'room to plant']);
  if (r.bare(i) < 0.01 && r.c.A[i] < 0.01) out.push(['good', 'full']);
  if (coral < 0.03) out.push(['bad', 'almost no coral']);
  return out.filter(([, t]) => t !== 'mid-depth').map(([c, t]) => { const [ic, val] = chipIcon(t); return `<i class="chip tagi ${c}" title="${t}" aria-label="${t}">${pxIcon(ic, 20)}${val ? `<b>${val}</b>` : ''}</i>`; }).join('');
}
function describe(a) {
  { const m = { plant: 'plant', algae: 'algae', release: 'place', stabilize: 'good', nursery: 'good', volunteers: 'good', research: 'good', cots: 'good' }[a.t]; if (m) sfx(m, a.t === 'release' ? 0.15 : a.t === 'plant' || a.t === 'algae' ? 1.1 : 0.2); }      // planting and clearing wait for the diver
  if (a.t === 'stabilize') { say(`You stabilize the rubble with steel frames. Plot ${reef.n} is born: ${depthName(reef.off(reef.n - 1))}. You can plant on it now, and baby corals will land there in spring.`, 'good', true); }
  if (a.t === 'plant') { flyFragments(a.p); say(`You plant ${PLANT_N} ${KIND[a.k]} cuttings on plot ${a.p + 1}.${reef.plantFragile() ? ' Careful: they reach summer freshly planted and fragile.' : ''}`, reef.plantFragile() ? 'bad' : '', true); }
  if (a.t === 'algae') { const [x, y] = plotXY(a.p); fx.parts = fx.parts.filter((q) => q.on !== a.p); fx.parts.push({ txt: reef.cleanHelpsSpawn() ? 'clean rock' : 'more room', color: '#9FE3B0', x, y: y + 4, on: a.p, delay: 2700, age: 0, life: 3200, small: true, still: true, real: true }); }
  if (a.t === 'algae') say(`You clear algae on plot ${a.p + 1}.${reef.cleanHelpsSpawn() ? ' Clean rock: more baby corals will grow here in spring.' : ''}`, reef.cleanHelpsSpawn() ? 'good' : '', true);
  if (a.t === 'nursery') say(`You add a tree to the nursery. From this autumn it gives ${reef.nursery} cuttings (was ${reef.nursery - 2}).`, "good", true);
  if (a.t === 'volunteers') say(`You train a group of volunteers. From next year you’ll have ${AP + reef.volunteers} dives a year.`, "good", true);
  if (a.t === 'research') say('You get heat-tolerant coral cuttings from a reef with variable waters.', "good", true);
  if (a.t === 'deepen') say('You lower the nursery into deeper, cooler water for the summer.', 'good', true);
  if (a.t === 'collect') say('You set the nets. On the full-moon night they will catch baby corals for you to place.', 'good', true);
  if (a.t === 'release') { const R0 = reef.lastRelease; releaseFx(R0.p, R0.n, R0.add); say(`You place ${R0.n} baby corals on plot ${R0.p + 1}. Those that find clean rock will grow.`, 'good', true); }
  if (a.t === 'cots') say('You remove the crown-of-thorns starfish, one by one.', "good", true);
}

