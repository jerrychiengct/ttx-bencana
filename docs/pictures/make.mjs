// Makes the pictures on the GitHub page from the real app: node docs/pictures/make.mjs [app|host|header]
//   app:    phone screens and the review, from the local files, played by the computer players
//   host:   the host screen, from the live site (opens one session for about 90 seconds, then closes it)
//   header: the top picture, rendered from the app's own 3D table and set in the app's typeface
import fs from 'fs'; import http from 'http'; import path from 'path'; import { fileURLToPath } from 'url'; import { chromium } from 'playwright';
const here = path.dirname(fileURLToPath(import.meta.url)), pub = path.join(here, '../../public'), LIVE = 'https://ttx-bencana.ttx-bencana.workers.dev/', parts = process.argv[2] ? [process.argv[2]] : ['app', 'host', 'header'];
const types = { '.html': 'text/html', '.js': 'text/javascript' }, srv = http.createServer((q, r) => { const f = path.join(pub, q.url === '/' ? 'index.html' : path.normalize(q.url.split('?')[0])); if (!f.startsWith(pub) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const local = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), out = n => path.join(here, n);
const open = async (o, url, flat) => { const c = await b.newContext({ deviceScaleFactor: 2, ...o }); if (flat) await c.route(/three|Orbit/, r => r.abort()); const p = await c.newPage(); await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.TTX); await p.evaluate(() => Promise.all([400, 600, 700, 800, 900].map(w => document.fonts.load(`${w} 20px Overpass`)))); return p; };
const play = (p, min, keep) => p.evaluate(([min, keep]) => { const S = TTX.S, mine = S.seats; S.seats = keep ? { [keep]: { name: '' } } : {}; while (S.t < min*60 && S.phase === 'run') TTX.sim.step(1.5); if (S.phase === 'run') S.seats = mine; }, [min, keep]); // keep: a seat the computer leaves alone, so its work is still waiting

if (parts.includes('app')) {
  const names = [];
  await Promise.all([['kom', 11, 'en-MY', 0], ['mes', 16.5, 'ms-MY', 0], ['trans', 38, 'en-MY', 1]].map(async ([role, min, locale, zoom]) => {
    const p = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale }, local, 1); if (locale[0] === 'e' && await p.evaluate(() => document.documentElement.lang) !== 'en') await p.click('#lang2'); await p.click('#bsolo'); await play(p, min, role === 'mes' && role); await p.click(`[data-role="${role}"]`).catch(() => {}); if (zoom) await p.click('#mzoom');
    await p.click('#pause').catch(() => {}); await p.waitForTimeout(4500); names.push(role); await p.screenshot({ path: out(`phone-${role}.png`) }); }));
  const p = await open({ viewport: { width: 1280, height: 860 }, locale: 'en-MY' }, local, 1); if (await p.evaluate(() => document.documentElement.lang) !== 'en') await p.click('#lang2'); await p.click('#bsolo'); await play(p, 100); await p.waitForSelector('#aar:not([hidden])'); await p.waitForTimeout(5500); await p.screenshot({ path: out('review.png') }); console.log('ok app', names.join(' ')); }

if (parts.includes('host')) {
  const p = await open({ viewport: { width: 1440, height: 860 }, locale: 'en-MY', deviceScaleFactor: 1.5 }, LIVE); if (await p.evaluate(() => document.documentElement.lang) !== 'en') await p.click('#lang2');
  await p.click('#bhost'); await p.waitForSelector('.qr svg'); await p.click('#begin'); await p.click('#speed'); await p.waitForTimeout(500); await p.click('#speed'); await p.waitForFunction(() => TTX.S && TTX.S.t > 27.5*60, null, { timeout: 110000 }); await p.click('#pause'); await p.waitForTimeout(6000); await p.screenshot({ path: out('host.png') });
  await p.click('#quit'); await p.click('#quit'); await p.waitForTimeout(1500); console.log('ok host'); }
if (parts.includes('header')) {
  // The scene is the app's own table, seen from the sea; the water is where the title sits.
  const p = await open({ viewport: { width: 1600, height: 720 }, deviceScaleFactor: 1.5 }, local); await p.waitForFunction(() => TTX.table);
  const shot = await p.evaluate(() => { window.TTX_STOP = 1; const all = [], put = THREE.Object3D.prototype.add; THREE.Object3D.prototype.add = function (...o) { if (this.isScene) window.scene3 = this; all.push(...o); return put.apply(this, o); };
    const c = document.createElement('canvas'); c.style.cssText = 'position:fixed;left:0;top:0;width:1600px;height:720px;z-index:9999'; document.body.append(c); const T = World.Table(c); T.R.setPixelRatio(2); T.R.shadowMap.autoUpdate = true;
    const S = new Sim('PIC', 'Selangor').S, at = { P1: [69.5, 69.6], P2: [37, 71], B1: [47.5, 71.8], B2: [47.5, 71.8], HZ: [47.5, 71.8], A1: [59, 66.4], A2: [59, 66.4], A5: [59, 66.4], M1: [59, 66.4], V1: [39, 59] };
    Object.assign(S, { zones: [8, 18], pktk: [62, 74.4], mbs: [59, 66], closeA: 1, closeB: 1, plume: 15, wind: [-0.5, -1] }); S.units.forEach(u => { if (at[u.id]) { u.p = at[u.id]; u.k = 'work'; } else u.k = 'far'; }); S.cas.forEach((q, i) => { if (i > 3) { q.at = i > 8 ? 1 : 3; q.tag = [1, 2, 3, 3, 2][i % 5]; } });
    const L = { hosp: 'H', shelter: 'S', crash: 'X', vill: 'K' }; T.draw(S, L, 0, true); const cam = T.ctl.object; cam.fov = 26; cam.updateProjectionMatrix(); T.ctl.maxPolarAngle = 1.5; T.ctl.target.set(-0.5, 0, 24.5); cam.position.set(-9, 19, 74); T.ctl.update(); for (let i = 1; i < 5; i++) T.draw(S, L, i * 900, true);
    all.forEach(o => { if (o.isSprite && o.material.sizeAttenuation === false) o.visible = false; }); T.R.render(scene3, cam); return c.toDataURL('image/png'); });
  await p.setContent(`<!doctype html><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Overpass:wght@700;800;900"><style>
    *{margin:0;box-sizing:border-box}body{width:1600px;height:720px;position:relative;overflow:hidden;background:#cfe6ec;font-family:Overpass;color:#0f2530}
    img{position:absolute;inset:0;width:100%;height:100%}.far{filter:blur(3.5px);-webkit-mask:linear-gradient(#000 12%,transparent 34%)}
    .t{position:absolute;right:64px;bottom:56px}.tag{display:inline-block;background:#c4231c;color:#fff;font:800 21px/1 Overpass;padding:9px 13px 5px;letter-spacing:.02em}
    h1{font:900 124px/.86 Overpass;letter-spacing:-.035em;margin:15px 0 0 -6px;white-space:nowrap}.mk{width:.76em;height:.76em;margin-right:.14em;vertical-align:-.07em}p{font:700 25px/1 Overpass;margin-top:4px}
    .tri{position:absolute;left:0;right:0;bottom:0;height:22px;display:flex}.tri i{flex:1}</style>
    <img src="${shot}"><img class="far" src="${shot}">
    <div class="t"><span class="tag">LATIHAN / EXERCISE</span><h1><svg class="mk" viewBox="0 0 64 64" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="8" d="M25.24 5.86A27 27 0 0 1 38.76 5.86M43.62 7.63A27 27 0 0 1 53.98 16.32M56.57 20.80A27 27 0 0 1 58.92 34.12M58.02 39.22A27 27 0 0 1 51.26 50.92M47.29 54.25A27 27 0 0 1 34.59 58.88M29.41 58.88A27 27 0 0 1 16.71 54.25M12.74 50.92A27 27 0 0 1 5.98 39.22M5.08 34.12A27 27 0 0 1 7.43 20.80M10.02 16.32A27 27 0 0 1 20.38 7.63"/><circle cx="32" cy="32" r="16.5" fill="none" stroke="#f2b400" stroke-width="5"/><circle cx="32" cy="32" r="8.5" fill="#d9201a"/></svg>TTX Bencana</h1><p>Latihan meja bencana / Disaster tabletop exercise</p></div>
    <div class="tri"><i style="background:#d9201a"></i><i style="background:#f2b400"></i><i style="background:#1f9d3f"></i><i style="background:#1a1a1a"></i></div>`);
  await p.evaluate(() => Promise.all([[900, 124], [800, 21], [700, 25]].map(([w, z]) => document.fonts.load(`${w} ${z}px Overpass`)))); await p.waitForTimeout(500);
  const loaded = await p.evaluate(() => document.fonts.check('900 124px Overpass') && [...document.fonts].length); await p.screenshot({ path: out('header.jpg'), type: 'jpeg', quality: 90 }); console.log('ok header, fonts', loaded); }
await b.close(); srv.close();
