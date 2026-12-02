// Usage: NODE_PATH=<path containing playwright-core> node tools/rigs/bellfounder-check.cjs
// Set CHROME_PATH to an installed Chromium browser. All processing stays local.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const root=path.resolve(__dirname,'../..'),out=path.join(root,'output/bellfounder');fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-proxy-server','--allow-file-access-from-files']});
 try{
 const page=await browser.newPage({viewport:{width:1150,height:950}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.join(root,'bellfounder-lab.html')).href);
 await page.evaluate(async()=>{const im=new Image();im.src=BellfounderData.source;await im.decode();});
 assert.equal(await page.locator('[data-part]').count(),12);
 await page.evaluate(async()=>{await Promise.all(Object.keys(BellfounderData.parts).map(async key=>{const im=new Image();im.src='assets/heroes/bellfounder/'+key.toLowerCase()+'.png';await im.decode();}));});
 // Export individually masked sprites from the original painting, no regeneration.
 if(process.env.BELLFOUNDER_EXPORT){const sprites=await page.evaluate(async()=>{
  const im=new Image();im.src=BellfounderData.source;await im.decode();const result={};
  for(const [key,part]of Object.entries(BellfounderData.parts)){
   const c=document.createElement('canvas');c.width=part.box[2];c.height=part.box[3];const ctx=c.getContext('2d');
   ctx.translate(-part.box[0],-part.box[1]);ctx.beginPath();part.path.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();ctx.drawImage(im,0,0);
   result[key]=c.toDataURL('image/png').split(',')[1];
  }return result;
 });
 const spriteDir=path.join(root,'assets/heroes/bellfounder');fs.mkdirSync(spriteDir,{recursive:true});
 for(const [key,data]of Object.entries(sprites))fs.writeFileSync(path.join(spriteDir,key.toLowerCase()+'.png'),Buffer.from(data,'base64'));}
 for(const [state,progress]of Object.entries({idle:0,attack:.56,block:.42,hit:.18,temper:.5,death:.55})){
  await page.evaluate(([s,p])=>actor.sample(s,p),[state,progress]);
  await page.locator('#actor').screenshot({path:path.join(out,state+'.png')});
  const transforms=await page.locator('[data-part]').evaluateAll(els=>els.map(el=>el.getAttribute('transform')));assert.ok(transforms.every(t=>!t.includes('NaN')));
 }
 // Playback emits each contact cue once, then recovers to idle.
 const contacts=await page.evaluate(async()=>{
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');document.body.append(s);const events=[];
  const r=BellfounderRig.mount(s,{onImpact:x=>events.push(x)});r.play('attack');await new Promise(resolve=>setTimeout(resolve,1050));
  const state=r.state;r.play('block');await new Promise(resolve=>setTimeout(resolve,900));r.destroy();s.remove();return {events,state};
 });assert.deepEqual(contacts,{events:['attack','block'],state:'idle'});
 const lifecycle=await page.evaluate(async()=>{
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');document.body.append(svg);const events=[];
  const r=BellfounderRig.mount(svg,{reducedMotion:true,onImpact:s=>events.push(s)});
  r.play('attack');r.play('hit');await new Promise(resolve=>setTimeout(resolve,350));
  const interrupted=events.length;
  r.play('block');await new Promise(resolve=>setTimeout(resolve,400));
  const still=Array.from(svg.querySelectorAll('[data-part]')).every(n=>n.getAttribute('transform')==='matrix(1 0 0 1 0 0)');
  r.destroy();r.play('attack');await new Promise(resolve=>setTimeout(resolve,50));
  const count=svg.childElementCount;svg.remove();return {events,interrupted,still,count};
 });assert.deepEqual(lifecycle,{events:['block'],interrupted:0,still:true,count:0});
 const extra=await page.evaluate(async()=>{
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');document.body.append(svg);const events=[];
  const r=BellfounderRig.mount(svg,{onImpact:s=>events.push(s)});
  r.play('temper');await new Promise(resolve=>setTimeout(resolve,1250));const recovered=r.state;
  const reducedSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');document.body.append(reducedSvg);
  const reducedDeath=BellfounderRig.mount(reducedSvg,{reducedMotion:true});reducedDeath.play('death');
  r.play('death');await new Promise(resolve=>setTimeout(resolve,1200));const terminal={state:r.state,opacity:svg.style.opacity};
  const reducedHidden=reducedDeath.state==='death'&&reducedSvg.style.opacity==='0';reducedDeath.destroy();reducedSvg.remove();
  await new Promise(resolve=>setTimeout(resolve,200));const stayedDead=r.state==='death'&&svg.style.opacity==='0';
  r.play('idle');await new Promise(resolve=>requestAnimationFrame(resolve));const restored=svg.style.opacity==='1';
  r.destroy();svg.remove();return {events,recovered,terminal,stayedDead,restored,reducedHidden};
 });assert.deepEqual(extra,{events:['temper'],recovered:'idle',terminal:{state:'death',opacity:'0'},stayedDead:true,restored:true,reducedHidden:true});
 await page.getByRole('button',{name:'Getting hit',exact:true}).click();await page.locator('#timeline').fill('180');
 assert.equal(await page.locator('#cue').textContent(),'18%');
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.screenshot({path:path.join(out,'mobile.png')});
 assert.deepEqual(errors,[]);
 // Capture loops for an optional local GIF encoder; exclude transient frames from git.
 if(process.env.BELLFOUNDER_FRAMES){
  await page.setViewportSize({width:850,height:800});await page.addStyleTag({content:'.layout{display:block}.stage{width:600px}.stage svg{height:600px}aside{display:none}'});
  const clips=await page.evaluate(()=>Object.fromEntries(Object.entries(BellfounderData.clips).map(([key,value])=>[key,value.duration])));
  for(const [state,duration]of Object.entries(clips)){
   const dir=path.join(process.env.BELLFOUNDER_FRAMES,state);fs.mkdirSync(dir,{recursive:true});
   const count=Math.ceil(duration/50);for(let i=0;i<=count;i++){await page.evaluate(([s,p])=>actor.sample(s,p),[state,i/count]);await page.locator('#actor').screenshot({path:path.join(dir,String(i).padStart(3,'0')+'.png')});}
  }
 }
 console.log('Passed: eight sprites, twelve layers, six poses, contact cues, terminal death, replay, recovery, interruption, reduced motion, destroy, scrubber, mobile layout, no browser errors.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
