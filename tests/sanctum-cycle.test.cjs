// Oathbound balance audit v0.6, finding B01 (singleton Sanctum) and its draw cases T01 to T05.
// The live game uses the 'return' rule. The audit's proposed 'cycle' rule runs only in Combat Lab (?sanctum=cycle).
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const source=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const boot=source.lastIndexOf('setZoom();let rz;');
assert.ok(boot>0,'Locate the browser bootstrap');

function harness(cycle){
 const context={addEventListener(){},URLSearchParams,location:{search:''},EnemyRigs:{cue(){}},performance,structuredClone,Image:class{},devicePixelRatio:1,
  window:{screen:{width:1440,height:900}},document:{documentElement:{style:{}},addEventListener(){},querySelector(){return null}},
  matchMedia:()=>({matches:true}),CSS:{supports:()=>false},setTimeout(cb){cb()},clearTimeout(){}};
 return vm.runInNewContext(source.slice(0,boot)+`
  render=()=>{};flyCard=async()=>{};rigPose=()=>{};
   let testUid=100;
   const ordinary=n=>Array.from({length:n},()=>({id:'strike',u:testUid++,dturn:-1}));
   const divine=n=>Array.from({length:n},(_,i)=>({id:'judgment',u:i+1,tier:1,g:'aurel',dturn:-1}));
   return {
    setup({divineCards=1,ordinaryCards=12}={}){
     G={hero:'oath',oaths:['aurel'],hp:80,maxHp:80,gold:0,relics:[],deck:[],floor:1};screen='combat';Q=[];
     C={busy:false,lock:false,won:false,kind:'fight',turn:0,energy:3,hand:[],draw:shuf(ordinary(ordinaryCards)),disc:[],exh:[],exU:[],
      sanc:{aurel:divine(divineCards),orun:[],mora:[],varran:[]},cycle:${cycle},healed:[],once:[],egen:[],p:{block:0,st:{}},
      foes:[{i:0,k:'king',hp:999,block:0,st:{},t:0,int:{}}]};
     combatParty=[C];
    },
    // Start a turn, record the divine cards in hand, then discard the whole hand the way end of turn does.
    turn(){
     startTurn();
     const hand=C.hand.slice(),divineIds=hand.filter(c=>godOf(c)).map(c=>c.u);
     C.hand=[];hand.forEach(discardNeutral);
     return {divine:divineIds,ordinary:hand.length-divineIds.length,reshuffled:!!C.reshuf};
    },
    draw:n=>draw(n),sanc:()=>C.sanc.aurel,state:()=>C
   };
  })()`,context);
}

test('B01 still applies to the live rule: a lone Sanctum card is drawn every turn',()=>{
 const h=harness(false);h.setup();
 const turns=Array.from({length:6},()=>h.turn());
 assert.deepEqual(turns.map(t=>t.divine.length),[1,1,1,1,1,1]);
 assert.deepEqual(turns.map(t=>t.ordinary),[4,4,4,4,4,4]);
});

test('T01 cycle: a lone Sanctum card is spent until the turn after a real reshuffle',()=>{
 const h=harness(true);h.setup({divineCards:1,ordinaryCards:12});
 const t=Array.from({length:4},()=>h.turn());
 // T1 draws it. T2 has nothing eligible, so five ordinary cards. T3 reshuffles the discard pile. T4 refreshes it.
 assert.deepEqual(t.map(x=>x.divine.length),[1,0,0,1]);
 assert.deepEqual(t.map(x=>x.ordinary),[4,5,5,4]);
 assert.equal(t[2].reshuffled,true,'turn 3 draws past the 12-card pile and reshuffles');
});

test('T02 cycle: three Sanctum cards come out once each before any refresh',()=>{
 const h=harness(true);h.setup({divineCards:3,ordinaryCards:12});
 const t=Array.from({length:4},()=>h.turn());
 const drawn=t.slice(0,3).flatMap(x=>x.divine);
 assert.equal(new Set(drawn).size,3,'three distinct cards on turns 1 to 3');
 assert.equal(t[3].divine.length,0,'all spent on turn 4; the reshuffle during turn 4 refreshes them on turn 5');
});

test('T03: with no eligible Sanctum card the turn draws five ordinary cards, not a phantom slot',()=>{
 for(const cycle of [false,true]){
  const h=harness(cycle);h.setup({divineCards:0,ordinaryCards:12});
  const t=h.turn();
  assert.equal(t.divine.length,0);assert.equal(t.ordinary,5);
 }
});

test('T04 cycle: a divine card drawn and not played returns to its Sanctum spent',()=>{
 const h=harness(true);h.setup({divineCards:1,ordinaryCards:12});
 h.turn();
 assert.equal(h.sanc().length,1,'back in the Sanctum');
 assert.equal(h.sanc()[0].spent,1,'but spent');
 assert.equal(h.turn().divine.length,0,'not drawn again next turn');
});

test('T05 cycle: an empty discard never refreshes; several reshuffles give one refresh',()=>{
 const h=harness(true);h.setup({divineCards:2,ordinaryCards:30});
 h.turn();h.turn();
 const C=h.state();
 assert.equal(C.reshuf,undefined,'drawing from a full pile is not a reshuffle');
 assert.equal(h.sanc().filter(x=>x.spent).length,2,'both Sanctum cards are spent');
 // An empty discard pile with an empty draw pile does not count as a reshuffle.
 const draw=C.draw;C.draw=[];const disc=C.disc;C.disc=[];
 h.draw(1);
 assert.equal(C.reshuf,undefined,'nothing to reshuffle');
 // Two real reshuffles in the same turn.
 C.disc=draw.concat(disc).slice(0,4);h.draw(4);C.hand.forEach(c=>C.disc.push(c));C.hand=[];
 C.draw=[];h.draw(2);
 assert.equal(C.reshuf,1);
 C.disc.push(...C.hand.splice(0),...C.draw.splice(0),...draw.slice(4));
 const next=h.turn();
 assert.equal(next.divine.length,1,'one refresh at the next turn start, one divine slot');
 assert.equal(h.sanc().filter(x=>x.spent).length,1,'only the card just drawn is spent');
});
