// Cloudflare entry point. Each room code is one Durable Object: one live copy of the exercise, saved as it runs.
import { DurableObject } from 'cloudflare:workers';
import { Room, HOLD_MS } from './room.js';

const LETTERS = 'ABCDEFGHJKMNPRSTUVWXYZ', HOUR = 3600000, KEEP = 12 * HOUR, MAX_SOCKETS = 90;
const TICK = 250, PUSH = 900, SAVE = 2000, PHONE_STALE = 30000, HOST_STALE = 90000, DROP = 120000;
const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');

// Phones, iPhones above all, ask for a video in parts. Static files here are only sent whole, so this cuts the part asked for.
async function film(req, env) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405 });
  const all = await env.ASSETS.fetch(new Request(new URL('/film.mp4', req.url), { method: 'GET' })); if (!all.ok) return all;
  const h = new Headers(all.headers), ask = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || ''); h.set('accept-ranges', 'bytes'); h.set('content-type', 'video/mp4');
  if (!ask || (!ask[1] && !ask[2])) return new Response(req.method === 'HEAD' ? null : all.body, { headers: h });
  const buf = await all.arrayBuffer(), n = buf.byteLength, from = ask[1] ? +ask[1] : Math.max(0, n - ask[2]), to = ask[1] && ask[2] ? Math.min(+ask[2], n - 1) : n - 1;
  if (from >= n || from > to) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${n}` } });
  h.set('content-range', `bytes ${from}-${to}/${n}`); h.set('content-length', String(to - from + 1));
  return new Response(req.method === 'HEAD' ? null : new Uint8Array(buf, from, to - from + 1), { status: 206, headers: h });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), ip = req.headers.get('cf-connecting-ip') || 'local';
    const origin = req.headers.get('origin'); // browsers always send it here; other websites may not use our rooms
    const foreign = origin && (() => { try { return new URL(origin).host !== url.host; } catch { return true; } })();
    const room = c => env.ROOMS.get(env.ROOMS.idFromName(c), { locationHint: 'apac-se' });
    if (url.pathname === '/api/ping') return json({ ttx: 1 });
    if (url.pathname === '/film.mp4') return film(req, env);
    if (foreign) return json({ e: 'origin' }, 403);
    if (url.pathname === '/api/rooms' && req.method === 'POST') {
      if (!(await env.CREATE_LIMIT.limit({ key: ip })).success) return json({ e: 'busy' }, 429);
      const d = await req.json().catch(() => null), st = d && typeof d.st === 'string' && /^[A-Za-z. ]{3,30}$/.test(d.st) ? d.st : 'Selangor', key = hex(16);
      for (let n = 0; n < 6; n++) { const code = Array.from(crypto.getRandomValues(new Uint8Array(4)), b => LETTERS[b % LETTERS.length]).join(''); if (await room(code).create(code, st, key)) return json({ code, key }); }
      return json({ e: 'busy' }, 503);
    }
    const m = /^\/ws\/([A-Z]{4})$/.exec(url.pathname);
    if (m) {
      if (req.headers.get('upgrade') !== 'websocket') return json({ e: 'upgrade' }, 426);
      if (!(await env.JOIN_LIMIT.limit({ key: ip })).success) return json({ e: 'busy' }, 429);
      return room(m[1]).fetch(req);
    }
    return json({ e: 'not_found' }, 404);
  }
};

export class RoomObject extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.room = null; this.timer = null; this.rate = new Map(); this.pushAt = 0; this.saveAt = 0; this.hostSeen = Date.now();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => { const d = await ctx.storage.get('room'); if (d) { this.room = new Room(d); this.run(); } });
  }
  async create(code, st, hostKey) {
    if (this.room) return false; this.room = new Room({ code, st, hostKey }); this.save(); await this.ctx.storage.setAlarm(Date.now() + KEEP); return true;
  }
  // Storage writes finish before any later message leaves, so an acknowledged order is never lost.
  save() { this.saveAt = Date.now(); this.ctx.storage.put('room', this.room.data()); }

  async fetch() {
    const [client, ws] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(ws);
    if (!this.room) ws.close(4004, 'no room'); else if (this.ctx.getWebSockets().length > MAX_SOCKETS) ws.close(4029, 'full');
    return new Response(null, { status: 101, webSocket: client });
  }
  tell(ws, t, d) { try { ws.send(JSON.stringify({ t, d })); } catch {} }
  who(ws) { return ws.deserializeAttachment(); }
  seen(ws, w) { const t = this.ctx.getWebSocketAutoResponseTimestamp(ws); return Math.max(w ? w.at : 0, t ? +t : 0); }
  live() { const now = Date.now(), out = { host: false, keys: [] }; for (const ws of this.ctx.getWebSockets()) { const w = this.who(ws); if (!w || ws.readyState !== 1) continue; const age = now - this.seen(ws, w);
      if (w.host) { if (age < HOST_STALE) out.host = true; } else if (age < PHONE_STALE) out.keys.push(w.key); if (age > DROP) try { ws.close(4008, 'stale'); } catch {} } return out; }

  webSocketMessage(ws, raw) {
    const R = this.room; if (!R) { ws.close(4004, 'no room'); return; }
    if (typeof raw !== 'string' || raw.length > 1000) return;
    const now = Date.now(), b = this.rate.get(ws) || { n: 40, at: now }; b.n = Math.min(40, b.n + (now - b.at) / 1000 * 15); b.at = now; this.rate.set(ws, b); if (b.n < 1) return; b.n--;
    let m; try { m = JSON.parse(raw); } catch { return; } if (!m || typeof m !== 'object') return;
    if (m.t === 'hi') { const w = R.hello(m.d); if (!w) { ws.close(4003, 'bad key'); return; } ws.serializeAttachment({ ...w, at: now });
      if (w.host) { this.hostSeen = now; if (R.hostBack()) this.run(); } this.save(); this.me(ws); this.push(ws); this.push(); return; }
    const w = this.who(ws); if (!w) return; const out = R.handle(w, m); if (!out) return;
    if (out.bye) { this.tell(ws, 'ack', out.ack); return this.destroy(); }
    if (!out.again) this.save(); this.tell(ws, 'ack', out.ack); if (out.seats) for (const s of this.ctx.getWebSockets()) this.me(s); this.run(); this.push();
  }
  webSocketClose(ws) { this.rate.delete(ws); try { ws.close(); } catch {} this.push(); }
  webSocketError(ws) { this.rate.delete(ws); this.push(); }

  me(ws) { const w = this.who(ws); if (w && !w.host) this.tell(ws, 'me', { roles: this.room.rolesOf(w.key) }); }
  // The full current state every time, so a phone that missed messages needs only the next one.
  push(only) {
    const R = this.room; if (!R) return; const now = Date.now();
    if (!only) { if (now - this.pushAt < 180) { this.later ||= setTimeout(() => { this.later = null; this.push(); }, 200); return; } this.pushAt = now; }
    const p = R.sim.pack(), sa = JSON.stringify({ t: 'sa', d: { a: p.a, u: p.u } }), sb = JSON.stringify({ t: 'sb', d: { c: p.c, l: p.l } }), sh = JSON.stringify({ t: 'sh', d: { inj: R.S.inj, away: R.away(this.live().keys) } });
    for (const ws of only ? [only] : this.ctx.getWebSockets()) { const w = this.who(ws); if (!w) continue; try { if (w.host) ws.send(sh); ws.send(sa); ws.send(sb); } catch {} }
  }
  run() {
    if (this.timer || !this.room || !this.room.running) return; let last = Date.now(), checked = last; this.hostSeen = last;
    this.timer = setInterval(() => {
      const R = this.room, now = Date.now(); if (R && R.running) R.tick((now - last) / 1000); last = now;
      if (R && now - checked > 5000) { checked = now; if (this.live().host) this.hostSeen = now; else if (now - this.hostSeen > HOLD_MS) R.hold(); }
      if (!R || !R.running) { clearInterval(this.timer); this.timer = null; if (R) { this.save(); this.push(); } return; }
      if (now - this.saveAt >= SAVE) this.save(); if (now - this.pushAt >= PUSH) this.push();
    }, TICK);
  }
  async destroy() {
    this.room = null; clearInterval(this.timer); this.timer = null; for (const ws of this.ctx.getWebSockets()) { this.tell(ws, 'bye', {}); try { ws.close(4000, 'closed'); } catch {} }
    await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll();
  }
  async alarm() { if (this.room && this.live().keys.length + this.live().host) await this.ctx.storage.setAlarm(Date.now() + HOUR); else await this.destroy(); }
}
