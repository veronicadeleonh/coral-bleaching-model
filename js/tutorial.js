// ───────── practice: a short guided tutorial (three years) before the first real reef ─────────
// Each step points at one thing in the scene. Steps that ask for an action wait for it; time stops meanwhile.
const TUT_SEED = 24, TUT_YEARS = 3;   // seed 24 at +1.5 °C: calm first summer, a warm second one, no cyclone or starfish
const tut = { on: false, i: -1, step: null, raf: 0 };
const tutPlot = (pick) => { let b = 0; for (let i = 1; i < reef.n; i++) if (pick(i) > pick(b)) b = i; return b; };
const mapPt = (X, Y) => { const b = $('seabed').getBoundingClientRect(); return { x: b.left + (X / 1200) * b.width, y: b.top + (Y / 660) * b.height, w: 0, h: 0 }; };
const plotPt = (i) => { const [X, Y] = plotXY(i); const p = mapPt(X - ISO.hw * 0.8, Y - ISO.hh * 1.6), q = mapPt(X + ISO.hw * 0.8, Y + ISO.hh * 0.9); return { x: p.x, y: p.y, w: q.x - p.x, h: q.y - p.y }; };
const reefPt = () => {   // the box around every plot on the map
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < reef.n; i++) { const [X, Y] = plotXY(i); x0 = Math.min(x0, X - ISO.hw); x1 = Math.max(x1, X + ISO.hw); y0 = Math.min(y0, Y - ISO.hh * 1.8); y1 = Math.max(y1, Y + ISO.hh); }
  const p = mapPt(x0, y0), q = mapPt(x1, y1); return { x: p.x, y: p.y, w: q.x - p.x, h: q.y - p.y };
};
const elPt = (sel) => { const el = document.querySelector(sel); if (!el || !el.offsetParent) return null; const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, el }; };

// (the release step waits for the spawning animation to finish)
// when: the moment the step starts · at: what it points to · wait: the action that ends it (none = a Next button)
// can: whether that action is possible now; when it isn't (no dives left), Next lets the player go on
const TUT_STEPS = [
  { when: () => reef.y === 0 && clock.phase === 'winter', at: reefPt,
    h: 'Your reef', s: 'Six plots of coral on a rocky seabed. You look after it like a garden, four seasons a year.' },
  { when: () => true, at: () => elPt('#apDots'),
    h: 'Your dive team', s: 'Each year your team has 5 dives. Every action costs dives.' },
  { when: () => true, wait: (a) => a.t === 'plant', can: () => reef.ap > 0 && reef.frags > 0,
    at: () => !popOpen ? plotPt(tut.plant) : popLevel === 'plant' ? elPt('#pop [data-a="plant"][data-k="B"]') : elPt('#popPlant'),
    go: () => (!popOpen ? 'Click this plot' : popLevel === 'plant' ? 'Now Branching' : 'Now Plant'),
    h: 'Plant coral', s: () => `Click plot ${tut.plant + 1}, then Plant coral ▸ Branching. You plant cuttings: small pieces of coral from the nursery.` },
  { when: () => true, wait: (a) => a.t === 'algae', can: () => reef.ap > 0,
    at: () => popOpen ? elPt('#pop [data-a="algae"]') : plotPt(tut.algae),
    go: () => (popOpen ? 'Now Clear algae' : 'Click this plot'),
    h: 'Clear the algae', s: () => `Algae are the weeds of the reef: where they grow, coral can’t. Click plot ${tut.algae + 1} and clear them.` },
  { when: () => true, at: () => elPt('#seasonGo'), card: true, wait: (a) => a.t === 'continue', can: () => clock.wait,
    go: () => 'Click Continue',
    h: 'Time waits for you', s: 'Every season stops here and tells you what is happening and what is worth doing. Continue when you are ready.' },
  { when: () => reef.y === 0 && clock.phase === 'spring' && !reef.spawned, at: () => elPt('#lwBtn'), wait: (a) => a.t === 'collect', can: () => !$('lwBtn').disabled,
    go: () => 'Click Catch',
    h: 'Spring: baby corals', s: 'At the full moon corals release their babies, like seeds in the water. Set nets now to catch some (2 dives).' },
  { when: () => reef.y === 0 && reef.spawned && reef.larvae > 0 && clock.t >= YEAR_MS * MOON + 5000, at: () => (armed ? reefPt() : elPt('#lwRel')), wait: (a) => a.t === 'release', can: () => reef.ap > 0,
    go: () => (armed ? 'Pick a plot' : 'Click Place'),
    h: 'Place your baby corals', s: 'Your nets caught some. Press Place, then click the plot you cleared: they only grow on clean rock.' },
  { when: () => reef.y === 0 && clock.phase === 'summer', at: () => elPt('#thermo'),
    h: 'Summer: the heat', s: 'Above 29 °C corals turn white; hotter, many die. You can’t stop the heat, only prepare the reef.' },
  { when: () => reef.y === 0 && clock.phase === 'autumn', at: () => { const p = mapPt(NURS.cx - 120, NURS.top - 20), q = mapPt(NURS.cx + 120, NURS.top + NURS.len + 10); return { x: p.x, y: p.y, w: q.x - p.x, h: q.y - p.y }; },
    h: 'Autumn: new cuttings', s: 'The nursery gives you cuttings every autumn. Cool water ahead: the best time to plant.' },
  { when: () => reef.y === 1 && clock.phase === 'winter', at: () => elPt('#globalBtns [data-a="volunteers"]'), wait: (a) => a.t === 'volunteers', can: () => reef.ap >= 2,
    go: () => 'Click to train them',
    h: 'More hands', s: 'Train volunteers: +1 dive every year, starting next year (2 dives).' },
  { when: () => reef.y === 1 && clock.phase === 'spring' && reef.alert && !reef.deep, at: () => elPt('#nwBtn'), wait: (a) => a.t === 'deepen', can: () => reef.ap > 0,
    go: () => 'Click to lower it',
    h: 'Heat warning', s: 'NOAA warns of a hot summer. Lower the nursery into deep water to protect it (1 dive).' },
  { when: () => true, at: reefPt,
    h: 'Your turn', s: 'Play on your own until the end of 2029. Click any plot to see what you can do.' },
];

function tutHold(on) {
  clock.paused = on;
  for (const id of ['pause', 'speed', 'endWinter']) $(id).disabled = on;
}
function tutShow(step) {
  tut.step = step; tutHold(true);
  const box = $('coach'), s = typeof step.s === 'function' ? step.s() : step.s;
  box.querySelector('h3').textContent = step.h; box.querySelector('p').textContent = s;
  $('coachNext').hidden = !!step.wait; $('coachN').textContent = `${tut.i + 1} / ${TUT_STEPS.length}`; box.classList.toggle('act', !!step.wait);
  box.hidden = false; $('coachRing').hidden = false; tutPos();
  if (!step.wait) $('coachNext').focus({ preventScroll: true });
}
function tutDone() {   // the current step is done: hide it, let time run, and look for the next one right away
  if (popOpen) { popOpen = false; render(); }
  tut.step = null; $('coach').hidden = true; $('coachRing').hidden = true; $('coachHere').hidden = true; document.querySelectorAll('.tut-hi').forEach((e) => e.classList.remove('tut-hi')); tutHold(false); tutCheck();
}
function tutCheck() {
  if (!tut.on || tut.step || clock.phase === 'over') return;
  const next = TUT_STEPS[tut.i + 1];
  if (next && next.when()) { tut.i += 1; tutShow(next); }
}
function tutPlace() {   // follows its target every frame (the map scales with the window, the popover moves)
  if (!tut.on) return;
  tut.raf = requestAnimationFrame(tutPlace);
  tutCheck(); tutPos();
}
function tutPos() {
  if (!tut.step) return;
  const t = tut.step.at() || reefPt(), ring = $('coachRing'), box = $('coach'), pad = 6;
  const blocked = !!tut.step.wait && tut.step.can && !tut.step.can();
  $('coachNext').hidden = !!tut.step.wait && !blocked; $('coachNote').hidden = !blocked;
  const here = $('coachHere'), go = tut.step.wait && !blocked; here.hidden = !go; ring.classList.toggle('spot', !!go); $('coachDo').hidden = !go;
  box.hidden = !!tut.step.wait && !blocked && (popOpen || armed);     // out of the way while the player is choosing in the popover or placing larvae
  const hi = tut.step.wait && !blocked && t.el; document.querySelectorAll('.tut-hi').forEach((e) => { if (e !== hi) e.classList.remove('tut-hi'); }); if (hi) hi.classList.add('tut-hi');
  Object.assign(ring.style, { left: `${t.x - pad}px`, top: `${t.y - pad}px`, width: `${t.w + pad * 2}px`, height: `${t.h + pad * 2}px` });
  ring.classList.toggle('dot', !t.w);
  if (go) {   // a tag that says what to click, stuck to the target
    const txt = tut.step.go(); if (here.dataset.t !== txt) { here.dataset.t = txt; here.firstElementChild.textContent = txt; }
    const under = t.y < 70; here.classList.toggle('under', under);
    Object.assign(here.style, { left: `${clip(t.x + t.w / 2, 90, innerWidth - 90)}px`, top: `${under ? t.y + t.h + pad + 6 : t.y - pad - 6}px` });
  }
  const bw = box.offsetWidth, bh = box.offsetHeight, below = t.y + t.h + pad + 14 + bh < innerHeight;
  const x = clip(t.x + t.w / 2 - bw / 2, 12, innerWidth - bw - 12), y = below ? t.y + t.h + pad + 14 : t.y - pad - 14 - bh - (go ? 52 : 0);   // above the target there is also the tag
  Object.assign(box.style, { left: `${x}px`, top: `${clip(y, 12, innerHeight - bh - 12)}px` });
  box.classList.toggle('up', !below);
  box.style.setProperty('--ax', `${clip(t.x + t.w / 2 - x, 18, bw - 18)}px`);
}
function tutStart() {
  tut.on = true; tut.i = -1; tut.step = null;
  // a plot with room to plant, another with algae to clear
  tut.plant = tutPlot((i) => reef.bare(i));
  tut.algae = tutPlot((i) => (i === tut.plant ? -1 : reef.c.A[i] + reef.coral(i) * 0.01));
  reef.c.A[tut.algae] = Math.max(reef.c.A[tut.algae], 0.22);
  clock.wait = true; document.body.classList.add('tutorial'); render();
  tutPlace();
}
function tutEnd(skipped) {
  tut.on = false; cancelAnimationFrame(tut.raf); tut.step = null;
  $('coach').hidden = true; $('coachRing').hidden = true; $('coachHere').hidden = true; tutHold(true); clock.phase = 'over'; cancelAnimationFrame(clock.raf);
  document.body.classList.remove('tutorial');
  played.add(); chosen = Object.keys(LEVELS)[0];      // the map opens on the first real reef
  if (skipped) return $('tutGo').click();
  practised.set(); $('tutEnd').showModal(); $('tutGo').focus();
}

(function tutorial() {
  // the coach: a retro panel with an arrow, and a ring around what it points to
  document.body.insertAdjacentHTML('beforeend', `
    <div id="coachRing" hidden aria-hidden="true"></div>
    <div id="coachHere" hidden aria-hidden="true"><span></span></div>
    <div id="coach" role="dialog" aria-live="polite" aria-label="Practice" hidden>
      <small id="coachN"></small><h3></h3><p></p><p id="coachNote" hidden>No dives left for this now. It will be there next year.</p>
      <p id="coachDo" hidden>Your move. Time waits for you.</p>
      <div class="cbtns"><button id="coachSkip" type="button">Skip practice</button><button id="coachNext" class="primary" type="button">Next</button></div>
    </div>
    <dialog id="tutEnd" class="dlg tutend">
      <small>Practice · done</small>
      <h1>Ready for a real reef</h1>
      <p>You planted, cleared algae, placed baby corals and protected the nursery. Now choose a real one on the map and look after it for 30 years.</p>
      <button id="tutGo" class="primary" type="button">Back to the map</button>
    </dialog>`);
  $('coachNext').onclick = () => tutDone();
  $('coachSkip').onclick = () => tutEnd(true);
  $('tutGo').onclick = () => { $('tutEnd').close(); $('game').hidden = true; document.body.classList.remove('playing'); $('start').hidden = false; };

  // the first game is the practice: a fixed seed in the mildest world
  const go = $('go').onclick;
  $('go').onclick = () => {
    const practice = chosen === PRACTICE;
    if (practice) $('dbgSeed').value = String(TUT_SEED);
    go();
    if (practice) { $('dbgSeed').value = ''; tutStart(); }
    else if (tut.on) { tut.on = false; document.body.classList.remove('tutorial'); }
  };
  // actions end the step that waits for them
  const act = doAct;
  doAct = (a) => { const n = actions.length; act(a); if (tut.on && tut.step && tut.step.wait && actions.length > n && tut.step.wait(a)) tutDone(); };
  // so does Continue
  const next = seasonGo;
  seasonGo = () => { const held = clock.wait; next(); if (held && tut.on && tut.step && tut.step.wait && tut.step.wait({ t: 'continue' })) tutDone(); };
  // the HUD counts the practice's three years
  const draw = render;
  render = () => { draw(); if (tut.on) $('yn').textContent = `practice · year ${reef.y + 1} of ${TUT_YEARS}`; };
  // the practice ends after three years
  const season = enterSeason;
  enterSeason = (name) => {
    if (tut.on && name === 'end' && reef.y + 1 >= TUT_YEARS) { reef.endYear(); return tutEnd(); }
    season(name);
    if (tut.on && reef.y === 1 && name === 'end') reef.alert = true;   // year two always brings the heat warning
  };
})();
