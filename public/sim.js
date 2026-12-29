/* Simulation engine. No DOM: runs in the host page and in Node tests.
   Map is 100 x 100 units, 1 unit = 100 m. x runs east, y runs south. Time is in simulated seconds. */
(function (root) {
'use strict';
const X = [46, 72];                       // crash site
const NODES = {
  W:[0,70], S0:[10,70], S1:[18,70], J2:[37,71], X:[46,72], J3:[55,71], B1:[62,69], B2:[71,68], T1:[80,66], AP:[91,65], E:[100,64],
  KL:[10,62], SCH:[18,58], N1:[26,46], N2:[37,44], K1:[39,60], K2:[48,54], K3:[57,52], NB1:[62,46], NB2:[71,44],
  TN:[80,46], TC:[80,56], H:[90,47], F:[90,56], P:[85,51]
};
const EDGES = [['W','S0'],['S0','S1'],['S1','J2'],['J2','X'],['X','J3'],['J3','B1'],['B1','B2'],['B2','T1'],['T1','AP'],['AP','E'],
  ['S0','KL'],['S1','SCH'],['SCH','N1'],['N1','N2'],['N2','K2'],['J2','K1'],['K1','K2'],['K2','K3'],['K3','NB1'],['NB1','NB2'],['NB2','TN'],
  ['TN','TC'],['TC','T1'],['TN','H'],['TC','F'],['TC','P'],['P','H']];
const HWY = ['W','S0','S1','J2','X','J3','B1','B2','T1','AP','E'];
const ROLES = ['kom','traf','fc','osmc','mes','trans','hosp','apm','jpbd'];
const CL = [['K1',40],['K2',40],['K3',40]];         // village clusters and residents

// id, owner role, start node, minute it becomes available, needs red-zone approval, kind
const UNITS = [
  ['P1','traf','P',0,0,'pol'],['P2','traf','P',0,0,'pol'],
  ['B1','fc','F',0,1,'fire'],['B2','fc','F',0,1,'fire'],['HZ','fc','E',5,1,'haz'],
  ['A1','trans','H',0,0,'amb'],['A2','trans','H',0,0,'amb'],['A3','trans','KL',0,0,'amb'],['A4','trans','E',999,0,'amb'],['A5','trans','E',999,0,'amb'],
  ['M1','hosp','H',0,0,'med'],
  ['V1','apm','AP',0,0,'bus'],['V2','apm','AP',0,0,'bus']
];
// walks, breaths/min (0 = none after airway opened), capillary refill s, obeys commands, contaminated, start health, injury key
const CAS = [
  [0,36,3,1,1,88,0],[0,34,2,0,1,84,1],[0,24,4,0,0,86,2],[0,8,3,0,0,80,3],
  [0,24,2,1,1,95,4],[0,22,1,1,0,95,5],[0,26,2,1,0,92,6],[0,20,1,1,1,96,7],
  [1,18,1,1,0,100,8],[1,20,1,1,1,100,9],[1,22,2,1,0,100,10],[1,18,1,1,0,100,11],
  [0,0,9,0,1,0,12],[0,0,9,0,0,0,13]
];
const TAGS = ['', 'R', 'Y', 'G', 'B'];
// casualty places: 0 crash site, 1 collection point, 2 moving to base, 3 medical base, 4 green area, 5 ambulance, 6 hospital, 7 body holding area
const START = c => c[0] ? 'G' : c[1] === 0 ? 'B' : (c[1] > 30 || c[2] > 2 || !c[3]) ? 'R' : 'Y';

// milestone: role, target minute
const MS = {
  yellow:['hosp',4], warn:['apm',8], amb:['trans',8], pktk:['kom',12], closeB:['traf',12], closeA:['traf',20], zones:['kom',14], fcap:['kom',15],
  red:['hosp',12], team:['hosp',15], chain:['hosp',18], pkob:['jpbd',15], shelter:['jpbd',16], shopen:['apm',22], assess:['fc',18], decon:['fc',24],
  mbs:['osmc',20], tag1:['mes',24], sitrep:['kom',22], levrec:['kom',26], level:['jpbd',30], media:['kom',30], state:['jpbd',34], treat1:['osmc',28],
  route:['traf',26], leak:['fc',38], rescued:['fc',42], red1:['trans',42], tagall:['mes',46], stmt:['jpbd',36], evac:['apm',50], reg:['apm',58],
  bodies:['traf',55], redall:['trans',70], ended:['kom',85], stand:['hosp',90], closed:['jpbd',92]
};

const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const nodeAt = p => { let b, m = 1e9; for (const k in NODES) { if (k === 'X') continue; const d = d2(NODES[k], p); if (d < m) { m = d; b = k; } } return b; };
function hwY(x) { for (let i = 1; i < HWY.length; i++) { const a = NODES[HWY[i-1]], b = NODES[HWY[i]]; if (x <= b[0]) return a[1] + (b[1]-a[1]) * (x-a[0]) / (b[0]-a[0]); } return 64; }
function segDist(p, a, b) { const vx = b[0]-a[0], vy = b[1]-a[1], t = Math.max(0, Math.min(1, ((p[0]-a[0])*vx + (p[1]-a[1])*vy) / (vx*vx+vy*vy))); return Math.hypot(p[0]-a[0]-t*vx, p[1]-a[1]-t*vy); }
const roadDist = p => Math.min(...EDGES.map(e => segDist(p, NODES[e[0]], NODES[e[1]])));

function newState(code, st) {
  return { code, st, phase: 'lobby', t: 0, speed: 1, paused: false, bots: true, wind: [0.15, -1], rain: 0, plume: 8, leak: 0, known: 0, decon: 0,
    zones: null, pktk: null, mbs: null, mbsReq: null, fcap: 0, closeA: 0, closeB: 0, route: 0,
    hosp: { alert: 0, chain: 0, dec: 0, dirty: 0, n: [0, 0], st: 0 }, walkin: 0, level: 0, rec: 0, pkob: 0, shelter: 0, opened: 0, warned: 0, inside: 0, reg: 0,
    stateHelp: 0, media: 0, stmt: 0, exposed: 0, ev: CL.map(c => c[1]),
    units: UNITS.map(u => ({ id: u[0], p: NODES[u[2]].slice(), path: [], s: 'idle', k: '', left: 0, ok: 0, load: [], dest: '' })),
    cas: CAS.map((c, i) => ({ i, at: 0, tag: 0, h: c[5], con: c[4], tr: 0, left: 0, dead: c[1] === 0 ? 1 : 0, dest: '', moved: 0 })),
    ms: {}, log: [], viol: [], seats: {}, inj: {}, notes: [], seq: 0 };
}

class Sim {
  constructor(code, st) { this.S = newState(code, st); this.botT = {}; }
  log(r, k, ...a) { const S = this.S; S.log.push([Math.round(S.t), r, k, a, ++S.seq]); }
  viol(k, ...a) { const S = this.S; if (S.viol.some(v => v[1] === k && String(v[2]) === String(a))) return; S.viol.push([Math.round(S.t), k, a]); this.log('!', 'v_' + k, ...a); }
  done(k) { const S = this.S; if (S.ms[k] == null) S.ms[k] = Math.round(S.t); }
  U(id) { return this.S.units.find(u => u.id === id); }
  static def(id) { return UNITS.find(u => u[0] === id); }

  inPlume(p, pad = 0, any = false) { const S = this.S; if (!any && S.plume < 1) return false;
    const v = [p[0]-X[0], p[1]-X[1]], L = Math.hypot(...v), w = Math.hypot(...S.wind); if (L > (any ? 60 : S.plume) + pad) return false; if (L < 2) return true;
    return (v[0]*S.wind[0] + v[1]*S.wind[1]) / (L*w) > Math.cos(0.3 + pad*0.02); }
  site(p) { const S = this.S, r = d2(p, X), z = S.zones; return { zone: !z ? '-' : r <= z[0] ? 'R' : r <= z[1] ? 'Y' : 'G', road: Math.round(roadDist(p)*100), down: this.inPlume(p, 2, true) }; }
  ccp() { return Sim.ccpOf(this.S); }
  static ccpOf(S) { const r = (S.zones ? S.zones[0] : 7) + 1.5, west = S.mbs && S.mbs[0] < X[0], x = X[0] + (west ? -r : r); return [x, hwY(x)]; }

  route(from, to) { // Dijkstra on roads; the crash blocks the highway
    const a = nodeAt(from), b = nodeAt(to), S = this.S, D = { [a]: 0 }, prev = {}, Q = new Set(Object.keys(NODES)); Q.delete('X');
    while (Q.size) { let u = null; for (const k of Q) if (D[k] != null && (u === null || D[k] < D[u])) u = k; if (u === null || u === b) break; Q.delete(u);
      for (const [m, n] of EDGES) { const v = m === u ? n : n === u ? m : null; if (!v || !Q.has(v)) continue;
        const mid = [(NODES[u][0]+NODES[v][0])/2, (NODES[u][1]+NODES[v][1])/2]; let w = d2(NODES[u], NODES[v]); if ((S.known || S.t > 200) && this.inPlume(mid)) w *= 5;
        if (D[v] == null || D[u] + w < D[v]) { D[v] = D[u] + w; prev[v] = u; } } }
    const r = []; let k = b; while (k) { r.unshift(NODES[k].slice()); k = prev[k]; }
    if (r.length > 1 && d2(from, r[1]) < d2(r[0], r[1])) r.shift();
    if (r.length > 1 && d2(to, r[r.length-2]) < d2(r[r.length-1], r[r.length-2])) r.pop();
    r.push(to.slice()); return r; }
  send(u, to, k, dest = '') { if (d2(u.p, to) < 1.5) { u.path = []; } else u.path = this.route(u.p, to); u.s = 'move'; u.k = k; u.dest = dest; u.left = 0; }
  avail(id) { return this.S.t >= Sim.def(id)[3]*60 || ((id === 'A4' || id === 'A5') && this.S.stateHelp && this.S.t > this.S.stateHelp + 240); }

  /* Every order goes through here. Returns null, or an error key. */
  cmd(role, k, a = {}) {
    const S = this.S; if (S.phase !== 'run') return 'e_not_running';
    const pt = Array.isArray(a.p) && a.p.length === 2 && a.p.every(n => typeof n === 'number' && n >= 0 && n <= 100) ? [+a.p[0].toFixed(1), +a.p[1].toFixed(1)] : null;
    const u = a.u ? this.U(a.u) : null; if (a.u && (!u || Sim.def(a.u)[1] !== role)) return 'e_unit'; if (u && !this.avail(u.id)) return 'e_notyet';
    const C = a.c != null ? S.cas[a.c] : null, key = role + '.' + k;
    switch (key) {
      case 'kom.pktk': if (!pt) return 'e_point'; if (pt[1] > 82) return 'e_sea'; S.pktk = pt; this.done('pktk'); this.log('kom', 'pktk');
        { const s = this.site(pt); if (d2(pt, X) < 6 || s.down) this.viol('pktk_bad'); } return null;
      case 'kom.zones': { const r = +a.r, y = +a.y; if (!(r >= 5 && r <= 20 && y >= r + 4 && y <= 36)) return 'e_zone'; S.zones = [r, y]; this.done('zones'); this.log('kom', 'zones', r*100, y*100); return null; }
      case 'kom.fcap': if (S.fcap) return 'e_done'; S.fcap = 1; this.done('fcap'); this.log('kom', 'fcap'); return null;
      case 'kom.ok': { const v = this.U(a.w); if (!v || v.ok) return 'e_done'; if (!S.pktk) return 'e_pktk'; v.ok = 1; this.log('kom', 'ok', v.id); return null; }
      case 'kom.mbsok': if (!S.mbsReq) return 'e_done'; S.mbs = S.mbsReq; S.mbsReq = null; S.mbsUp = 0; { const M = this.U('M1'); this.send(M, S.mbs, 'mbs'); const s = this.site(S.mbs); this.log('kom', 'mbsok');
        if (s.zone !== 'Y') this.viol('mbs_zone'); if (s.road > 500) this.viol('mbs_road'); if (s.down) this.viol('mbs_wind'); } return null;
      case 'kom.mbsno': if (!S.mbsReq) return 'e_done'; S.mbsReq = null; this.log('kom', 'mbsno'); return null;
      case 'kom.levrec': { const n = +a.n; if (![1,2,3].includes(n)) return 'e_done'; S.rec = n; this.done('levrec'); this.log('kom', 'levrec', n); return null; }
      case 'kom.sitrep': if (!S.pktk) return 'e_pktk'; if (!S.pkob) return 'e_pkob'; S.sit = Math.round(S.t); this.done('sitrep'); this.log('kom', 'sitrep', S.cas.filter(c => c.at > 0).length, S.cas.filter(c => c.at === 6).length); return null;
      case 'kom.media': if (S.media !== 1) return 'e_nomedia'; S.media = 2; this.done('media'); this.log('kom', 'media'); return null;
      case 'kom.end': { if (S.ms.ended != null) return 'e_done'; if (S.leak < 1) return 'e_leak'; if (S.cas.some(c => c.at === 0 && !c.dead)) return 'e_trapped'; this.done('ended'); this.log('kom', 'ended'); return null; }
      case 'traf.A': case 'traf.B': if (!u) return 'e_pick'; this.send(u, k === 'A' ? NODES.J2 : NODES.J3, 'close' + k); this.log('traf', 'go_close' + k, u.id); return null;
      case 'traf.route': if (!u) return 'e_pick'; this.send(u, NODES.B2, 'route'); this.log('traf', 'go_route', u.id); return null;
      case 'traf.bodies': if (!u) return 'e_pick'; if (!S.cas.some(c => c.at === 1 && c.tag === 4)) return 'e_nobody'; this.send(u, this.ccp(), 'bodies'); this.log('traf', 'go_bodies', u.id); return null;
      case 'fc.assess': case 'fc.rescue': case 'fc.leak': case 'fc.decon': if (!u) return 'e_pick'; if (k === 'leak' && u.id !== 'HZ') return 'e_hz'; if (k === 'decon' && u.id === 'B2') return 'e_decon';
        if (k === 'decon' && S.decon) return 'e_done'; if (k === 'leak' && S.leak >= 1) return 'e_done'; if (k === 'rescue' && !S.cas.some(c => c.at === 0)) return 'e_done'; if (k === 'leak' && !S.known) return 'e_known';
        this.send(u, k === 'decon' ? this.ccp() : this.hold(), k); if (d2(u.p, X) < 4 && k !== 'decon') u.path = []; this.log('fc', 'go_' + k, u.id); return null;
      case 'osmc.mbs': if (!S.teamIn) return 'e_team'; if (!pt) return 'e_point'; if (pt[1] > 82) return 'e_sea'; if (!S.zones) return 'e_zones'; if (!S.pktk) return 'e_pktk'; S.mbsReq = pt; this.log('osmc', 'mbsreq'); return null;
      case 'osmc.treat': if (!C || C.at !== 3 || C.tr) return 'e_cas'; if (!S.mbsUp) return 'e_mbs'; if (S.cas.filter(c => c.tr === 1).length >= 3) return 'e_teams'; if (this.mbsHit()) return 'e_plume'; C.tr = 1; C.left = C.tag === 1 ? 330 : 210; this.done('treat1'); this.log('osmc', 'treat', C.i); return null;
      case 'osmc.retri': { if (!C || (C.at !== 3 && C.at !== 4)) return 'e_cas'; const n = +a.g; if (![1,2,3].includes(n)) return 'e_cas'; C.tag = n; if (n === 3) C.at = 4; else if (C.at === 4) { C.at = 2; C.left = 90; } this.log('osmc', 'retri', C.i, n); return null; }
      case 'mes.walk': if (!S.teamIn) return 'e_team'; if (!S.zones) return 'e_zones'; { const w = S.cas.filter(c => c.at === 0 && CAS[c.i][0]); if (!w.length) return 'e_done'; w.forEach(c => { c.at = 1; }); this.log('mes', 'walk', w.length); } return null;
      case 'mes.tag': { if (!S.teamIn) return 'e_team'; const g = +a.g; if (!C || C.at !== 1 || ![1,2,3,4].includes(g)) return 'e_cas'; if (!C.first) { C.first = g; C.due = TAGS.indexOf(START(this.find(C))); } C.tag = g; this.done('tag1'); this.log('mes', 'tag', C.i, g); if (S.cas.every(c => c.tag)) this.done('tagall'); return null; }
      case 'trans.scene': if (!u) return 'e_pick'; if (u.load.length) return 'e_loaded'; this.send(u, S.mbs || this.ccp(), 'scene'); this.done('amb'); this.log('trans', 'scene', u.id); return null;
      case 'trans.load': if (!u || !C) return 'e_pick'; if (u.s !== 'idle' || !S.mbs || d2(u.p, S.mbs) > 4) return 'e_notatbase'; if (C.at !== 3) return 'e_cas'; if (C.tr === 1) return 'e_treating'; if (u.load.length >= 2) return 'e_full';
        if (C.tag === 1 && u.load.some(i => S.cas[i].tag === 1)) return 'e_onered'; C.at = 5; u.load.push(C.i); if (!C.tr) this.viol('untreated', C.i); this.log('trans', 'load', C.i, u.id); return null;
      case 'trans.go': if (!u || !['HD','HN'].includes(a.d)) return 'e_pick'; if (!u.load.length) return 'e_empty'; if (u.s !== 'idle') return 'e_busy'; this.send(u, a.d === 'HD' ? NODES.H : NODES.E, 'hosp', a.d); this.log('trans', 'go' + a.d, u.id);
        if (u.load.some(i => S.cas[i].tag === 1)) this.done('red1'); return null;
      case 'hosp.yellow': if (S.hosp.alert) return 'e_done'; S.hosp.alert = 1; this.done('yellow'); this.log('hosp', 'yellow'); return null;
      case 'hosp.red': if (S.hosp.alert !== 1) return S.hosp.alert ? 'e_done' : 'e_yellow'; if (S.t < 150) return 'e_verify'; S.hosp.alert = 2; this.done('red'); this.log('hosp', 'red'); return null;
      case 'hosp.team': { const M = this.U('M1'); if (!S.hosp.alert) return 'e_yellow'; if (M.k) return 'e_done'; this.send(M, S.pktk || this.ccp(), 'team'); this.done('team'); this.log('hosp', 'team'); return null; }
      case 'hosp.chain': if (S.hosp.chain >= 3) return 'e_done'; S.hosp.chain++; this.log('hosp', 'chain' + S.hosp.chain); if (S.hosp.chain === 3) this.done('chain'); return null;
      case 'hosp.dec': if (S.hosp.dec) return 'e_done'; S.hosp.dec = 1; this.log('hosp', 'dec'); return null;
      case 'hosp.stand': if (S.ms.ended == null) return 'e_notended'; if (S.hosp.st) return 'e_done'; S.hosp.st = 1; this.done('stand'); this.log('hosp', 'stand'); return null;
      case 'apm.warn': if (S.warned) return 'e_done'; S.warned = 1; this.done('warn'); this.log('apm', 'warn'); return null;
      case 'apm.open': if (!S.shelter) return 'e_shelter'; if (S.opened) return 'e_done'; S.opened = 1; this.done('shopen'); this.log('apm', 'shopen'); return null;
      case 'apm.evac': { const n = +a.n; if (!u || !(n >= 0 && n < 3)) return 'e_pick'; if (!S.opened) return 'e_open'; if (u.load.length || u.k === 'evac') return 'e_busy'; if (!S.ev[n]) return 'e_done'; this.send(u, NODES[CL[n][0]], 'evac', n); this.log('apm', 'evac', u.id, n); return null; }
      case 'apm.reg': if (S.reg >= S.inside) return 'e_done'; S.reg = S.inside; this.log('apm', 'reg', S.reg); if (S.ms.evac != null) this.done('reg'); return null;
      case 'jpbd.pkob': if (S.pkob) return 'e_done'; S.pkob = 1; this.done('pkob'); this.log('jpbd', 'pkob'); return null;
      case 'jpbd.shelter': if (S.shelter) return 'e_done'; S.shelter = 1; this.done('shelter'); this.log('jpbd', 'shelter'); return null;
      case 'jpbd.level': { const n = +a.n; if (![1,2,3].includes(n)) return 'e_done'; if (!S.rec) return 'e_rec'; if (S.level === n) return 'e_done'; S.level = n; this.done('level'); this.log('jpbd', 'level', n); return null; }
      case 'jpbd.state': if (S.level < 2) return 'e_level'; if (S.stateHelp) return 'e_done'; S.stateHelp = S.t; this.done('state'); this.log('jpbd', 'state'); return null;
      case 'jpbd.stmt': if (!S.pkob) return 'e_pkob'; if (S.stmt) return 'e_done'; S.stmt = 1; this.done('stmt'); this.log('jpbd', 'stmt'); return null;
      case 'jpbd.close': if (S.ms.ended == null) return 'e_notended'; this.done('closed'); this.log('jpbd', 'closed'); S.phase = 'end'; return null;
    }
    return 'e_unknown';
  }
  hold() { const S = this.S, r = (S.zones ? S.zones[0] : 5) + 0.5; return [X[0] + r, hwY(X[0] + r)]; }
  mbsHit() { const S = this.S; return !!S.mbs && this.inPlume(S.mbs); }

  inject(k) { const S = this.S; if (S.phase !== 'run' || (S.inj[k] && k !== 'rain')) return; S.inj[k] = 1;
    if (k === 'wind') { S.wind = [1, -0.12]; if (S.mbs && this.inPlume(S.mbs)) this.viol('mbs_shift'); }
    if (k === 'rain') S.rain = S.rain ? 0 : 1;
    if (k === 'media') S.media = 1;
    if (k === 'boom') { S.leak = Math.min(S.leak, 1) >= 1 ? S.leak : Math.max(0, S.leak - 0.35); S.plume = Math.min(30, S.plume + 5); for (const u of S.units) if (d2(u.p, X) < 4 && !S.known) this.viol('boom', u.id); }
    if (k === 'walkin') S.walkin = S.t;
    this.log('*', 'i_' + (k === 'rain' && !S.rain ? 'dry' : k)); }

  step(dt) {
    const S = this.S; if (S.phase !== 'run' || S.paused) return; S.t += dt; const m = S.t/60;
    for (const [k, at] of [['media', 18], ['walkin', 26], ['wind', 23], ['rain', 40]]) if (!S.auto || S.auto[k] !== 0) if (m >= at && !S.inj[k]) this.inject(k);
    S.plume = S.leak >= 1 ? Math.max(0, S.plume - dt*0.03) : Math.min(26, S.plume + dt*0.028);
    CL.forEach((c, i) => { if (S.ev[i] && this.inPlume(NODES[c[0]])) S.exposed = Math.min(120, S.exposed + dt/60*(S.warned ? 0.15 : 2)); });
    if (S.walkin && !S.hosp.dec && S.t - S.walkin > 300 && !S.hosp.dirty) { S.hosp.dirty = 1; this.viol('hosp_dirty'); }
    for (const u of S.units) this.unit(u, dt);
    for (const c of S.cas) this.casualty(c, dt);
    if (S.decon) { S.dt = (S.dt || 0) + dt; if (S.dt > 55) { const c = S.cas.find(q => q.at === 1 && q.con); if (c) { c.con = 0; S.dt = 0; this.log('fc', 'deconned', c.i); } } }
    const live = S.cas.filter(c => !c.dead);
    if (S.cas.every(c => c.at > 0)) this.done('rescued');
    if (live.length && live.filter(c => START(this.find(c)) === 'R' || c.tag === 1).every(c => c.at === 6) && S.cas.every(c => c.tag)) this.done('redall');
    if (S.ev.every(n => n === 0) && !S.units.some(u => u.k === 'evac' || u.k === 'drop')) { this.done('evac'); if (S.reg >= S.inside) this.done('reg'); }
    if (S.bots) this.runBots();
  }
  find(c) { const f = CAS[c.i]; return !c.dead && c.h < 45 && START(f) === 'Y' && c.at < 6 && c.tr !== 2 ? [0, 34, 3, 1] : c.dead ? [0, 0, 9, 0] : f; }

  unit(u, dt) {
    const S = this.S, def = Sim.def(u.id);
    if (u.s === 'move') {
      const jam = !(S.closeA && S.closeB); let sp = (def[5] === 'bus' ? 0.12 : 0.16) * (S.rain ? 0.75 : 1); if (jam && u.p[1] > 63 && u.p[0] > 30 && u.p[0] < 78) sp *= 0.55; if (S.route && def[5] === 'amb') sp *= 1.25;
      let go = sp*dt; while (go > 0 && u.path.length) { const n = u.path[0], d = d2(u.p, n); if (d <= go) { u.p = n.slice(); u.path.shift(); go -= d; } else { u.p[0] += (n[0]-u.p[0])*go/d; u.p[1] += (n[1]-u.p[1])*go/d; go = 0; } }
      if (!['fire','haz'].includes(def[5]) && u.path.length && S.t > 240 && this.inPlume(u.p, -1) && d2(u.p, X) > 3) this.viol('plume_unit', u.id);
      if (!u.path.length) this.arrive(u); return; }
    if (u.s === 'wait') { if (u.ok || !S.zones) this.enter(u); return; }
    if (u.s === 'work') { u.left -= dt * (u.k === 'leak' && S.rain ? 0.8 : 1); if (u.k === 'leak') S.leak = Math.min(1, S.leak + dt/660); if (u.k === 'leak' ? S.leak >= 1 : u.left <= 0) this.finish(u); }
  }
  enter(u) { const S = this.S; u.p = [X[0] + 1.6 + (u.id === 'B2' ? 1.2 : 0), X[1] - 1 + (u.id === 'HZ' ? 2.4 : 0)]; if (!S.zones) this.viol('no_zones', u.id); u.s = 'work'; u.left = u.k === 'assess' ? 150 : u.k === 'rescue' ? 135 : 660; }
  arrive(u) {
    const S = this.S, k = u.k;
    if (['assess','rescue','leak'].includes(k)) { if (d2(u.p, X) < 5 && S.zones && d2(u.p, X) < S.zones[0] - 0.5) { this.enter(u); return; } if (u.ok || !S.zones) this.enter(u); else { u.s = 'wait'; this.log('fc', 'ask', u.id); } return; }
    if (k === 'decon') { u.s = 'work'; u.left = 150; return; }
    if (k === 'closeA' || k === 'closeB') { S[k] = 1; this.done(k); this.log('traf', k); }
    if (k === 'route') { S.route = 1; this.done('route'); this.log('traf', 'route'); }
    if (k === 'bodies') { // a living patient tagged Black is not taken away: back to triage, and noted for the review
      const q = S.cas.filter(c => c.at === 1 && c.tag === 4), dead = q.filter(c => c.dead); q.filter(c => !c.dead).forEach(c => { c.tag = 0; this.viol('live_black', c.i); });
      if (dead.length) { dead.forEach(c => { c.at = 7; }); this.done('bodies'); this.log('traf', 'bodies'); } }
    if (k === 'team') { S.teamIn = 1; this.log('hosp', S.pktk ? 'teamin' : 'teamwait'); if (!S.pktk) this.viol('no_checkin'); }
    if (k === 'mbs') { S.mbsUp = 1; this.done('mbs'); this.log('osmc', 'mbsup'); }
    if (k === 'hosp') {
      if (u.dest === 'HN' && !u.far) { u.far = 1; u.s = 'work'; u.left = 720; u.k = 'far'; return; }
      this.unload(u); }
    if (k === 'evac') { u.s = 'work'; u.left = 200; return; }
    if (k === 'drop') { S.inside += u.load.length ? u.load[0] : 0; u.load = []; this.log('apm', 'arrived', S.inside); }
    u.s = 'idle'; if (k !== 'mbs' && k !== 'team') u.k = '';
  }
  finish(u) { const S = this.S, k = u.k;
    if (k === 'assess') { S.known = 1; this.done('assess'); this.log('fc', 'assessed'); }
    if (k === 'leak') { this.done('leak'); this.log('fc', 'leaked'); }
    if (k === 'decon') { S.decon = 1; this.done('decon'); this.log('fc', 'deconup'); }
    if (k === 'rescue') { const c = S.cas.filter(q => q.at === 0).sort((a, b) => a.dead - b.dead || a.h - b.h)[0]; if (c) { c.at = 1; this.log('fc', 'rescued', c.i); if (S.cas.some(q => q.at === 0)) { u.left = 135; return; } } }
    if (k === 'far') { this.unload(u); u.p = NODES.E.slice(); }
    if (k === 'evac') { const n = u.dest; u.load = [S.ev[n]]; S.ev[n] = 0; u.s = 'move'; u.k = 'drop'; u.path = this.route(u.p, NODES.SCH); return; }
    u.s = 'idle'; u.k = ''; u.far = 0; }
  cap(i) { const S = this.S; return (i ? [3, 4, 7] : [1, 2, 4])[S.hosp.alert] - (S.hosp.dirty ? 1 : 0); }
  unload(u) { const S = this.S, d = u.dest; for (const i of u.load) { const c = S.cas[i]; c.at = 6; c.dest = d; c.moved = Math.round(S.t);
      if (d === 'HD') { const j = c.tag === 1 ? 0 : 1; if (++S.hosp.n[j] > this.cap(j)) this.viol('overload', j); } this.log('trans', 'arr' + d, i); } u.load = []; }

  // For the review. The right first tag is the one that fitted the patient when tagged, because patients get worse while waiting.
  static due(c) { return c.due || TAGS.indexOf(START(CAS[c.i])); }
  static cared(c) { return !c.dead && (c.at === 6 || (c.at === 4 && START(CAS[c.i]) === 'G')); }

  casualty(c, dt) {
    const S = this.S; if (c.at === 1 && c.tag && !(c.con && c.tag !== 4)) { if (c.tag === 3) { c.at = 4; } else if (c.tag < 3 && S.mbsUp) { c.at = 2; c.left = 90; } }
    if (c.at === 2) { c.left -= dt; if (c.left <= 0) c.at = 3; }
    if (c.tr === 1 && !this.mbsHit()) { c.left -= dt; if (c.left <= 0) { c.tr = 2; this.log('osmc', 'treated', c.i); } }
    if (c.dead || c.at === 6) return; const t = START(CAS[c.i]);
    c.h -= dt/60 * (t === 'R' ? 1.5 : t === 'Y' ? 0.75 : 0.05) * (c.tr === 2 ? 0.2 : c.tr === 1 ? 0.5 : 1);
    if (c.h <= 0) { c.h = 0; c.dead = 1; c.died = Math.round(S.t); this.log('!', 'died', c.i); S.lost = (S.lost || 0) + 1; }
  }

  /* Computer cover for empty seats: one sensible order at a time, at a human pace. */
  runBots() { const S = this.S; for (const r of ROLES) { if (S.seats[r]) continue; if (this.botT[r] == null) this.botT[r] = S.t + 50 + ROLES.indexOf(r)*7; if (S.t < this.botT[r]) continue; this.botT[r] = S.t + 24 + (S.seq*7 % 14); this.bot(r); } }
  bot(r) {
    const S = this.S, c = (k, a) => this.cmd(r, k, a) === null, m = S.t/60, free = id => { const u = this.U(id); return this.avail(id) && u.s === 'idle' ? u : null; };
    if (r === 'kom') return m > 3 && ((!S.pktk && c('pktk', { p: [61, 65.5] })) || (!S.zones && c('zones', { r: 9, y: 20 })) || (!S.fcap && c('fcap')) || S.units.some(u => u.s === 'wait' && !u.ok && c('ok', { w: u.id })) ||
      (S.mbsReq && c('mbsok')) || (S.media === 1 && c('media')) || (!S.sit && m > 15 && c('sitrep')) || (!S.rec && m > 14 && c('levrec', { n: 2 })) || (S.sit && S.t - S.sit > 1200 && c('sitrep')) || (S.cas.every(q => q.dead || q.at === 6 || q.at === 4) && S.ev.every(n => !n) && !S.units.some(u => u.k === 'evac' || u.k === 'drop') && c('end')));
    if (r === 'traf') return (!S.closeB && free('P1') && c('B', { u: 'P1' })) || (!S.closeA && free('P2') && c('A', { u: 'P2' })) || (S.closeB && !S.route && free('P1') && c('route', { u: 'P1' })) || (S.closeA && S.cas.every(q => q.at) && S.cas.some(q => q.at === 1 && q.tag === 4) && ((free('P2') && c('bodies', { u: 'P2' })) || (free('P1') && c('bodies', { u: 'P1' }))));
    if (r === 'fc') { if (!S.zones && m < 9) { return (d2(this.U('B1').p, NODES.F) < 1 && free('B1') && S.t > 60 && this.idleGo('B1')); }
      return (!S.known && !S.units.some(u => u.k === 'assess') && free('B1') && c('assess', { u: 'B1' })) || (S.leak < 1 && free('HZ') && c('leak', { u: 'HZ' })) || (S.known && !S.decon && free('B1') && c('decon', { u: 'B1' })) || (S.cas.some(q => q.at === 0) && ((free('B2') && c('rescue', { u: 'B2' })) || (S.decon && free('B1') && c('rescue', { u: 'B1' })))); }
    if (r === 'osmc') { if (S.zones && S.pktk && !S.mbsReq && (!S.mbs || this.mbsHit())) return c('mbs', { p: S.mbs ? [28, 70] : [59, 73.5] }); if (this.U('M1').k !== 'mbs' && S.mbs) return;
      const wrong = S.cas.find(q => q.at === 4 && START(this.find(q)) !== 'G' && !q.dead); if (wrong) return c('retri', { c: wrong.i, g: START(this.find(wrong)) === 'R' ? 1 : 2 });
      const q = S.cas.filter(q => q.at === 3 && !q.tr && !q.dead).sort((a, b) => a.tag - b.tag || a.h - b.h)[0]; return q && c('treat', { c: q.i }); }
    if (r === 'mes') { if (S.zones && S.cas.some(q => q.at === 0 && CAS[q.i][0])) return c('walk'); const q = S.cas.find(q => q.at === 1 && !q.tag); return q && c('tag', { c: q.i, g: TAGS.indexOf(START(this.find(q))) }); }
    if (r === 'trans') { const A = ['A1','A2','A3','A4','A5'].map(free).filter(Boolean);
      for (const u of A) { const at = S.mbs && d2(u.p, S.mbs) < 4; if (!at) { if (u.load.length) return c('go', { u: u.id, d: S.hosp.n[0] < this.cap(0) ? 'HD' : 'HN' }); if (!u.load.length && (S.mbs || !S.ms.amb || m < 6) && S.cas.some(q => !q.dead && q.at < 5 && q.at !== 4) && d2(u.p, S.mbs || this.ccp()) > 4) return c('scene', { u: u.id }); continue; }
        const q = S.cas.filter(q => q.at === 3 && q.tr === 2 && !q.dead && !(q.tag === 1 && u.load.some(i => S.cas[i].tag === 1))).sort((a, b) => a.tag - b.tag)[0];
        if (q && u.load.length < 2) return c('load', { u: u.id, c: q.i }); if (u.load.length && (u.load.length === 2 || !S.cas.some(q => q.tr === 1))) { const red = u.load.some(i => S.cas[i].tag === 1); return c('go', { u: u.id, d: S.hosp.n[red ? 0 : 1] < this.cap(red ? 0 : 1) ? 'HD' : 'HN' }); } } return; }
    if (r === 'hosp') return (!S.hosp.alert && c('yellow')) || (S.hosp.alert === 1 && m > 5 && c('red')) || (S.hosp.alert && !this.U('M1').k && c('team')) || (S.hosp.chain < 3 && c('chain')) || (S.walkin && !S.hosp.dec && c('dec')) || (S.ms.ended != null && !S.hosp.st && c('stand'));
    if (r === 'apm') return (!S.warned && c('warn')) || (!S.opened && c('open')) || (S.opened && ['V1','V2'].some(id => free(id) && [2, 0, 1].some(n => S.ev[n] && !S.units.some(u => u.k === 'evac' && u.dest === n) && !this.inPlume(NODES[CL[n][0]]) && c('evac', { u: id, n })))) || (S.inside > S.reg && c('reg'));
    if (r === 'jpbd') return (m > 4 && !S.pkob && c('pkob')) || (m > 6 && !S.shelter && c('shelter')) || (S.rec && S.level !== S.rec && c('level', { n: S.rec })) || (!S.stateHelp && S.level > 1 && c('state')) || (S.media && !S.stmt && c('stmt')) || (S.ms.stand != null && c('close'));
  }
  idleGo(id) { const u = this.U(id); this.send(u, this.hold(), 'assess'); this.log('fc', 'go_assess', id); return true; }

  /* Small messages for phones: each part stays under the 4 KB limit. */
  pack() { const S = this.S, r = n => Math.round(n*10)/10; return {
    a: { code: S.code, st: S.st, phase: S.phase, t: Math.round(S.t), speed: S.speed, paused: S.paused, bots: S.bots, wind: S.wind, rain: S.rain, plume: r(S.plume), leak: Math.round(S.leak*100)/100, known: S.known, decon: S.decon, zones: S.zones, pktk: S.pktk, mbs: S.mbs, mbsUp: S.mbsUp || 0, teamIn: S.teamIn || 0, mbsReq: S.mbsReq, fcap: S.fcap, closeA: S.closeA, closeB: S.closeB, route: S.route,
      hosp: S.hosp, walkin: S.walkin ? 1 : 0, level: S.level, rec: S.rec, pkob: S.pkob, shelter: S.shelter, opened: S.opened, warned: S.warned, inside: S.inside, reg: S.reg, stateHelp: S.stateHelp ? Math.round(S.stateHelp) : 0, media: S.media, stmt: S.stmt, sit: S.sit || 0, exposed: Math.round(S.exposed), ev: S.ev, seq: S.seq, lost: S.lost || 0 },
    u: S.units.map(u => [r(u.p[0]), r(u.p[1]), u.s, u.k, Math.max(0, Math.round(u.left)), u.ok, u.load, u.dest]),
    c: S.cas.map(c => [c.at, c.tag, Math.round(c.h), c.con, c.tr, Math.max(0, Math.round(c.left)), c.dead, c.dest, c.moved, c.first || 0, c.due || 0, c.died || 0]),
    l: { end: S.phase === 'end' ? 1 : 0, viol: S.phase === 'end' ? S.viol.slice(0, 30) : [], log: S.log.slice(-14), ms: S.ms, seats: Object.fromEntries(Object.entries(S.seats).map(([k, v]) => [k, v.name])) } }; }
  static unpack(o) { const S = Object.assign(newState('', ''), o.a); if (o.u) S.units = o.u.map((q, i) => ({ id: UNITS[i][0], p: [q[0], q[1]], path: [], s: q[2], k: q[3], left: q[4], ok: q[5], load: q[6], dest: q[7] }));
    if (o.c) S.cas = o.c.map((q, i) => ({ i, at: q[0], tag: q[1], h: q[2], con: q[3], tr: q[4], left: q[5], dead: q[6], dest: q[7], moved: q[8], first: q[9], due: q[10], died: q[11] })); if (o.l) { S.log = o.l.log; S.ms = o.l.ms; S.viol = o.l.viol || []; S.seats = Object.fromEntries(Object.entries(o.l.seats).map(([k, v]) => [k, { name: v }])); } return S; }
}
Object.assign(Sim, { X, NODES, EDGES, HWY, ROLES, CL, UNITS, CAS, MS, TAGS, START, d2, hwY, roadDist });
root.Sim = Sim; if (typeof module !== 'undefined') module.exports = Sim;
})(typeof window !== 'undefined' ? window : globalThis);
