// One exercise room: who holds which seat, and every check on an incoming message.
// No network or storage code here, so it can be tested in plain Node.
import Sim from '../public/sim.js';

export const HOLD_MS = 60000;              // pause the exercise when the host has been gone this long
const INJECTS = ['media', 'wind', 'walkin', 'rain', 'boom'], REMEMBER = 60, MAX_CLIENTS = 200;
export const validKey = k => typeof k === 'string' && /^[0-9a-f]{32}$/.test(k);
const num = v => typeof v === 'number' && Number.isFinite(v);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// Keep only the fields the engine knows, and only with the right type.
export function cleanArgs(a) {
  const o = {}; if (!a || typeof a !== 'object') return o;
  for (const k of ['u', 'w', 'd']) if (has(a, k) && typeof a[k] === 'string' && a[k].length <= 4) o[k] = a[k];
  for (const k of ['c', 'r', 'y', 'n', 'g']) if (has(a, k) && num(a[k])) o[k] = a[k];
  if (has(a, 'p') && Array.isArray(a.p) && a.p.length === 2 && a.p.every(num)) o.p = [a.p[0], a.p[1]];
  return o;
}
export const cleanName = n => String(typeof n === 'string' ? n : '').replace(/[\p{C}]/gu, '').trim().slice(0, 18) || '?';

export class Room {
  constructor(d) {
    this.code = d.code; this.hostKey = d.hostKey; this.held = d.held || 0; this.clients = d.clients || {}; this.nextId = d.nextId || 1;
    this.sim = new Sim(d.code, d.st); if (d.state) { this.sim.S = d.state; this.sim.botT = d.botT || {}; }
  }
  get S() { return this.sim.S; }
  data() { return { code: this.code, st: this.S.st, hostKey: this.hostKey, held: this.held, clients: this.clients, nextId: this.nextId, state: this.S, botT: this.sim.botT }; }
  get running() { return this.S.phase === 'run' && !this.S.paused; }

  // A phone or the host says who it is. The key is the only proof; names and roles prove nothing.
  hello(d) {
    if (!d || !validKey(d.key)) return null;
    if (d.host) return d.key === this.hostKey ? { host: 1, key: d.key } : null;
    if (!this.clients[d.key]) { if (Object.keys(this.clients).length >= MAX_CLIENTS) return null; this.clients[d.key] = { id: this.nextId++, done: [] }; }
    return { host: 0, key: d.key };
  }
  hostBack() { if (!this.held) return false; this.held = 0; this.S.paused = false; return true; }
  hold() { if (!this.running) return false; this.held = 1; this.S.paused = true; return true; }

  rolesOf(key) { const c = this.clients[key]; return c ? Sim.ROLES.filter(r => this.S.seats[r] && this.S.seats[r].peer === c.id) : []; }
  away(liveKeys) { const ids = new Set(liveKeys.map(k => this.clients[k] && this.clients[k].id)); return Sim.ROLES.filter(r => this.S.seats[r] && !ids.has(this.S.seats[r].peer)); }

  // Returns { ack, seats, bye }. `i` is the message id: a resent message gets its first answer and is not run twice.
  handle(who, m) {
    if (who.host) return this.host(m);
    const c = this.clients[who.key]; if (!c || typeof m.i !== 'string' || m.i.length > 24) return null;
    const old = c.done.find(q => q[0] === m.i); if (old) return { ack: old[1], again: true };
    const out = this.phone(c, m); if (!out) return null;
    out.ack.i = m.i; c.done.push([m.i, out.ack]); if (c.done.length > REMEMBER) c.done.shift(); return out;
  }
  phone(c, { t, d }) {
    const seats = this.S.seats; if (!d || typeof d !== 'object') return null;
    if (t === 'leave') { for (const r in seats) if (seats[r].peer === c.id) delete seats[r]; return { ack: {}, seats: true }; }
    if (!Sim.ROLES.includes(d.r)) return null; const mine = seats[d.r] && seats[d.r].peer === c.id;
    if (t === 'seat') { if (seats[d.r] && !mine) return { ack: { e: 'e_seat', r: d.r } }; seats[d.r] = { peer: c.id, name: cleanName(d.n) }; return { ack: {}, seats: true }; }
    if (t === 'cmd') {
      if (!mine) return { ack: { e: 'e_seat' } }; if (typeof d.k !== 'string' || d.k.length > 12) return { ack: { e: 'e_unknown' } };
      const e = this.sim.cmd(d.r, d.k, cleanArgs(d.a)); return { ack: e ? { e } : {} }; }
    return null;
  }
  host({ t, d, i }) {
    if (t !== 'ctl' || !d || typeof i !== 'string') return null; const S = this.S, ack = { i }, ok = { ack };
    switch (d.k) { // each one sets a value, so a resend is harmless; rain and the second explosion are guarded by the seen-id list
      case 'start': if (S.phase === 'lobby') { S.phase = 'run'; this.sim.log('*', 'call'); } return ok;
      case 'pause': S.paused = !!d.v; this.held = 0; return ok;
      case 'speed': if ([1, 2, 4].includes(d.v)) S.speed = d.v; return ok;
      case 'bots': S.bots = !!d.v; return ok;
      case 'inj': if (INJECTS.includes(d.v) && !(this.hostDone ||= []).includes(i)) { this.hostDone.push(i); if (this.hostDone.length > REMEMBER) this.hostDone.shift(); this.sim.inject(d.v); } return ok;
      case 'finish': if (S.phase === 'run') S.phase = 'end'; return ok;
      case 'free': if (Sim.ROLES.includes(d.v)) delete S.seats[d.v]; return { ack, seats: true };
      case 'bye': return { ack, bye: true };
    }
    return null;
  }
  tick(realSeconds) { let q = Math.min(1, realSeconds) * 6 * this.S.speed; while (q > 0 && this.running) { this.sim.step(Math.min(q, 1.5)); q -= 1.5; } }
}
