// Run on the Ubuntu Actions runner or locally with CHROME_BIN set.
// Only the in-memory test page exposes a way to deal a specific card.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const chrome=process.env.CHROME_BIN || (process.env.GITHUB_ACTIONS && 'google-chrome');

async function checkCards(assets){
  const output=document.querySelector('output');
  const frame=document.querySelector('iframe');
  const until=async predicate=>{
    for(let i=0;i<500;i++){
      if(predicate())return;
      await new Promise(resolve=>setTimeout(resolve,20));
    }
    throw Error('Timeout at '+output.textContent);
  };
  async function check(img,asset){
    if(img?.getAttribute('src')!==asset.path)throw Error('Wrong path for '+asset.key);
    await img.decode();
    if(img.naturalWidth!==768 || img.naturalHeight!==768 || !img.clientWidth || !img.clientHeight)
      throw Error('Bad dimensions for '+asset.key);
  }
  try{
    output.textContent='gallery';
    frame.src='/index.html?gallery=1';
    await until(()=>frame.contentDocument.querySelector('#gallery[data-ready=true]'));
    const gallery=frame.contentDocument;
    for(const asset of assets){
      const id=asset.key.replace('/T','/');
      const tile=gallery.querySelector('article[data-id="'+id+'"][data-art=dedicated]');
      await check(tile?.querySelector('img'),asset);
    }
    for(const hero of ['oath','bellfounder','aether'])for(const [width,height] of [[1440,900],[390,844]]){
      output.textContent='combat '+width;
      frame.width=width;
      frame.height=height;
      await new Promise(resolve=>{
        frame.onload=resolve;
        frame.src='/index.html?dev=combat&hero='+hero+'&oath=mora&encounter=warden&floor=1&width='+width;
      });
      await until(()=>frame.contentWindow.hollowLab && frame.contentDocument.querySelector('.hand .card'));
      for(const asset of assets){
        const owner=asset.path.includes('/bellfounder/')?'bellfounder':asset.path.includes('/aetherwright/')?'aether':'oath';
        const universal=['burden','doubt'].includes(asset.key);
        if(hero!==owner&&!universal)continue;
        const [id,g,t]=asset.key.split('/');
        for(const up of t||universal?[0]:[0,1]){
          output.textContent=width+' '+asset.key+' '+up;
          frame.contentWindow.dealArtTestCard(id,g,t?Number(t.slice(1)):0,up);
          const img=frame.contentDocument.querySelector('.hand .card .art img');
          await check(img,asset);
          const css=frame.contentWindow.getComputedStyle(img);
          if(css.objectFit!=='cover'||css.objectPosition!=='50% 50%')throw Error('Unexpected crop '+asset.key);
        }
      }
    }
    output.textContent='PASS '+assets.length;
  }catch(e){output.textContent+=' '+e.message}
  await fetch('/result',{method:'POST',body:output.textContent});
}

if(chrome)test('Oathbound, Bellfounder, Aetherwright and Colorless gallery and combat art decode at desktop and phone sizes',async t=>{
  const assets=[
    ...require('../assets/ui/cards/oathbound-art-manifest.json').assets,
    ...require('../assets/ui/cards/colorless/art-manifest.json').assets,
    ...require('../assets/ui/cards/bellfounder/art-manifest.json').assets,
    ...require('../assets/ui/cards/aetherwright/art-manifest.json').assets
  ];
  const fixture='<output>start</output><iframe></iframe><script>('+checkCards+')('+JSON.stringify(assets)+')</script>';
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<link[^>]+https:[^>]+>/g,'')
    .replace('setZoom();let rz;',`window.dealArtTestCard=(id,g,tier,up)=>{
      C.hand=[{...mk(id,up),g,tier}];
      document.querySelector('.hand').innerHTML=handV();
    };setZoom();let rz;`);
  const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
  const {promise,resolve,reject}=Promise.withResolvers();
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost').pathname;
    if(url==='/result' && req.method==='POST'){
      let message='';
      req.on('data',chunk=>message+=chunk);
      req.on('end',()=>{res.end();resolve(message)});
      return;
    }
    const type=types[path.extname(url)];
    const file=path.resolve(root,'.'+url);
    if(!type||!file.startsWith(root+path.sep)){res.writeHead(404);return res.end()}
    res.setHeader('Content-Type',type);
    if(url==='/fixture.html')return res.end(fixture);
    if(url==='/index.html')return res.end(html);
    fs.createReadStream(file).on('error',()=>{res.writeHead(404);res.end()}).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const timer=setTimeout(()=>reject(Error('Card art browser timeout')),90000);
  const profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'card-art-'));
  const child=spawn(chrome,['--headless','--disable-gpu','--user-data-dir='+profile,
    'http://127.0.0.1:'+server.address().port+'/fixture.html'],{stdio:'ignore'});
  child.on('error',reject);
  child.on('exit',code=>reject(Error('Chrome exited '+code)));
  t.after(async()=>{
    clearTimeout(timer);
    if(child.exitCode===null && child.pid){
      const closed=require('node:events').once(child,'close');
      child.kill();
      await closed;
    }
    server.close();
    server.closeAllConnections();
    await fs.promises.rm(profile,{recursive:true,force:true,maxRetries:12,retryDelay:150});
  });
  assert.equal(await promise,'PASS '+assets.length);
});
