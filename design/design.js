// /design: tokens are read live from the page's own styles; counts come from design/data.js (npm run tokens)
const el = (id) => document.getElementById(id), root = document.documentElement, css = (n) => getComputedStyle(root).getPropertyValue(n).trim();
const tok = Object.fromEntries(DATA.tokens.map((t) => [t.name, t])), changed = {};
const icon = (name, size = 24) => { let s = ''; PXI[name].forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') s += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${PXPAL[c]}"/>`; })); return `<svg viewBox="0 0 12 12" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`; };

// any css colour → [r, g, b, a], resolved by the browser
const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
function rgba(v) { probe.clearRect(0, 0, 1, 1); probe.fillStyle = '#000'; probe.fillStyle = v; probe.fillRect(0, 0, 1, 1); const d = probe.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; }
const hex = (v) => '#' + rgba(v).slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase();
const isColour = (t) => /^(#|rgba?\(|var\(--)/.test(t.raw) && CSS.supports('color', css(t.name));
const lum = ([r, g, b]) => { const f = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const [x, y] = [lum(rgba(a)), lum(rgba(b))].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

function drawRoles() {
  const groups = [...new Set(DATA.tokens.map((t) => t.group))].filter((g) => !/^(Fonts|Type sizes)$/.test(g));
  el('roles').innerHTML = groups.map((g) => {
    const list = DATA.tokens.filter((t) => t.group === g && isColour(t));
    if (g === 'Palette') return `<div class="group"><h3>${g}</h3><div class="pal">${list.map((t) => `<div class="p"><i style="background:var(${t.name})"></i><b>${t.name.slice(2)}</b><span>${css(t.name)}</span></div>`).join('')}</div></div>`;
    return `<div class="group"><h3>${g}</h3>${list.map((t) => { const from = t.raw.match(/^var\(--([\w-]+)\)$/), solid = rgba(css(t.name))[3] === 1;
      return `<div class="tok" data-t="${t.name}">${solid ? `<input type="color" value="${hex(css(t.name)).toLowerCase()}" aria-label="Try another colour for ${t.name.slice(2)}">` : `<i class="sw2" style="background:var(${t.name})"></i>`}<b>${t.name.slice(2)}</b><span class="note">${t.note}</span><span class="val">${from ? from[1] : css(t.name)}</span><span class="uses" title="${Object.entries(t.files).map(([f, n]) => `${f}: ${n}`).join('\n')}">×${t.uses}</span></div>`; }).join('')}</div>`;
  }).join('');
}
const PAIRS = [['--text', '--surface-panel'], ['--text-soft', '--surface-panel'], ['--text-muted', '--surface-panel'], ['--highlight', '--surface-panel'], ['--good', '--surface-panel'], ['--warn', '--surface-panel'], ['--bad', '--surface-panel'], ['--advice', '--surface-panel'], ['--baby', '--surface-panel'],
  ['--text', '--button'], ['--good', '--button'], ['--warn', '--button'], ['--text', '--project'], ['--text', '--urgent'], ['--text-muted', '--surface-well'], ['--text', '--surface-map'],
  ['--text-on-bright', '--action'], ['--text-on-bright', '--highlight'], ['--text-on-bright', '--guide'], ['--text-on-bright', '--surface-paper'], ['--text-on-paper-muted', '--surface-paper']];
function drawPairs() {
  el('pairs').innerHTML = PAIRS.map(([a, b]) => { const r = ratio(css(a), css(b)); return `<div class="pair${r < 4.5 ? ' fail' : ''}" style="color:var(${a});background:var(${b})"><strong>${(Math.floor(r * 10) / 10).toFixed(1)} ${r >= 4.5 ? 'AA' : r >= 3 ? 'large only' : 'fails'}</strong><span>${a.slice(2)}<br>on ${b.slice(2)}</span></div>`; }).join('');
}
const PLACE = { practice: 'Practice Reef', 'red-sea': 'Red Sea Reef', jamaica: 'Jamaica Reef', 'great-barrier-reef': 'Great Barrier Reef' };
el('places').innerHTML = DATA.places.map((p) => `<div class="place" style="--a:${p.accent}"><div class="w" style="background:linear-gradient(${p.water.join(',')})">${p.sand.map((s) => `<i style="background:${s}"></i>`).join('')}</div><div><b>${PLACE[p.id] || p.id}</b><span>${p.accent}</span></div></div>`).join('');

const SAMPLE = { '--font-title': 'Great Barrier Reef 2056', '--font-ui': 'Clear algae · 28.4 °C · +12', '--font-read': 'The water is cold and calm.' };
el('fonts').innerHTML = DATA.tokens.filter((t) => t.group === 'Fonts').map((t) => `<div class="font"><div class="s" style="font-family:var(${t.name})">${SAMPLE[t.name]}</div><small>${t.name} · ${t.note}</small></div>`).join('');
el('sizes').innerHTML = DATA.tokens.filter((t) => t.group === 'Type sizes').map((t) => `<div class="size"><b>${t.name.slice(2)}</b><small>${css(t.name)}</small><span style="font-size:var(${t.name});font-family:var(${t.name.startsWith('--title') ? '--font-title' : '--font-ui'})">Look after a reef for 30 years</span></div>`).join('');

// components, with the game's classes
const act = (ic, t, cost, extra = '') => `<button type="button" class="act ${extra}"${extra === 'off' ? ' disabled' : ''}>${icon(ic)}<span class="t">${t}</span><span class="cost">${cost}</span></button>`;
el('cProjects').innerHTML = act('diver', 'Train volunteers', '2 dives') + act('T', 'Tolerant corals', 'from 2030', 'off');
const popb = (ic, l, tone, why, dis) => `<button type="button"${dis ? ' disabled' : ''}><span class="ico">${icon(ic, 30)}</span><span class="lbl">${l}</span><span class="dots"><i></i></span><span class="why v-${tone}">${why}</span></button>`;
el('cPop').innerHTML = popb('A', 'Clear algae', 'good', '<b>Good now:</b> baby corals need clean rock') + popb('P', 'Plant coral ▸', 'warn', '<b>Risky now:</b> summer heat kills new coral') + popb('A', 'Clear algae', 'no', 'No algae here', true);
el('cFeed').innerHTML = [['good', 'P', '+5 branching · plot 2'], ['bad', 'storm', 'Cyclone hits plot 2'], ['tip', 'tip', 'Heat alert: lower nursery'], ['news', 'reef', 'Your reef: 6 plots']].map(([c, i, t]) => `<ul class="feed"><li class="${c}">${icon(i)}<span>${t}</span></li></ul>`).join('<div style="height:8px"></div>');
el('cChips').innerHTML = [['good', 'deep', '−0.3°'], ['warn', 'warn', ''], ['', 'plus', '']].map(([c, i, t]) => `<i class="chip tagi ${c}">${icon(i, 20)}${t ? `<b>${t}</b>` : ''}</i>`).join('');
el('cSeason').innerHTML = `<div class="stext"><h3>Winter</h3><p>The water is cold and calm. Baby corals arrive in spring, and they only grow on clean rock.</p><ul><li>${icon('A')}<span>Clear the algae on plots 2 and 4</span></li><li>${icon('P')}<span>Plant cuttings: they have time to take root</span></li></ul></div><div class="sgo"><button class="primary" type="button">Continue ▸</button><label><input type="checkbox"> Auto-continue</label></div>`;
el('iconGrid').innerHTML = Object.keys(PXI).filter((k) => k !== 'empty').map((k) => `<div>${icon(k, 48)}${k}</div>`).join('');

// what is still by hand
const vals = (list, sw) => `<div class="vals">${list.map(([v, n]) => `<span>${sw ? `<i style="background:${v}"></i>` : ''}${v} <em>×${n}</em></span>`).join('')}</div>`;
const steps = Object.fromEntries(DATA.tokens.filter((t) => t.group === 'Type sizes').map((t) => [t.raw, t.name.slice(2)])), sum = (l) => l.reduce((n, v) => n + v[1], 0);
el('todo').innerHTML = `<h3>Type sizes</h3><div class="todo"><b>All styles</b><small>${sum(DATA.sizes)} still by hand</small>${vals(DATA.sizes)}</div><h3 style="margin-top:28px">Spacing</h3><div class="todo"><b>All styles</b><small>${DATA.spaces.length} different values, no scale yet</small>${vals(DATA.spaces)}</div><h3 style="margin-top:28px">Colours</h3>`
  + DATA.colours.filter((c) => !c.art).map((c) => `<div class="todo"><b>${c.file}</b><small>${sum(c.values)}</small>${vals(c.values, true)}</div>`).join('')
  + `<h3 style="margin-top:28px">Drawings, by hand on purpose</h3><div class="todo">${DATA.colours.filter((c) => c.art).map((c) => `<b>${c.file}</b><small>${c.art}, ${c.values.length} colours</small><br>`).join('')}</div>`;

// trying colours
el('roles').addEventListener('input', (e) => { const row = e.target.closest('.tok'); if (!row) return; const n = row.dataset.t; root.style.setProperty(n, e.target.value); changed[n] = e.target.value.toUpperCase(); row.classList.add('changed'); row.querySelector('.val').textContent = changed[n]; drawPairs(); showBar(); });
function showBar() { const n = Object.keys(changed).length; el('bar').hidden = !n; el('barN').textContent = `${n} colour${n === 1 ? '' : 's'} changed`; }
el('copy').onclick = async () => { const out = Object.entries(changed).map(([n, v]) => `  ${n}: ${v};${tok[n].note ? `   /* ${tok[n].note} */` : ''}`).join('\n'); try { await navigator.clipboard.writeText(out); el('barN').textContent = 'Copied. Paste it in css/tokens.css'; } catch { prompt('Copy into css/tokens.css', out); } };
el('reset').onclick = () => { for (const n of Object.keys(changed)) { root.style.removeProperty(n); delete changed[n]; } drawRoles(); drawPairs(); showBar(); };

drawRoles(); drawPairs();
for (const s of document.querySelectorAll('.dmain section')) { const li = document.createElement('li'); li.innerHTML = `<a href="design/#${s.id}">${s.querySelector('h2').textContent}</a>`; li.firstChild.onclick = (e) => { e.preventDefault(); s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); s.tabIndex = -1; s.focus({ preventScroll: true }); }; el('nav').append(li); }
