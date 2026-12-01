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
test('all clips recover to rest, idle is seamless and feet stay planted',()=>{
 for(const state of Object.keys(data.clips)){
  for(let i=0;i<=100;i++){const p=rig.pose(state,i/100);assert.ok(Object.values(p).every(Number.isFinite));assert.equal(p.leftLeg,undefined);assert.equal(p.rightLeg,undefined);}
  const start=rig.pose(state,0),end=rig.pose(state,1);for(const key in start)assert.ok(Math.abs(start[key]-end[key])<1e-8);
 }
 assert.ok(rig.pose('attack',.56).hammerArm<-70);assert.ok(rig.pose('block',.42).shieldArm<-25);
 assert.ok(rig.pose('hit',.18).torso<0);
});
