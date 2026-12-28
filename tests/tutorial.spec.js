// Practice: plays the guided tutorial through the real UI, step by step, and checks it hands over to a real reef.
// Run with the folder served on :8080: node tests/tutorial.spec.js  (SHOTS=1 saves a screenshot per step in tests/)
const { chromium } = require('playwright');
const URL = process.env.URL || 'http://localhost:8080/';
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1440, height: 820 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.waitForFunction(() => typeof ATL !== 'undefined' && ATL.complete);
  await page.click('#play');                                    // the cover, then the map with the practice picked
  if (process.env.SHOTS) await page.screenshot({ path: 'tests/map_first.png' });
  await page.click('#go');
  await page.evaluate(() => { $('dbgFast').checked = true; });
  const clickPlot = async (i) => { const [x, y] = await page.evaluate((i) => { const [X, Y] = plotXY(i), b = $('seabed').getBoundingClientRect(); return [b.left + X / 1200 * b.width, b.top + (Y - 6) / 660 * b.height]; }, i); await page.mouse.click(x, y); };
  const step = async (n) => { await page.waitForFunction((n) => tut.step && tut.i === n, n, { timeout: 60000 }); if (process.env.SHOTS) await page.screenshot({ path: `tests/tut_${n}.png` }); };
  const go = () => page.waitForFunction(() => clock.wait && !tut.step).then(() => page.click('#seasonGo'));   // a season on hold: Continue
  const seen = [];
  const log = async () => seen.push(await page.evaluate(() => `${tut.i + 1}. ${tut.step.h}`));
  await step(0); await log(); await page.click('#coachNext');
  await step(1); await log(); await page.click('#coachNext');
  await step(2); await log(); const pa = await page.evaluate(() => tut.algae); await clickPlot(pa); await page.click('#pop [data-a="algae"]');
  await step(3); await log(); const pp = await page.evaluate(() => tut.plant); await clickPlot(pp); await page.click('#popPlant'); await page.click('#pop [data-a="plant"][data-k="B"]');
  await step(4); await log(); await page.click('#seasonGo');
  await step(5); await log(); await page.click('#lwBtn'); await go();
  await step(6); await log(); await page.click('#lwRel'); await clickPlot(pa); await go();
  await step(7); await log(); await page.click('#coachNext'); await go();
  await step(8); await log(); await page.click('#coachNext'); await go();
  await step(9); await log(); await page.click('#globalBtns [data-a="volunteers"]'); await go();
  await step(10); await log(); await page.click('#nwBtn');
  await step(11); await log(); await page.click('#coachNext');
  for (let k = 0; k < 60 && !(await page.isVisible('#tutEnd')); k++) { if (await page.evaluate(() => clock.wait && !tut.step)) await page.click('#seasonGo', { timeout: 1500 }).catch(() => {}); await page.waitForTimeout(400); }
  await page.waitForSelector('#tutEnd[open]', { timeout: 5000 });
  const done = await page.evaluate(() => ({ year: reef.y, played: played.get(), acts: actions.map((a) => a.t).join(',') }));
  if (process.env.SHOTS) await page.screenshot({ path: 'tests/tut_end.png' });
  await page.click('#tutGo');                                   // on to the world map: pick the third reef and dive in
  await page.waitForSelector('#mapView:not([hidden])');
  for (const id of ['jamaica', 'great-barrier-reef']) await page.check(`#wpins [value="${id}"]`, { force: true });
  if (process.env.SHOTS) await page.screenshot({ path: 'tests/world.png' });
  await page.click('#go');
  const next = await page.evaluate(() => ({ name: reef.colony.name, world: reef.world, y: reef.y, tut: tut.on, paused: clock.paused, waits: clock.wait }));
  // the season waits for the player, whatever time passes, and Continue lets it run
  const t0 = await page.evaluate(() => clock.t); await page.waitForTimeout(600);
  const held = (await page.evaluate(() => clock.t)) === t0; await page.click('#seasonGo'); await page.waitForTimeout(100);
  const runs = (await page.evaluate(() => clock.t)) > t0;
  // the time controls must work in the real game
  const locked = await page.evaluate(() => ['pause', 'speed', 'endWinter'].filter((id) => $(id).disabled));
  if (!locked.length) await page.click('#pause'); const stops = await page.evaluate(() => clock.paused);
  await browser.close();
  console.log(seen.join('\n')); console.log(JSON.stringify(done)); console.log(JSON.stringify(next));
  if (errors.length) { console.error('ERRORS:\n' + errors.join('\n')); process.exit(1); }
  if (locked.length || !stops) { console.error('time controls locked: ' + locked); process.exit(1); }
  if (!next.waits || !held || !runs) { console.error('the season does not wait for the player'); process.exit(1); }
  if (next.tut || next.paused || next.y !== 0 || done.played !== 1 || next.name !== 'Great Barrier Reef') { console.error('handover failed'); process.exit(1); }
  console.log('ok: practice from start to handover');
})();
