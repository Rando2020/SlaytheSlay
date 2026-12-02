const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const game = html.match(/<script>\s*\(\(\)=>\{([\s\S]*?)\}\)\(\);\s*<\/script>/)[1];

// Run the shipped game with real action handlers and views. Only the browser
// surfaces, animation timers and local storage are substituted.
function launch(heroes, storage = new Map(), leaveThreshold = false) {
  const app = {style: {}, clientWidth: 1000};
  const modal = {style: {}};
  const noop = () => {};
  const ctx = vm.createContext({
    URLSearchParams, location:{search:""}, cancelAnimationFrame:noop,
    document: {
      documentElement: {style: {}},
      createElement: () => ({style:{}, remove:noop}),
      body: {appendChild:noop},
      addEventListener: noop,
      querySelector: q => q === '#app' ? app : q === '#modal' ? modal : q.startsWith('#modal [') ? {focus:noop} : null
    },
    window: {screen: {width: 1000, height: 700}, scrollTo: noop},
    localStorage: {
      getItem: k => storage.get(k),
      setItem: (k, v) => storage.set(k, v),
      removeItem: k => storage.delete(k)
    },
    matchMedia: () => ({matches: true}), devicePixelRatio: 1,
    Image: class {}, innerWidth: 1000, innerHeight: 700, performance,
    requestAnimationFrame: noop, addEventListener: noop, setTimeout: queueMicrotask,
    clearTimeout: noop
  });
  const run = source => vm.runInContext(source, ctx);
  for(const file of ['assets/maps/act01/registry.js','src/act-map.js','assets/rigs/registry.js','assets/rigs/player.js'])
    run(fs.readFileSync(path.join(__dirname,'..',file),'utf8'));
  run(game);
  if (heroes) {
    run("Math.random=()=>0");
    if (heroes.length > 1) run(`A.party('${heroes.length}')`);
    else run('A.new()');
    for (const hero of heroes) {
      run(`A.hero('${hero}')`);
      if(heroes.length === 1) {
        run('A.begin()');
      } else if (hero === 'oath') run('A.oathstart()');
    }
    if (!leaveThreshold) {
      while (run('screen') === 'threshold') run("A.bless('merchant')");
    }
    if (leaveThreshold) return {run, storage};
    assert.equal(run('screen'), 'map');
  }
  return {run, storage};
}


// Enemy weak spots and partner abilities from docs/design/enemy-design-v1.md.
const solo = foes => { const {run} = launch(['aether']); run(`startCombat(${JSON.stringify(foes)}, 'fight')`); return run; };
const hit = (run, i, n) => run(`C.resolvingType='atk';atk(C.foes[${i}],${n});delete C.resolvingType`);

test('Sporeling: Soft Cap pops the Sac on the third hit and Exposes it', () => {
  const run = solo(['spore']);
  run('C.foes[0].hp=200;C.foes[0].max=200;C.foes[0].st.sac=3');
  hit(run, 0, 1); hit(run, 0, 1);
  assert.equal(run('C.foes[0].st.sac'), 3);
  hit(run, 0, 1);
  assert.equal(run('C.foes[0].st.sac'), undefined);
  assert.equal(run('C.foes[0].st.exposed'), 1);
  const before = run('C.foes[0].hp'); hit(run, 0, 10);
  assert.equal(before - run('C.foes[0].hp'), 15, 'Exposed adds 50%');
});

test('Sporeling bursts for its Sac and mends its partner', async () => {
  const run = solo(['spore', 'scrap']);
  run('C.foes[1].hp-=10;C.foes[0].int={n:"Mend",mend:5,sac:1}');
  const scrapBefore = run('C.foes[1].hp');
  await run('A.end()');
  assert.equal(run('C.foes[1].hp') - scrapBefore, 8, 'Mending Spores 3 plus Mend 5');
  run('C.foes[0].st.sac=3;C.foes[0].hp=0;fell(C.foes[0])');
  assert.equal(run('C.p.st.poison'), 3);
});

test('Aether Tick: an 8+ hit while Charged Staggers it; Crystal Link charges it', async () => {
  const run = solo(['tick', 'scrap']);
  run('C.foes[0].hp=50;C.foes[0].max=50');
  hit(run, 1, 2);
  assert.equal(run('C.foes[0].st.charged'), 1, 'hitting its partner charges the Tick');
  hit(run, 0, 9);
  assert.equal(run('C.foes[0].st.charged'), undefined);
  assert.equal(run('C.foes[0].int.n'), 'Staggered');
  assert.equal(run('C.foes[0].st.exposed'), 1);
});

test('Aether Tick Lunge adds 4 per Charged', async () => {
  const run = solo(['tick']);
  run('C.foes[0].st.charged=2;C.foes[0].int={n:"Lunge",a:6};C.p.block=0');
  const before = run('G.hp');
  await run('A.end()');
  assert.equal(before - run('G.hp'), 14);
  assert.equal(run('C.foes[0].st.charged'), undefined);
});

test('Scrapclaw: Shoddy Joints and Overheat on the third Overclock', async () => {
  const run = solo(['scrap']);
  run('C.foes[0].st.weak=2;C.foes[0].int={n:"Twin Claws",a:4,x:2,joint:1};C.p.block=0');
  const before = run('G.hp');
  await run('A.end()');
  assert.equal(before - run('G.hp'), 3, 'one Weak hit of 4');
  run('C.foes[0].st.gauge=2;C.foes[0].int={n:"Overclock",str:2,b:6,gauge:1}');
  await run('A.end()');
  assert.equal(run('C.foes[0].int.n'), 'Overheated');
  assert.equal(run('C.foes[0].st.exposed'), 1);
});

test('Scrapclaw Scavenges a fallen partner', () => {
  const run = solo(['scrap', 'spore']);
  run('C.foes[1].block=5;C.foes[1].st.sac=0;C.foes[1].hp=0;fell(C.foes[1])');
  assert.equal(run('C.foes[0].st.str'), 2);
  assert.equal(run('C.foes[0].block'), 5);
});

test('Rustjaw: Reckless after Bloodscent, Pack Hunter with a partner', async () => {
  const run = solo(['rustjaw', 'mask']);
  run('C.foes[0].hp=100;C.foes[0].max=100');
  hit(run, 0, 60);
  assert.equal(run('C.foes[0].st.str'), 3);
  const before = run('C.foes[0].hp'); hit(run, 0, 8);
  assert.equal(before - run('C.foes[0].hp'), 10, 'Reckless takes 25% more');
  run('C.p.block=0;C.p.st.frail=1;C.foes[0].st.str=0');
  const hp = run('G.hp'); run('hitMe(C.foes[0],6)');
  assert.equal(hp - run('G.hp'), 9, 'Pack Hunter adds 3');
});

test('Veil Mask: Veil halves the first attack then Exposes; Shroud protects the weakest partner', async () => {
  const run = solo(['mask', 'tick']);
  run('C.foes[0].hp=100;C.foes[0].max=100;C.foes[0].st.veiled=1');
  let before = run('C.foes[0].hp'); hit(run, 0, 10);
  assert.equal(before - run('C.foes[0].hp'), 5);
  before = run('C.foes[0].hp'); hit(run, 0, 10);
  assert.equal(before - run('C.foes[0].hp'), 15);
  run('C.foes[1].hp=3;C.foes[0].int={n:"Phase",b:6,veil:2}');
  await run('A.end()');
  assert.equal(run('C.foes[1].st.veiled'), 2);
});

test('Frail cuts Block from cards', () => {
  const run = solo(['spore']);
  run('C.p.block=0;C.p.st.frail=1;blk(8)');
  assert.equal(run('C.p.block'), 6);
});

test('Stone Warden Cracks only after Shield Slam', async () => {
  const run = solo(['warden']);
  run('C.foes[0].hp=300;C.foes[0].max=300;C.p.block=200');
  hit(run, 0, 20);
  assert.equal(run('!!C.foes[0].cracked'), false);
  run('C.foes[0].int={n:"Shield Slam",a:6,slam:1}');
  await run('A.end()');
  hit(run, 0, 20);
  assert.equal(run('C.foes[0].cracked'), 1);
  assert.equal(run('keepsBlock(C.foes[0])'), false);
});

test('Juggernaut builds Momentum, a full block resets it, and Vent Cools it', async () => {
  const run = solo(['jugg']);
  run('C.foes[0].int={n:"Crushing Fist",a:12};C.p.block=0');
  await run('A.end()');
  assert.equal(run('C.foes[0].st.momentum'), 1);
  run('C.foes[0].int={n:"Crushing Fist",a:12};C.p.block=99');
  await run('A.end()');
  assert.equal(run('C.foes[0].st.momentum'), undefined);
  run('C.foes[0].int={n:"Vent",str:2,debt:2,vent:1};C.foes[0].block=12');
  await run('A.end()');
  assert.equal(run('C.foes[0].block'), 0);
  assert.equal(run('C.foes[0].st.exposed'), 1);
  assert.equal(run('C.p.st.armorDebt'), 2);
});

test('Hex Mother: Dark Rite adds Hexes, held Hexes feed Coven, exhausted Hexes Backlash', async () => {
  const run = solo(['hex']);
  run('C.foes[0].int={n:"Dark Rite",hexes:2,b:8}');
  await run('A.end()');
  assert.equal(run("C.draw.concat(C.hand,C.disc).filter(c=>c.id==='hex').length"), 2);
  run("C.hand.push(mk('hex'));C.foes[0].st.str=0");
  const hp = run('G.hp');
  run('C.foes[0].int={n:"Dark Rite",hexes:0,b:0}');
  await run('A.end()');
  assert.ok(hp - run('G.hp') >= 2);
  run("C.foes[0].block=0");
  const her = run('C.foes[0].hp');
  run("exhaust(mk('hex'))");
  assert.equal(her - run('C.foes[0].hp'), 4);
});

test('Cathedral Knight: Riposte strikes back, a tiny hit breaks its stance, Oathbreaker answers buffs', () => {
  const run = solo(['knight']);
  run('C.foes[0].st.riposte=1;C.p.block=0');
  const hp = run('G.hp'), foe = run('C.foes[0].hp');
  hit(run, 0, 12);
  assert.equal(run('C.foes[0].hp'), foe, 'the hit is blocked completely');
  assert.equal(hp - run('G.hp'), 5);
  run('C.foes[0].st.riposte=1');
  hit(run, 0, 2);
  assert.equal(run('C.foes[0].st.exposed'), 1);
  run("C.foes[0].block=0;C.lock=true;buff('str',1);C.lock=false");
  assert.equal(run('C.foes[0].block'), 1);
});

test('Hollow King: phases, the Court, Tithe and Anointed', async () => {
  const run = solo(['king']);
  run('C.foes[0].hp=121');
  hit(run, 0, 1);
  assert.equal(run('C.foes[0].phase'), 2);
  assert.equal(run('C.foes[0].int.n'), 'Hollowed');
  assert.equal(run("C.foes.map(e=>e.k).join()"), 'king,spore,tick');
  assert.equal(run('keepsBlock(C.foes[0])'), true, 'the Court guards him');
  run('C.foes[1].hp=0;C.foes[2].hp=0');
  assert.equal(run('keepsBlock(C.foes[0])'), false);
  run("C.p.st.str=2;C.p.st.dex=1;tithe(C.foes[0])");
  assert.equal(run('C.p.st.str'), 1);
  assert.equal(run('C.p.st.dex'), 0);
  run("C.p.st.anoint=1;tithe(C.foes[0])");
  assert.equal(run('C.p.st.str'), 1, 'Anointed blocks the Tithe');
  run('C.foes[0].hp=59');
  hit(run, 0, 1);
  assert.equal(run('C.foes[0].phase'), 3);
  assert.equal(run('C.foes[0].st.veiled'), 1);
});

test('every encounter pool fights a full round in solo and four-player co-op', async () => {
  for (const heroes of [['aether'], ['bellfounder'], ['oath'], ['aether','oath','bellfounder','aether']]) {
    for (const foes of [...'EASY HARD HARD3 ELITE ESCORT'.split(' ')]) {
      const {run} = launch(heroes);
      const pools = JSON.parse(run(`JSON.stringify(${foes})`));
      for (const keys of pools) {
        run(`startCombat(${JSON.stringify(keys)}, 'fight')`);
        for (let round = 0; round < 4; round++) for (let s = 0; s < heroes.length; s++) {
          if (run('C && !C.won && livingSeats().length') ) await run('A.end()');
        }
        run("G.hp=G.maxHp; if(G.party)G.party.forEach(m=>m.hp=m.maxHp)");
      }
    }
  }
});
