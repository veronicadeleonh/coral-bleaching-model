// ───────── the guide: four pages of pictures, one line each. ─────────
// art: a sprite of the atlas ('sprite', or two for before and after) or one of the icons the game already uses
const GUIDE = [
  { tab: 'The year', cards: [
    { s: 'winter', art: ['P'], h: 'Winter', p: 'Plant and clear algae. The cold water gives new coral time to take root.' },
    { s: 'spring', art: ['moon'], h: 'Spring', p: 'At the full moon, baby corals land on the reef. They need clean rock.' },
    { s: 'summer', art: ['heat'], h: 'Summer', p: 'The water heats up. You can only place baby corals and remove starfish.' },
    { s: 'autumn', art: ['N'], h: 'Autumn', p: 'The nursery gives you new cuttings. A good time to plant them.' },
  ] },
  { tab: 'Corals', cards: [
    { art: ['branch_2_0'], h: 'Branching', p: 'Grows fast. The first to die in heat and cyclones.' },
    { art: ['brain_2_0'], h: 'Massive', p: 'Grows slowly. Takes much more heat.' },
    { art: ['finger_2_0'], h: 'Tolerant', p: 'Branching coral for warmer water. You can research it from 2030.' },
    { art: ['algae_0', 'algae_1'], h: 'Algae', p: 'Like weeds: they take the room that coral needs.' },
  ], bar: true },
  { tab: 'Dangers', cards: [
    { art: ['branch_2_0', 'branch_2_0_b'], h: 'Heat', p: 'Weeks of hot water turn coral white. If it lasts, the coral dies.' },
    { art: ['storm'], h: 'Cyclones', p: 'They break branching coral. Shallow plots get the worst of it.' },
    { art: ['cots_0'], h: 'Starfish', p: 'They eat 15% of your coral every year until you remove them.' },
    { art: ['debris_0', 'debris_1'], h: 'Rubble', p: 'Broken coral that buries the babies. At 2.1 ha you can turn it into new plots.' },
  ] },
  { tab: 'Your tools', cards: [
    { art: ['diver'], h: 'Dives', p: 'Every action uses them. Train volunteers to get more each year.' },
    { art: ['N'], h: 'Nursery', p: 'It grows your cuttings. Lower it when there is a heat alert.' },
    { art: ['net'], h: 'Nets', p: 'Catch baby corals before the full moon. Place them where you want.' },
    { art: ['deep'], h: 'Deep plots', p: 'They stay cooler, and so do plots in a current. Good for fragile coral.' },
  ] },
];
{
  const tabs = $('guideTabs'), body = $('guideBody'); let at = 0;
  const art = (names) => names.every((n) => ATLAS[n]) ? `<canvas width="68" height="36" data-art="${names.join()}" aria-hidden="true"></canvas>` : pxIcon(names[0], 72);
  function draw() {
    for (const c of body.querySelectorAll('canvas')) {
      const g = c.getContext('2d'), list = c.dataset.art.split(','), w = list.reduce((a, n) => a + ATLAS[n][2] + 2, -2); let x = Math.round((c.width - w) / 2); g.clearRect(0, 0, c.width, c.height);
      for (const n of list) { const a = ATLAS[n]; g.drawImage(ATL, a[0], a[1], a[2], a[3], x, Math.round((c.height + Math.min(34, a[3])) / 2 - a[3]), a[2], a[3]); x += a[2] + 2; }
      // small sprites fill the frame instead of floating in it
      const big = Math.max(...list.map((n) => ATLAS[n][3])); c.style.setProperty('--zoom', big < 9 ? 3 : big < 16 ? 2 : 1);
    }
  }
  function show(i, focus) {
    at = (i + GUIDE.length) % GUIDE.length; const page = GUIDE[at], now = reef && clock.phase !== 'over' ? clock.phase : '';
    tabs.innerHTML = GUIDE.map((g, k) => `<button type="button" role="tab" id="gt${k}" aria-controls="guideBody" aria-selected="${k === at}" tabindex="${k === at ? 0 : -1}">${g.tab}</button>`).join('');
    body.setAttribute('aria-labelledby', `gt${at}`);
    body.innerHTML = `<div class="gcards">${page.cards.map((c) => `<article${c.s === now && now ? ' class="now"' : ''}><div class="gart">${art(c.art)}</div><h2>${c.h}${c.s === now && now ? ' <small>now</small>' : ''}</h2><p>${c.p}</p></article>`).join('')}</div>${page.bar ? '<div class="gbar"><span class="gb" aria-hidden="true"><i></i><i></i><i></i></span><p>The bar on each plot: <b class="c">coral</b>, <b class="a">algae</b>, and dark for free rock.</p></div>' : ''}`;
    if (ATL.complete && ATL.naturalWidth) draw(); else ATL.addEventListener('load', draw, { once: true });
    if (focus) $(`gt${at}`).focus();
  }
  tabs.onclick = (e) => { const b = e.target.closest('button'); if (b) show([...tabs.children].indexOf(b), true); };
  tabs.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(at + d, true); } };
  for (const id of ['openGuide', 'hudGuide']) { const open = $(id).onclick; $(id).onclick = (e) => { show(at); open(e); $(`gt${at}`).focus(); }; }
}
// the testing panel is only for us: add ?test to the address
if (new URLSearchParams(location.search).has('test')) $('dbg').hidden = false;
