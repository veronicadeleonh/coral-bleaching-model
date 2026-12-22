// ───────── intro: five beats, each with a small pixel scene ─────────
(function intro() {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SEAS = [['WINTER', 'A', 'clean algae'], ['SPRING', 'moon', 'full-moon spawn'], ['SUMMER', 'heat', 'hold on'], ['AUTUMN', 'P', 'plant']];
  const beats = () => {
    const first = played.get() === 0;
    return [
      { k: 'grow', h: 'Look after a reef for 30 years.', s: 'Everything that grows on your plots counts.' },
      { k: 'dives', h: 'Each year you get 5 dives.', s: 'Time runs on its own. You can’t do everything: <b>choose where to help</b>.' },
      { k: 'seasons', h: 'Every season asks for something else.', s: 'Hints on the buttons tell you when an action pays off.' },
      { k: 'heat', h: 'Summers are getting hotter.', s: 'How hot depends on a world you’ll only <b>discover at the end</b>.' },
      first ? { k: 'go', h: 'First, a short practice.', s: 'Three years, step by step, in the mildest climate.' }
            : { k: 'map', h: 'Choose your reef', s: 'Three real places. The climate stays a mystery <b>until the end</b>.' },
    ];
  };
  let B = beats(), i = 0, t0 = 0, typed = 0, raf = 0, previewed = false;
  const cv = $('ican'), x = cv.getContext('2d');
  $('iseasons').innerHTML = SEAS.map(([n, ic, w]) => `<div>${ic.length === 1 ? ICON[ic] : pxIcon(ic, 24)}<b>${n}</b><span>${w}</span></div>`).join('');
  for (const s of $('iseasons').querySelectorAll('svg')) { s.setAttribute('width', 40); s.setAttribute('height', 40); }
  // tiny drawing helpers on the 160×100 stage
  const tile = (cx, cy, hw = 54) => { pxColumn(x, cx, cy, hw, 16, '#7a6a50', '#5c4f3c', '#2a2418'); pxDiamond(x, cx, cy, hw, '#b09a74', '#cbb994', '#7d6c50'); };
  const map = (rows, ox, oy, s = 2) => rows.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch !== '.') { x.fillStyle = PXPAL[ch]; x.fillRect(ox + xx * s, oy + yy * s, s, s); } }));
  const fish = (t, y, c, sp = 0.025, off = 0) => { const fx = ((t * sp + off) % 200) - 20; x.fillStyle = '#06142e'; x.fillRect(fx - 1, y - 1, 8, 4); x.fillStyle = c; x.fillRect(fx, y, 5, 2); x.fillRect(fx + 5, y - 1, 1, 4); };
  const water = (tint = 0) => { const g = x.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, mixHex('#1f5fb8', '#c8452e', tint)); g.addColorStop(1, mixHex('#0b2a5c', '#5a1a20', tint)); x.fillStyle = g; x.fillRect(0, 0, 160, 100);
    x.fillStyle = 'rgba(191,244,255,.07)'; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(20 + k * 45, 0); x.lineTo(32 + k * 45, 0); x.lineTo(k * 45 - 10, 100); x.lineTo(k * 45 - 22, 100); x.fill(); } };
  const SCENES = {
    grow(t) {
      water(); fish(t, 22, '#FFB067'); fish(t, 34, '#73E9FB', 0.018, 90);
      tile(80, 64); const st = Math.min(2, Math.floor((still ? 9e9 : t) / 1100) % 4);
      spr(x, `brain_${st}_1`, 60, 62); spr(x, `branch_${st}_0`, 82, 56); spr(x, `finger_${st}_2`, 101, 66); spr(x, `table_${Math.max(0, st - 1)}_0`, 78, 74);
    },
    dives(t) {
      water(); tile(80, 70, 46); spr(x, 'branch_0_0', 70, 70); spr(x, 'brain_0_1', 92, 74);
      const bob = still ? 0 : Math.round(Math.sin(t / 380) * 2), dy = still ? 0 : Math.min(18, (t % 4000) / 90);
      map(PXI.diver, 68, 8 + dy + bob, 2);
      if (!still && Math.floor(t / 300) % 3 === 0) { x.fillStyle = 'rgba(220,240,255,.7)'; x.fillRect(86, 4 + dy, 2, 2); }
      const n = still ? 5 : Math.min(5, Math.floor((t % 4000) / 550));
      for (let k = 0; k < 5; k++) { x.fillStyle = '#020A1A'; x.fillRect(46 + k * 14, 88, 12, 9); x.fillStyle = k < n ? '#73E9FB' : '#163E74'; x.fillRect(48 + k * 14, 90, 8, 5); }
    },
    heat(t) {
      const lv = still ? 9 : Math.min(12, Math.floor((t % 5200) / 300)), tint = Math.max(0, lv - 5) / 14;
      water(tint); tile(96, 66, 46);
      spr(x, `branch_2_0${lv >= 8 ? '_b' : ''}`, 86, 62); spr(x, `brain_2_1${lv >= 11 ? '_b' : ''}`, 108, 70);
      x.fillStyle = '#020A1A'; x.fillRect(22, 12, 16, 80); x.fillStyle = '#071631'; x.fillRect(25, 15, 10, 74);
      for (let k = 0; k < 12; k++) { if (k < lv) { x.fillStyle = k < 5 ? '#73E9FB' : k < 8 ? '#FFB067' : '#FF7A59'; x.fillRect(26, 83 - k * 6, 8, 5); } }
      x.fillStyle = 'rgba(242,246,232,.5)'; x.fillRect(38, 83 - 7 * 6 + 2, 6, 1);
      if (lv >= 8 && !still && Math.floor(t / 250) % 2) map(PXI.warn, 120, 14, 2);
    },
    go(t) {
      water(); fish(t, 20, '#FFB067'); fish(t, 30, '#73E9FB', 0.02, 70); fish(t, 26, '#FFB067', 0.016, 140);
      tile(80, 62, 60);
      [['brain_2_0', 56, 60], ['branch_2_1', 80, 52], ['finger_2_0', 104, 62], ['table_1_1', 70, 72], ['cauli_1_0', 94, 76], ['branch_1_2', 80, 82]].forEach(([k, a, b]) => spr(x, k, a, b));
    },
  };
  function show(n) {
    i = clip(n, 0, B.length - 1); t0 = performance.now(); typed = still ? 1e9 : 0;
    const b = B[i];
    $('idots').innerHTML = B.map((_, k) => `<i class="${k === i ? 'on' : k < i ? 'done' : ''}"></i>`).join('');
    $('iseasons').hidden = b.k !== 'seasons'; cv.hidden = b.k === 'seasons';
    $('isub').classList.remove('on'); $('isub').innerHTML = b.s;
    const last = i === B.length - 1, map = b.k === 'map';
    $('world').hidden = !map; $('istage').hidden = map; $('start').classList.toggle('picking', map); if (map) { openWorld(); typed = 1e9; }
    $('inext').hidden = last; $('go').hidden = !last; $('iskip').hidden = last; $('iback').hidden = i === 0;
    $('ihead').setAttribute('aria-label', b.h);
    if (last) setTimeout(() => (map ? $('wpins').querySelector(':checked') : $('go')).focus({ preventScroll: true }), 50);
  }
  function next() { const b = B[i]; if (typed < b.h.length) { typed = 1e9; return; } show(i + 1); }
  function frame(now) {
    if ($('start').hidden) { raf = 0; return; }
    const t = now - t0, b = B[i];
    if (typed < b.h.length) typed = Math.floor(t / 38);
    const shown = b.h.slice(0, typed), done = typed >= b.h.length;
    if ($('ihead').dataset.t !== shown + done) { $('ihead').dataset.t = shown + done; $('ihead').textContent = shown; if (!done) $('ihead').insertAdjacentHTML('beforeend', '<span class="cur"></span>'); }
    if (done && !$('isub').classList.contains('on')) $('isub').classList.add('on');
    if (b.k === 'seasons') { const on = still ? -1 : Math.floor(t / 1100) % 4; $('iseasons').querySelectorAll('div').forEach((d, k) => d.classList.toggle('on', still || k === on)); }
    else if (b.k === 'map') { if (ATL.complete && !previewed) { previewed = true; drawPreview(chosen); } }
    else if (ATL.complete) { x.clearRect(0, 0, 160, 100); SCENES[b.k](t); }
    raf = requestAnimationFrame(frame);
  }
  function open() {
    B = beats(); $('colony').value = 'Practice Reef';
    show(played.get() === 0 ? 0 : B.length - 1);
    if (!raf) raf = requestAnimationFrame(frame);
  }
  $('inext').onclick = next; $('iback').onclick = () => show(i - 1); $('iskip').onclick = () => show(B.length - 1);
  document.addEventListener('keydown', (e) => {
    if ($('start').hidden || e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight' || (e.key === 'Enter' && e.target === document.body)) { e.preventDefault(); if (i < B.length - 1) next(); }
    if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); show(i - 1); }
  });
  new MutationObserver(() => { if (!$('start').hidden) open(); }).observe($('start'), { attributes: true, attributeFilter: ['hidden'] });
  open();
})();
