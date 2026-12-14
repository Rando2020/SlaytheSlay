const {test}=require('node:test');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const path=require('node:path');
test('card art coverage tool sees every card and the art that exists',()=>{
 const rows=JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'../tools/art/card-art-coverage.cjs'),'--json'],{encoding:'utf8'}));
 const key=k=>rows.find(r=>r.key===k);
 assert.ok(rows.length>150);
 assert.equal(key('strike').art,true,'Strike has art');
 assert.equal(key('feint').art,true,'colorless art is detected');
 assert.equal(key('lay/aurel/T1').art,true,'evolved forms are checked');
 for(const hero of ['aether','oath','bellfounder','colorless'])assert.ok(rows.some(r=>r.hero===hero),hero);
});
