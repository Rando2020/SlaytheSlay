'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
// Side-effect-free evaluation of rig pose; no runtime sprite modifications.
global.BellfounderData={parts:{},clips:Object.fromEntries(['idle','attack','block','temper','death','hit'].map(x=>[x,{}]))};
const rig=require('../assets/rigs/bellfounder.js');
test('attack retains exact rest pose and original hammer timing',()=>{
  const a=rig.pose('attack',0),z=rig.pose('attack',1);
  for(const part of ['torso','head','hammerArm','hammerForearm','coat','hair']){assert.ok(Math.abs(a[part]-z[part])<1e-7,part);}
  assert.equal(rig.pose('attack',.56).hammerArm,-75);
});
test('coat and hair trail hammer impact without uncontrolled rotation',()=>{
  const impact=rig.pose('attack',.56),follow=rig.pose('attack',.70);
  assert.ok(impact.coat<0);assert.ok(follow.coat<impact.coat);
  assert.ok(follow.hair<impact.hair);
  for(let i=0;i<=100;i++){
    const a=rig.pose('attack',i/100);
    for(const k of ['coat','hair','hammerArm'])assert.ok(Number.isFinite(a[k])&&Math.abs(a[k])<100,k);
  }
});
