// Standalone renderer contract test. Run: node tests/oathbound-card-art.test.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'index.html'),'utf8');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/ui/cards/oathbound-art-manifest.json'),'utf8'));
const start=src.indexOf('const COLORLESS_CARD_ART=Object.freeze(');
const end=src.indexOf('function cardV(',start);
assert(start>=0&&end>start,'locate card renderer');
const K=Object.fromEntries(manifest.assets.map(a=>[a.key.split('/')[0],{h:'oath',t:'skl'}]));
const ART={skl:'generic skill',atk:'generic attack'};
const KD=c=>({t:['strike','reprisal'].includes(c.id)?'atk':'skl'});
const cardArt=new Function('K','ART','KD',src.slice(start,end)+'\nreturn cardArt;')(K,ART,KD);
for(const a of manifest.assets){
 const [id,g,t]=a.key.split('/');
 const c=t?{id,g,tier:Number(t.slice(1))}:{id};
 assert(cardArt(c,'oath').includes('src="'+a.path+'"'),a.key);
 assert(cardArt({...c,up:1},'oath').includes(a.path),'upgrade '+a.key);
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes,a.key+' size');
 assert.equal(require('node:crypto').createHash('sha1').update('blob '+bytes.length+String.fromCharCode(0)).update(bytes).digest('hex'),a.git_blob_sha,a.key+' checksum');
 assert.equal(bytes.toString('ascii',0,4),'RIFF');
 assert.equal(bytes.toString('ascii',8,12),'WEBP');
}
assert(cardArt({id:'strike'},'oath').includes('dawn-strike.png'));
assert(cardArt({id:'strike'},'aether').includes('aetherwright-strike.png'));
assert(cardArt({id:'feint'},'oath').includes('colorless/feint.png'));
assert(cardArt({id:'feint'},'aether').includes('colorless/feint.png'));
for(const [key,file] of Object.entries({
 'judgment/mora/T3':'oath-judgment-mora-t3.webp',
 'penance/aurel/T1':'oath-penance-aurel-t1.webp',
 'penance/aurel/T2':'oath-penance-aurel-t2.webp',
 'penance/aurel/T3':'oath-penance-aurel-t3.webp',
 'penance/varran/T1':'oath-penance-varran-t1.webp',
 'penance/varran/T2':'oath-penance-varran-t2.webp',
 'penance/orun/T3':'oath-penance-orun-t3.webp',
 'penance/mora/T1':'oath-penance-mora-t1.webp',
 'penance/mora/T2':'oath-penance-mora-t2.webp',
 'penance/mora/T3':'oath-penance-mora-t3.webp',
 'reprisal/aurel/T1':'oath-reprisal-aurel-t1.webp',
 'reprisal/aurel/T2':'oath-reprisal-aurel-t2.webp',
 'reprisal/aurel/T3':'oath-reprisal-aurel-t3.webp',
 'reprisal/varran/T1':'oath-reprisal-varran-t1.webp',
 'reprisal/varran/T2':'oath-reprisal-varran-t2.webp',
 'reprisal/varran/T3':'oath-reprisal-varran-t3.webp',
 'reprisal/orun/T1':'oath-reprisal-orun-t1.webp',
 'reprisal/orun/T2':'oath-reprisal-orun-t2.webp',
 'reprisal/orun/T3':'oath-reprisal-orun-t3.webp',
 'reprisal/mora/T1':'oath-reprisal-mora-t1.webp',
 'reprisal/mora/T2':'oath-reprisal-mora-t2.webp',
 'reprisal/mora/T3':'oath-reprisal-mora-t3.webp',
 'prayer/aurel/T1':'oath-prayer-aurel-t1.webp',
 'prayer/aurel/T2':'oath-prayer-aurel-t2.webp',
 'prayer/aurel/T3':'oath-prayer-aurel-t3.webp',
 'prayer/varran/T1':'oath-prayer-varran-t1.webp',
 'prayer/varran/T2':'oath-prayer-varran-t2.webp',
 'prayer/varran/T3':'oath-prayer-varran-t3.webp',
 'prayer/orun/T1':'oath-prayer-orun-t1.webp',
 'prayer/orun/T2':'oath-prayer-orun-t2.webp',
 'prayer/orun/T3':'oath-prayer-orun-t3.webp',
 'prayer/mora/T1':'oath-prayer-mora-t1.webp',
 'prayer/mora/T2':'oath-prayer-mora-t2.webp',
 'prayer/mora/T3':'oath-prayer-mora-t3.webp',
 'offering/aurel/T1':'oath-offering-aurel-t1.webp',
 'offering/aurel/T2':'oath-offering-aurel-t2.webp',
 'offering/aurel/T3':'oath-offering-aurel-t3.webp',
 'offering/varran/T1':'oath-offering-varran-t1.webp',
 'offering/varran/T2':'oath-offering-varran-t2.webp',
 'offering/varran/T3':'oath-offering-varran-t3.webp',
 'offering/orun/T1':'oath-offering-orun-t1.webp',
 'offering/orun/T2':'oath-offering-orun-t2.webp',
 'offering/orun/T3':'oath-offering-orun-t3.webp',
 'offering/mora/T1':'oath-offering-mora-t1.webp',
 'offering/mora/T2':'oath-offering-mora-t2.webp',
 'offering/mora/T3':'oath-offering-mora-t3.webp'
})){
 const [id,g,t]=key.split('/');
 const c={id,g,tier:Number(t.slice(1))};
 assert.equal(manifest.assets.find(a=>a.key===key)?.path,'assets/ui/cards/'+file);
 assert(cardArt(c,'oath').includes('src="assets/ui/cards/'+file+'"'),key);
 assert.equal(cardArt({...c,up:1},'oath'),cardArt(c,'oath'));
}
const doubt=require('../assets/ui/cards/aetherwright/art-manifest.json').assets.find(a=>a.key==='doubt');
assert.equal(doubt?.path,'assets/ui/cards/aetherwright/doubt.png');
const doubtBytes=fs.readFileSync(path.join(root,doubt.path));
assert.equal(doubtBytes.length,doubt.bytes);
assert.equal(doubtBytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
assert.equal(require('node:crypto').createHash('sha1').update('blob '+doubtBytes.length+String.fromCharCode(0)).update(doubtBytes).digest('hex'),doubt.git_blob_sha);
for(const hero of ['oath','aether','bellfounder']){
 assert(cardArt({id:'burden'},hero).includes('src="assets/ui/cards/oath-burden.webp"'));
 assert(cardArt({id:'doubt'},hero).includes('src="'+doubt.path+'"'));
}
for(const key of ['standfirm','lay/mora/T3','sacredward']) assert(manifest.assets.some(a=>a.key===key),key);
for(const [g,ids] of Object.entries({aurel:['divauth','benediction','crownlight'],varran:['warmonger','blooddebt','zealotry','conqwill'],orun:['sacredground','monument','stoneshatter','livingfort'],mora:['lastrites','requiem','echo','queen']}))for(const id of ids){
 const asset=manifest.assets.find(a=>a.key===id);
 assert.equal(asset?.path,'assets/ui/cards/oath-'+id+'.webp');
 assert.equal(cardArt({id,g,up:1},'oath'),cardArt({id},'oath'));
}
assert.equal(cardArt({id:'unmapped'},'aether'),'generic skill');
console.log('Oathbound artwork contract: '+manifest.assets.length+' verified assets and fallbacks.');
