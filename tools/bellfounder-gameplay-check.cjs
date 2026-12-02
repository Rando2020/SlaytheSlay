// NODE_PATH must contain playwright-core; CHROME_PATH points at local Chromium.
const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.join(root,'output/bellfounder/gameplay');fs.mkdirSync(out,{recursive:true});
const {createCoopServer}=require('./coop-server.cjs');
const server=createCoopServer();
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-proxy-server']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.status()+' '+r.url());});
  // Render a transparent portrait directly from the existing sprites.
  await page.goto(base+'/bellfounder-lab.html');
  await page.evaluate(async()=>{await Promise.all(Object.keys(BellfounderData.parts).map(async key=>{const im=new Image();im.src='assets/heroes/bellfounder/'+key.toLowerCase()+'.png';await im.decode();}));actor.sample('idle',0);document.querySelector('#actor').setAttribute('viewBox','0 0 920 1120');});
  // Exercise the browser cache lifecycle without depending on Chromium's cache eligibility.
  const restored=await page.evaluate(async()=>{
   actor.play('attack');window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
   const preserved=document.querySelectorAll('#actor [data-part]').length;
   window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
   await new Promise(resolve=>requestAnimationFrame(resolve));
   const resumed=actor.state==='idle';actor.sample('death',1);
   window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
   window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
   const terminal=actor.state==='death'&&document.querySelector('#actor').style.opacity==='0';
   actor.sample('idle',0);return {preserved,resumed,terminal};
  });assert.deepEqual(restored,{preserved:12,resumed:true,terminal:true});
  await page.addStyleTag({content:'html,body,.stage{background:transparent!important}.stage{border:0!important}.stage:after{display:none!important}#actor{width:460px!important;height:560px!important}'});
  await page.locator('#actor').screenshot({path:path.join(root,'assets/heroes/bellfounder/portrait.png'),omitBackground:true});
  await page.goto(base+'/index.html');
  await page.locator('[data-a="new"]').click();await page.locator('[data-a="hero"][data-v="bellfounder"]').click();
  await page.getByRole('heading',{name:'The Bellfounder',exact:true}).waitFor();
  await page.screenshot({path:path.join(out,'selection.png'),fullPage:true});
  await page.locator('[data-a="startdeck"]').click();assert.equal(await page.locator('#modal .card').count(),10);await page.locator('[data-a="mclose"]').click();
  await page.locator('[data-a="begin"]').click();assert.equal(await page.locator('.threshold-offer').count(),3);
  // Launch the real engine through its existing developer interface.
  await page.goto(base+'/index.html?dev=combat&hero=bellfounder&encounter=tick,tick');
  await page.waitForFunction(()=>window.hollowLab?.inspect().screen==='combat');
  assert.equal(await page.locator('.bellfounder-rig').count(),1);
  await page.waitForTimeout(1200);
  await page.screenshot({path:path.join(out,'combat.png'),fullPage:true});
  for(let i=0;i<14;i++){
   const state=await page.evaluate(()=>hollowLab.inspect());if(state.screen!=='combat')break;
   const idx=state.actions.findIndex(a=>a.type==='play');const index=idx<0?state.actions.findIndex(a=>a.type==='endTurn'):idx;
   if(index<0)break;
   await page.evaluate(([revision,index])=>hollowLab.act(revision,index),[state.revision,index]);
  }
  const state=await page.evaluate(()=>hollowLab.inspect());assert.ok(Number.isFinite(state.hp));
  const actions=await page.evaluate(()=>hollowLab.history());
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'/index.html?dev=combat&hero=bellfounder&encounter=tick,tick');
  await page.waitForFunction(()=>window.hollowLab?.inspect().screen==='combat');await page.waitForTimeout(1200);
  await page.screenshot({path:path.join(out,'mobile.png'),fullPage:true});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile horizontal overflow');
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(out,'browser-report.json'),JSON.stringify({hero:state.hero,screen:state.screen,hp:state.hp,actions,errors},null,2));
  console.log('Passed: portrait, selection, starter deck, Threshold, live combat actions, rig, mobile, no browser errors.');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
