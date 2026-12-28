/* Link to the room server. Same shape as the other links in app.js: lobby, open, join -> { send, close }.
   Orders carry an id and are resent until the server answers; the server runs each id once. */
(function (root) {
'use strict';
const RELIABLE = ['seat', 'cmd', 'ctl', 'leave'], RESEND = 3000, GIVE_UP = 25000, PING = 8000, SILENT = 20000, OPEN_WAIT = 8000;
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
// Is this page served by the room server? A plain file server answers without { ttx }. If the network is only slow, assume yes.
async function found() {
  if (!/^https?:$/.test(location.protocol)) return false;
  try { const r = await fetch('/api/ping', { cache: 'no-store', signal: AbortSignal.timeout(8000) }); if (!r.ok) return false; return (await r.json()).ttx === 1; } catch (e) { return !(e instanceof SyntaxError); }
}
function Server(key) { return {
  live: true, server: true, lobby() {}, open() {},   // open rooms are not listed: players need the code
  async create(st) { const r = await fetch('/api/rooms', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ st }), signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Object.assign(new Error('create'), { status: r.status }); return r.json(); },
  async join(code, h, hostKey) {
    let ws = null, dead = false, up = false, tries = 0, heard = 0, opened = 0, retry = null; const wait = new Map(), run = hex(4); let count = 0;
    const state = s => { if (up !== s) { up = s; h.link && h.link(s); } };
    const raw = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };
    const drop = () => { if (!ws) return; const w = ws; ws = null; w.onopen = w.onmessage = w.onclose = w.onerror = null; try { w.close(); } catch {} };
    const again = now => { if (dead) return; state(false); clearTimeout(retry); retry = setTimeout(connect, now ? 0 : Math.min(2500, 400 * 2 ** tries++) * (0.6 + Math.random() * 0.8)); };
    function connect() {
      if (dead) return; drop(); opened = Date.now(); const w = ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/ws/' + code);
      w.onopen = () => { heard = Date.now(); raw({ t: 'hi', d: hostKey ? { host: 1, key: hostKey } : { key } }); for (const q of wait.values()) { q.sent = Date.now(); raw(q.m); } };
      w.onmessage = e => { heard = Date.now(); if (e.data === 'pong') return; let m; try { m = JSON.parse(e.data); } catch { return; } if (dead) return;
        if (m.t === 'ack') { wait.delete(m.d.i); if (m.d.e && h.ack) h.ack(m.d); return; }
        if (m.t === 'sa') { tries = 0; state(true); } if (m.t === 'bye') { stop(); h.bye && h.bye(); return; } h[m.t] && h[m.t](m.d); };
      w.onclose = e => { if (ws !== w) return; ws = null; if (e.code >= 4000 && e.code < 4005) { stop(); h.gone && h.gone(e.code); return; } if (e.code === 4029) tries = Math.max(tries, 4); again(); };
    }
    const beat = setInterval(() => { const now = Date.now(); if (dead) return;
      for (const [i, q] of wait) { if (now - q.at > GIVE_UP) { wait.delete(i); h.lost && h.lost(q.m); } else if (up && now - q.sent > RESEND) { q.sent = now; raw(q.m); } }
      if (ws && ws.readyState === 0 && now - opened > OPEN_WAIT) { drop(); again(); }
      else if (ws && ws.readyState === 1 && now - heard > SILENT && !document.hidden) { drop(); again(true); } }, 1000);
    const ping = setInterval(() => { if (ws && ws.readyState === 1) ws.send('ping'); }, PING);
    // Phones freeze a locked page. On waking, or when the network returns, check the line at once.
    const wake = () => { if (dead || document.hidden) return; if (!ws || ws.readyState > 1) again(true); else if (ws.readyState === 1) { const w = ws, t = Date.now(); w.send('ping'); setTimeout(() => { if (ws === w && heard < t) { drop(); again(true); } }, 2500); } };
    const off = () => state(false);
    document.addEventListener('visibilitychange', wake); addEventListener('pageshow', wake); addEventListener('online', wake); addEventListener('offline', off);
    function stop() { dead = true; clearInterval(beat); clearInterval(ping); clearTimeout(retry); document.removeEventListener('visibilitychange', wake); removeEventListener('pageshow', wake); removeEventListener('online', wake); removeEventListener('offline', off); const w = ws; ws = null; if (w) { w.onmessage = w.onclose = null; try { w.close(1000); } catch {} } }
    connect();
    return { send(t, d) { if (dead) return; const m = { t, d }; if (RELIABLE.includes(t)) { m.i = run + '-' + (++count); wait.set(m.i, { m, at: Date.now(), sent: Date.now() }); } raw(m); }, close: stop };
  }
}; }
root.Net = { found, Server, hex };
})(window);
