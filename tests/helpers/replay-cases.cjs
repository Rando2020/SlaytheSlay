const assert = require('node:assert/strict');
const {launch} = require('./replay-game.cjs');

const cases=[
  {id:'01-attack-block',setup:"G.relics=[];C.hand=[mk('strike')];C.energy=3;C.foes[0].hp=100;C.foes[0].block=4",
    actions:["play(0,C.foes[0])"],check:h=>{assert.equal(h.run('C.energy'),2);assert.equal(h.run('C.foes[0].hp'),98);assert.equal(h.run('C.foes[0].block'),0);assert.equal(h.run('C.disc.length'),1);}},
  {id:'02-enemy-intent',setup:'G.relics=[];C.foes[0].int={a:7};C.p.block=5',actions:['A.end()'],
    check:(h,trace)=>{assert.equal(h.run('G.hp'),trace[0].hp-2);assert.equal(h.run('C.foes[0].t'),1);assert.equal(h.run('C.turn'),2);}},
  {id:'03-status-expiry',setup:'G.relics=[];C.p.st.poison=3;C.p.st.weak=1;C.foes[0].int={b:1}',actions:['A.end()'],
    check:(h,trace)=>{assert.equal(h.run('G.hp'),trace[0].hp-3);assert.equal(h.run('C.p.st.poison'),2);assert.equal(h.run('C.p.st.weak||0'),0);}},
  {id:'04-physical-card-conservation',setup:"C.hand=[];C.draw=[];C.disc=Array.from({length:15},()=>mk('strike'));globalThis.cardIDs=C.disc.map(c=>c.u).sort((a,b)=>a-b)",actions:['draw(20)'],
    check:h=>{assert.equal(h.run('C.hand.length'),10);assert.equal(h.run('C.draw.length'),5);assert.deepEqual(h.json('[...C.hand,...C.draw,...C.disc,...C.exh].map(c=>c.u).sort((a,b)=>a-b)'),h.json('cardIDs'));}},
  {id:'05-energy-refusal-and-draw-budget',setup:"G.relics=[];C.hand=[mk('strike')];C.energy=0;C.draw=Array.from({length:20},()=>mk('guard'));C.disc=[]",actions:['play(0,C.foes[0])','C.hand=[];startTurn()'],
    check:(h,trace)=>{assert.deepEqual(trace[1],trace[0],'unaffordable play is atomic');assert.equal(h.run('C.energy'),3);assert.equal(h.run('C.hand.length'),5);}},
  {id:'06-divine-draw-and-return',options:{heroes:['oath']},setup:"G.relics=[];G.oaths=['mora'];C.hand=[];C.disc=[];C.draw=Array.from({length:20},()=>mk('guard'));C.sanc.mora=[{...mk('penance'),tier:2,g:'mora',dturn:-1}];globalThis.divUID=C.sanc.mora[0].u;pickP=async(_t,choices)=>choices[0]",
    actions:['startTurn()','play(C.hand.findIndex(c=>c.u===divUID),null)'],
    check:(h,trace)=>{assert.equal(trace[1].combat.hand.length,5);assert.equal(trace[1].combat.hand.filter(c=>c.u===h.run('divUID')).length,1);assert.equal(h.run('C.sanc.mora.filter(c=>c.u===divUID).length'),1);assert.equal(h.run('C.exh.length'),1);}},
  {id:'07-dual-oath',options:{heroes:['oath']},setup:"G.relics=['twin'];G.oaths=['aurel','mora'];C.hand=[];C.disc=[];C.draw=Array.from({length:20},()=>mk('strike'));C.sanc.aurel=[{...mk('invoke'),tier:1,g:'aurel',dturn:-1}];C.sanc.mora=[{...mk('invoke'),tier:1,g:'mora',dturn:-1}];globalThis.divIDs=[C.sanc.aurel[0].u,C.sanc.mora[0].u]",
    actions:['startTurn()','ddraw(1)'],check:h=>{assert.equal(h.run('C.hand.filter(c=>divIDs.includes(c.u)).length'),2);assert.ok(h.run('divIDs.every(u=>[...C.hand,...C.sanc.aurel,...C.sanc.mora].filter(c=>c.u===u).length===1)'));}},
  {id:'08-temper-salvage-brittle',options:{heroes:['bellfounder']},setup:"G.relics=[];C.p.st.temper=0;C.p.st.armorDebt=0;C.p.block=1;C.hand=[mk('bf_cast_off')];C.energy=3",
    actions:['bfSalvage(3,2)','play(0,C.foes[0])',"runCard(mk('bf_hammer',1),C.foes[0])"],check:(h,trace)=>{assert.equal(trace[1].combat.p.block,0);assert.equal(trace[1].combat.p.st.temper,2);assert.equal(trace[1].combat.p.st.armorDebt,2);assert.equal(h.run('C.p.st.armorDebt'),0);assert.equal(h.run('C.foes[0].st.armorDebt'),2);assert.equal(trace[2].combat.foes[0].hp-trace[3].combat.foes[0].hp,11,'smith upgrade plus Temper plus enemy Brittle');assert.equal(h.run("C.exh.filter(c=>c.id==='bf_cast_off').length"),1);assert.ok(h.run('G.deck.every(c=>!c.up)'));}},
  {id:'09-coop-phase-and-scaling',options:{heroes:['aether','aether'],foes:['tick']},setup:'C.foes[0].int={a:4,x:2};C.p.block=6',actions:['A.end()','A.end()'],
    check:(h,trace)=>{assert.equal(trace[1].seat,1);assert.equal(trace[1].combat.foes[0].t,0);assert.equal(trace[2].seat,0);assert.equal(h.run('partyMember(0).hp'),68);assert.equal(h.run('partyMember(1).hp'),62);const solo=launch({seed:123,foes:['tick']});assert.equal(trace[0].combat.foes[0].max,solo.run('C.foes[0].max')*2);}},
  {id:'10-rewards-once',options:{foes:['tick']},setup:'C.foes[0].hp=0;globalThis.beforeGold=G.gold',actions:['winCombat()','A.inspectreward("0");A.rcard()','A.rcard()'],
    check:(h,trace)=>{assert.equal(h.run('screen'),'reward');assert.ok(h.run('G.gold-beforeGold>=7&&G.gold-beforeGold<=17'));assert.equal(h.run('G.rewardAudit[0].killGold'),5);assert.equal(h.run('G.deck.length'),trace[0].deck.length+1);assert.deepEqual(trace[3],trace[2],'duplicate claim has no effect');}},
  {id:'11-lab-save-isolation',options:{lab:true},actions:['save()','load();wipe()'],
    check:(h,trace)=>{assert.deepEqual(trace[1].storage,trace[0].storage);assert.deepEqual(trace[2].storage,trace[0].storage);assert.equal(h.run('load()'),null);assert.equal(h.storage.get('unrelated-save'),'preserve-me');}},
  {id:'12-save-resume-roundtrip',options:{heroes:['bellfounder']},setup:'G.travel={status:"active"};G.relics=[];bfTemper(3);bfSalvage(4,1);bfSuppress(2);bfResonate(C.foes[0],3)',actions:['save()','G=null;C=null;resumeRun(false)'],
    check:h=>{assert.equal(h.run('G.hero'),'bellfounder');assert.equal(h.run('C.p.st.temper'),4);assert.equal(h.run('C.p.st.armorDebt'),4);assert.equal(h.run('C.p.st.quenched'),2);assert.equal(h.run('C.foes[0].st.resonance'),3);assert.equal(h.storage.get('unrelated-save'),'preserve-me');}}
];

async function runCase(def,{tape=null,html,seed=123}={}){
  const h=launch({...def.options,seed,tape,html});
  if(def.setup)h.run(def.setup);
  const trace=[h.snapshot()];
  for(const action of def.actions){await h.run(action);trace.push(h.snapshot());}
  def.check(h,trace);
  return {id:def.id,seed,actions:def.actions,tape:h.randomTape,tapeUsed:h.used(),trace};
}
module.exports={cases,runCase};
if(require.main===module)(async()=>{
  const rows=[];for(const def of cases)rows.push(await runCase(def));
  process.stdout.write(JSON.stringify({schemaVersion:2,cases:rows})+'\n');
})().catch(error=>{console.error(error);process.exitCode=1;});
