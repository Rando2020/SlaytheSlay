const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function game(){
 const ctx=vm.createContext({addEventListener(){},URLSearchParams,location:{search:''},document:{addEventListener(){}},Image:class{},cancelAnimationFrame(){},console,performance:{now:()=>0},structuredClone,setTimeout:cb=>{cb();return 0},window:{scrollTo(){}},localStorage:{setItem(k,v){this[k]=v},getItem(k){return this[k]||null},removeItem(k){delete this[k]}}});
 for(const file of ['assets/maps/act01/registry.js','src/act-map.js','assets/rigs/registry.js','assets/rigs/player.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
 const utils=html.slice(html.indexOf('const R=n=>'),html.indexOf('/* ---------- icons and art'));
 const core=html.slice(html.indexOf('/* ---------- data ---------- */'),html.indexOf('/* ---------- input ---------- */'));
 vm.runInContext('const $=()=>null;const RM=true;const RIG={img:{},whip:0};const ART={};function rigPose(){}function swingArc(){}function muzzle(){}'+utils+core+`;render=()=>{};toast=()=>{};banner=()=>{};closeModal=()=>{MD=null};newRun('bellfounder');startCombat(['king'],'fight');C.foes[0].hp=C.foes[0].max=9999;C.energy=99;`,ctx);
 return {run:s=>vm.runInContext(s,ctx),json:s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',ctx))};
}
test('Bellfounder has a ten-card starter deck, isolated reward pools and three class relics',()=>{
 const g=game();assert.equal(g.run('G.deck.length'),10);assert.equal(g.run('G.hp'),74);
 assert.equal(g.run('G.relics[0]'),'bf_tongs');assert.equal(g.run('Object.keys(BF_CARDS).length'),16);
 assert.equal(g.run("K.salvage.colorless"),1);
 for(const rarity of [1,2,3])assert.ok(g.run(`POOL[${rarity}].length`)>=3);
 assert.ok(g.run("Object.values(POOLS.bellfounder).flat().every(id=>K[id].h==='bellfounder')"));
 for(let i=0;i<10;i++){
  assert.equal(g.run('mkShop().cards.length'),7);
  for(const tier of ['common','uncommon','elite','study']){
   const cards=g.json(`cardChoices('${tier}')`);
   assert.equal(cards.length,3);assert.equal(new Set(cards).size,3);
   assert.ok(cards.every(id=>g.run(`K[${JSON.stringify(id)}].h==='bellfounder'`)));
  }
 }
});
test('Temper scales equipment only, caps per battle and never mutates permanent upgrades',()=>{
 const g=game();g.run("G.relics=[];C.p.block=0;bfTemper(99);runCard(mk('bf_hammer',1),C.foes[0])");
 assert.equal(g.run('C.p.st.temper'),6);assert.equal(g.run('9999-C.foes[0].hp'),13);
 assert.ok(g.run('G.deck.every(c=>!c.up)'));
 g.run("G.relics.push('bf_crucible');bfTemper(99)");assert.equal(g.run('C.p.st.temper'),8);
 g.run("startCombat(['scrap'],'fight')");assert.equal(g.run('C.p.st.temper'),0);
});
test('Salvage consumes Block before debt; every incoming hit charges debt until repaired',()=>{
 const g=game();g.run("G.relics=[];C.p.block=1;bfSalvage(3,2)");assert.equal(g.run('C.p.block'),0);assert.equal(g.run('C.p.st.armorDebt'),2);
 g.run('hitMe(C.foes[0],4);hitMe(C.foes[0],4)');assert.equal(g.run('G.hp'),62);
 g.run('blk(1,1)');assert.equal(g.run('C.p.st.armorDebt'),1);assert.equal(g.run('C.p.block'),0);
 g.run('blk(4,1)');assert.equal(g.run('C.p.st.armorDebt'),0);assert.equal(g.run('C.p.block'),3);
});
test('Salvage cap rejects payment atomically and the starter relic fires once each turn',async()=>{
 const g=game();g.run("C.p.st.armorDebt=12;C.hand=[mk('bf_strip')];C.energy=3;C.p.block=0");await g.run('play(0,null)');
 assert.equal(g.run('C.hand.length'),1);assert.equal(g.run('C.energy'),3);assert.equal(g.run('C.p.st.temper'),0);
 g.run('C.p.st.armorDebt=0;bfTemper(1);bfTemper(1)');assert.equal(g.run('C.p.block'),3);
 g.run('C.turn++;bfTemper(1)');assert.equal(g.run('C.p.block'),6);
});
test('Resonance is shared with allies and consumed by one Attack hit, not direct damage',()=>{
 const g=game();g.run("bfResonate(C.foes[0],99);ddmg(C.foes[0],1)");assert.equal(g.run('C.foes[0].st.resonance'),6);
 g.run("G.hero='aether';C.resolvingType='atk';atk(C.foes[0],4);atk(C.foes[0],4)");assert.equal(g.run('9999-C.foes[0].hp'),21);
 assert.equal(g.run('C.foes[0].st.resonance||0'),0);
});
test('suppression hides Temper and smith bonuses temporarily, then restores stored values',async()=>{
 const g=game();g.run("G.relics=[];bfTemper(4);bfSuppress(1);runCard(mk('bf_hammer',1),C.foes[0]);C.foes[0].int={b:1}");
 assert.equal(g.run('9999-C.foes[0].hp'),4);assert.equal(g.run('C.p.st.temper'),4);
 assert.match(g.run("cardV(mk('bf_hammer',1))"),/Deal 4 damage/);
 await g.run('endTurn()');g.run("runCard(mk('bf_hammer',1),C.foes[0])");assert.equal(g.run('C.p.st.quenched'),0);assert.equal(g.run('C.p.st.temper'),4);
 assert.equal(g.run('9999-C.foes[0].hp'),14); // 11 damage, with 1 absorbed by enemy Block
});
test('all sixteen card definitions resolve at both smith levels through the actual play handler',async()=>{
 const ids=game().json('Object.keys(BF_CARDS)');
 for(const id of ids)for(const up of [0,1]){
  const g=game();g.run(`C.hand=[mk('${id}',${up})];C.draw=Array.from({length:10},()=>mk('bf_hammer'));C.energy=3;C.p.st.armorDebt=3;C.testUid=C.hand[0].u`);
  await g.run(`play(0,${g.run(`!!K['${id}'].tg`)?'C.foes[0]':'null'})`);
  assert.ok(g.run('Number.isFinite(G.hp)&&Number.isFinite(C.energy)&&Number.isFinite(C.foes[0].hp)'));
  assert.equal(g.run('C.lock'),false);assert.ok(g.run('C.hand.every(c=>c.u!==C.testUid)'));
 }
});
test('combat save resumes forge, debt, suppression and enemy Resonance',()=>{
 const g=game();g.run("G.travel={status:'active'};G.relics=[];bfTemper(3);bfSalvage(4,1);bfSuppress(2);bfResonate(C.foes[0],3);save();G=null;C=null;resumeRun(false)");
 assert.equal(g.run('G.hero'),'bellfounder');assert.equal(g.run('C.p.st.temper'),4);assert.equal(g.run('C.p.st.armorDebt'),4);assert.equal(g.run('C.p.st.quenched'),2);assert.equal(g.run('C.foes[0].st.resonance'),3);
});
test('two-player Resonance crosses seats while Temper and Armor Debt stay personal',async()=>{
 const g=game();g.run("openPartySetup(2);chooseClimber('bellfounder');chooseClimber('aether');for(const m of G.party)delete m.threshold;startCombat(['scrap'],'fight');G.relics=[];bfTemper(2);bfSalvage(3,1);bfResonate(C.foes[0],2);C.foes[0].hp=99");
 await g.run('endTurn()');assert.equal(g.run('activeSeat()'),1);assert.equal(g.run('C.p.st.armorDebt||0'),0);
 g.run("runCard(mk('strike'),C.foes[0])");assert.equal(g.run('C.foes[0].hp'),89);
 assert.equal(g.run('combatParty[0].p.st.temper'),3);assert.equal(g.run('combatParty[0].p.st.armorDebt'),3);
});

test('Living Forge stacks and suppressed draw forecasts match actual card rules',()=>{
 const g=game();g.run("runCard(mk('bf_masterwork'),null);runCard(mk('bf_masterwork'),null)");
 assert.equal(g.run('C.bfForge'),2);g.run('startTurn()');assert.equal(g.run('C.p.st.temper'),4);
 g.run('bfSuppress(1)');assert.equal(g.run("cardDrawCount(mk('bf_bellows',1))"),1);
});

test('starter deck finishes seeded fast and long encounters without invalid state or deadlock',async()=>{
 const results=[];
 for(const encounter of [['tick','tick'],['scrap'],['king']])for(const seed of [1,7,29]){
  const g=game();g.run(`let seed=${seed};Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);newRun('bellfounder');delete G.threshold;startCombat(${JSON.stringify(encounter)},'fight')`);
  let steps=0;
  while(g.run("screen==='combat'")&&steps++<250){
   const index=g.run("C.hand.findIndex(c=>playable(c))");
   if(index<0)await g.run('endTurn()');else await g.run(`play(${index},alive()[0])`);
   assert.ok(g.run('Number.isFinite(G.hp)&&G.hp>=0'));
   assert.ok(g.run('!C||Number.isFinite(C.energy)&&!C.lock&&!C.busy'));
  }
  assert.ok(steps<250,'encounter must terminate');
  results.push({encounter:encounter.join(','),seed,screen:g.run('screen'),hp:g.run('G.hp'),steps});
 }
 console.log('Bellfounder starter smoke (first playable card policy): '+JSON.stringify(results));
});

test('Cast Off transfers at most three Brittle, exhausts, and only Attack hits use enemy Brittle',async()=>{
 const g=game();g.run("C.p.st.armorDebt=5;C.hand=[mk('bf_cast_off')];C.energy=1");await g.run('play(0,C.foes[0])');
 assert.equal(g.run('C.p.st.armorDebt'),2);assert.equal(g.run('C.foes[0].st.armorDebt'),3);assert.equal(g.run('C.exh[0].id'),'bf_cast_off');
 g.run("runCard(mk('bf_hammer'),C.foes[0]);runCard(mk('bf_hammer'),C.foes[0]);ddmg(C.foes[0],1)");assert.equal(g.run('9999-C.foes[0].hp'),15);
 g.run('enemyBlock(C.foes[0],5)');assert.equal(g.run('C.foes[0].st.armorDebt'),0);assert.equal(g.run('C.foes[0].block'),2);
});
test('Salvage preserves Brittle with Foundry Tongs; a later ordinary Temper gain can repair it',()=>{
 const g=game();g.run('C.p.block=0;bfSalvage(3,2)');assert.equal(g.run('C.p.st.armorDebt'),3);assert.equal(g.run('C.p.block'),0);
 g.run('bfTemper(1)');assert.equal(g.run('C.p.st.armorDebt'),0);
});

test('Cast Off rejects no Brittle and transfers only available enemy capacity',async()=>{
 const g=game();g.run("C.hand=[mk('bf_cast_off')];C.energy=1");await g.run('play(0,C.foes[0])');assert.equal(g.run('C.hand.length'),1);assert.equal(g.run('C.energy'),1);
 g.run('C.p.st.armorDebt=5;C.foes[0].st.armorDebt=11');await g.run('play(0,C.foes[0])');assert.equal(g.run('C.p.st.armorDebt'),4);assert.equal(g.run('C.foes[0].st.armorDebt'),12);
});
