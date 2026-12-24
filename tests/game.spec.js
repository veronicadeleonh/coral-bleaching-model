// Smoke test: the page loads without errors and a full 30-year game reaches the end screen.
// Run: npx http-server -p 8080 . (or python3 -m http.server 8080), then: node tests/game.spec.js
const { chromium } = require('playwright');
const URL = process.env.URL || 'http://localhost:8080/';
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1440, height: 820 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|ERR_|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await page.goto(URL);
  await page.evaluate(() => { localStorage.setItem('rk-played', '1'); localStorage.setItem('rk-auto', '1'); }); await page.reload();   // past the practice, seasons on auto-continue
  await page.waitForFunction(() => typeof ATL !== "undefined" && ATL.complete && ATL.naturalWidth > 0);
  if (await page.isVisible('#iskip')) await page.click('#iskip');
  await page.click('#go');
  await page.waitForFunction(() => reef && reef.y === 0);
  await page.evaluate(() => { $('dbgFast').checked = true; });
  // a light bot: plant and clear whenever there are dives left outside summer
  await page.evaluate(() => setInterval(() => {
    if (!reef || clock.phase === 'summer' || clock.phase === 'over') return;
    for (let i = 0; i < reef.n && reef.ap > 0; i++) {
      const t = reef.tiles[i];
      if (reef.c.A[i] > 0.1) doAct({ y: reef.y, st: clock.step, t: 'algae', tc: t.c, tr: t.r });
      else if (reef.frags > 0) doAct({ y: reef.y, st: clock.step, t: 'plant', k: 'B', tc: t.c, tr: t.r });
    }
  }, 150));
  await page.waitForSelector('#end[open]', { timeout: 150000 });
  const res = await page.evaluate(() => ({ year: reef.y, plots: reef.n, ha: (reef.cover() * PLOTS).toFixed(2), actions: actions.length }));
  await page.screenshot({ path: 'tests/end.png' });
  await browser.close();
  console.log(JSON.stringify(res));
  if (errors.length) { console.error('ERRORS:\n' + errors.join('\n')); process.exit(1); }
  console.log('ok: full game, no errors');
})();
