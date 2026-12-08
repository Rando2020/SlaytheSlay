const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '../..');
const readSource = () => fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const clean = value => JSON.parse(JSON.stringify(value));

function harness(html, tape) {
  const source = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(source, 'game script exists');
  const boot = source.lastIndexOf('setZoom();let rz;');
  assert.ok(boot > 0, 'browser bootstrap boundary exists');
  let used = 0;
  const math = Object.create(Math);
  math.random = () => {
    assert.ok(used < tape.length, 'RNG tape exhausted');
    return tape[used++];
  };
  const context = {
    addEventListener() {}, URLSearchParams, location: {search: ''},
    EnemyRigs: {cue() {}}, performance: {now: () => 0}, structuredClone,
    Image: class {}, devicePixelRatio: 1, Math: math,
    window: {screen: {width: 1440, height: 900}},
    document: {documentElement: {style: {}}, addEventListener() {}, querySelector() {return null;}},
    matchMedia: () => ({matches: true}), CSS: {supports: () => false},
    setTimeout(cb, ms) {if (ms !== 1100) cb();}, clearTimeout() {}
  };
  const api = vm.runInNewContext(source.slice(0, boot) + `
    render=()=>{};flyCard=async()=>{};rigPose=()=>{};
    return {
      setup(g,hp=20,enemyHp=30,block=0) {
        G={hero:'oath',oaths:[g],hp,maxHp:80,gold:0,relics:[],deck:[]};screen='combat';Q=[];
        C={busy:false,lock:false,won:false,kind:'fight',turn:1,energy:3,hand:[],draw:[],disc:[],exh:[],exU:[],
          sanc:{aurel:[],orun:[],mora:[],varran:[]},healed:[],once:[],egen:[],p:{block,st:{}},
          foes:[{i:0,k:'king',hp:enemyHp,max:enemyHp,block:0,st:{},t:0,int:{a:12}}]};
        combatParty=[C];combatEnemyPhase=false;return {G,C};
      },
      endTurn,play,draw,
      choose(fn){pickP=fn;},
      snapshot() {
        const card=c=>({id:c.id,u:c.u,up:c.up??0,tier:c.tier??0,g:c.g??null});
        return {screen,hp:G.hp,gold:G.gold,combat:C?{
          won:C.won,turn:C.turn,energy:C.energy,player:C.p,
          hand:C.hand.map(card),draw:C.draw.map(card),discard:C.disc.map(card),
          exhausted:C.exh.map(card),
          sanctums:Object.fromEntries(Object.entries(C.sanc).map(([g,cs])=>[g,cs.map(card)])),
          foes:C.foes.map(e=>({id:e.k,hp:e.hp,block:e.block,statuses:e.st,intent:e.int}))
        }:null};
      }
    };
  })()`, context);
  return {...api, used: () => used};
}

async function runCases(html = readSource()) {
  const results = [];
  for (const hp of [2, 3]) {
    const h = harness(html, []);
    h.setup('orun', hp, 2, 10);
    const trace = [clean(h.snapshot())];
    await h.endTurn();
    trace.push(clean(h.snapshot()));
    results.push({id: 'orun-reflection-hp-' + hp, tape: [], tapeUsed: h.used(),
      actions: ['endTurn'], trace});
  }
  {
    const tape = [0.1, 0.9, 0.4];
    const h = harness(html, tape);
    const {C} = h.setup('mora');
    C.disc = ['strike', 'guard', 'strike', 'guard'].map((id, i) => ({id, u: i + 1}));
    const trace = [clean(h.snapshot())];
    h.draw(3);
    trace.push(clean(h.snapshot()));
    results.push({id: 'reshuffle-draw', tape, tapeUsed: h.used(), actions: ['draw(3)'], trace});
  }
  for (const tier of [1, 2, 3]) {
    const h = harness(html, []);
    const {C} = h.setup('mora');
    C.hand = [{id: 'penance', u: 1, tier, g: 'mora'}, {id: 'strike', u: 2}];
    C.draw = [{id: 'guard', u: 3}, {id: 'guard', u: 4}];
    h.choose(async (_title, choices) => choices[0]);
    const trace = [clean(h.snapshot())];
    await h.play(0, null);
    trace.push(clean(h.snapshot()));
    results.push({id: 'mora-penance-' + tier, tape: [], tapeUsed: h.used(),
      actions: ['play hand[0], choose strike'], trace});
  }
  return results;
}

module.exports = {runCases, readSource};
if (require.main === module) {
  runCases().then(cases => process.stdout.write(JSON.stringify({schemaVersion: 1, cases}, null, 2) + '\n'))
    .catch(error => {console.error(error); process.exitCode = 1;});
}
