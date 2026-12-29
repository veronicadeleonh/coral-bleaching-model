// ───────── HUD regrouped: time controls · help alone in a corner · live chart always visible ─────────
(function hudRegroup() {
  const scene = document.querySelector('.scene');
  // help: alone, bottom-right
  const help = $('hudGuide'); help.classList.add('corner-help'); scene.appendChild(help);
  // diary: moves into the live chart panel
  const diary = $('hudDiary');
  // live chart panel, bottom-left
  const lc = document.createElement('div'); lc.className = 'livechart'; lc.id = 'liveChart';
  lc.innerHTML = '<div class="lch"><span>Live coral</span><b id="lcNow"></b></div><svg id="lcSvg" viewBox="0 0 300 92" shape-rendering="crispEdges" role="img" aria-label="Live coral, year by year"></svg>';
  lc.querySelector('.lch').appendChild($('covDelta'));   // the +/− after each action shows next to the total
  lc.querySelector('.lch').appendChild(diary); diary.classList.add('lcd'); diary.innerHTML += '<span>Diary</span>';
  scene.appendChild(lc);
  // left column: main panel, thermometer and chart, 16 px apart, centred vertically in the scene
  const hud = document.querySelector('.hud-l');
  window.placeThermo = () => {
    const t = $('thermo'); if (!t || !hud) return;
    // a short window leaves room at both sides of the scene: the panels move out into it
    scene.style.setProperty('--out', `${Math.min(90, Math.max(0, Math.round(scene.getBoundingClientRect().left)))}px`);
    const gap = 16, total = hud.offsetHeight + gap + t.offsetHeight + gap + lc.offsetHeight;
    const top = Math.max(10, Math.round((scene.clientHeight - total) / 2));
    hud.style.top = top + 'px'; t.style.top = (top + hud.offsetHeight + gap) + 'px'; lc.style.top = (top + hud.offsetHeight + gap + t.offsetHeight + gap) + 'px';
  };
  if (window.ResizeObserver) { const ro = new ResizeObserver(placeThermo); ro.observe(hud); ro.observe($('thermo')); ro.observe(lc); ro.observe(scene); }
  placeThermo();
})();
function updateLiveChart() {
  const r = reef; if (!r || !$('lcSvg')) return;
  const hist = r.hist || [], now = r.cover() * PLOTS, all = hist.map((h) => h.cover * PLOTS).concat([now]);
  const top = Math.max(3, ...all), CW = 10, H0 = 70, y = (v) => Math.round(H0 - (v / top) * 62);
  let s = `<rect x="0" y="${H0}" width="300" height="1" fill="rgba(141,180,217,.3)"/>`;
  for (let i = 0; i < YEARS; i++) {
    const x = i * CW, h = hist[i];
    if (h) { const v = h.cover * PLOTS; s += `<rect x="${x}" y="${y(v)}" width="${CW}" height="${H0 - y(v)}" fill="var(--highlight)" fill-opacity=".25"/><rect x="${x}" y="${y(v) - 1}" width="${CW}" height="3" fill="var(--highlight)"/>`;
      const d = feels(h.dhw), c = d >= 8 ? 'var(--heat-hot)' : d >= 4 ? 'var(--warn)' : 'var(--button)'; s += `<rect x="${x + 1}" y="${H0 + 6}" width="${CW - 2}" height="10" fill="${c}"/>`; }
    else if (i === hist.length) { s += `<rect x="${x}" y="${y(now)}" width="${CW}" height="${H0 - y(now)}" fill="var(--text)" fill-opacity=".2"/><rect x="${x}" y="${y(now) - 1}" width="${CW}" height="3" fill="var(--text)" class="blink"/>`; }
    else s += `<rect x="${x + 4}" y="${H0 - 1}" width="2" height="2" fill="var(--button)"/>`;
  }
  $('lcSvg').innerHTML = s; $('lcNow').textContent = ha(r.cover());
}

// ───────── end screen: verdict, three numbers, the 30-year chart, the same choices in other worlds ─────────
function endChartSVG(r, passive) {
  const X0 = 56, Y0 = 56, CW = 32, PH = 360, top = Math.max(3, Math.ceil(Math.max(...r.hist.map((h) => h.cover * PLOTS), ...passive.hist.map((h) => h.cover * PLOTS)))), y = (v) => Math.round(Y0 + PH - (v / top) * PH);
  const cov = r.hist.map((h) => h.cover * PLOTS), pas = passive.hist.map((h) => h.cover * PLOTS), dhw = r.hist.map((h) => h.dhw);
  let s = '';
  for (const t of [0, top / 2, top]) s += `<rect x="${X0}" y="${y(t)}" width="${YEARS * CW}" height="1" fill="rgba(141,180,217,.18)"/><text x="${X0 - 10}" y="${y(t) + 6}" text-anchor="end" font-family="Jersey 20" font-size="22" fill="var(--text-muted)">${+t.toFixed(1)}</text>`;
  s += `<text x="${X0 - 10}" y="${Y0 - 22}" text-anchor="end" font-family="Jersey 20" font-size="20" fill="var(--text-muted)">ha</text>`;
  cov.forEach((v, i) => { const x = X0 + i * CW; s += `<rect x="${x}" y="${y(v)}" width="${CW}" height="${Y0 + PH - y(v)}" fill="var(--highlight)" fill-opacity=".22"/><rect x="${x}" y="${y(v) - 2}" width="${CW}" height="5" fill="var(--highlight)"/>`;
    if (i && Math.abs(y(cov[i - 1]) - y(v)) > 3) s += `<rect x="${x - 1}" y="${Math.min(y(v), y(cov[i - 1])) - 2}" width="3" height="${Math.abs(y(cov[i - 1]) - y(v)) + 5}" fill="var(--highlight)"/>`; });
  pas.forEach((v, i) => { s += `<rect x="${X0 + i * CW + 4}" y="${y(v) - 1}" width="${CW - 12}" height="3" fill="var(--text-soft)"/>`; });
  const HS = Y0 + PH + 22, worst = dhw.indexOf(Math.max(...dhw)), pk = cov.indexOf(Math.max(...cov));
  s += `<text x="${X0 - 10}" y="${HS + 18}" text-anchor="end" font-family="Jersey 20" font-size="15" fill="var(--text-muted)">HEAT</text>`;
  dhw.forEach((h, i) => { s += `<rect x="${X0 + i * CW + 2}" y="${HS}" width="${CW - 4}" height="24" fill="${feels(h) >= 8 ? 'var(--heat-hot)' : feels(h) >= 4 ? 'var(--warn)' : 'var(--button)'}"/>`; });
  if (feels(dhw[worst]) >= 8) s += `<rect x="${X0 + worst * CW}" y="${HS - 3}" width="${CW}" height="30" fill="none" stroke="var(--text)" stroke-width="3"/><text x="${clip(X0 + worst * CW + CW / 2, X0 + 90, X0 + YEARS * CW - 90)}" y="${HS - 14}" text-anchor="middle" font-family="Jersey 20" font-size="16" fill="#FF9C80">${2027 + worst} · WORST HEATWAVE</text>`;
  for (const [i, yr] of [[0, 2027], [8, 2035], [18, 2045], [29, 2056]]) s += `<text x="${X0 + i * CW + CW / 2}" y="${HS + 52}" text-anchor="middle" font-family="Jersey 20" font-size="22" fill="var(--text-muted)">${yr}</text>`;
  s += `<rect x="${X0 + pk * CW + CW / 2 - 1}" y="${y(cov[pk]) - 34}" width="3" height="26" fill="var(--text)"/><text x="${clip(X0 + pk * CW + CW / 2, X0 + 80, X0 + YEARS * CW - 80)}" y="${y(cov[pk]) - 42}" text-anchor="middle" font-family="Jersey 20" font-size="18" fill="var(--text)">PEAK ${cov[pk].toFixed(1)} HA · ${2027 + pk}</text>`;
  s += `<text x="${X0 + YEARS * CW + 10}" y="${y(cov.at(-1)) + 5}" font-family="Jersey 20" font-size="18" fill="var(--highlight)">YOU</text><text x="${X0 + YEARS * CW + 10}" y="${y(pas.at(-1)) + 2 + (Math.abs(y(pas.at(-1)) - y(cov.at(-1))) < 22 ? 20 : 0)}" font-family="Jersey 20" font-size="15" fill="var(--text-soft)">DOING</text><text x="${X0 + YEARS * CW + 10}" y="${y(pas.at(-1)) + 16 + (Math.abs(y(pas.at(-1)) - y(cov.at(-1))) < 22 ? 20 : 0)}" font-family="Jersey 20" font-size="15" fill="var(--text-soft)">NOTHING</text>`;
  return `<svg viewBox="0 0 1100 530" shape-rendering="crispEdges" role="img" aria-label="Live coral year by year: yours peaks at ${cov[pk].toFixed(1)} ha in ${2027 + pk} and ends at ${cov.at(-1).toFixed(1)} ha; doing nothing ends at ${pas.at(-1).toFixed(2)} ha">${s}</svg>`;
}
function endScreenHTML(r, label, others, passive, youY, noneY) {
  const fin = r.cover(), none = passive.cover(), verdictCol = label[1] === 'good' ? 'var(--good)' : label[1] === 'bad' ? 'var(--heat-hot)' : 'var(--warn)';
  const k3 = noneY && !youY ? [String(noneY), 'var(--heat-hot)', 'the year it collapses without you']
    : noneY && youY && youY > noneY ? [`+${youY - noneY} years`, 'var(--good)', `of living reef you added (it fell in ${youY})`]
    : youY ? [String(youY), 'var(--heat-hot)', 'the year it collapsed']
    : [`${fin >= none ? '+' : '−'}${(Math.abs(fin - none) * PLOTS).toFixed(1)} ha`, fin >= none ? 'var(--good)' : 'var(--heat-hot)', 'compared with doing nothing'];
  const kpi = (big, col, lab) => `<div class="ek" style="border-left-color:${col}"><b style="color:${col}">${big}</b><span>${lab}</span></div>`;
  const best = Math.max(...others.map(([, x]) => x.cover()), 0.01);
  const world = ([w, x]) => { const v = x.cover(), col = v >= 0.25 ? 'var(--good)' : v >= 0.08 ? 'var(--warn)' : 'var(--heat-hot)', mine = w === r.world;
    return `<div class="ew${mine ? ' mine' : ''}"><canvas data-world="${w}" width="100" height="90" aria-hidden="true"></canvas><div><b>+${w} °C${mine ? '<i>your world</i>' : ''}</b><span style="color:${col}">${ha(v)} · ${v >= 0.25 ? 'thrives' : v >= 0.08 ? 'survives' : 'collapses'}</span><u><i style="width:${Math.round(v / best * 100)}%;background:${col}"></i></u></div></div>`; };
  return `<div class="eg">
    <header class="eh"><div><small>2056 · game over</small><h1 style="color:${verdictCol === 'var(--good)' ? 'var(--text)' : verdictCol}">${label[0]}</h1><p>A +${r.world} °C world · 30 years · ${r.n} plots</p></div>${pxIcon('reef', 88)}</header>
    <div class="ekpi">${kpi(ha(fin), 'var(--highlight)', 'live coral in 2056, with you')}${kpi(ha(none), 'var(--text-soft)', 'if you had done nothing')}${kpi(...k3)}</div>
    <section class="ec"><small>Live coral, year by year</small>${endChartSVG(r, passive)}</section>
    <section class="eo"><small>Your choices in other worlds</small>${others.map(world).join('')}</section>
    <footer class="ef"><button id="again" class="primary" type="button">Play again</button><button id="endLook" type="button">See your reef</button><button id="endDiary" type="button">Diary</button><span>Illustrative model · heat thresholds from NOAA Coral Reef Watch · not a forecast</span></footer>
  </div>`;
}
function drawEndMinis(others) {
  for (const [w, rx] of others) {
    const cv = document.querySelector(`#end canvas[data-world="${w}"]`); if (!cv) continue;
    const x = cv.getContext('2d'); x.clearRect(0, 0, 100, 90); x.fillStyle = '#0E3A78'; x.fillRect(0, 0, 100, 90);
    let p = 0; for (let i = 0; i < rx.n; i++) if (rx.coral(i) > rx.coral(p)) p = i;
    const cx = 50, cy = 50, hw = 40;
    pxColumn(x, cx, cy, hw, 20, '#7a6a50', '#5c4f3c', '#2a2418'); pxDiamond(x, cx, cy, hw, '#b09a74', '#cbb994', '#7d6c50');
    const loc = (u, v) => [cx + (u - v) * hw / 2, cy + (u + v) * hw / 4];
    const items = colonies(rx, rx.c, p).map((o, i) => { const [u, v] = SLOTS[i % 9], [px, py] = loc(u * 0.8, v * 0.8); return [py, () => spr(x, o.key, px, py)]; });
    const nA = Math.round((rx.c.A[p] / K) * 10); for (let i = 0; i < nA; i++) { const [px, py] = loc(((i * 37) % 10) / 6.25 - 0.8, ((i * 53) % 10) / 6.25 - 0.8); items.push([py, () => spr(x, `algae_${i % 4}`, px, py)]); }
    items.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  }
}

