const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {runCases, readSource} = require('./helpers/combat-replay.cjs');
const baseline = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/combat-replay.json'), 'utf8'));

test('combat traces and RNG consumption match the captured reference', async () => {
  assert.deepEqual(await runCases(), baseline.cases);
});

test('the replay is stable across fresh VM contexts', async () => {
  assert.deepEqual(await runCases(), await runCases());
});

// Each defect must complete and change a trace; a crash does not count as detection.
for (const [name, from, to] of [
  ['reflection damage', 'Math.floor(ab*.3)', 'Math.floor(ab*.1)'],
  ['shuffle range', 'const j=R(i+1)', 'const j=R(1)'],
  ['draw side effect', 'const c=C.draw.pop();c.dt=t+i*85;C.hand.push(c);', 'const c=C.draw.pop();c.dt=t+i*85;C.hand.push({...c,id:"strike"});']
]) {
  test('replay detects a plausible defect in ' + name, async () => {
    const html = readSource();
    assert.equal(html.split(from).length - 1, 1, 'mutation anchor is unique');
    const changed = await runCases(html.replace(from, to));
    assert.notDeepEqual(changed, baseline.cases, 'mutated gameplay must produce a trace difference');
  });
}
