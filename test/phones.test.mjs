// One host screen and nine phones, each a separate browser profile, against the real server code.
// Four independent parts, run together by default or singly: node test/phones.test.mjs table|play|return|close
//   table: the host's 3D table and QR, drawn for real.
//   play: join by the QR address, orders, weak Wi-Fi.  return: phone and host refresh, facilitator controls.  close: language, review, closing.
// Only `table` draws in 3D; software 3D is slow and would distort the timings of the others.
import assert from 'assert'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { spawn } from 'child_process'; import { chromium } from 'playwright'; import { serve, relay, tempStore, sleep, until } from './serve.mjs';
const shots = path.join(path.dirname(fileURLToPath(import.meta.url)), 'shots'); fs.mkdirSync(shots, { recursive: true });
const ROLES = ['kom', 'traf', 'fc', 'osmc', 'mes', 'trans', 'hosp', 'apm', 'jpbd'], FIRST = { traf: 'B', hosp: 'yellow', apm: 'warn', jpbd: 'pkob', kom: 'fcap' };
const PARTS = ['table', 'play', 'return', 'close'], part = process.argv[2];
if (!part) { // two at a time: more than that overloads a normal laptop and causes false timeouts
  const left = [...PARTS]; let bad = 0; const lane = async () => { while (left.length) { const p = left.shift(); if (await new Promise(r => spawn(process.execPath, [fileURLToPath(import.meta.url), p], { stdio: 'inherit' }).on('exit', r))) bad = 1; } }; await Promise.all([lane(), lane()]); process.exit(bad); }
const srv = await serve(tempStore()), wifi = await relay(srv.port), errors = []; let b, host;
try {
  b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async (o, url, who) => { const c = await b.newContext(o); await c.route(/fonts\.g/, r => r.abort()); if (part !== 'table') await c.route(/three/, r => r.abort()); const p = await c.newPage(); p.on('pageerror', e => errors.push(who + ': ' + e.message)); await p.goto(url); return p; };
  const shot = (p, n) => p.screenshot({ path: path.join(shots, n + '.png') });
  host = await open({ viewport: { width: 1280, height: 760 } }, srv.url, 'host'); await host.click('#bhost'); await host.waitForSelector('.qr svg'); const code = await host.locator('.code b').textContent(); if (part === 'table') { await host.waitForFunction(() => TTX.table); await sleep(800); await shot(host, 'p-host-lobby'); await host.locator('.qr').screenshot({ path: path.join(shots, 'p-qr.png') }); fs.writeFileSync(path.join(shots, 'p-qr.txt'), `${srv.url}/?k=${code}`); await host.click('#begin'); await sleep(1000); await shot(host, 'p-host-3d');
    const solo = await open({ viewport: { width: 1000, height: 700 } }, srv.url, 'solo'); await solo.click('#bsolo'); await solo.click('[data-k=fcap]'); await solo.click('#pause'); assert.ok(await solo.evaluate(() => TTX.S.fcap && TTX.S.paused), 'solo play works'); }

  // nine phones scan (same address the QR holds), give a name, take a seat. Four of them sit behind the weak Wi-Fi relay.
  const size = { viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true, locale: 'ms-MY' };
  const phones = await Promise.all((part === 'table' ? [] : ROLES).map(async (r, i) => { const p = await open(size, `${i < 4 ? wifi.url : srv.url}/?k=${code}`, r); await p.waitForSelector(`[data-c=${code}]`); if (!i && part === 'play') await shot(p, 'p-phone-scan'); await p.fill('#name', 'Pemain ' + (i + 1)); await p.click(`[data-c=${code}]`); await p.click(`[data-seat=${r}]`); await p.waitForSelector('.rolebar'); return p; }));
  if (part === 'table') console.log('ok table: 3D table and QR drawn'); else {
  const S = f => host.evaluate(f); await until(() => S(() => Object.keys(TTX.S.seats).length === 9), 'nine seats'); assert.strictEqual(await phones[1].evaluate(() => !!window.THREE), false, 'phones do not load the 3D library');
  await host.click('#begin'); await Promise.all(phones.map(p => p.waitForSelector('.feed')));

  if (part === 'play') {
  // every seat that can act now gives an order; time how long the host takes to show the first one
  // timed from the tap itself inside the phone page, so the test tool's own delay is not counted
  await phones[0].click('[data-k=fcap]'); await phones[0].evaluate(() => addEventListener('click', () => { window.tapAt = Date.now(); }, true)); const lats = [];
  for (let n = 0; n < 8; n++) { const r = 6 + n; await phones[0].evaluate(v => { const e = document.querySelector('#zr0'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, r);
    const seen = host.evaluate(v => new Promise(ok => { const t = setInterval(() => { if (TTX.S.zones && TTX.S.zones[0] === v) { clearInterval(t); ok(Date.now()); } }, 5); }), r); await phones[0].click('#zset'); lats.push(await seen - await phones[0].evaluate(() => tapAt)); await sleep(130 * n % 400); }
  const lat = Math.max(...lats); assert.ok(lat < 1000, `orders took ${lats} ms`); await phones[0].click('#zset');
  await Promise.all(Object.entries(FIRST).filter(([r]) => r !== 'kom').map(([r, k]) => phones[ROLES.indexOf(r)].click(`[data-k="${k}"]`)));
  await until(() => S(() => TTX.S.zones && TTX.S.hosp.alert === 1 && TTX.S.warned && TTX.S.pkob && TTX.S.log.some(l => l[2] === 'go_closeB')), 'orders on host'); await shot(host, 'p-host-run'); await shot(phones[6], 'p-phone-hosp');

  // weak Wi-Fi: four phones lose the line, one taps an order meanwhile, then the line returns
  wifi.cut(); await Promise.all(phones.slice(0, 4).map(p => p.waitForSelector('#line.bad:not([hidden])'))); await until(() => S(() => document.querySelectorAll('.seat em').length === 4), 'host shows four disconnected'); await shot(phones[0], 'p-phone-lost'); await shot(host, 'p-host-away');
  await phones[0].click('[data-k=levrec] >> nth=1'); assert.strictEqual(await S(() => TTX.S.rec), 0); await sleep(1500); wifi.restore(); const back = Date.now();
  await until(() => S(() => TTX.S.rec === 2), 'order sent while offline arrives'); await Promise.all(phones.slice(0, 4).map(p => p.waitForSelector('#line', { state: 'hidden' }))); const backMs = Date.now() - back;
  assert.strictEqual(await S(() => TTX.S.log.filter(l => l[2] === 'levrec').length), 1, 'and only once'); await until(() => S(() => document.querySelectorAll('.seat em').length === 0), 'all back on host');

  console.log(`ok play: host and 9 phones; tap to host ${lats.join('/')} ms, 4 dropped phones back in ${backMs} ms`); }
  if (part === 'return') {
  await phones[0].click('#zset'); await until(() => S(() => TTX.S.zones), 'zones');
  // phone refresh and a second scan both return to the same seat
  await phones[4].reload(); await phones[4].waitForSelector('.rolebar'); await phones[5].goto(`${srv.url}/?k=${code}`); await phones[5].waitForSelector('.rolebar');
  const again = await phones[6].context().newPage(); await again.goto(`${srv.url}/?k=${code}`); await again.waitForSelector('.rolebar'); assert.match(await again.locator('.rolebar h2').textContent(), /Hospital/); await again.close();

  // host refresh in the middle of play
  const t0 = await S(() => TTX.S.t); await host.reload(); await host.waitForSelector('.seat'); const after = await S(() => ({ t: TTX.S.t, n: Object.keys(TTX.S.seats).length, z: !!TTX.S.zones })); assert.ok(after.t >= t0 && after.n === 9 && after.z, JSON.stringify(after)); assert.strictEqual(await host.locator('.code b').textContent(), code);

  // facilitator controls, on the server
  await host.click('#pause'); await phones[7].waitForSelector('#line:not([hidden])'); await until(() => S(() => TTX.S.paused), 'host paused'); const p1 = await S(() => TTX.S.t); await sleep(1300); assert.strictEqual(await S(() => TTX.S.t), p1, 'paused'); await host.click('#pause'); await host.click('#speed'); await until(() => S(() => TTX.S.speed === 2 && !TTX.S.paused), 'speed'); await host.click('[data-inj=wind]'); await until(() => S(() => TTX.S.wind[0] === 1), 'inject');
  await host.click('[data-free=traf]'); await sleep(200); assert.strictEqual(await S(() => !!TTX.S.seats.traf), true, 'one tap does not free a seat'); await host.click('[data-free=traf]'); await phones[1].waitForSelector('[data-seat=traf]'); await phones[1].click('[data-seat=traf]'); await phones[1].waitForSelector('.rolebar'); await phones[1].click('[data-more]'); await phones[1].click('#noadd'); await phones[1].waitForSelector('.rolebar');

  console.log('ok return: phones and host came back to the same session; facilitator controls work'); }
  if (part === 'close') {
  // English on one phone only, review, close
  await phones[8].click('#langb'); assert.match(await phones[8].locator('#drill').textContent(), /EXERCISE/); assert.match(await phones[7].locator('#drill').textContent(), /LATIHAN/); await shot(phones[8], 'p-phone-en');
  await host.click('#finish'); await Promise.all([host, ...phones].map(p => p.waitForSelector('#aar:not([hidden]) .kpi'))); await shot(host, 'p-host-aar'); await phones[2].fill('#note0', 'catatan saya');
  await host.click('#again'); await sleep(800); assert.strictEqual(await phones[2].inputValue('#note0'), 'catatan saya', 'players keep the review after the host leaves'); await phones[3].click('#again'); await phones[3].waitForSelector('#start');
  const gone = await open(size, `${srv.url}/?k=${code}`, 'late'); await gone.click(`[data-c=${code}]`); await gone.waitForSelector('#toast.bad:not([hidden])');
  console.log('ok close: language, review and closing work'); } }
  assert.deepStrictEqual(errors, []);
} catch (e) { console.error(e); console.error('page errors:', errors); try { await host.screenshot({ path: path.join(shots, `p-fail-${part}.png`) }); } catch {} process.exitCode = 1; } finally { if (b) await b.close(); wifi.close(); await srv.stop(); }
process.exit();
