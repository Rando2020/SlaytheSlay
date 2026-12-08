const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {cases,runCase}=require('./helpers/replay-cases.cjs');
const fixturePath=path.join(__dirname,'fixtures/replay-contracts.json');

for(const def of cases)test('recorded replay '+def.id,async()=>{
  const fixture=JSON.parse(fs.readFileSync(fixturePath,'utf8'));
  const reference=fixture.cases.find(row=>row.id===def.id);
  assert.ok(reference,'reviewed case must exist');
  const actual=await runCase(def);
  assert.deepEqual(actual,reference,'first differing state/action/RNG value identifies drift');
  assert.deepEqual(await runCase(def,{tape:reference.tape}),reference,'recorded tape must replay exactly');
});

test('changed seeds change gameplay cards, not merely an RNG counter',async()=>{
  const def=cases.find(c=>c.id==='04-physical-card-conservation');
  const a=await runCase(def,{seed:123}),b=await runCase(def,{seed:987654321});
  assert.notDeepEqual(a.trace.at(-1).combat.hand.map(c=>c.u),b.trace.at(-1).combat.hand.map(c=>c.u));
});

test('a truncated RNG recording fails instead of generating replacement randomness',async()=>{
  const def=cases.find(c=>c.id==='04-physical-card-conservation');
  const reference=await runCase(def);
  await assert.rejects(runCase(def,{tape:reference.tape.slice(0,-1)}),/RNG tape exhausted/);
});
