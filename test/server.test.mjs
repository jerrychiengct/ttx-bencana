// Talks to the real server code directly: forged orders, resends, limits, 30 phones, and a server restart.
import assert from 'assert'; import fs from 'fs'; import crypto from 'crypto'; import { serve, tempStore, sleep, until } from './serve.mjs';
const ROLES = ['kom', 'traf', 'fc', 'osmc', 'mes', 'trans', 'hosp', 'apm', 'jpbd'], key = () => crypto.randomBytes(16).toString('hex');
let srv, n = 0;
async function client(code, k, host) { const ws = new WebSocket(srv.url.replace('http', 'ws') + '/ws/' + code), c = { ws, key: k, acks: {}, s: {}, count: 0, closed: 0,
    raw: x => ws.send(typeof x === 'string' ? x : JSON.stringify(x)), async ask(t, d, i = 'm' + ++n) { delete c.acks[i]; c.raw({ t, d, i }); return until(() => c.acks[i], 'answer to ' + JSON.stringify(d), 5000); } };
  ws.onmessage = e => { if (e.data === 'pong') return; const m = JSON.parse(e.data); c.count++; if (m.t === 'ack') c.acks[m.d.i] = m.d; else if (m.t === 'me') c.roles = m.d.roles; else if (m.t === 'bye') c.bye = 1; else { Object.assign(c.s, m.d); c.at = Date.now(); } };
  ws.onclose = e => c.closed = e.code; await until(() => ws.readyState === 1 || c.closed, 'open'); if (k !== null && !c.closed) c.raw({ t: 'hi', d: { key: k, host } }); return c; }
const make = async () => (await fetch(srv.url + '/api/rooms', { method: 'POST', body: '{"st":"Sarawak"}' })).json();
const store = tempStore(); srv = await serve(store);
try {
  // the film: whole, in parts (iPhones), from the end, and past the end
  const film = fs.readFileSync(new URL('../public/film.mp4', import.meta.url)), part = async (range, method = 'GET') => { const r = await fetch(srv.url + '/film.mp4', { method, headers: range ? { range } : {} }); return [r.status, Buffer.from(await r.arrayBuffer()), r.headers.get('content-range'), r.headers.get('content-type')]; };
  const all = await part(); assert.strictEqual(all[0], 200); assert.strictEqual(all[3], 'video/mp4'); assert.ok(all[1].equals(film), 'whole film');
  const p1 = await part('bytes=0-1'); assert.strictEqual(p1[0], 206); assert.strictEqual(p1[2], `bytes 0-1/${film.length}`); assert.ok(p1[1].equals(film.subarray(0, 2)));
  const p2 = await part('bytes=5000000-'); assert.strictEqual(p2[0], 206); assert.ok(p2[1].equals(film.subarray(5000000)), 'rest of the film');
  assert.ok((await part('bytes=-500'))[1].equals(film.subarray(-500)), 'end of the film'); assert.strictEqual((await part(`bytes=${film.length}-`))[0], 416); assert.strictEqual((await part('', 'HEAD'))[0], 200);

  const room = await make(); assert.match(room.code, /^[A-Z]{4}$/); assert.match(room.key, /^[0-9a-f]{32}$/);
  let host = await client(room.code, room.key, 1); await until(() => host.s.l, 'host state'); assert.strictEqual(host.s.a.st, 'Sarawak');
  assert.ok(!JSON.stringify(host.s).includes(room.key), 'keys never leave the server');

  // who may do what
  const a = await client(room.code, key()), b = await client(room.code, key());
  assert.ok(!(await a.ask('seat', { r: 'kom', n: 'Aina' })).e); assert.strictEqual((await b.ask('seat', { r: 'kom', n: 'Aina' })).e, 'e_seat', 'the same name must not take a seat');
  assert.ok(!(await b.ask('seat', { r: 'hosp', n: '<b>\u0000Badrul with a very long name' })).e); await until(() => host.s.l.seats.hosp, 'seat'); assert.strictEqual(host.s.l.seats.hosp, '<b>Badrul with a v');
  assert.strictEqual((await a.ask('cmd', { r: 'kom', k: 'fcap' })).e, 'e_not_running');
  a.raw({ t: 'ctl', d: { k: 'start' }, i: 'x1' }); a.raw({ t: 'ctl', d: { k: 'bye' }, i: 'x2' }); await sleep(300); assert.strictEqual(host.s.a.phase, 'lobby', 'a phone cannot start or close the session');
  const fake = await client(room.code, key(), 1); await until(() => fake.closed, 'fake host closed'); assert.strictEqual(fake.closed, 4003);
  const mute = await client(room.code, null); mute.raw({ t: 'cmd', d: { r: 'kom', k: 'fcap' }, i: 'q' }); await sleep(200); assert.strictEqual(mute.count, 0, 'nothing is sent before a valid key'); mute.ws.close();
  assert.ok(!(await host.ask('ctl', { k: 'start' })).e); await until(() => host.s.a.phase === 'run', 'start');
  assert.strictEqual((await b.ask('cmd', { r: 'kom', k: 'fcap' })).e, 'e_seat', 'orders for a seat held by someone else are refused');
  assert.strictEqual((await b.ask('cmd', { r: 'hosp', k: 'nope' })).e, 'e_unknown'); assert.strictEqual((await a.ask('cmd', { r: 'kom', k: 'zones', a: { r: '9', y: 20 } })).e, 'e_zone', 'wrong types are dropped');
  assert.strictEqual((await a.ask('cmd', { r: 'kom', k: 'pktk', a: { p: [1e9, 2] } })).e, 'e_point');
  for (const bad of ['', '{', 'null', '[]', '{"t":"cmd"}', '{"t":"cmd","i":"z","d":null}', '{"t":"cmd","i":"z2","d":{"r":"__proto__","k":"x"}}', JSON.stringify({ t: 'cmd', i: 'z3', d: { r: 'kom', k: 'x'.repeat(5000) } })]) a.raw(bad);

  // the same message twice counts once
  assert.ok(!(await a.ask('cmd', { r: 'kom', k: 'fcap' }, 'same')).e); assert.ok(!(await a.ask('cmd', { r: 'kom', k: 'fcap' }, 'same')).e, 'a resend gets the first answer'); assert.strictEqual((await a.ask('cmd', { r: 'kom', k: 'fcap' })).e, 'e_done');
  await until(() => host.s.a.fcap, 'fcap'); assert.strictEqual(host.s.l.log.filter(l => l[2] === 'fcap').length, 1);

  // dropped phone, new connection, same seat; host is told
  b.ws.close(); await until(() => host.s.away.includes('hosp'), 'away shown'); const b2 = await client(room.code, b.key); await until(() => b2.roles, 'roles'); assert.deepStrictEqual(b2.roles, ['hosp']); await until(() => !host.s.away.includes('hosp'), 'back');
  assert.ok(!(await b2.ask('cmd', { r: 'hosp', k: 'yellow' })).e);
  await host.ask('ctl', { k: 'free', v: 'hosp' }); await until(() => b2.roles.length === 0, 'seat freed'); assert.strictEqual((await b2.ask('cmd', { r: 'hosp', k: 'chain' })).e, 'e_seat');

  // server restart: everything comes back
  const t0 = host.s.a.t, level = host.s.a.fcap; await srv.stop(); srv = await serve(store);
  host = await client(room.code, room.key, 1); await until(() => host.s.l, 'state after restart'); assert.strictEqual(host.s.a.phase, 'run'); assert.strictEqual(host.s.a.fcap, level); assert.ok(host.s.a.t >= t0 - 20, `clock kept: ${t0} -> ${host.s.a.t}`);
  const a2 = await client(room.code, a.key); await until(() => a2.roles, 'roles'); assert.deepStrictEqual(a2.roles, ['kom']); assert.ok(!(await a2.ask('cmd', { r: 'kom', k: 'fcap' }, 'same')).e, 'message ids survive a restart');
  const t1 = host.s.a.t; await until(() => host.s.a.t > t1, 'clock runs again');

  // 30 phones: time from sending an order to seeing it on the host
  const crowd = await Promise.all(Array.from({ length: 29 }, () => client(room.code, key()))); await until(() => crowd.every(c => c.s.l), '30 phones connected');
  for (let i = 1; i < 9; i++) await crowd[i].ask('seat', { r: ROLES[i], n: 'P' + i }); const times = []; await host.ask('ctl', { k: 'bots', v: false });
  for (let i = 0; i < 40; i++) { const y = 15 + i % 20, t = performance.now(); a2.raw({ t: 'cmd', i: 'L' + i, d: { r: 'kom', k: 'zones', a: { r: 5 + i % 6, y } } }); await until(() => host.s.a.zones && host.s.a.zones[1] === y && host.s.a.zones[0] === 5 + i % 6, 'zone ' + i, 5000); times.push(performance.now() - t); await sleep(60 + i * 7 % 200); }
  times.sort((x, y) => x - y); const worst = Math.round(times.at(-1)); assert.ok(worst < 1000, `slowest order ${worst} ms`);
  const lag = crowd.map(c => Date.now() - c.at); assert.ok(Math.max(...lag) < 2500, 'all 30 phones are up to date');

  // close: data gone, everyone told, code dead
  await host.ask('ctl', { k: 'bye' }); await until(() => crowd.every(c => c.bye) && a2.bye, 'bye'); const late = await client(room.code, a.key); await until(() => late.closed, 'late'); assert.strictEqual(late.closed, 4004);
  assert.strictEqual((await fetch(srv.url + '/api/rooms', { method: 'POST', headers: { origin: 'https://example.com' }, body: '{}' })).status, 403, 'other websites are refused');
  console.log(`ok: server checks passed; 30 phones, order to host median ${Math.round(times[20])} ms, slowest ${worst} ms (this computer, no internet delay)`);
} catch (e) { console.error(e); console.error(srv.log().slice(-1500)); process.exitCode = 1; } finally { await srv.stop(); }
process.exit();
