// Hex Mother's Hex curse and the Hollow King's second phase.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const source=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const boot=source.lastIndexOf('setZoom();let rz;');
assert.ok(boot>0,'Locate the browser bootstrap');

function harness(foe){
 const context={addEventListener(){},URLSearchParams,location:{search:''},EnemyRigs:{cue(){}},performance,structuredClone,Image:class{},devicePixelRatio:1,
  window:{screen:{width:1440,height:900}},document:{documentElement:{style:{}},addEventListener(){},querySelector(){return null}},
  matchMedia:()=>({matches:true}),CSS:{supports:()=>false},setTimeout(cb){cb()},clearTimeout(){}};
 return vm.runInNewContext(source.slice(0,boot)+`
  render=()=>{};flyCard=async()=>{};rigPose=()=>{};
  G={hero:'aether',oaths:[],hp:60,maxHp:70,gold:0,relics:[],deck:[],floor:6};screen='combat';Q=[];
  const max=${JSON.stringify(foe.max)};
  C={busy:false,lock:false,won:false,kind:'elite',turn:1,energy:3,hand:[],draw:Array.from({length:20},()=>mk('defend')),disc:[],exh:[],exU:[],
   sanc:{aurel:[],orun:[],mora:[],varran:[]},healed:[],once:[],egen:[],p:{block:0,st:{}},
   foes:[{i:0,k:${JSON.stringify(foe.k)},hp:max,max,block:0,st:{},t:0,int:EN[${JSON.stringify(foe.k)}].ai(0)}]};
  combatParty=[C];
  return {EN,G,C,K,POOLS,rage,endTurn,mk,foe:()=>C.foes[0],state:()=>C};
 })()`,context);
}

test('Hollow King: phase 1 cycles its four original moves',()=>{
 const h=harness({k:'king',max:180});
 const names=[0,1,2,3,4].map(t=>h.EN.king.ai(t,h.foe()).n);
 assert.deepEqual(names,['Crown of Thorns','Twin Edicts','Hollow Verdict','Decree','Crown of Thorns']);
});

test('Hollow King: dropping below half HP cracks the crown once',()=>{
 const h=harness({k:'king',max:180}),king=h.foe();
 Object.assign(king,{t:3,st:{weak:2,vuln:1,poison:4,str:4}});
 king.hp=91;h.rage(king);
 assert.equal(king.ph2,undefined,'exactly half HP is not below half');
 king.hp=89;h.rage(king);
 assert.equal(king.ph2,3);
 assert.deepEqual({...king.st},{str:6},'sheds Weak, Vulnerable and Poison, gains 2 Strength');
 assert.equal(king.int.n,'Shatter the Throne','intent switches at once');
 king.hp=40;h.rage(king);
 assert.equal(king.st.str,6,'the crack happens only once');
});

test('Hollow King: phase 2 cycles its three new moves from the turn it cracked',()=>{
 const h=harness({k:'king',max:180}),king=h.foe();
 king.t=5;king.hp=80;h.rage(king);
 const names=[5,6,7,8].map(t=>h.EN.king.ai(t,king).n);
 assert.deepEqual(names,['Shatter the Throne','Crown Reforged','Abyssal Verdict','Shatter the Throne']);
});

test('Hex Mother: Dark Rite shuffles two Hex curses into the discard pile',async()=>{
 const h=harness({k:'hex',max:70}),C=h.state();
 h.foe().t=1;h.foe().int=h.EN.hex.ai(2);
 assert.equal(h.foe().int.n,'Dark Rite');
 const discardBefore=C.disc.length;
 await h.endTurn();
 assert.equal(h.state().disc.filter(c=>c.id==='hex_curse').length+h.state().hand.filter(c=>c.id==='hex_curse').length+h.state().draw.filter(c=>c.id==='hex_curse').length,2);
 assert.ok(discardBefore===0);
});

test('Hex Mother: a Hex left in hand costs 2 HP and exhausts at end of turn',async()=>{
 const h=harness({k:'hex',max:70}),C=h.state();
 h.foe().int={n:'Wait'};
 C.hand=[h.mk('hex_curse'),h.mk('hex_curse'),h.mk('defend')];
 const hp=h.G.hp;
 await h.endTurn();
 assert.equal(h.G.hp,hp-4);
 assert.equal(h.state().exh.filter(c=>c.id==='hex_curse').length,2);
 assert.ok(!h.state().disc.some(c=>c.id==='hex_curse'),'exhausted, not discarded');
});

test('Hex curses never enter card rewards',()=>{
 const h=harness({k:'hex',max:70});
 assert.equal(h.K.hex_curse.t,'curse');
 for(const hero in h.POOLS)for(const rarity in h.POOLS[hero])assert.ok(!h.POOLS[hero][rarity].includes('hex_curse'));
});
