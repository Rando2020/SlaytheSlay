const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({});
for(const f of ['bellfounder-data','bellfounder'])vm.runInContext(fs.readFileSync(path.join(root,'assets/rigs',f+'.js'),'utf8'),ctx);
const {data,rig}=vm.runInContext('({data:BellfounderData,rig:BellfounderRig})',ctx);
test('source and all eight attachments resolve without parent cycles',()=>{
 assert.ok(fs.existsSync(path.join(root,data.source)));assert.equal(data.order.length,8);
 for(const [key,p]of Object.entries(data.parts)){
  const seen=new Set([key]);let parent=p.parent;while(parent){assert.ok(data.parts[parent]);assert.ok(!seen.has(parent));seen.add(parent);parent=data.parts[parent].parent;}
  assert.ok(p.path.length>=3);assert.ok(p.box.slice(2).every(n=>n>0));
 }
 assert.equal(data.parts.hammer.parent,'hammerArm');assert.equal(data.parts.shield.parent,'shieldArm');
});
test('nonterminal clips recover to rest, idle is seamless and feet stay planted',()=>{
 for(const state of Object.keys(data.clips)){
  for(let i=0;i<=100;i++){const p=rig.pose(state,i/100);assert.ok(Object.values(p).every(Number.isFinite));assert.equal(p.leftLeg,undefined);assert.equal(p.rightLeg,undefined);}
  if(!data.clips[state].terminal){const start=rig.pose(state,0),end=rig.pose(state,1);for(const key in start)assert.ok(Math.abs(start[key]-end[key])<1e-8);}
 }
 assert.ok(rig.pose('attack',.56).hammerArm<-70);assert.ok(rig.pose('block',.42).shieldForearm<-15);
 assert.ok(rig.pose('hit',.18).torso<0);
});
test('death fades monotonically to a terminal pose and temper uses its own contact cue',()=>{
 assert.equal(data.clips.death.terminal,true);let previous=1;
 for(let i=0;i<=100;i++){const alpha=rig.opacity('death',i/100);assert.ok(alpha>=0&&alpha<=previous);previous=alpha;}
 assert.equal(previous,0);assert.equal(rig.opacity('idle',0),1);
 assert.notEqual(rig.pose('death',1).torso,0);
 assert.equal(data.clips.temper.impact,.5);assert.ok(rig.pose('temper',.5).head>0);
});
test('equipment grips follow articulated forearms through every clip',()=>{
 for(const state of Object.keys(data.clips))for(let i=0;i<=100;i++){
  const m=rig.matrices(rig.pose(state,i/100));
  for(const [equipment,arm,grip]of [['hammer','hammerForearm',[243,597]],['shield','shieldForearm',[665,602]]]){
   const a=rig.point(m[equipment],grip),b=rig.point(m[arm],grip);
   assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-8);
  }
  for(const leg of ['leftLeg','rightLeg'])assert.deepEqual(Array.from(m[leg]),[1,0,-0,1,0,0]);
  assert.ok(Object.values(m).flat().every(Number.isFinite));
 }
});
test('elbow pivots remain connected and secondary motion settles at clip boundaries',()=>{
 for(const state of Object.keys(data.clips))for(let i=0;i<=100;i++){
  const m=rig.matrices(rig.pose(state,i/100));
  for(const key of ['hammerForearm','shieldForearm']){
   const b=rig.bones[key],a=rig.point(m[key],b.pivot),parent=rig.point(m[b.parent],b.pivot);
   assert.ok(Math.hypot(a[0]-parent[0],a[1]-parent[1])<1e-8);
  }
 }
 for(const key of ['coat','hair'])assert.notEqual(rig.pose('idle',.25)[key],0);
 assert.equal(new Set(rig.layers.map(l=>l.sprite)).size,8);
 for(const l of rig.layers)assert.ok(fs.existsSync(path.join(root,'assets/heroes/bellfounder',l.sprite.toLowerCase()+'.png')));
});
test('hammer and shield silhouettes stay inside the viewport throughout all clips',()=>{
 for(const state of Object.keys(data.clips))for(let i=0;i<=100;i++){
  const m=rig.matrices(rig.pose(state,i/100));
  for(const key of ['hammer','shield']){
   const part=data.parts[key];
   for(const [x,y]of part.path){
    const q=rig.point(m[key],[part.at[0]+(x-part.box[0])*part.scale,part.at[1]+(y-part.box[1])*part.scale]);
    assert.ok(q[0]>-270&&q[0]<1210&&q[1]>-50&&q[1]<1190,key+' clipped in '+state+' at '+i);
   }
  }
 }
});
test('attack holds contact, block braces before contact and hit recovers after recoil',()=>{
 const impact=rig.pose('attack',.56),held=rig.pose('attack',.60);
 for(const key of ['torso','hammerArm','hammerForearm'])assert.equal(impact[key],held[key]);
 const ready=rig.pose('block',.26),contact=rig.pose('block',.42),absorbed=rig.pose('block',.49);
 assert.equal(ready.shieldArm,contact.shieldArm);
 assert.ok(absorbed.torso<contact.torso,'body absorbs contact after the shield is raised');
 assert.ok(Math.abs(rig.pose('hit',.14).torso)>Math.abs(rig.pose('hit',.6).torso));
 assert.ok(Math.abs(rig.pose('idle',.25).torso)<.5,'idle stays restrained');
});
