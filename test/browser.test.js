// Fallback without a server: host and one phone in two tabs of one browser. Needs: npm install, npx playwright install chromium
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const pub = path.join(__dirname, '../public'), shots = path.join(__dirname, 'shots'); fs.mkdirSync(shots, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(pub, q.url === '/' ? 'index.html' : path.normalize(q.url.split('?')[0])); try { const b = fs.readFileSync(f); r.setHeader('content-type', f.endsWith('.html') ? 'text/html' : 'text/javascript'); r.end(b); } catch { r.statusCode = 404; r.end(); } });
(async () => {
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`, errors = [];
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), ctx = await b.newContext();
  await ctx.route('**/three@0.128.0/**', r => r.fulfill({ path: path.join(__dirname, '../node_modules/three', r.request().url().split('three@0.128.0/')[1]), contentType: 'text/javascript' }));
  await ctx.route('**/fonts.g*/**', r => r.abort());
  const open = async (w, h) => { const p = await ctx.newPage(); await p.setViewportSize({ width: w, height: h }); p.on('pageerror', e => errors.push(e.message)); await p.goto(url); return p; };
  const host = await open(1280, 760), phone = await open(390, 780);
  await host.bringToFront(); await host.click('#bhost'); await host.waitForSelector('.code b'); const code = await host.locator('.code b').textContent();
  await phone.bringToFront(); await phone.fill('#name', 'Aina'); await phone.click('#bjoin'); await phone.fill('#codei', code); await phone.click('#joinc');
  await phone.click('[data-seat=kom]'); await host.bringToFront(); await host.click('#begin'); await phone.click('[data-k=fcap]'); await phone.click('#zset');
  await host.waitForFunction(() => TTX.S.zones && TTX.S.fcap, null, { timeout: 15000 });
  await host.screenshot({ path: path.join(shots, 'host.png') }); await phone.screenshot({ path: path.join(shots, 'phone.png') });
  assert.deepStrictEqual(errors, []); console.log('ok: phone orders reached the host'); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
