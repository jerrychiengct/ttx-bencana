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
