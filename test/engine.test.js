// Plays a whole exercise with the computer in every seat, then checks the outcome.
const assert = require('assert'), Sim = require('../public/sim.js');
const s = new Sim('TEST', 'Sarawak'); s.S.phase = 'run'; let max = 0;
while (s.S.phase === 'run' && s.S.t < 9000) { s.step(3); max = Math.max(max, ...Object.values(s.pack()).map(x => JSON.stringify(x).length)); }
const S = s.S;
assert.strictEqual(S.phase, 'end', 'the exercise should finish');
assert.strictEqual(S.lost || 0, 0, 'no preventable deaths with computer players');
assert.deepStrictEqual(Object.keys(Sim.MS).filter(k => S.ms[k] == null), [], 'every step should be reached');
assert.ok(S.cas.every(c => Sim.TAGS[c.first || c.tag] === Sim.START(Sim.CAS[c.i])), 'computer triage should match START');
assert.strictEqual(S.inside, 120, 'all residents evacuated');
assert.ok(max < 4096, 'phone messages must stay small');
console.log(`ok: finished at minute ${Math.round(S.t / 60)}, largest message ${max} bytes`);

// Triage mistakes and the review. A person holds the triage seat (and any other seat named); the computer plays the rest.
const START = Sim.START, shown = (q, c) => Sim.TAGS.indexOf(START(q.find(c)));
function triage(tag, { from = 0, seats = ['mes'], until = () => false, each = () => {} } = {}) {
  const q = new Sim('TEST', 'Sarawak'); q.S.phase = 'run'; for (const r of seats) q.S.seats[r] = { peer: 1, name: 'x' };
  while (q.S.phase === 'run' && q.S.t < 10800 && !until(q)) { q.step(3); each(q); if (q.S.t < from * 60) continue; q.cmd('mes', 'walk'); for (const c of q.S.cas) if (c.at === 1 && !c.tag) q.cmd('mes', 'tag', { c: c.i, g: tag(q, c) }); }
  return q; }
const correct = c => c.first === Sim.due(c);
{ // 1a. A wrong Black tag can be corrected, and the first tag still counts as wrong.
  const q = triage((q, c) => c.i === 0 ? 4 : shown(q, c), { until: q => q.S.cas[0].tag === 4 }); assert.strictEqual(q.cmd('mes', 'tag', { c: 0, g: 1 }), null); const c = q.S.cas[0];
  assert.deepStrictEqual([c.tag, c.first, correct(c)], [1, 4, false], 'a wrong Black tag can be corrected'); }
{ // 1b. If nobody corrects it, police send the living patient back to triage.
  const q = triage((q, c) => c.i === 0 && !c.first ? 4 : shown(q, c)), c = q.S.cas[0];
  assert.ok(!c.dead && c.at === 6, 'the living patient reaches hospital'); assert.ok(q.S.viol.some(v => v[1] === 'live_black' && v[2][0] === 0), 'the mistake is recorded');
  assert.ok(q.S.cas.every(c => c.at !== 7 || c.dead), 'only the dead go to the body holding area'); assert.strictEqual(q.S.phase, 'end'); }
for (const from of [30, 60, 75]) { // 2 and 4. Late triage that follows the shown vital signs is right, and every death is recorded.
  const q = triage(shown, { from }), P = Sim.unpack(JSON.parse(JSON.stringify(q.pack()))); assert.ok(P.cas.every(correct), 'tags that fit the patient at the time are right, minute ' + from);
  const lost = P.cas.filter(c => c.dead && Sim.CAS[c.i][1]); assert.strictEqual(lost.length, q.S.lost || 0); assert.ok(lost.every(c => c.died > 0), 'each death has a time'); assert.strictEqual(lost.length > 0, from >= 60); }
{ // 3. A Red patient left in the green area has not reached care.
  const q = triage((q, c) => c.i < 4 ? 3 : shown(q, c), { seats: ['mes', 'osmc'], until: q => q.S.cas.slice(0, 4).every(c => c.at === 4) }), P = Sim.unpack(JSON.parse(JSON.stringify(q.pack())));
  assert.ok(P.cas.slice(0, 4).every(c => c.at === 4 && !c.dead && !Sim.cared(c)), 'Red patients in the green area are not counted'); assert.ok(S.cas.filter(Sim.cared).length === 12, 'a perfect run counts all 12'); }
console.log('ok: triage corrections, late triage, reached care and deaths');
