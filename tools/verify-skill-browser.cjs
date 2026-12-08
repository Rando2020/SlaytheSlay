const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createCoopServer}=require('./coop-server.cjs');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.env.QA_OUTPUT||path.join(root,'output/skill-validation'));fs.mkdirSync(out,{recursive:true});
const server=createCoopServer();
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined});
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 await context.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
 const errors=[],failedLocal=[];const page=await context.newPage();
 await context.addInitScript(()=>{let seed=123;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);});
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))failedLocal.push(r.status()+' '+r.url())});
 try{
  await page.goto(base+'/tests/combat-interactions.html');
  await page.waitForFunction(()=>['pass','fail'].includes(document.querySelector('#results').dataset.result),null,{timeout:90000});
  const interactions=await page.locator('#results').innerText();
  fs.writeFileSync(path.join(out,'interaction-results.txt'),interactions+'\n');
  assert.equal(await page.locator('#results').getAttribute('data-result'),'pass',interactions);
  await page.screenshot({path:path.join(out,'interaction-suite.png'),fullPage:true});
  const captures=[];
  for(const width of [1440,390]){
   await page.setViewportSize({width,height:width===390?844:1000});
   await page.goto(base+'/index.html?dev=combat&hero=oath&oath=mora&encounter=tick,tick');
   await page.waitForFunction(()=>window.hollowLab?.inspect().screen==='combat');
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(im=>im.decode().catch(()=>{})));});
   const name='combat-'+width+'.png';await page.screenshot({path:path.join(out,name),fullPage:true});
   const state=await page.evaluate(()=>hollowLab.inspect());
   captures.push({name,hero:state.hero,screen:state.screen,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)});
   assert.equal(captures.at(-1).overflow,false,'combat horizontal overflow');
  }
  await page.setViewportSize({width:1180,height:800});
  await page.goto(base+'/index.html?dev=combat&hero=aether&encounter=knight');
  await page.waitForFunction(()=>window.hollowLab?.inspect().enemies.some(e=>e.id==='knight'));
  await page.screenshot({path:path.join(out,'knight-in-combat.png'),fullPage:true});
  captures.push({name:'knight-in-combat.png',scope:'Live encounter wiring, not frame-accurate hit synchronization'});
  await page.goto(base+'/enemy-lab.html');await page.selectOption('#enemy','cathedralknight');
  await page.selectOption('#bone','head');await page.locator('#angle').fill('4');await page.reload();
  await page.selectOption('#enemy','cathedralknight');await page.selectOption('#bone','head');assert.equal(await page.locator('#angle').inputValue(),'4');
  await page.click('#reset');await page.selectOption('#bone','head');assert.equal(await page.locator('#angle').inputValue(),'0');
  for(const state of ['idle','attack','hit','death']){
   await page.selectOption('#state',state);
   for(const phase of [0,250,500,750,1000]){
    await page.locator('#timeline').fill(String(phase));
    await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('svg image')].map(async im=>{const pic=new Image();pic.src=im.getAttribute('href');await pic.decode();}));});
    const name='knight-'+state+'-'+phase+'.png';await page.locator('.scene').screenshot({path:path.join(out,name)});captures.push({name,state,phase});
   }
  }
  assert.deepEqual(errors,[]);assert.deepEqual(failedLocal,[]);
  const report={interactions,captures,errors,failedLocal,externalRequests:'blocked',scope:'Fresh isolated browser context; no player profile, live services or generated assets'};
  fs.writeFileSync(path.join(out,'browser-report.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({interactionAssertions:interactions.split('\n').filter(x=>x.startsWith('PASS')).length,captures:captures.length,errors,failedLocal}));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
