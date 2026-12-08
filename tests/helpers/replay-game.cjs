// Test-only browser surfaces around the shipped engine; no production RNG changes.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const root = path.resolve(__dirname, '../..');
const readSource = () => fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function launch({seed=123, heroes=['aether'], foes=['king'], lab=false, tape=null, html=readSource()}={}) {
  const storage = new Map([['unrelated-save', 'preserve-me']]);
  const app = {style:{},clientWidth:1000}, modal={style:{}};
  const noop=()=>{};
  let state=seed>>>0, used=0;
  const randomTape=[];
  const random=()=>{
    let value;
    if(tape){assert.ok(used<tape.length,'RNG tape exhausted');value=tape[used];}
    else {state=(Math.imul(state,1664525)+1013904223)>>>0;value=state/4294967296;}
    assert.ok(Number.isFinite(value)&&value>=0&&value<1,'valid RNG value');
    randomTape.push(value);used++;return value;
  };
  const ctx=vm.createContext({URLSearchParams,location:{search:lab?'?dev=combat':''},
    cancelAnimationFrame:noop,requestAnimationFrame:noop,addEventListener:noop,
    document:{documentElement:{style:{}},createElement:()=>({style:{},remove:noop}),
      body:{appendChild:noop},addEventListener:noop,
      querySelector:q=>q==='#app'?app:q==='#modal'?modal:q.startsWith('#modal [')?{focus:noop}:null},
    window:{screen:{width:1000,height:700},scrollTo:noop},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    matchMedia:()=>({matches:true}),devicePixelRatio:1,Image:class{},innerWidth:1000,innerHeight:700,
    performance:{now:()=>0},structuredClone,setTimeout:queueMicrotask,clearTimeout:noop,replayRandom:random});
  const run=code=>vm.runInContext(code,ctx,{timeout:3000});
  for(const file of ['assets/maps/act01/registry.js','src/act-map.js','assets/rigs/registry.js','assets/rigs/player.js'])
    run(fs.readFileSync(path.join(root,file),'utf8'));
  const game=html.match(/<script>\s*\(\(\)=>\{([\s\S]*?)\}\)\(\);\s*<\/script>/)?.[1];
  assert.ok(game,'locate shipped script');
  const boot=game.lastIndexOf('setZoom();let rz;');
  assert.ok(boot>0,'locate browser-only bootstrap');run(game.slice(0,boot));
  // Map/Threshold setup is fixed independently, just like existing co-op tests.
  run('Math.random=()=>0');
  if(heroes.length>1)run(`A.party('${heroes.length}')`);else run('A.new()');
  for(const hero of heroes){run(`A.hero(${JSON.stringify(hero)})`);if(heroes.length===1)run('A.begin()');else if(hero==='oath')run('A.oathstart()');}
  while(run('screen')==='threshold')run("A.bless('merchant')");
  run(`Math.random=replayRandom;startCombat(${JSON.stringify(foes)},'fight')`);
  const json=code=>JSON.parse(run('JSON.stringify('+code+')'));
  const snapshot=()=>({...json(`({screen,seat:activeSeat(),hero:G.hero,hp:G.hp,gold:G.gold,oaths:G.oaths,
    deck:G.deck.map(c=>({id:c.id,u:c.u,up:c.up??0,tier:c.tier??0,g:c.g??null})),
    party:G.party?.map(p=>({hero:p.hero,hp:p.hp,gold:p.gold})),reward:RW,
    audit:G.rewardAudit,combat:C?{turn:C.turn,energy:C.energy,p:C.p,
      seats:combatParty.map(c=>({turn:c.turn,energy:c.energy,p:c.p})),
      hand:C.hand,draw:C.draw,discard:C.disc,exhaust:C.exh,sanctums:C.sanc,
      foes:C.foes.map(e=>({id:e.k,hp:e.hp,max:e.max,block:e.block,st:e.st,intent:e.int,t:e.t}))}:null})`),
    rngUsed:used,storage:[...storage].sort(([a],[b])=>a.localeCompare(b)).map(([key,value])=>({key,sha256:createHash('sha256').update(value).digest('hex')}))});
  return {run,json,snapshot,storage,randomTape,used:()=>used};
}
module.exports={launch,readSource};
