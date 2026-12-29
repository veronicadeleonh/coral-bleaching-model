// ───────── the way in: the cover, then the world map ─────────
// Every visit opens on the cover. After a game or the practice, the player lands back on the map.
(function wayIn() {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = $('cvScene'), x = cv.getContext('2d'), L = BASE_LOOK;
  let W = 0, H = 0, bg = null, reefRow = [], raf = 0, last = 0;

  // one long reef: alive on the left, bleached on the right. It is the whole game in a picture
  const KINDS = ['branch', 'brain', 'table', 'cauli', 'finger', 'branch', 'cauli', 'brain'], VARS = { branch: 3, brain: 3, finger: 3, table: 2, cauli: 2 };
  const floorY = (px) => H * 0.8 + Math.sin(px / 61) * 5 + Math.sin(px / 23 + 1) * 2;
  const health = (px) => 1 - clip((px / W - 0.5) / 0.38, 0, 1);      // 1 alive, 0 bleached
  function build() {
    const s = Math.max(2, Math.round(Math.max(innerWidth / 480, innerHeight / 300)));      // whole pixels only
    W = Math.ceil(innerWidth / s); H = Math.ceil(innerHeight / s); cv.width = W; cv.height = H; cv.style.width = `${W * s}px`; cv.style.height = `${H * s}px`;
    bg = document.createElement('canvas'); bg.width = W; bg.height = H; const g = bg.getContext('2d');
    // water in dithered bands, a little warmer and paler over the bleached side
    const cols = ['#2C6FD6', '#2562C2', '#1E54AC', '#184797', '#133A80', '#0F2F6A'];
    for (let y = 0; y < H; y++) for (let c = 0; c < W; c += 1) { const v = (y / H) * (cols.length - 1), k = Math.floor(v), up = v - k > [0.2, 0.7, 0.45, 0.95][((y & 1) << 1) | (c & 1)]; g.fillStyle = cols[Math.min(cols.length - 1, k + (up ? 1 : 0))]; g.fillRect(c, y, 1, 1); }
    g.fillStyle = 'rgba(191,244,255,.07)'; for (let k = 0; k < 6; k++) { const a = W * (0.02 + k * 0.19), w = 14 + (k % 3) * 12; g.beginPath(); g.moveTo(a, 0); g.lineTo(a + w, 0); g.lineTo(a + w - H * 0.35, H); g.lineTo(a - H * 0.35, H); g.fill(); }
    // two far ridges
    for (const [base, amp, col, sd] of [[0.62, 15, '#174488', 3], [0.71, 12, '#12376F', 9]]) for (let c = 0; c < W; c++) { const y = Math.round(H * base + Math.sin(c / 37 + sd) * amp * 0.6 + Math.sin(c / 13 + sd) * 3 + Math.floor(rnd(sd, 1, c >> 2) * 4)); g.fillStyle = col; g.fillRect(c, y, 1, H - y); }
    // the sand
    for (let c = 0; c < W; c++) { const y = Math.round(floorY(c)) - 3; g.fillStyle = '#8d7a5f'; g.fillRect(c, y, 1, H - y); g.fillStyle = '#C2AD84'; g.fillRect(c, y, 1, 2); for (let k = 0; k < 5; k++) if (rnd(4, k, c) > 0.8) { g.fillStyle = k % 2 ? '#A08C6C' : '#75644D'; g.fillRect(c, y + 4 + Math.floor(rnd(5, k, c) * (H - y)), 2, 1); } }
    reefRow = [];
    for (let row = 0; row < 3; row++) for (let c = -6 + row * 9; c < W + 16; c += 21 + Math.floor(rnd(1, row, c + 50) * 9)) {
      const k = KINDS[Math.floor(rnd(2, row, c + 50) * KINDS.length)], dead = rnd(6, row, c + 50) > health(c) * 1.1 - 0.05;
      if (dead && rnd(7, row, c + 50) > 0.8) continue;      // gaps open where coral has died
      reefRow.push([`${k}_${dead && rnd(8, row, c) > 0.6 ? 1 : 2}_${Math.floor(rnd(3, row, c + 50) * VARS[k])}${dead ? '_b' : ''}`, c, Math.round(floorY(c)) + 2 + row * 13]);
    }
    for (const [key, cx, cy] of reefRow) spr(g, key, cx, cy);
  }
  const FISHES = Array.from({ length: 16 }, (_, i) => ({ k: ['small', 'small', 'tang', 'clown'][i % 4], c: ['#FFB067', '#73E9FB', '#4C7BFF', '#FF8A3C'][i % 4], off: rnd(11, 1, i), y: 0.5 + rnd(11, 2, i) * 0.26, sp: 0.004 + rnd(11, 3, i) * 0.006 }));
  function draw(t) {
    x.drawImage(bg, 0, 0);
    // life stays on the living side: fish cross it and leave on the left
    const span = W * 0.62;
    for (const f of FISHES) { const px = span - ((f.off * span + t * f.sp) % (span + 20)); FISH[f.k](x, Math.round(px), Math.round(H * f.y + Math.sin(t / 900 + f.off * 9) * 2), f.c); }
    const tu = placeSprite('turtle'); x.drawImage(tu, Math.round(((t * 0.005 + W * 0.55) % (W * 0.85)) - 34), Math.round(H * 0.46 + Math.sin(t / 1400) * 3));
    x.fillStyle = 'rgba(220,240,255,.45)'; for (let k = 0; k < 9; k++) { const p = (rnd(12, k) + t / (9000 + k * 700)) % 1, s = k % 3 ? 1 : 2; x.fillRect(Math.round(W * rnd(13, k) * 0.6 + Math.sin(p * 12) * 2), Math.round(H * 0.8 * (1 - p)), s, s); }
  }
  function frame(now) {
    if ($('cover').hidden || $('start').hidden) { raf = 0; return; }
    if (ATL.complete && ATL.naturalWidth) { if (!bg) build(); if (now - last > 40) { last = now; draw(still ? 0 : now); } if (still) { raf = 0; return; } }
    raf = requestAnimationFrame(frame);
  }
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('resize', () => { bg = null; run(); });

  function showCover() { $('helloDlg').close(); $('cover').hidden = false; $('mapView').hidden = true; $('start').classList.remove('picking'); run(); }
  function showMap() { $('cover').hidden = true; $('mapView').hidden = false; $('start').classList.add('picking'); openWorld(); $('world').querySelector(':checked').focus({ preventScroll: true }); }

  // hello: a diver says why you are here. Once, over the map, before the first game (?hello in the address shows it again)
  const hello = { seen: played.get() > 0 }; try { hello.seen ||= localStorage.getItem('rk-hello') === '1'; } catch {}
  if (new URLSearchParams(location.search).has('hello')) hello.seen = false;
  function drawHello(t) {
    const c = $('helloCv'), g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    const waving = t && t % 4200 < 1800, y = 6 + Math.round(Math.sin(t / 800) * 2);
    g.drawImage(diverFront(waving && Math.floor(t / 300) % 2 ? 1 : 0, t % 3400 > 3260 ? 1 : 0, Math.floor(t / 520) % 2), 2, y);
    if (t) for (let k = 0; k < 4; k++) { const p = (t / 3000 + k / 4) % 1, s = k % 2 ? 1 : 2; g.fillStyle = `rgba(220,240,255,${0.8 * (1 - p)})`; g.fillRect(Math.round(8 + Math.sin(p * 9 + k) * 3), Math.round(34 - p * 32), s, s); }
  }
  function sayHello() {
    if (hello.seen || small.matches) return; hello.seen = true; try { localStorage.setItem('rk-hello', '1'); } catch {}
    $('helloDlg').show(); $('helloGo').focus({ preventScroll: true });
    let t0 = -99; const loop = (t) => { if (!$('helloDlg').open) return; if (t - t0 > 60) { t0 = t; drawHello(still ? 0 : t); } if (!still || !ATL.complete) requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  }
  // point at the one button that starts: after the welcome, and when the reef already chosen is pressed again
  let nudged = 0;
  function nudge() { const b = $('go'); b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); b.focus({ preventScroll: true }); clearTimeout(nudged); nudged = setTimeout(() => b.classList.remove('nudge'), 1500); }
  $('world').addEventListener('click', (e) => { if (e.target.name === 'reef' && e.target.value === chosen) nudge(); });
  $('helloGo').onclick = () => { $('helloDlg').close(); nudge(); };
  $('helloDlg').addEventListener('close', () => { if (!$('mapView').hidden && document.activeElement !== $('go')) $('world').querySelector(':checked').focus({ preventScroll: true }); });
  // the map stays in use while she talks: picking a reef, diving in, going back or Escape end the talk
  $('world').addEventListener('change', () => $('helloDlg').close()); $('go').addEventListener('click', () => $('helloDlg').close());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('helloDlg').open) $('helloDlg').close(); });

  // the game needs room: on a phone or a small window the cover says so, and only the map can be visited
  const small = matchMedia('(max-width: 959px), (max-height: 539px)'), fit = () => document.body.classList.toggle('small', small.matches); fit(); small.addEventListener('change', fit);
  const touch = matchMedia('(pointer: coarse)').matches; if (touch) $('soundTip').textContent = 'Tap for sound';
  if (touch && navigator.share) $('sendLink').textContent = 'Send me the link';
  if (touch) { const [lo, hi] = [screen.width, screen.height].sort((a, b) => a - b); $('smallWhy').textContent = lo >= 540 && hi >= 960 ? 'Turn it sideways to play, or open it on a computer.' : 'Open it on a computer to play.'; }
  $('sendLink').onclick = async () => {
    const url = location.origin + location.pathname, b = $('sendLink');
    try { if (touch && navigator.share) return void await navigator.share({ title: 'Reef Keeper', url }); await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; } catch (e) { if (e.name !== 'AbortError') b.textContent = url.replace(/^https?:\/\//, ''); }
  };
  $('lookAround').onclick = showMap;
  $('openCredits').onclick = () => $('creditsDlg').showModal();

  $('play').onclick = () => { showMap(); sayHello(); }; $('iback').onclick = () => { showCover(); $('play').focus({ preventScroll: true }); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === document.body && !$('start').hidden && !$('cover').hidden) { e.preventDefault(); showMap(); sayHello(); } });
  new MutationObserver(() => { if (!$('start').hidden) showMap(); }).observe($('start'), { attributes: true, attributeFilter: ['hidden'] });
  showCover();
})();
