(()=>{
const $=s=>document.querySelector(s);
const R=n=>SIM?0:Math.floor(Math.random()*n);
const pick=a=>a[R(a.length)];
const shuf=a=>{if(SIM)return a;for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const combatLab = new URLSearchParams(location.search).get('dev') === 'combat';
const SAVE='hollow-ascent-v1';
const encounterScreens=['combat','shop','rest','event','shrine','reward'];
function save(){
 if(combatLab)return true;
 try{
  const snapshot={...G};
  if(G.travel?.status==='active'&&encounterScreens.includes(screen)){
   if(MD||screen==='combat'&&(!C||combatEnemyPhase||C.lock||C.busy&&!C.won))return true;
   snapshot.encounter={screen,uid,RW,SH,RS,SR,event:EV?{index:EVENTS.indexOf(EV.e),done:EV.done,msg:EV.msg}:null,
    visits:roomVisits?{seats:roomVisits.seats,room:roomVisits.room,event:roomVisits.event,reward:roomVisits.reward}:null};
   if(screen==='combat'){snapshot.encounter.party=combatParty.map(({foes,...hero})=>hero);snapshot.encounter.foes=C.foes}
  }
  localStorage.setItem(G.party?SAVE+'-party':SAVE,JSON.stringify(snapshot));return true
 }catch(e){return false}
}
const load=(party=false)=>{if(combatLab)return null;try{return JSON.parse(localStorage.getItem(party?SAVE+'-party':SAVE))}catch(e){return null}};
const wipe=()=>{if(combatLab)return;try{localStorage.removeItem(G?.party?SAVE+'-party':SAVE)}catch(e){}};
let G=null,C=null,RW=null,SH=null,RS=null,SR=null,EV=null,MD=null,screen='title',uid=1,Q=[];

/* ---------- icons and art ---------- */
const ico=(d,w=14)=>`<svg viewBox="-8 -8 16 16" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO={sword:ico('<path d="M-5 5L6-6M-6 1l5 5"/>'),shield:ico('<path d="M0-6L6-4V0C6 4 3 6 0 7C-3 6-6 4-6 0V-4Z"/>'),up:ico('<path d="M0 6V-6M-5-1L0-6L5-1"/>'),hex:ico('<circle r="5"/><circle r="1.4" fill="currentColor"/>'),heart:ico('<path d="M0 6C-7 1-7-5-3-5C-1-5 0-3 0-3S1-5 3-5C7-5 7 1 0 6Z" fill="currentColor" stroke="none"/>',16),coin:ico('<circle r="6"/><path d="M0-3v6"/>',16)};
const AS='fill="none" stroke="#f3e9d7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
const ART={atk:`<svg viewBox="-16 -16 32 32" width="32" height="32"><path ${AS} d="M-9 9L10-10M5-10h5v5M-11 3l8 8M-12 12l3-3"/></svg>`,
skl:`<svg viewBox="-16 -16 32 32" width="32" height="32"><path d="M0-12L10-8V0C10 7 5 11 0 13C-5 11-10 7-10 0V-8Z" fill="#f3e9d7"/><path d="M0-8V9" stroke="#3c8b7c" stroke-width="2.5"/></svg>`,
pow:`<svg viewBox="-16 -16 32 32" width="32" height="32"><circle r="6" fill="#f3e9d7"/><path ${AS} d="M0-13v4M0 9v4M-13 0h4M9 0h4M-9-9l3 3M6 6l3 3M9-9l-3 3M-6 6l-3 3"/></svg>`,
status:`<svg viewBox="-16 -16 32 32" width="32" height="32"><path d="M-11 10h22L6-4H-6Z" fill="#f3e9d7"/><circle cy="-8" r="4" fill="#f3e9d7"/></svg>`,
curse:`<svg viewBox="-16 -16 32 32" width="32" height="32"><path ${AS} d="M-12 0C-6-8 6-8 12 0C6 8-6 8-12 0Z"/><circle r="3" fill="#f3e9d7"/><path ${AS} d="M-10 10L10-10"/></svg>`};
const NS='stroke="#efe4d2" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const NI={fight:`<path ${NS} d="M-6 6L7-7M3-7h4v4M-7 0l7 7"/>`,
elite:`<path d="M0-9C7-9 9-3 8 2L5 8H-5L-8 2C-9-3-7-9 0-9Z" fill="#efe4d2"/><circle cx="-3.2" cy="0" r="2.2" fill="#17100e"/><circle cx="3.2" cy="0" r="2.2" fill="#17100e"/>`,
rest:`<path d="M0-10C7-3 7 3 3 7C1 9-1 9-3 7C-7 3-7-3 0-10Z" fill="#ff5a36"/><path d="M0-2C3 1 3 4 1 6C0 7 0 7-1 6C-3 4-3 1 0-2Z" fill="#e8c86a"/>`,
shop:`<circle r="7.5" ${NS}/><path ${NS} d="M2.5-3.5H-1a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4h-3.5M0-6v1.5M0 5v1.5"/>`,
event:`<text y="6.5" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="18" fill="#efe4d2">?</text>`,
chest:`<rect x="-8" y="-5" width="16" height="11" rx="2" ${NS}/><path ${NS} d="M-8 0h16M0-1v3"/>`,
boss:`<path d="M-10 6V-4L-5 1L0-8L5 1L10-4V6Z" fill="#e8c86a"/>`,
shrine:`<path d="M0-10L2.4-2.4L10 0L2.4 2.4L0 10L-2.4 2.4L-10 0L-2.4-2.4Z" fill="#e8c86a"/><circle r="2.6" fill="#17100e"/>`};
const TL={fight:'Fight',elite:'Elite',rest:'Rest site',shop:'Shop',event:'Unknown',shrine:'Divine shrine',chest:'Treasure',boss:'Boss'};
const sh=(rx=34)=>`<ellipse cx="60" cy="96" rx="${rx}" ry="4.5" fill="#000" opacity=".55"/>`;
const SPR={
blob:c=>`${sh()}<path d="M16 95C10 72 20 44 46 36C74 28 106 46 108 95Z" fill="${c}"/><path d="M16 95C40 86 80 86 108 95Z" fill="#000" opacity=".28"/><path d="M76 44C90 50 99 62 101 76" stroke="#fff" stroke-opacity=".28" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="34" cy="58" rx="7" ry="8.5" fill="#1a0d09"/><circle cx="32" cy="55" r="2.5" fill="#fff"/><ellipse cx="48" cy="56" rx="5" ry="6.5" fill="#1a0d09" opacity=".8"/><path d="M19 74Q28 69 35 76" stroke="#1a0d09" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
moth:c=>`${sh(24)}<path d="M72 58C60 20 88 0 106 12C112 32 96 52 74 60Z" fill="${c}" opacity=".5"/><path d="M62 58C46 22 70 0 93 7C103 28 87 50 66 62Z" fill="${c}"/><circle cx="80" cy="26" r="7" fill="#000" opacity=".25"/><path d="M70 20C78 30 80 40 74 50" stroke="#000" stroke-opacity=".2" stroke-width="2" fill="none"/><ellipse cx="70" cy="64" rx="24" ry="9" fill="#3a2a1a"/><path d="M58 60v8M66 59v10M74 59v10M82 60v8" stroke="#000" stroke-opacity=".3" stroke-width="2"/><path d="M58 72l-4 10M68 73l-2 11M78 72l2 10" stroke="#3a2a1a" stroke-width="2.2" stroke-linecap="round"/><circle cx="42" cy="60" r="10" fill="#4a3622"/><circle cx="37" cy="58" r="3.2" fill="#ff5a36"/><path d="M38 51Q30 36 20 34M42 50Q38 34 30 27" stroke="#3a2a1a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
beetle:c=>`${sh(40)}<path d="M44 84l-6 12M60 86l-3 10M78 86l3 10M94 84l6 12" stroke="#1a0d09" stroke-width="4" stroke-linecap="round"/><path d="M32 88C32 56 56 40 84 42C104 44 114 66 112 88Z" fill="${c}"/><path d="M32 88C50 82 90 82 112 88Z" fill="#000" opacity=".3"/><path d="M58 48C72 44 92 48 100 60" stroke="#fff" stroke-opacity=".3" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M70 44C66 58 66 74 70 86" stroke="#000" stroke-opacity=".25" stroke-width="3" fill="none"/><path d="M38 87C20 89 11 78 15 68C19 59 32 59 39 70Z" fill="#2a2030"/><path d="M18 68L3 44L25 62Z" fill="#2a2030"/><circle cx="24" cy="73" r="3.2" fill="#ffd27a"/><path d="M15 81l-7 4" stroke="#2a2030" stroke-width="3" stroke-linecap="round"/>`,
ghost:c=>`${sh(30)}<path d="M18 58C18 30 46 14 70 22C92 30 98 54 92 70C102 78 112 80 118 88C102 92 84 88 70 92C58 88 46 92 36 86C24 80 18 70 18 58Z" fill="${c}" opacity=".93"/><path d="M50 24C66 20 84 28 90 44" stroke="#fff" stroke-opacity=".3" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="34" cy="48" rx="6" ry="8.5" fill="#140b10"/><ellipse cx="50" cy="46" rx="4.5" ry="7" fill="#140b10" opacity=".8"/><path d="M24 66Q32 60 40 66" stroke="#140b10" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M44 72C34 80 22 80 12 72" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/>`,
golem:c=>`${sh(40)}<rect x="50" y="76" width="16" height="20" rx="4" fill="${c}"/><rect x="80" y="76" width="16" height="20" rx="4" fill="${c}"/><rect x="80" y="76" width="16" height="20" rx="4" fill="#000" opacity=".3"/><rect x="76" y="40" width="22" height="34" rx="9" fill="${c}"/><rect x="76" y="40" width="22" height="34" rx="9" fill="#000" opacity=".3"/><rect x="40" y="34" width="60" height="48" rx="9" fill="${c}"/><rect x="40" y="64" width="60" height="18" rx="7" fill="#000" opacity=".25"/><path d="M52 46h40M52 54h40" stroke="#000" stroke-opacity=".3" stroke-width="2"/><rect x="24" y="15" width="34" height="29" rx="6" fill="${c}"/><rect x="21" y="25" width="23" height="8" rx="3" fill="#1a1416"/><circle cx="28" cy="29" r="3" fill="#ff5a36"/><circle cx="28" cy="29" r="6" fill="#ff5a36" opacity=".3"/><rect x="16" y="48" width="38" height="16" rx="8" fill="${c}"/><circle cx="15" cy="56" r="11" fill="${c}"/><circle cx="15" cy="56" r="11" fill="#000" opacity=".15"/>`,
king:c=>`${sh(40)}<path d="M60 44C82 46 104 70 118 96H70Z" fill="#2a0f16"/><path d="M36 96L48 44H82L96 96Z" fill="#4a1f2a"/><path d="M48 44H82L90 70H40Z" fill="#000" opacity=".28"/><path d="M62 44L66 96" stroke="#e8c86a" stroke-opacity=".6" stroke-width="3"/><path d="M52 58L18 40" stroke="#e8c86a" stroke-width="4" stroke-linecap="round"/><circle cx="16" cy="38" r="11" fill="#ff5a36" opacity=".25"/><circle cx="16" cy="38" r="6" fill="#ff5a36"/><circle cx="52" cy="58" r="5" fill="#1e1416"/><circle cx="62" cy="32" r="15" fill="#1e1416"/><circle cx="53" cy="31" r="3" fill="#ff5a36"/><path d="M48 20V6L55 13L63 2L71 13L77 8V20Z" fill="${c}"/><path d="M48 20H77" stroke="#7a5a1a" stroke-width="2"/>`};
const HERO=`${sh(28)}<path d="M50 46C36 52 18 74 8 96H50Z" fill="#2f6f63"/><path d="M30 96L42 44H68L80 96Z" fill="#5fb3a1"/><path d="M54 44L60 96H46Z" fill="#000" opacity=".18"/><path d="M36 46C34 20 70 12 76 36L72 48H40Z" fill="#4a9a89"/><ellipse cx="66" cy="36" rx="8" ry="9" fill="#120c0b"/><circle cx="70" cy="35" r="2.2" fill="#ff5a36"/><path d="M70 60L110 44" stroke="#efe4d2" stroke-width="4" stroke-linecap="round"/><path d="M69 52L74 67" stroke="#e8c86a" stroke-width="4" stroke-linecap="round"/><circle cx="66" cy="62" r="5" fill="#3c8b7c"/>`;
const tree=(x,h,k=1,o=1)=>`<path d="M${x} 200L${x+2*k} ${200-h}M${x+1} ${200-h*.6}L${x-15*k} ${200-h*.86}M${x+1.5} ${200-h*.76}L${x+17*k} ${200-h}M${x+1} ${200-h*.42}L${x+13*k} ${200-h*.56}" stroke="#0b0f09" stroke-width="${4*k}" stroke-linecap="round" fill="none" opacity="${o}"/>`;
const brazier=x=>`<path d="M${x-3} 198V150h6V198Z" fill="#0c0606"/><path d="M${x-16} 146h32l-6 10h-20Z" fill="#2a1410"/><path class="fl" d="M${x} 112C${x+14} 128 ${x+14} 138 ${x+8} 146H${x-8}C${x-14} 138 ${x-12} 126 ${x} 112Z" fill="#ff5a36"/><path class="fl" d="M${x} 128C${x+6} 136 ${x+6} 142 ${x+3} 146H${x-3}C${x-6} 142 ${x-5} 136 ${x} 128Z" fill="#e8c86a"/><circle cx="${x}" cy="136" r="40" fill="#ff5a36" opacity=".08"/>`;
const HI=Math.max(window.screen.width,window.screen.height)*(devicePixelRatio||1)>2200,BGS=['ruins_overhead','tree_overhead','gate_overhead'].map(n=>`assets/bg_${n}${HI?'_4k':''}.webp`),BGI={};
if(HI)document.documentElement.classList.add('hi');
BGS.forEach((u,k)=>{const im=new Image();im.className='bg bgimg';im.alt='';im.decoding='async';im.src=u;BGI[k]=im});
const biome=f=>f>=10?2:f>=5?1:0;
const PROPS={
0:{mid:[['b04',9,37,30],['b03',73,38,26],['a08',91,36,13]],fg:[['a09',2,-5,24],['a10',98,-6,26],['b27',7,'t',40],['b28',94,'t',38]]},
1:{mid:[['b07',9,37,26],['b06',89,37,28],['a12',71,38,12]],fg:[['b21',2,-5,22],['b24',97,-4,22],['b26',8,'t',38],['a14',92,'t',32]]},
2:{mid:[['b00',6,36,40],['b05',90,37,28],['b11',73,38,18]],fg:[['b15',4,-6,20],['b24',96,-4,22],['a13',8,'t',38],['a03',93,'t',44]]}};
const AMB={
all:[['smoke',24,56,72,'drift',.42,30],['smoke_b',80,60,60,'drift2',.32,38]],
0:[['rays',4,6,58,'pulse',.8,9],['dapple',48,80,54,'pulse2',.3,14]],
1:[['rays',96,6,52,'pulse',.6,11,1],['shrooms',9,62,15,'pulse2',.85,6]],
2:[['rain',50,8,100,'rain',.5,1.4],['pillar',89,24,13,'pulse',.9,2.6],['smoke',52,46,90,'drift2',.35,34]]};
const ambV=(f,now)=>[...AMB.all,...AMB[biome(f)]].map(([n,x,y,w,a,o,d,flip])=>{const alt=!['rain','pulse2'].includes(a),cyc=alt?d*2:d;return `<img class="amb" src="assets/fx/${n}.webp" alt="" style="left:${x}%;top:${y}%;width:${w}%;--o:${o};opacity:${o};${flip?'scale:-1 1;':''}animation:${a} ${d}s ${a=='rain'?'linear':'ease-in-out'} -${((now/1000)%cyc).toFixed(2)}s infinite ${alt?'alternate':'normal'}">`}).join('')+(biome(f)==2?`<div class="bolt" style="animation-delay:-${((now/1000)%11).toFixed(2)}s"></div>`:'');
const propV=([n,x,b,h])=>`<img class="prop" src="assets/props/${n}.webp" alt="" style="left:${x}%;${b=='t'?'top:-4%':'bottom:'+b+'%'};height:${h}%">`;
function scene(f){const P=PROPS[biome(f)];let emb='';for(let i=0;i<14;i++)emb+=`<circle class="emb" cx="${(i*83+20)%400}" cy="${200+(i*29)%50}" r="${1+(i%3)*.6}" fill="${i%3?'#c9a2ff':'#ffd98a'}" style="animation-delay:-${(i*.61).toFixed(2)}s"/>`;
 return `<div class="L bgL"></div><div class="L midL">${P.mid.map(propV).join('')}</div>${ambV(f,performance.now())}<div class="bg shade"></div>`}
const fgV=f=>`<div class="L fgL">${PROPS[biome(f)].fg.map(propV).join('')}</div>`;
/* ---------- particles: motes, fireflies, tumbling leaves ---------- */
const PT_CFG={0:{mote:'#ffc45e',fly:'#fff1b8',nm:30,nf:6,nl:7,rise:.012},1:{mote:'#c8f07a',fly:'#c4ff9e',nm:30,nf:7,nl:6,rise:.01},2:{mote:'#c9a2ff',fly:'#f0e4ff',nm:34,nf:4,nl:0,rise:.03}};
const PS={g:null,l:null,b:-1,parts:[],leaves:[],spr:{},img:[],loop:false,last:0};
['leaf_a','leaf_b'].forEach(n=>{const im=new Image();im.src=`assets/fx/${n}.webp`;PS.img.push(im)});
const rnd=(a,b)=>a+Math.random()*(b-a);
function glowSprite(col){if(PS.spr[col])return PS.spr[col];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.18,col);g.addColorStop(.5,col+'55');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,64,64);return PS.spr[col]=c}
function ptSeed(b){const C2=PT_CFG[b];PS.b=b;PS.parts=[];PS.leaves=[];
 for(let i=0;i<C2.nm;i++)PS.parts.push({k:'m',x:Math.random(),y:rnd(.15,1),s:rnd(1.2,3.4),vy:-C2.rise*rnd(.5,1.5),ph:rnd(0,6.28),tw:rnd(.6,1.8),wob:rnd(.004,.012)});
 for(let i=0;i<C2.nf;i++)PS.parts.push({k:'f',x:rnd(.08,.92),y:rnd(.3,.85),s:rnd(3.5,5.5),a:rnd(0,6.28),sp:rnd(.015,.03),ph:rnd(0,6.28),tw:rnd(.8,1.6)});
 for(let i=0;i<C2.nl;i++)PS.leaves.push(newLeaf(true))}
function newLeaf(spread){return{x:rnd(-.05,1.05),y:spread?rnd(-.2,1):rnd(-.25,-.05),z:rnd(.55,1.15),vy:rnd(.035,.06),sw:rnd(.03,.07),sf:rnd(.5,1),ph:rnd(0,6.28),fl:rnd(1.6,3.2),rot:rnd(0,6.28),vr:rnd(-.6,.6),im:Math.random()<.5?0:1}}
function ptMount(st){if(RM)return;if(!PS.g){PS.g=document.createElement('canvas');PS.g.className='pt pt-g';PS.l=document.createElement('canvas');PS.l.className='pt pt-l'}
 const b=biome(G.floor);if(b!==PS.b)ptSeed(b);st.appendChild(PS.g);st.appendChild(PS.l);if(!PS.loop){PS.loop=true;PS.last=performance.now();requestAnimationFrame(ptTick)}}
function ptTick(now){if(screen!='combat'||!PS.g.isConnected){PS.loop=false;return}requestAnimationFrame(ptTick);
 const dt=Math.min(.05,(now-PS.last)/1000);PS.last=now;const t=now/1000,dpr=Math.min(2,devicePixelRatio||1),r=PS.g.getBoundingClientRect(),W=Math.round(r.width*dpr),H=Math.round(r.height*dpr);if(!W||!H)return;
 [PS.g,PS.l].forEach(c=>{if(c.width!=W||c.height!=H){c.width=W;c.height=H}});
 const g=PS.g.getContext('2d'),l=PS.l.getContext('2d'),C2=PT_CFG[PS.b],u=H/300;g.clearRect(0,0,W,H);l.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
 for(const p of PS.parts){if(p.k=='m'){p.y+=p.vy*dt;p.x+=Math.sin(t*.7+p.ph)*p.wob*dt;if(p.y<-.05){p.y=1.05;p.x=Math.random()}
   const a=(.35+.65*(.5+.5*Math.sin(t*p.tw+p.ph)))*Math.min(1,(1.05-p.y)*4,p.y*6+.2),sz=p.s*u*5.5;g.globalAlpha=Math.min(1,Math.max(0,a)*1.1);g.drawImage(glowSprite(C2.mote),p.x*W-sz/2,p.y*H-sz/2,sz,sz)}
  else{p.a+=(Math.sin(t*.5+p.ph)*1.6)*dt;p.x+=Math.cos(p.a)*p.sp*dt;p.y+=Math.sin(p.a)*p.sp*.6*dt;if(p.x<.04||p.x>.96)p.a=Math.PI-p.a;if(p.y<.25||p.y>.9)p.a=-p.a;
   const pulse=Math.pow(.5+.5*Math.sin(t*p.tw*2+p.ph),2),sz=p.s*u*(5+3*pulse);g.globalAlpha=.25+.75*pulse;g.drawImage(glowSprite(C2.fly),p.x*W-sz/2,p.y*H-sz/2,sz,sz)}}
 g.globalAlpha=1;
 for(let i=0;i<PS.leaves.length;i++){const f=PS.leaves[i],im=PS.img[f.im];f.y+=f.vy*f.z*dt;f.ph+=dt*f.sf;f.rot+=f.vr*dt;if(f.y>1.1){PS.leaves[i]=newLeaf(false);continue}
  if(!im.complete||!im.naturalWidth)continue;const x=(f.x+Math.sin(f.ph*1.3)*f.sw)*W,y=f.y*H,flip=Math.cos(f.ph*f.fl),tilt=Math.sin(f.ph*1.3)*.5,sz=22*u*f.z;
  l.save();l.translate(x,y);l.rotate(f.rot+tilt);l.scale(Math.max(.12,Math.abs(flip))*(flip<0?-1:1),1);
  l.globalAlpha=Math.min(1,(f.y+.15)*5,(1.1-f.y)*5)*(.55+.45*f.z);l.filter=f.z<.75?'blur(1px) brightness(.8)':'brightness('+(.8+.25*Math.abs(flip))+')';
  l.drawImage(im,-sz/2,-sz/2*im.height/im.width,sz,sz*im.height/im.width);l.restore()}}
function bgMount(st){const im=BGI[biome(G.floor)],L=st.querySelector('.bgL');if(!im||!L)return;im.style.animationDelay=`-${(performance.now()/1000)%60}s`;L.appendChild(im)}
function banner(sub,title){if(RM)return;const d=document.createElement('div');d.className='banner';d.style.zoom=Z;d.innerHTML=`${sub?`<small>${sub}</small>`:''}<b></b>`;d.querySelector('b').textContent=title;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let Z=1;const ZOK='zoom' in document.documentElement.style;
function setZoom(){Z=screen!='combat'&&ZOK&&innerWidth>1300?Math.max(1,Math.min(2.6,innerWidth/1250,innerHeight/860)):1;['#app','#modal'].forEach(q=>{const e=$(q);if(e)e.style.zoom=Z===1?'':Z})}

/* ---------- data ---------- */
let PT=null;
const D=(b,m=1)=>{if(!C)return b;let d=b+S()*m+(C.bl||(C.p.st.blust>0?blB():0));if(C.p.st.weak)d*=.75;if(PT&&PT.st.vuln)d*=1.5;if(priceOn('orun'))d*=.8;const v=Math.max(0,Math.floor(d))+(PT?.st.armorDebt||0);return v==b?v:`<b class="${v>b?'up':'dn'}">${v}</b>`};
const K={
strike:{n:'Sidearm',c:1,t:'atk',r:0,tg:1,d:u=>`Deal ${D(u?9:6)} damage.`,f:(u,e)=>atk(e,u?9:6)},
defend:{n:'Take Cover',c:1,t:'skl',r:0,d:u=>`Gain ${u?8:5} Block.`,f:u=>blk(u?8:5)},
bash:{n:'Vent Shot',c:1,t:'atk',r:0,tg:1,ch:()=>discardShotChoices('Discard for +4 damage, or skip for Block'),d:u=>`Deal ${D(u?9:6)} damage. Gain ${B(3)} Block, or discard another card for 4 more base damage instead.`,f:(u,e,c)=>fireCartridge(c,e,u?9:6,4,0,3)},
cleave:{n:'Scatterglass',c:1,t:'atk',r:1,tg:1,d:u=>`Deal ${D(u?9:6)} damage. Deal ${D(3)} damage to the next living enemy in formation, wrapping around.`,f:(u,e)=>{const line=alive(),next=line[(line.indexOf(e)+1)%line.length];atk(e,u?9:6);if(next!==e)atk(next,3)}},
iron:{n:'Covering Shot',c:1,t:'atk',r:1,tg:1,d:u=>`Deal ${D(u?9:6)} damage. If the target intends to attack, gain ${B(5)} Block.`,f:(u,e)=>{const covering=intendsAttack(e);atk(e,u?9:6);if(covering)blk(5)}},
pommel:{n:'Cycle the Breech',c:1,t:'atk',r:1,tg:1,d:u=>`Deal ${D(u?10:7)} damage. If you discarded during an Attack this turn, draw ${u?2:1}.`,f:(u,e)=>{atk(e,u?10:7);if(C.dischargeTurn===C.turn)draw(u?2:1)}},
shrug:{n:'Pocket the Brass',c:1,t:'skl',r:1,d:u=>`Gain ${B(u?10:7)} Block. If you discarded during an Attack this turn, draw 1 extra card next turn.`,f:u=>{blk(u?10:7);if(C.dischargeTurn===C.turn)delayNeutral(1,{draw:1})}},
twin:{n:'Hair Trigger',c:1,t:'atk',r:1,tg:1,d:u=>`Deal ${D(u?7:5)} damage. If the hit costs the target HP, fire again for the same base damage.`,f:(u,e)=>{const hp=e.hp;atk(e,u?7:5);if(e.hp<hp&&e.hp>0)atk(e,u?7:5)}},
stab:{n:'Burring Round',c:1,t:'atk',r:1,tg:1,d:u=>`Deal ${D(u?10:7)} damage. If the target has Block, apply 1 Weak first.`,f:(u,e)=>{if(e.block>0)debuff(e,'weak',1);atk(e,u?10:7)}},
toxin:{n:'Loose Cartridge',c:0,t:'atk',r:1,tg:1,x:1,d:u=>`Deal ${D(u?6:3)} damage. If you discarded during an Attack this turn, draw 1. Exhaust.`,f:(u,e)=>{atk(e,u?6:3);if(C.dischargeTurn===C.turn)draw(1)}},
thunder:{n:'Kiln Flash',c:1,t:'atk',r:1,d:u=>`Deal ${D(u?7:4)} damage to all enemies. Apply 1 Weak to each enemy preparing a multi-hit attack.`,f:u=>{for(const e of alive()){atk(e,u?7:4);if(intendsAttack(e)&&e.int.x>1)debuff(e,'weak',1)}}},
slam:{n:'Spring Ram',c:1,t:'atk',r:1,tg:1,d:u=>`Spend up to 4 Block. Deal ${D(u?8:5)} damage plus 2 base damage per Block spent.`,f:(u,e)=>{const spent=Math.min(4,C.p.block);C.p.block-=spent;atk(e,(u?8:5)+2*spent)}},
inflame:{n:'Recoil Governor',c:1,t:'pow',r:2,d:u=>`After your first Attack discard each turn, gain ${u?4:3} Strength for the rest of that turn.`,f:u=>buff('governor',u?4:3)},
upper:{n:'Shearing Bolt',c:2,t:'atk',r:2,tg:1,d:u=>`Deal ${D(u?17:13)} damage. If the hit breaks the target’s Block, apply 2 Vulnerable. Otherwise, gain ${B(4)} Block.`,f:(u,e)=>{const armor=e.block;atk(e,u?17:13);if(armor>0&&e.block===0)debuff(e,'vuln',2);else blk(4)}},
heavy:{n:'Rivet Punch',c:2,t:'atk',r:2,tg:1,d:u=>`Remove up to ${u?10:7} Block from the target. Deal ${D(u?15:12)} damage.`,f:(u,e)=>{e.block=Math.max(0,e.block-(u?10:7));atk(e,u?15:12)}},
catalyst:{n:'Crack the Ampoule',c:1,t:'atk',r:2,tg:1,ch:discardShotChoices,d:u=>`Deal ${D(u?10:7)} damage. You may discard another card to apply 2 Vulnerable after the hit.`,f:(u,e,c)=>fireCartridge(c,e,u?10:7,0,2)},
blood:{n:'Bleed the Accumulator',c:0,t:'skl',r:2,x:1,req:()=>C.p.block>=6?null:'Needs 6 Block.',d:u=>`Spend 6 Block. Gain ${u?3:2} Energy. Exhaust.`,f:u=>{if(C.p.block>=6){C.p.block-=6;C.energy+=u?3:2}}},
trance:{n:'Read the Gauges',c:[1,0],t:'skl',r:2,drawCount:1,d:()=>`Draw 1. If you have played no Attacks this turn, draw 1 extra card next turn.`,f:(u,e,c)=>{draw(cardDrawCount(c));if(!neutralState().history.includes('atk'))delayNeutral(1,{draw:1})}},
metal:{n:'Spring Shutter',c:1,t:'pow',r:2,d:u=>`At turn end, gain ${u?8:5} Block if you played exactly one Attack this turn.`,f:u=>buff('shutter',u?8:5)},
cloud:{n:'Brass Catcher',c:[2,1],t:'pow',r:2,d:()=>`The first time each turn you discard during an Attack, draw 1 card.`,f:()=>buff('brass',1)},
imperv:{n:'Folding Bulwark',c:2,t:'skl',r:3,x:1,d:u=>`Gain ${B(u?19:15)} Block. At the start of your next turn, gain ${u?14:11} Block. Exhaust.`,f:u=>{blk(u?19:15);delayNeutral(1,{block:u?14:11})}},
demon:{n:'Split Breech',c:2,t:'pow',r:3,d:u=>`The first time each turn you discard during an Attack, deal ${u?7:5} damage to an enemy of your choice.`,f:u=>buff('breech',u?7:5)},
bludgeon:{n:'Pressure Lance',c:2,t:'atk',r:3,tg:1,ch:(u,c)=>[{k:'yes',ok:()=>C.energy>cost(c),q:'Spend up to 2 extra Energy for '+(u?11:9)+' more damage per Energy?'}],d:u=>`Deal ${D(u?21:17)} damage. You may spend up to 2 remaining Energy for ${u?11:9} more base damage each.`,f:(u,e,c)=>{const extra=c._ch?.[0]?Math.min(2,C.energy):0;C.energy-=extra;atk(e,(u?21:17)+extra*(u?11:9))}},
adren:{n:'Break the Reserve Seal',c:0,t:'skl',r:3,x:1,ch:u=>[{k:'neutralMode',q:'Open the reserve',opts:[`Draw ${u?3:2} cards now`,`Gain ${u?3:2} Energy next turn`]}],d:u=>`Choose: draw ${u?3:2} cards now, or gain ${u?3:2} Energy next turn. Exhaust.`,f:(u,e,c)=>{if(c._ch?.[0]===1)delayNeutral(1,{energy:u?3:2});else draw(u?3:2)}},
/* ---- The Oathbound (v0.4 card library) ---- */
guard:{h:'oath',n:'Guard',c:1,t:'skl',r:0,d:u=>`Gain ${B(u?8:5)} Block.`,f:u=>blk(u?8:5)},
invoke:{h:'oath',n:'Petition the Shrine',c:1,t:'skl',r:0,d:u=>`Draw ${u?2:1} card${u?'s':''}. Divine Draw 1.`,drawCount:u=>u?2:1,divineCount:1,f:(u,e,c)=>{draw(cardDrawCount(c));ddFx(KD(c).divineCount)}},
lay:{h:'oath',m:1,n:'Lay on Hands',c:1,t:'skl',r:0,d:()=>`Gain ${B(4)} Block. Heal 1 HP. Sanctify.`,f:(u,e,c)=>{blk(4);cheal(1,c,e)}},
judgment:{h:'oath',m:1,n:'Pronounce Sentence',c:2,t:'atk',r:0,tg:1,d:()=>`Deal ${D(12)} damage. Apply 1 Vulnerable. Sanctify.`,f:(u,e)=>{atk(e,12);debuff(e,'vuln',1)}},
penance:{h:'oath',m:1,n:'Penance',c:0,t:'skl',r:1,d:()=>`Lose 2 HP. Draw 2 cards. Sanctify.`,drawCount:2,f:(u,e,c)=>{sac(2);draw(cardDrawCount(c))}},
reprisal:{h:'oath',m:1,n:'Reprisal',c:1,t:'atk',r:1,tg:1,d:()=>`Deal ${D(5)} damage. Gain ${B(4)} Block. Sanctify.`,f:(u,e)=>{atk(e,5);blk(4)}},
prayer:{h:'oath',m:1,n:'Prayer',c:1,t:'skl',r:2,d:()=>`Draw 2 cards. Sanctify.`,drawCount:2,f:(u,e,c)=>draw(cardDrawCount(c))},
offering:{h:'oath',m:1,n:'Offering',c:0,t:'skl',r:2,once:1,d:()=>`Lose 3 HP. Gain 1 Energy. Once per combat. Sanctify.`,f:()=>{sac(3);C.energy++}},
ocleave:{h:'oath',n:'Reap the Line',c:1,t:'atk',r:1,d:u=>`Deal ${D(u?10:7)} damage to ALL enemies.`,f:u=>alive().forEach(e=>atk(e,u?10:7))},
reckon:{h:'oath',n:'Reckoning',c:2,t:'atk',r:1,tg:1,d:u=>`Deal ${D(u?22:17)} damage.`,f:(u,e)=>atk(e,u?22:17)},
spommel:{h:'oath',n:'Sword Pommel',c:0,t:'atk',r:1,tg:1,x:1,d:u=>`Deal ${D(u?5:3)} damage. Apply ${u?2:1} Weak. Exhaust.`,f:(u,e)=>{atk(e,u?5:3);debuff(e,'weak',u?2:1)}},
sfaith:{h:'oath',n:'Shield of Faith',c:1,t:'skl',r:1,d:u=>`Gain ${B(u?11:8)} Block.`,f:u=>blk(u?11:8)},
standfirm:{h:'oath',n:'Stand Firm',c:2,t:'skl',r:1,d:u=>`Gain ${B(u?18:14)} Block.`,f:u=>blk(u?18:14)},
vigil:{h:'oath',n:'Night Watch',c:1,t:'skl',r:1,d:u=>`Gain ${B(u?6:4)} Block. Draw 1 card.`,drawCount:1,f:(u,e,c)=>{blk(u?6:4);draw(cardDrawCount(c))}},
bastion:{h:'oath',n:'Last Bastion',c:1,t:'skl',r:2,d:u=>`Gain ${B(u?14:10)} Block. Lose 1 Strength this turn.`,f:u=>{blk(u?14:10);tmp('tstr',-1)}},
sacret:{h:'oath',n:'The Stone Remembers',c:1,t:'atk',r:2,tg:1,d:u=>`Deal ${D(u?8:5)} damage plus the damage your Block absorbed from this enemy last enemy turn (max 8 extra).`,f:(u,e)=>atk(e,(u?8:5)+stoneBonus(e))},
convict:{h:'oath',n:'Keep My Word',c:1,t:'pow',r:2,d:u=>`At turn end, gain ${u?5:3} Block if you played a Sanctified card, or if Unsworn and you played only ordinary cards.`,f:(u,e,c)=>addNeutralPower(c,{kind:'word',block:u?5:3})},
condemn:{h:'oath',n:'Condemnation',c:1,t:'skl',r:2,tg:1,d:u=>`Apply ${u?3:2} Vulnerable to an enemy and 1 Vulnerable to yourself.`,f:(u,e)=>{debuff(e,'vuln',u?3:2);meDebuff(null,'vuln',1)}},
laststand:{h:'oath',n:'Last Stand',c:2,t:'atk',r:3,tg:1,d:u=>`Deal ${D(u?20:16)} damage. Double it while below 25% HP.`,f:(u,e)=>atk(e,(u?20:16)*(G.hp<G.maxHp*.25?2:1))},
forbid:{h:'oath',n:'Forbidden Invocation',c:[1,0],t:'skl',r:3,x:1,d:()=>`Draw a random card from a Dormant Sanctum. Exhaust.`,f:()=>{if(!ddraw(1,1))fx('#hero','Nothing stirs','')}},
freewill:{h:'oath',n:'Free Will',c:1,t:'skl',r:1,d:u=>`Gain ${B(u?9:6)} Block. If Unsworn, draw 1 card.`,drawCount:()=>SWN()?0:1,f:(u,e,c)=>{blk(u?9:6);if(!SWN())draw(cardDrawCount(c))}},
mresolve:{h:'oath',n:'Mortal Resolve',c:1,t:'atk',r:1,tg:1,d:u=>`Deal ${D(u?11:8)} damage. If Unsworn, gain 1 Strength this turn.`,f:(u,e)=>{atk(e,u?11:8);if(!SWN())tmp('tstr',1)}},
defiance:{h:'oath',n:'Defiance',c:2,t:'atk',r:2,tg:1,d:u=>`Deal ${D(u?19:15)} damage. If Unsworn, apply 2 Weak.`,f:(u,e)=>{atk(e,u?19:15);if(!SWN())debuff(e,'weak',2)}},
fsteel:{h:'oath',n:'Faith in Steel',c:[2,1],t:'pow',r:3,d:()=>`Gain 1 Strength and 1 Dexterity. If Unsworn, gain 1 more of each.`,f:()=>{const n=SWN()?1:2;buff('str',n);buff('dex',n)}},
sacredward:{h:'oath',g:'aurel',n:'Sacred Ward',c:1,t:'skl',r:1,d:u=>`Gain ${B(u?9:6)} Block. Gain 1 Anointed.`,f:u=>{blk(u?9:6);gain('anoint',1)}},
divauth:{h:'oath',g:'aurel',n:'Divine Authority',c:1,t:'atk',r:2,tg:1,d:u=>`Deal ${D(u?9:6)} damage plus 3 per Anointed, up to 9 more${C?' ('+3*Math.min(3,ST('anoint'))+')':''}.`,f:(u,e)=>atk(e,(u?9:6)+3*Math.min(3,ST('anoint')))},
benediction:{h:'oath',g:'aurel',sw:1,n:'Benediction',c:1,t:'skl',r:2,ch:()=>[{k:'recall',t:'skl'}],d:u=>`Gain ${B(u?8:5)} Block. Recall a Skill. Sworn.`,f:(u,e,c)=>{blk(u?8:5);recallCh(c,0)}},
crownlight:{h:'oath',g:'aurel',n:'Crown of Light',c:[2,1],t:'pow',r:3,d:()=>`The first time Anointed prevents a debuff each turn, gain 5 Block.`,f:()=>buff('crownl',5)},
warmonger:{h:'oath',g:'varran',n:'Warmonger',c:1,t:'atk',r:1,tg:1,d:u=>`Deal ${D(u?11:8)} damage. Apply ${u?2:1} Vulnerable.`,f:(u,e)=>{atk(e,u?11:8);debuff(e,'vuln',u?2:1)}},
blooddebt:{h:'oath',g:'varran',n:'Blood Debt',c:1,t:'atk',r:2,tg:1,d:u=>`Deal ${D(u?8:5)} damage plus HP you sacrificed this turn, up to 8 more${C?' ('+sacHp()+')':''}.`,f:(u,e)=>atk(e,(u?8:5)+sacHp())},
zealotry:{h:'oath',g:'varran',n:'Zealotry',c:1,t:'skl',r:2,tg:1,req:()=>ST('blust')?null:'You have no Bloodlust to consume.',d:u=>`Consume all Bloodlust. Deal ${u?7:5} divine damage per stack${C?' ('+(u?7:5)*ST('blust')+')':''}.`,f:(u,e)=>{const n=ST('blust');C.p.st.blust=0;ddmg(e,(u?7:5)*n)}},
conqwill:{h:'oath',g:'varran',n:"Conqueror's Will",c:[2,1],t:'pow',r:3,d:()=>`The first time each turn you sacrifice HP, gain 1 Strength for the rest of combat.`,f:()=>buff('conqw',1)},
sacredground:{h:'oath',g:'orun',n:'Sacred Ground',c:1,t:'skl',r:1,d:u=>`Gain ${B(u?10:7)} Block. Gain 1 Resolve.`,f:u=>{blk(u?10:7);gain('resolve',1)}},
monument:{h:'oath',g:'orun',n:'Monument',c:1,t:'skl',r:2,d:u=>`Gain ${u?6:4} Block plus 2 per card in the Reliquary, up to ${u?16:12}${C?' ('+monu(u)+')':''}.`,f:u=>blk(monu(u))},
stoneshatter:{h:'oath',g:'orun',n:'Stone Shatter',c:1,t:'skl',r:2,tg:1,req:()=>ST('resolve')?null:'Needs 1 Resolve to consume.',d:u=>`Consume 1 Resolve. Deal ${u?15:11} divine damage.`,f:(u,e)=>{C.p.st.resolve--;ddmg(e,u?15:11)}},
livingfort:{h:'oath',g:'orun',n:'Living Fortress',c:[2,1],t:'pow',r:3,d:()=>`The first time Resolve prevents damage each turn, gain 3 Block.`,f:()=>buff('fort',3)},
lastrites:{h:'oath',g:'mora',n:'Last Rites',c:1,t:'atk',r:1,tg:1,d:u=>`Deal ${D(u?12:9)} damage. If lethal, draw 1 card.`,drawCount:1,drawIfLethal:true,f:(u,e,c)=>{atk(e,u?12:9);if(e&&e.hp<=0)draw(cardDrawCount(c))}},
requiem:{h:'oath',g:'mora',n:'Requiem',c:2,t:'atk',r:2,tg:1,d:u=>`Deal ${D(u?8:5)} damage plus 2 per unique card Exhausted this combat, up to ${u?24:21}${C?' ('+C.exU.length+' Exhausted)':''}.`,f:(u,e)=>atk(e,Math.min(u?24:21,(u?8:5)+2*C.exU.length))},
echo:{h:'oath',g:'mora',n:'Echo of Death',c:[1,0],t:'skl',r:2,x:1,rs:1,ch:()=>[{k:'restore'}],req:()=>restorable().length?null:'No Exhausted card can be Restored.',d:()=>`Restore an eligible Exhausted card. Exhaust.`,f:(u,e,c)=>restoreCh(c,0)},
queen:{h:'oath',g:'mora',n:"Queen's Embrace",c:[2,1],t:'pow',r:3,d:()=>`The first time you Offer a card each turn, gain 1 Soulbound.`,f:()=>buff('queen',1)},
burden:{h:'oath',n:'Burden',c:-1,t:'status',r:-1,d:()=>`Unplayable. A weight laid on you by Mora.`,f:()=>{}},
doubt:{n:'Unfinished Vow',c:-1,t:'curse',r:-1,d:()=>`Unplayable. Clogs your hand.`,f:()=>{}}};
/* ---------- universal techniques: ordinary cards, never Divine Draw ---------- */
const COLORLESS={
exploit_opening:{n:'Exploit Opening',c:1,t:'atk',r:1,tg:1,d:u=>`Deal ${u?6:5} damage. If the enemy intends to attack, deal ${u?6:4} more.`,f:(u,e)=>atk(e,(u?6:5)+(intendsAttack(e)?u?6:4:0))},
counterweight:{n:'Counterweight',c:1,t:'atk',r:1,tg:1,d:u=>`Deal ${u?7:5} damage. Gain ${u?5:4} Block.`,f:(u,e)=>{atk(e,u?7:5);blk(u?5:4)}},
cheap_shot:{n:'Cheap Shot',c:0,t:'atk',r:1,tg:1,x:1,d:u=>`Deal ${u?7:4} damage. Play only on an enemy that has already taken Attack damage this turn. Exhaust.`,req:()=>alive().some(e=>neutralWasAttacked(e))?null:'Damage an enemy with an Attack first this turn.',targetReq:(c,e)=>neutralWasAttacked(e)?null:'This enemy has not taken Attack damage this turn.',f:(u,e)=>atk(e,u?7:4)},
brace:{n:'Brace',c:1,t:'skl',r:1,d:u=>`Gain ${u?6:5} Block. If you had no Block, gain ${u?4:3} additional Block.`,f:u=>blk((u?6:5)+(C.p.block===0?u?4:3:0))},
reconsider:{n:'Reconsider',c:1,t:'skl',r:1,ch:()=>[{k:'neutralHand',q:'Discard another card',required:1}],req:(u,c)=>otherHand(c).length?null:'Needs another card in hand.',d:u=>`Discard another card. Draw ${u?3:2}.`,f:(u,e,c)=>{if(moveChosen(c,'discard'))draw(u?3:2)}},
preparation:{n:'Preparation',c:1,t:'skl',r:1,x:1,d:u=>`Next turn, gain 1 Energy and draw ${u?2:1} extra card${u?'s':''}. Exhaust.`,f:u=>delayNeutral(1,{energy:1,draw:u?2:1})},
diversion:{n:'Diversion',c:1,t:'skl',r:1,tg:1,d:u=>`Apply 1 Weak. Gain ${u?6:3} Block.`,f:(u,e)=>{debuff(e,'weak',1);blk(u?6:3)}},
recover:{n:'Recover',c:0,t:'skl',r:1,x:1,ch:()=>[{k:'neutralDiscard',q:'Recover an ordinary discard',required:1}],req:()=>safeDiscards().length?null:'No eligible discard (Recover and divine cards excluded).',d:u=>`Choose an ordinary discard other than Recover. ${u?'Put it into your hand':'Put it on top of your draw pile'}. Exhaust.`,f:(u,e,c)=>retrieveNeutral(c._ch?.[0],u?'hand':'draw')},
feint:{n:'Feint',c:1,t:'skl',r:1,tg:1,d:u=>`Gain ${u?8:5} Block. If the selected enemy intends to attack, draw 1.`,f:(u,e)=>{blk(u?8:5);if(intendsAttack(e))draw(1)}},
follow_through:{n:'Split Their Ranks',c:1,t:'atk',r:1,tg:1,d:u=>`Deal ${D(u?10:7)} damage. If your previous Attack this turn hit another enemy and missed this one, apply 1 Weak.`,f:(u,e)=>{const hits=C.previousAttack||[];atk(e,u?10:7);if(hits.length&&!hits.includes(e.i))debuff(e,'weak',1)}},
improvised_defense:{n:'Improvised Defense',c:1,t:'skl',r:1,d:u=>`Gain ${u?6:4} Block plus 2 per unplayable card in hand (up to 6 extra).`,f:u=>blk((u?6:4)+Math.min(6,2*C.hand.filter(x=>cost(x)<0).length))},
hesitation:{n:'Hesitation',c:0,t:'skl',r:1,x:1,ch:u=>[{k:'neutralHand',q:'Retain for this turn',n:u?2:1,optional:1}],d:u=>`Retain up to ${u?2:1} other card${u?'s':''} this turn. Exhaust.`,f:(u,e,c)=>{for(const id of c._ch?.[0]||[])neutralState().retained[id]=C.turn}},
calculated_risk:{n:'Calculated Risk',c:0,t:'skl',r:2,x:1,d:u=>`Lose 3 HP. Draw ${u?3:2}. Exhaust.`,f:u=>{sac(3);draw(u?3:2)}},
last_resort:{n:'Last Resort',c:1,t:'atk',r:2,tg:1,d:u=>`Deal ${u?10:7} damage, or ${u?20:14} while below 30% HP.`,f:(u,e)=>atk(e,(u?10:7)*(G.hp<G.maxHp*.3?2:1))},
break_formation:{n:'Break Formation',c:2,t:'atk',r:2,tg:1,d:u=>`Deal ${u?11:8} damage to ALL enemies. Apply 1 Vulnerable to the selected enemy.`,f:(u,e)=>{alive().forEach(x=>atk(x,u?11:8));debuff(e,'vuln',1)}},
delayed_gratification:{n:'Delayed Gratification',c:1,t:'skl',r:2,x:1,d:u=>`Two turns from now, gain 2 Energy${u?' and draw 2 extra cards':''}. Exhaust.`,f:u=>delayNeutral(2,{energy:2,draw:u?2:0})},
second_opinion:{n:'Second Opinion',c:1,t:'skl',r:2,ch:u=>[{k:'neutralTop',n:u?2:1,q:'Choose from the top 5'}],d:u=>`Look at the top 5 cards. Put ${u?'2':'1'} into your hand; leave the rest in order.`,f:(u,e,c)=>{for(const id of c._ch?.[0]||[]){const i=C.draw.findIndex(x=>x.u===id);if(i>=0)neutralToHand(C.draw.splice(i,1)[0])}}},
battle_rhythm:{n:'Battle Rhythm',c:1,t:'pow',r:2,d:u=>`The first time each turn you have played both an Attack and a Skill, gain ${u?5:3} Block.`,f:(u,e,c)=>addNeutralPower(c,{kind:'rhythm',block:u?5:3})},
holdfast:{n:'Holdfast',c:1,t:'pow',r:2,d:u=>`At the end of your turn with unspent Energy, gain ${u?8:5} Block. Once per turn per copy.`,f:(u,e,c)=>addNeutralPower(c,{kind:'holdfast',block:u?8:5})},
read_the_room:{n:'Read the Room',c:1,t:'skl',r:2,ch:u=>[{k:'neutralMode',q:'Choose one',opts:[`Gain ${u?12:9} Block`,`Draw ${u?3:2}`,`Apply ${u?3:2} Weak to an enemy`]}, {k:'neutralEnemy',mode:2}],d:u=>`Choose: gain ${u?12:9} Block; draw ${u?3:2}; or apply ${u?3:2} Weak to an enemy.`,f:(u,e,c)=>{const a=c._ch?.[0];if(a===0)blk(u?12:9);if(a===1)draw(u?3:2);if(a===2)debuff(C.foes.find(x=>x.i===c._ch[1]),'weak',u?3:2)}},
salvage:{n:'Salvage',c:1,t:'skl',r:2,ch:()=>[{k:'neutralHand',unplayable:1,required:1,q:'Exhaust an unplayable card'}],req:(u,c)=>otherHand(c).some(x=>cost(x)<0)?null:'Needs an unplayable hand card.',d:u=>`Exhaust an unplayable card in hand. Gain 1 Energy. Draw ${u?2:1}.`,f:(u,e,c)=>{if(moveChosen(c,'exhaust',x=>cost(x)<0)){C.energy++;draw(u?2:1)}}},
unfinished_business:{n:'Unfinished Business',c:1,t:'atk',r:2,tg:1,d:u=>`Deal ${u?11:7} damage. If the target survives, return this card from discard to hand next turn (once per combat per copy).`,f:(u,e,c)=>{atk(e,u?11:7);const n=neutralState();if(e?.hp>0&&!n.returnUsed.includes(c.u)){n.returnUsed.push(c.u);delayNeutral(1,{returnId:c.u})}}},
broken_pattern:{n:'Broken Pattern',c:1,t:'atk',r:2,tg:1,d:u=>`Deal ${u?7:5} damage, plus ${u?13:10} if the three preceding cards this turn were Attack, Skill, Power, in that order.`,f:(u,e)=>atk(e,(u?7:5)+(neutralState().history.slice(-3).join(',')==='atk,skl,pow'?u?13:10:0))},
patience:{n:'Patience',c:1,t:'pow',r:2,d:u=>`At the end of a turn in which you played no Attacks, gain ${u?4:2} Block next turn.`,f:(u,e,c)=>addNeutralPower(c,{kind:'patience',block:u?4:2})},
the_long_game:{n:'The Long Game',c:1,t:'pow',r:2,d:u=>`Every third turn after playing this, gain 1 Energy and draw ${u?2:1} extra card${u?'s':''}.`,f:(u,e,c)=>addNeutralPower(c,{kind:'long',draw:u?2:1})},
dead_weight:{n:'Dead Weight',c:1,t:'skl',r:3,ch:()=>[{k:'neutralHand',required:1,q:'Exhaust another hand card'}],req:(u,c)=>otherHand(c).length?null:'Needs another hand card.',d:u=>`Exhaust another card in hand. Gain ${u?12:8} Block.`,f:(u,e,c)=>{if(moveChosen(c,'exhaust'))blk(u?12:8)}},
borrowed_tomorrow:{n:'Borrowed Tomorrow',c:0,t:'skl',r:3,x:1,d:u=>`Gain 2 Energy. Next turn, lose 1 Energy and draw ${u?1:2} fewer cards. Exhaust.`,f:u=>{C.energy+=2;delayNeutral(1,{energy:-1,draw:u?-1:-2})}},
against_all_odds:{n:'Against All Odds',c:2,t:'skl',r:3,x:1,d:u=>`Gain ${u?8:5} Block per enemy intending to attack you. Draw 2. Exhaust.`,f:u=>{const n=alive().filter(e=>intendsAttack(e)&&(e.int.all||neutralAttackTarget(e)===neutralSelf())).length;if(n)blk(n*(u?8:5));draw(2)}},
contingency:{n:'Contingency',c:1,t:'pow',r:3,d:u=>`The first time your HP crosses below 50% after playing this, gain ${u?18:12} Block and draw 2 extra cards next turn.`,f:(u,e,c)=>addNeutralPower(c,{kind:'contingency',block:u?18:12})},
burn_the_bridge:{n:'Burn the Bridge',c:1,t:'skl',r:3,x:1,d:u=>`Exhaust all other hand cards. Gain 1 Energy per 2 exhausted (max 2). Draw ${u?4:3}. Exhaust.`,f:u=>{const cards=C.hand.splice(0);cards.forEach(exhaust);C.energy+=Math.min(2,Math.floor(cards.length/2));draw(u?4:3)}},
reinvention:{n:'Reinvention',c:1,t:'skl',r:3,x:1,d:u=>`Discard your remaining hand. Draw that many cards plus ${u?2:1}. Exhaust.`,f:u=>{const a=C.hand.splice(0);a.forEach(discardNeutral);draw(a.length+(u?2:1))}},
final_word:{n:'Final Word',c:2,t:'atk',r:3,tg:1,d:u=>`Deal ${u?16:12} damage plus 3 per other card played this turn (up to 18 extra).`,f:(u,e)=>atk(e,(u?16:12)+Math.min(18,3*neutralState().history.length))},
accept_the_cost:{n:'Accept the Cost',c:0,t:'skl',r:3,x:1,ch:()=>[{k:'neutralMode',q:'Choose one',opts:['Gain 2 Energy','Draw 3','Gain 15 Block']}],d:u=>`Lose ${u?3:5} HP. Choose: gain 2 Energy; draw 3; or gain 15 Block. Exhaust.`,f:(u,e,c)=>{sac(u?3:5);const a=c._ch?.[0];if(a===0)C.energy+=2;if(a===1)draw(3);if(a===2)blk(15)}},
second_wind:{n:'Travel Light',c:[2,1],t:'pow',r:3,d:()=>`The first time you end a turn with an empty hand, draw 3 extra cards and gain 1 Energy next turn. Once per combat per player.`,f:(u,e,c)=>addNeutralPower(c,{kind:'wind'})},
cover:{coop:1,n:'Cover',c:1,t:'skl',r:1,ch:()=>[{k:'neutralAlly'}],d:u=>`Give yourself or a living ally ${u?10:7} Block.`,f:(u,e,c)=>neutralBlock(c._ch?.[0]??neutralSelf(),u?10:7)},
rally:{coop:1,n:'Rally',c:1,t:'skl',r:2,ch:()=>[{k:'neutralAlly'}],d:u=>`You or a living ally draws ${u?3:2} extra cards next turn.`,f:(u,e,c)=>delayNeutral(1,{draw:u?3:2},c._ch?.[0]??neutralSelf())},
intercept:{coop:1,n:'Intercept',c:1,t:'skl',r:2,x:1,ch:()=>[{k:'neutralAlly',other:1}],d:u=>`Gain ${u?14:10} Block. Redirect the next single-target enemy attack on the selected ally to you. Solo: gain Block. Exhaust.`,f:(u,e,c)=>{blk(u?14:10);const id=c._ch?.[0];if(id!=null&&id!==neutralSelf())neutralState().redirects.push({from:id,to:neutralSelf(),turn:C.turn})}},
mark_for_death:{coop:1,n:'Mark for Death',c:1,t:'skl',r:2,tg:1,d:u=>`The next Attack card hitting this enemy deals ${u?9:6} additional damage (first hit only).`,f:(u,e)=>{if(e?.hp>0)e.neutralMark=Math.max(e.neutralMark||0,u?9:6)}},
supply_cache:{coop:1,n:'Supply Cache',c:1,t:'skl',r:2,x:1,ch:()=>[{k:'neutralAlly',supply:1}],req:()=>neutralMembers().some(m=>!m.state.neutralSupplyReceived)?null:'Every living recipient has received Supply Cache this combat.',d:u=>`You or a living ally gains ${u?3:2} Energy next turn. Once per recipient per combat. Exhaust.`,f:(u,e,c)=>{const id=c._ch?.[0]??neutralSelf(),n=neutralState();if(neutralMember(id)&&!neutralMember(id).state.neutralSupplyReceived){n.supplied.push(id);neutralMember(id).state.neutralSupplyReceived=true;delayNeutral(1,{energy:u?3:2},id)}}},
reinforcements:{coop:1,n:'Reinforcements',c:2,t:'skl',r:2,x:1,d:u=>`All living party members gain ${u?11:8} Block. Exhaust.`,f:u=>neutralMembers().forEach(m=>neutralBlock(m.id,u?11:8))}
};
for(const [id,k] of Object.entries(COLORLESS)){k.colorless=1;K[id]=k}
const COLORLESS_POOL={1:[],2:[],3:[]};for(const id in COLORLESS)COLORLESS_POOL[K[id].r].push(id);
const neutralWasAttacked=e=>e.neutralAttackTurn===C.turn&&(e.neutralAttackSeat??activeSeat())===activeSeat();
const intendsAttack=e=>!!(e&&e.hp>0&&e.int?.a>0);
const otherHand=c=>C.hand.filter(x=>x.u!==c?.u);
const neutralSelf=()=>G.party?activeSeat():C.playerId??'self';
// Future party adapters provide stable IDs and combat state per living recipient.
const neutralMembers=()=>G.party?G.party.map((m,id)=>({id,n:'P'+(id+1)+' '+HEROES[m.hero].s,hp:m.hp,state:id===activeSeat()?C:SIM?structuredClone(combatParty[id]):combatParty[id]})).filter(m=>m.hp>0&&m.state):[{id:neutralSelf(),n:HEROES[G.hero].s,state:C,hp:G.hp},...(C.party||[]).filter(m=>m.id!==neutralSelf())].filter(m=>m.hp>0);
const neutralMember=id=>neutralMembers().find(m=>m.id===id);
function neutralState(){return C.neutral??=( {history:[],powers:[],retained:{},returnUsed:[],supplied:[],redirects:[],windUsed:false} )}
function addNeutralPower(c,p){const n=neutralState();if(!n.powers.some(x=>x.u===c.u))n.powers.push({...p,u:c.u,played:C.turn,last:-1})}
function delayNeutral(turns,effect,recipient=neutralSelf()){const m=neutralMember(recipient);if(!m)return;const s=m.state;s.neutralIncoming??=[];s.neutralIncoming.push({due:s.turn+turns,...effect})}
function neutralBlock(id,n){const m=neutralMember(id);if(!m)return;if(id===neutralSelf())blk(n);else{const amount=Math.max(0,n+X());m.state.p.block+=amount;if(G.party&&m.state.turn<C.turn)m.state.neutralPreTurnBlock=(m.state.neutralPreTurnBlock||0)+amount}}
function discardNeutral(c){const g=retS(c);(g?C.sanc[g]:C.disc).push(c)}
const safeOrdinary=c=>!godOf(c)&&!c.tier&&!c.tmpS&&!K[c.id].rs;
const safeDiscards=()=>C.disc.filter(c=>c.id!=='recover'&&safeOrdinary(c));
function neutralToHand(c){if(C.hand.length<10){c.dt=performance.now();C.hand.push(c)}else discardNeutral(c)}
function retrieveNeutral(id,to,allowReturn=false){const i=C.disc.findIndex(c=>c.u===id&&safeOrdinary(c)&&(allowReturn||c.id!=='recover'));if(i<0)return;const c=C.disc.splice(i,1)[0];if(to==='draw')C.draw.push(c);else neutralToHand(c)}
function stoneBonus(e){return Math.min(8,C.absorbedByFoe?.[e.i]||0)}
function discardShotChoices(prompt){return [{k:'hand',q:typeof prompt==='string'?prompt:'Discard a card to empower the shot, or skip'},{k:'breechTarget'}]}
function fireCartridge(c,e,damage,extra,vulnerable=0,steadyBlock=0){
 const spent=moveChosen(c,'discard');
 atk(e,damage+(spent?extra:0));
 if(!spent){if(steadyBlock)blk(steadyBlock);return}
 if(vulnerable)debuff(e,'vuln',vulnerable);
 if(C.dischargeTurn===C.turn)return;
 C.dischargeTurn=C.turn;
 if(C.p.st.governor)buff('tstr',C.p.st.governor);
 if(C.p.st.brass)draw(C.p.st.brass);
 const target=C.foes.find(foe=>foe.i===c._ch?.[1]);
 if(C.p.st.breech&&target?.hp>0)ddmg(target,C.p.st.breech);
}
function moveChosen(c,action,eligible=()=>true){const id=c._ch?.[0],i=C.hand.findIndex(x=>x.u===id&&x.u!==c.u&&eligible(x));if(i<0)return false;const x=C.hand.splice(i,1)[0];if(action==='exhaust')exhaust(x);else discardNeutral(x);return true}
async function resolveNeutralChoice(s,c){
 if(s.k==='neutralMode'){const i=await chooseP(name(c),s.q,s.opts);return i==null?CANCEL:i}
 if(s.k==='neutralEnemy'){if(c._ch[0]!==s.mode)return null;const a=alive();const i=await chooseP(name(c),'Choose an enemy',a.map(e=>EN[e.k].n));return i==null?CANCEL:a[i].i}
 if(s.k==='neutralAlly'){const a=neutralMembers().filter(m=>(!s.other||m.id!==neutralSelf())&&(!s.supply||!m.state.neutralSupplyReceived));if(!a.length)return s.other?null:CANCEL;if(a.length===1)return a[0].id;const i=await chooseP(name(c),'Choose a living recipient',a.map(m=>m.n||m.id));return i==null?CANCEL:a[i].id}
 let list=s.k==='neutralDiscard'?safeDiscards():s.k==='neutralTop'?C.draw.slice(-5).reverse():otherHand(c).filter(x=>!s.unplayable||cost(x)<0);
 if(!list.length)return s.required?CANCEL:[];
 const out=[],n=Math.min(s.n||1,list.length);
 for(let i=0;i<n;i++){const x=await pickP(s.q+(n>1?` (${i+1}/${n})`:''),list.filter(x=>!out.includes(x.u)),s.optional?'Done':'Cancel');if(!x)return s.optional?out:CANCEL;out.push(x.u)}
 return s.n||s.optional?out:out[0]
}
function neutralAfterCard(c){const n=neutralState();if(c.tier)C.playedSanctified=true;if(!safeOrdinary(c))C.playedDivine=true;n.history.push(KD(c).t);for(const p of n.powers)if(p.kind==='rhythm'&&p.last!==C.turn&&n.history.includes('atk')&&n.history.includes('skl')){p.last=C.turn;blk(p.block)}}
function neutralHpChanged(before,attack=false){const n=neutralState();if(before>=G.maxHp*.5&&G.hp<G.maxHp*.5)for(const p of n.powers)if(p.kind==='contingency'&&!p.used){p.used=true;blk(p.block);delayNeutral(1,{draw:2})}}
function neutralStartTurn(){const n=neutralState();n.history=[];if(C.neutralPreTurnBlock){blk(C.neutralPreTurnBlock,1);delete C.neutralPreTurnBlock}let extra=0;const due=C.neutralIncoming||[];C.neutralIncoming=due.filter(x=>x.due>C.turn);for(const x of due.filter(x=>x.due<=C.turn)){C.energy+=x.energy||0;extra+=x.draw||0;if(x.block)blk(x.block);if(x.returnId!=null)retrieveNeutral(x.returnId,'hand',true)}for(const p of n.powers)if(p.kind==='long'&&C.turn>p.played&&(C.turn-p.played)%3===0){C.energy++;extra+=p.draw}C.energy=Math.max(0,C.energy);return extra}
function neutralEndTurn(){const n=neutralState();if(C.p.st.shutter&&n.history.filter(type=>type==='atk').length===1)blk(C.p.st.shutter,1);for(const p of n.powers){if(p.last===C.turn)continue;p.last=C.turn;if(p.kind==='word'&&(C.playedSanctified||(!SWN()&&n.history.length&&!C.playedDivine)))blk(p.block);if(p.kind==='holdfast'&&C.energy>0)blk(p.block);if(p.kind==='patience'&&!n.history.includes('atk'))delayNeutral(1,{block:p.block});if(p.kind==='wind'&&!n.windUsed&&C.hand.length===0){n.windUsed=true;delayNeutral(1,{draw:3,energy:1})}}}
function neutralDiscardHand(){const n=neutralState(),a=C.hand.splice(0);for(const c of a){if(n.retained[c.u]===C.turn)C.hand.push(c);else discardNeutral(c)}n.retained={}}
// Resolve a whole single-target attack action once, so multi-hit attacks stay together.
function neutralAttackTarget(e){return e.int?.target??neutralSelf()}
function routeNeutralAttack(e){let id=neutralAttackTarget(e);if(!e.int?.all){const states=G.party&&!SIM?combatParty:[C];for(const state of states){const a=state.neutral?.redirects||[],i=a.findIndex(x=>x.from===id&&neutralMember(x.to));if(i>=0){id=a.splice(i,1)[0].to;break}}}return id}
function forAttackRecipients(e,id,effect){if(e.int.target==null||e.int.all||!G.party)return forLivingHeroes(effect);const original=activeSeat();try{if(partyMember(id)?.hp>0){focusCombatSeat(id);effect()}}finally{focusCombatSeat(original)}}
function hitNeutralRecipient(id,e,a){
 if(id===neutralSelf())return hitMe(e,a);
 const m=neutralMember(id);if(!m)return 0;
 // A party integration may provide the recipient's full class-aware damage pipeline.
 if(m.receiveAttack)return m.receiveAttack(e,a);
 const p=m.state.p;let d=a+(e.st.str||0);if(e.st.weak)d*=.75;if(p.st.vuln)d*=1.5;d=Math.max(0,Math.floor(d));const ab=Math.min(p.block,d);p.block-=ab;const loss=d-ab;m.hp=Math.max(0,m.hp-loss);return loss
}
function colorlessChoices(){const a=Object.keys(COLORLESS),out=[];while(out.length<3){const i=R(a.length);out.push(a.splice(i,1)[0])}return out}

/* Bellfounder first playable: battle-only forge state, never stored on deck cards. */
function bfCap(){return has('bf_crucible')?8:6}
function bfPower(){return C&&G?.hero==='bellfounder'&&!C.p.st.quenched?(C.p.st.temper||0):0}
function bfUp(c){return C&&K[c.id]?.h==='bellfounder'&&C.p.st.quenched?0:c.up}
function bfTemper(n,fromSalvage=false){if(!C||G.hero!=='bellfounder')return;const old=C.p.st.temper||0;C.p.st.temper=Math.min(bfCap(),old+n);if(C.p.st.temper>old){fx('#hero','Temper '+C.p.st.temper,'b');if(!fromSalvage&&has('bf_tongs')&&C.bfRelicTurn!==C.turn){C.bfRelicTurn=C.turn;blk(3,1)}}}
function bfSalvageReq(n){if((C.p.st.temper||0)>=bfCap())return 'Temper is already at its cap.';return (C.p.st.armorDebt||0)+Math.max(0,n-C.p.block)>12?'Brittle cannot exceed 12.':null}
function bfSalvage(n,t){if(bfSalvageReq(n))return;const paid=Math.min(C.p.block,n);C.p.block-=paid;C.p.st.armorDebt=(C.p.st.armorDebt||0)+n-paid;bfTemper(t,true)}
function bfRepair(n){if(C)C.p.st.armorDebt=Math.max(0,(C.p.st.armorDebt||0)-n)}
function bfResonate(e,n){if(e&&e.hp>0)e.st.resonance=Math.min(6,(e.st.resonance||0)+n)}
function bfSuppress(n){if(C&&G.hero==='bellfounder')C.p.st.quenched=Math.max(C.p.st.quenched||0,Math.max(0,Math.floor(n)))}
function bfTransfer(e){if(!e||e.hp<=0)return;const n=Math.min(3,C.p.st.armorDebt||0,12-(e.st.armorDebt||0));if(n<=0)return;C.p.st.armorDebt-=n;e.st.armorDebt=(e.st.armorDebt||0)+n;fx('#f'+e.i,'+'+n+' Brittle','d')}
function enemyBlock(e,n){const repair=Math.min(n,e.st.armorDebt||0);e.st.armorDebt=(e.st.armorDebt||0)-repair;e.block+=n-repair;fx('#f'+e.i,'+'+(n-repair)+' Block','b')}
const BF_CARDS={
 bf_cast_off:{n:'Cast Off',c:[1,0],t:'skl',r:2,tg:1,x:1,req:()=>C.p.st.armorDebt>0?null:'You have no Brittle to transfer.',targetReq:(c,e)=>(e.st.armorDebt||0)>=12?'Target Brittle is at its cap.':null,d:()=>`Transfer up to 3 Brittle to an enemy. Exhaust.`,f:(u,e)=>bfTransfer(e)},
 bf_hammer:{n:'Work Hammer',c:1,t:'atk',r:0,tg:1,gear:1,d:u=>`Equipment. Deal ${D((u?7:4)+bfPower())} damage.`,f:(u,e)=>atk(e,(u?7:4)+bfPower())},
 bf_ward:{n:'Bell Plate',c:1,t:'skl',r:0,gear:1,pose:'block',d:u=>`Equipment. Gain ${B((u?7:4)+bfPower())} Block.`,f:u=>blk((u?7:4)+bfPower())},
 bf_stoke:{n:'Stoke the Forge',c:1,t:'skl',r:0,pose:'temper',req:()=>C.p.st.temper>=bfCap()?'Temper is already at its cap.':null,d:u=>`Gain ${u?2:1} Temper.`,f:u=>bfTemper(u?2:1)},
 bf_strip:{n:'Strip for Parts',c:0,t:'skl',r:0,pose:'temper',req:()=>bfSalvageReq(3),d:u=>`Salvage 3: spend Block; any shortfall becomes Brittle. Gain ${u?3:2} Temper.`,f:u=>bfSalvage(3,u?3:2)},
 bf_ring:{n:'Sounding Blow',c:1,t:'atk',r:0,tg:1,gear:1,d:u=>`Equipment. Deal ${D((u?6:3)+bfPower())} damage. Apply 2 Resonance.`,f:(u,e)=>{atk(e,(u?6:3)+bfPower());bfResonate(e,2)}},
 bf_rivet:{n:'Riveting Blow',c:1,t:'atk',r:1,tg:1,gear:1,d:u=>`Equipment. Deal ${D((u?9:6)+bfPower())} damage. Gain 2 Block.`,f:(u,e)=>{atk(e,(u?9:6)+bfPower());blk(2)}},
 bf_patch:{n:'Patch the Seams',c:1,t:'skl',r:1,pose:'block',d:u=>`Remove ${u?5:3} Brittle. Gain ${B(u?7:5)} Block.`,f:u=>{bfRepair(u?5:3);blk(u?7:5)}},
 bf_bellows:{n:'Bellows Breath',c:1,t:'skl',r:1,pose:'temper',drawCount:u=>u?2:1,d:u=>`Gain 1 Temper. Draw ${u?2:1}.`,f:u=>{bfTemper(1);draw(u?2:1)}},
 bf_toll:{n:'Cracked Toll',c:1,t:'atk',r:1,tg:1,gear:1,d:u=>`Equipment. Deal ${D((u?8:5)+bfPower())} damage. Apply ${u?3:2} Resonance.`,f:(u,e)=>{atk(e,(u?8:5)+bfPower());bfResonate(e,u?3:2)}},
 bf_steel:{n:'Layered Steel',c:2,t:'skl',r:2,gear:1,pose:'block',d:u=>`Equipment. Gain ${B((u?13:9)+2*bfPower())} Block.`,f:u=>blk((u?13:9)+2*bfPower())},
 bf_echo:{n:'Echo Hammer',c:2,t:'atk',r:2,tg:1,gear:1,d:u=>`Equipment. Deal ${D((u?15:11)+bfPower())} damage. Apply 3 Resonance.`,f:(u,e)=>{atk(e,(u?15:11)+bfPower());bfResonate(e,3)}},
 bf_rebuild:{n:'Rebuild the Frame',c:1,t:'skl',r:2,pose:'temper',drawCount:2,d:u=>`Remove ${u?7:4} Brittle. Draw 2.`,f:u=>{bfRepair(u?7:4);draw(2)}},
 bf_masterwork:{n:'Living Forge',c:2,t:'pow',r:3,pose:'temper',d:u=>`Gain ${u?2:1} Temper. Gain 1 Temper at the start of each turn.`,f:u=>{bfTemper(u?2:1);C.bfForge=(C.bfForge||0)+1}},
 bf_reverb:{n:'Resounding Arc',c:2,t:'atk',r:3,gear:1,d:u=>`Equipment. Deal ${D((u?11:8)+bfPower())} damage to ALL enemies. Apply 2 Resonance to each.`,f:u=>alive().forEach(e=>{atk(e,(u?11:8)+bfPower());bfResonate(e,2)})},
 bf_breakdown:{n:'Total Breakdown',c:1,t:'skl',r:3,x:1,pose:'temper',drawCount:2,req:()=>bfSalvageReq(6),d:u=>`Salvage 6. Gain ${u?4:3} Temper. Draw 2. Exhaust.`,f:u=>{bfSalvage(6,u?4:3);draw(2)}}
};
for(const [id,card]of Object.entries(BF_CARDS))K[id]={...card,h:'bellfounder'};
const POOLS={aether:{1:[],2:[],3:[]},oath:{1:[],2:[],3:[]},bellfounder:{1:[],2:[],3:[]}};for(const id in K)if(K[id].r>0&&!K[id].colorless)POOLS[K[id].h||'aether'][K[id].r].push(id);
const POOL=new Proxy({},{get:(_,t)=>POOLS[(G&&G.hero)||'aether'][t].filter(id=>!K[id].g||ACT(K[id].g))});
/* ---------- the Oathbound: gods, evolved forms and the divine engine ---------- */
const GODS={aurel:{n:'Aurel',full:'Aurel, God of the Sun',oath:'Radiance',sanc:'Sanctuary',col:[1,.76,.3],hex:'#ffc853',law:'Excess healing becomes twice its value in Block.',price:'Sacrificing HP costs 1 Strength and 1 Dexterity for the turn.'},
varran:{n:'Varran',full:'Varran, God of War',oath:'Conquest',sanc:'Crucible',col:[1,.22,.16],hex:'#ff5040',law:'Card healing becomes damage at twice its value.',price:'You cannot recover HP through cards.'},
orun:{n:'Orun',full:'Orun, God of the Mountain',oath:'Protection',sanc:'Reliquary',col:[.35,.68,1],hex:'#6fb4ff',law:'30% of the damage your Block absorbs returns to the attacker (up to 8 per enemy each turn).',price:'Attack cards deal 20% less damage.'},
mora:{n:'Mora',full:'Mora, Goddess of the Veil',oath:'Twilight',sanc:'Sepulcher',col:[.72,.4,1],hex:'#b98aff',law:'The first two cards Exhausted each turn deal 3 damage to ALL enemies.',price:'Begin each combat with two Burden cards in your draw pile.'}};
const OATHS=GODS,TIERN=['Mortal','Sanctified','Ascended','Exalted'];
const SNAME={anoint:'Anointed',blust:'Bloodlust',resolve:'Resolve',soul:'Soulbound'},SGOD={anoint:'aurel',blust:'varran',resolve:'orun',soul:'mora'};
const yesQ=(q,k)=>({k:'yes',q,ok:()=>ST(k)>0});
const offQ=(q,n=1,opt=0)=>({k:'offer',q,n,opt});
const needOff=(n=1)=>()=>offerable().length>=n?null:`Needs ${n} card${n>1?'s':''} in your Sanctum to Offer.`;
const needSt=k=>()=>ST(k)?null:`Needs 1 ${SNAME[k]} to consume.`;
const FORMS={
lay:{
aurel:[{n:'Healing Grace',d:()=>`Gain ${B(5)} Block. Heal 1 HP.`,f:(u,e,c)=>{blk(5);cheal(1,c,e)}},
 {n:'Divine Mercy',d:()=>`Gain ${B(5)} Block. Heal 2 HP. Gain 1 Anointed.`,f:(u,e,c)=>{blk(5);cheal(2,c,e);gain('anoint',1)}},
 {n:'Hand of Salvation',d:()=>`Gain ${B(7)} Block. Heal 2 HP. Gain 2 Anointed.`,f:(u,e,c)=>{blk(7);cheal(2,c,e);gain('anoint',2)}}],
varran:[{n:'Blood Benediction',tg:1,d:()=>`Deal 5 divine damage. Gain 1 Bloodlust.`,f:(u,e)=>{ddmg(e,5);gain('blust',1)}},
 {n:'Crimson Judgment',tg:1,d:()=>`Deal 7 divine damage. Gain 2 Bloodlust.`,f:(u,e)=>{ddmg(e,7);gain('blust',2)}},
 {n:'Hand of Conquest',tg:1,d:()=>`Deal 9 divine damage. Gain 2 Bloodlust. Apply 1 Vulnerable if you sacrificed HP this turn.`,f:(u,e)=>{ddmg(e,9);gain('blust',2);if(sacd())debuff(e,'vuln',1)}}],
orun:[{n:'Stone Blessing',d:()=>`Gain ${B(7)} Block.`,f:()=>blk(7)},
 {n:"Guardian's Touch",d:()=>`Gain ${B(8)} Block. Gain 1 Resolve.`,f:()=>{blk(8);gain('resolve',1)}},
 {n:'Hand of the Mountain',d:()=>`Gain ${B(9)} Block. Gain 2 Resolve.`,f:()=>{blk(9);gain('resolve',2)}}],
mora:[{n:'Funeral Grace',d:()=>`Gain ${B(5)} Block. Gain 1 Soulbound.`,f:()=>{blk(5);gain('soul',1)}},
 {n:'Mercy of the Veil',d:()=>`Gain ${B(6)} Block. Gain 2 Soulbound.`,f:()=>{blk(6);gain('soul',2)}},
 {n:'Hand of Eternity',d:()=>`Gain ${B(7)} Block. Gain 2 Soulbound. Divine Draw 1.`,divineCount:1,f:(u,e,c)=>{blk(7);gain('soul',2);ddFx(KD(c).divineCount)}}]},
judgment:{
aurel:[{n:'Divine Verdict',tg:1,d:()=>`Deal ${D(13)} damage. Gain 1 Anointed.`,f:(u,e)=>{atk(e,13);gain('anoint',1)}},
 {n:'Solar Judgment',tg:1,d:()=>`Deal ${D(15)} damage. Deal 4 more if Anointed${C&&ST('anoint')?' (active)':''}.`,f:(u,e)=>atk(e,ST('anoint')?19:15)},
 {n:"Heaven's Verdict",tg:1,ch:()=>[yesQ('Consume 1 Anointed to apply 2 Vulnerable?','anoint')],d:()=>`Deal ${D(18)} damage. You may consume 1 Anointed to apply 2 Vulnerable.`,f:(u,e,c)=>{atk(e,18);if(c._ch[0]&&ST('anoint')){C.p.st.anoint--;debuff(e,'vuln',2)}}}],
varran:[{n:'Execution',tg:1,d:()=>`Deal ${D(16)} damage.`,f:(u,e)=>atk(e,16)},
 {n:'Merciless Verdict',tg:1,d:()=>`Deal ${D(18)} damage. Gain 1 Bloodlust if lethal.`,f:(u,e)=>{atk(e,18);if(e&&e.hp<=0)gain('blust',1)}},
 {n:'Godbreaker',tg:1,d:()=>`Deal ${D(21)} damage. Apply 2 Vulnerable if the enemy survives.`,f:(u,e)=>{atk(e,21);if(e&&e.hp>0)debuff(e,'vuln',2)}}],
orun:[{n:'Weight of Stone',tg:1,d:()=>`Deal ${D(12)} damage. Gain ${B(6)} Block.`,f:(u,e)=>{atk(e,12);blk(6)}},
 {n:'Avalanche',tg:1,d:()=>`Deal ${D(10)} damage plus your Block, up to 10 more${C?' ('+Math.min(10,C.p.block)+')':''}.`,f:(u,e)=>atk(e,10+Math.min(10,C.p.block))},
 {n:"Mountain's Wrath",tg:1,d:()=>`Lose up to 15 Block. Deal ${D(10)} damage plus the Block lost${C?' ('+Math.min(15,C.p.block)+')':''}.`,f:(u,e)=>{const l=Math.min(15,C.p.block);C.p.block-=l;atk(e,10+l)}}],
mora:[{n:'Final Sentence',tg:1,d:()=>`Deal ${D(14)} damage. Gain 1 Soulbound if lethal.`,f:(u,e)=>{atk(e,14);if(e&&e.hp<=0)gain('soul',1)}},
 {n:"Death's Verdict",tg:1,ch:()=>[offQ('Offer a card to deal 6 more damage?',1,1)],d:()=>`Deal ${D(16)} damage. You may Offer a card to deal 6 more.`,f:(u,e,c)=>{const o=offerCh(c,0);atk(e,16+(o?6:0))}},
 {n:'Finality',tg:1,ch:()=>[offQ('Offer a card to hit ALL enemies for 8?',1,1)],d:()=>`Deal ${D(18)} damage. You may Offer a card to deal ${D(8)} damage to ALL enemies.`,f:(u,e,c)=>{const o=offerCh(c,0);atk(e,18);if(o)alive().forEach(x=>atk(x,8))}}]},
penance:{
aurel:[{n:'Absolution',ch:()=>[{k:'hand',sc:1,q:'Exhaust a Status or Curse'}],d:()=>`Exhaust a Status or Curse from your hand. Draw 1 card.`,drawCount:1,f:(u,e,c)=>{handEx(c,0);draw(cardDrawCount(c))}},
 {n:'Purification',ch:()=>[{k:'hand',sc:1,q:'Exhaust a Status or Curse'}],d:()=>`Exhaust a Status or Curse from your hand. Draw 1 card. Gain 1 Anointed.`,drawCount:1,f:(u,e,c)=>{handEx(c,0);draw(cardDrawCount(c));gain('anoint',1)}},
 {n:'Immaculate Soul',ch:()=>[{k:'hand',sc:1,q:'Exhaust a Status or Curse'}],d:()=>`Exhaust a Status or Curse from your hand. Draw 2 cards. Gain 1 Anointed.`,drawCount:2,f:(u,e,c)=>{handEx(c,0);draw(cardDrawCount(c));gain('anoint',1)}}],
varran:[{n:'Blood Tribute',d:()=>`Lose 2 HP. Gain 1 Bloodlust.`,f:()=>{sac(2);gain('blust',1)}},
 {n:'Ritual Scars',d:()=>`Lose 2 HP. Gain 2 Bloodlust.`,f:()=>{sac(2);gain('blust',2)}},
 {n:'Blood Ascension',d:()=>`Lose 3 HP. Gain 2 Bloodlust. Draw 1 card.`,drawCount:1,f:(u,e,c)=>{sac(3);gain('blust',2);draw(cardDrawCount(c))}}],
orun:[{n:'Endurance',d:()=>`Gain ${B(3)} Block.`,f:()=>blk(3)},
 {n:'Steadfast',d:()=>`Gain ${B(3)} Block. Gain 1 Resolve.`,f:()=>{blk(3);gain('resolve',1)}},
 {n:'Unbreakable Will',d:()=>`Gain ${B(5)} Block. Gain 1 Resolve.`,f:()=>{blk(5);gain('resolve',1)}}],
mora:[{n:'Last Offering',req:moraPenanceReq,ch:()=>[{k:'hand',required:true,q:'Exhaust a card from your hand'}],d:()=>`Exhaust another card from your hand. Draw 1 card.`,f:(u,e,c)=>{handEx(c,0);draw(1)}},
 {n:'Soul Sacrifice',req:moraPenanceReq,ch:()=>[{k:'hand',required:true,q:'Exhaust a card from your hand'}],d:()=>`Exhaust another card from your hand. Draw 1 card. Gain 1 Soulbound.`,f:(u,e,c)=>{handEx(c,0);draw(1);gain('soul',1)}},
 {n:'Death Transcended',req:moraPenanceReq,ch:()=>[{k:'hand',required:true,q:'Exhaust a card from your hand'}],d:()=>`Exhaust another card from your hand. Draw 2 cards. Gain 1 Soulbound.`,f:(u,e,c)=>{handEx(c,0);draw(2);gain('soul',1)}}]},
reprisal:{
aurel:[{n:'Righteous Blade',tg:1,d:()=>`Deal ${D(6)} damage. Gain ${B(5)} Block.`,f:(u,e)=>{atk(e,6);blk(5)}},
 {n:'Righteous Wrath',tg:1,d:()=>`Deal ${D(7)} damage. Gain ${B(6)} Block if Anointed.`,f:(u,e)=>{atk(e,7);if(ST('anoint'))blk(6)}},
 {n:"Light's Retribution",tg:1,ch:()=>[yesQ('Consume 1 Anointed to deal 5 more damage?','anoint')],d:()=>`Deal ${D(8)} damage. Gain ${B(6)} Block. You may consume 1 Anointed to deal 5 more.`,f:(u,e,c)=>{const y=c._ch[0]&&ST('anoint');if(y)C.p.st.anoint--;atk(e,y?13:8);blk(6)}}],
varran:[{n:'Vengeance',tg:1,d:()=>`Deal ${D(8)} damage.`,f:(u,e)=>atk(e,8)},
 {n:'Crimson Revenge',tg:1,d:()=>`Deal ${D(8)} damage. Deal 5 more if you lost HP during the last enemy turn${C&&C.lostPrev?' (active)':''}.`,f:(u,e)=>atk(e,C.lostPrev?13:8)},
 {n:'Wrath Unbound',tg:1,d:()=>`Deal ${D(9)} damage. Repeat once if you lost HP during the last enemy turn${C&&C.lostPrev?' (active)':''}.`,f:(u,e)=>{atk(e,9);if(C.lostPrev)atk(e,9)}}],
orun:[{n:'Counterstance',tg:1,d:()=>`Deal ${D(4)} damage. Gain ${B(7)} Block.`,f:(u,e)=>{atk(e,4);blk(7)}},
 {n:'Stonebreaker',tg:1,d:()=>`Deal ${D(6)} damage. Gain ${B(8)} Block.`,f:(u,e)=>{atk(e,6);blk(8)}},
 {n:'Immovable Blade',tg:1,d:()=>`Deal ${D(8)} damage. Gain ${B(8)} Block. Gain 1 Resolve if the enemy intends to attack.`,f:(u,e)=>{const a=e&&e.int&&e.int.a;atk(e,8);blk(8);if(a)gain('resolve',1)}}],
mora:[{n:'Soul Reprisal',tg:1,d:()=>`Deal ${D(6)} damage. Gain 1 Soulbound.`,f:(u,e)=>{atk(e,6);gain('soul',1)}},
 {n:'Revenant Blade',tg:1,d:()=>`Deal ${D(7)} damage. Gain ${B(4)} Block if you Offered a card this turn${C&&offd()?' (active)':''}.`,f:(u,e)=>{atk(e,7);if(offd())blk(4)}},
 {n:'Spectral Vengeance',tg:1,d:()=>`Deal ${D(8)} damage. If you Offered a card this turn, gain ${B(6)} Block and 1 Soulbound${C&&offd()?' (active)':''}.`,f:(u,e)=>{atk(e,8);if(offd()){blk(6);gain('soul',1)}}}]},
prayer:{
aurel:[{n:'Communion',d:()=>`Draw 1 card. Divine Draw 1.`,drawCount:1,divineCount:1,f:(u,e,c)=>{draw(cardDrawCount(c));ddFx(KD(c).divineCount)}},
 {n:'Guiding Light',ch:()=>[{k:'recall',t:'skl'}],d:()=>`Gain ${B(3)} Block. Recall a Skill.`,f:(u,e,c)=>{blk(3);recallCh(c,0)}},
 {n:'Answered Prayer',ch:()=>[{k:'recall',t:'skl'}],d:()=>`Gain ${B(4)} Block. Recall a Skill. Gain 1 Anointed.`,f:(u,e,c)=>{blk(4);recallCh(c,0);gain('anoint',1)}}],
varran:[{n:'War Chant',d:()=>`Divine Draw 2.`,divineCount:2,f:(u,e,c)=>ddFx(KD(c).divineCount)},
 {n:'Call to Arms',d:()=>`Gain 1 Bloodlust. Divine Draw 2.`,divineCount:2,f:(u,e,c)=>{gain('blust',1);ddFx(KD(c).divineCount)}},
 {n:'Voice of Conquest',d:()=>`Gain 2 Bloodlust. Divine Draw 2.`,divineCount:2,f:(u,e,c)=>{gain('blust',2);ddFx(KD(c).divineCount)}}],
orun:[{n:'Ancient Hymn',d:()=>`Gain ${B(4)} Block. Divine Draw 1.`,divineCount:1,f:(u,e,c)=>{blk(4);ddFx(KD(c).divineCount)}},
 {n:"Mountain's Memory",ch:()=>[{k:'recall',t:'skl'}],d:()=>`Gain ${B(5)} Block. Recall a Skill.`,f:(u,e,c)=>{blk(5);recallCh(c,0)}},
 {n:'Eternal Vigil',ch:()=>[{k:'recall',t:'skl'}],d:()=>`Gain ${B(7)} Block. Recall a Skill. Gain 1 Resolve if you took no HP damage during the last enemy turn.`,f:(u,e,c)=>{blk(7);recallCh(c,0);if(!C.lostPrev)gain('resolve',1)}}],
mora:[{n:'Whisper of the Dead',d:()=>`Divine Draw 2.`,divineCount:2,f:(u,e,c)=>ddFx(KD(c).divineCount)},
 {n:'Funeral Hymn',req:needOff(),ch:()=>[offQ('Offer a card')],d:()=>`Offer a card. Divine Draw 2. Gain 1 Soulbound.`,divineCount:2,f:(u,e,c)=>{offerCh(c,0);ddFx(KD(c).divineCount);gain('soul',1)}},
 {n:'Beyond the Veil',rs:1,ch:()=>[{k:'restore'}],d:()=>`Restore one eligible Exhausted card. Divine Draw 2.`,divineCount:2,f:(u,e,c)=>{restoreCh(c,0);ddFx(KD(c).divineCount)}}]},
offering:{
aurel:[{n:'Sacrament',req:needSt('anoint'),d:c=>`Consume 1 Anointed. Gain 1 Energy.`,f:(u,e,c)=>{C.p.st.anoint--;eg(c,1)}},
 {n:'Sacred Covenant',req:needSt('anoint'),d:()=>`Consume 1 Anointed. Gain 1 Energy and ${B(3)} Block.`,f:(u,e,c)=>{C.p.st.anoint--;eg(c,1);blk(3)}},
 {n:'Grace of Aurel',req:needSt('anoint'),d:()=>`Consume 1 Anointed. Gain 1 Energy. Divine Draw 1.`,divineCount:1,f:(u,e,c)=>{C.p.st.anoint--;eg(c,1);ddFx(KD(c).divineCount)}}],
varran:[{n:'Blood Pact',d:()=>`Lose 3 HP. Gain 1 Energy.`,f:(u,e,c)=>{sac(3);eg(c,1)}},
 {n:'Altar of War',req:needOff(),ch:()=>[offQ('Offer a card')],d:()=>`Lose 3 HP. Offer a card. Gain 2 Energy.`,f:(u,e,c)=>{sac(3);offerCh(c,0);eg(c,2)}},
 {n:'Price of Victory',req:needOff(),ch:()=>[offQ('Offer a card')],d:()=>`Lose 2 HP. Offer a card. Gain 2 Energy and 1 Bloodlust.`,f:(u,e,c)=>{sac(2);offerCh(c,0);eg(c,2);gain('blust',1)}}],
orun:[{n:'Foundation',req:needSt('resolve'),d:()=>`Consume 1 Resolve. Gain 1 Energy.`,f:(u,e,c)=>{C.p.st.resolve--;eg(c,1)}},
 {n:'Cornerstone',req:needSt('resolve'),d:()=>`Consume 1 Resolve. Gain 1 Energy and ${B(4)} Block.`,f:(u,e,c)=>{C.p.st.resolve--;eg(c,1);blk(4)}},
 {n:'Pillar of Eternity',req:needSt('resolve'),d:()=>`Consume 1 Resolve. Gain 1 Energy. Keep up to 5 of your Block next turn.`,f:(u,e,c)=>{C.p.st.resolve--;eg(c,1);C.keep=5}}],
mora:[{n:'Funeral Rite',req:needOff(),ch:()=>[offQ('Offer a card')],d:()=>`Offer a card. Gain 1 Energy.`,f:(u,e,c)=>{offerCh(c,0);eg(c,1)}},
 {n:'Soul Harvest',req:needOff(),ch:()=>[offQ('Offer a card')],d:()=>`Offer a card. Gain 1 Energy and 1 Soulbound.`,f:(u,e,c)=>{offerCh(c,0);eg(c,1);gain('soul',1)}},
 {n:"Oblivion's Gift",req:needOff(2),ch:()=>[offQ('Offer two cards',2)],d:()=>`Offer two cards. Gain 2 Energy and 1 Soulbound.`,f:(u,e,c)=>{offerCh(c,0);eg(c,2);gain('soul',1)}}]}};
/* evolved Offering cards: the Energy part works once per combat per card */
['aurel','varran','orun','mora'].forEach(g=>FORMS.offering[g].forEach(f=>{const d=f.d;f.d=(u,c)=>d(u,c)+egT(c)}));
const FK={};for(const id in FORMS){FK[id]={};for(const g in FORMS[id])FK[id][g]=FORMS[id][g].map(f=>Object.assign({},K[id],{ch:null,req:null,once:0,tg:0,m:0,divineCount:0,drawCount:0,drawIfLethal:false},f))}
const KD=c=>c.tier&&FK[c.id]&&FK[c.id][c.g]?FK[c.id][c.g][c.tier-1]:K[c.id];
const ACT=g=>!!(G&&G.oaths&&G.oaths.includes(g));
const SWN=()=>!!(G&&G.oaths&&G.oaths.length);
const ST=k=>C?(C.p.st[k]||0):0;
const S=()=>C?(C.p.st.str||0)+(C.p.st.tstr||0):0;
const X=()=>C?(C.p.st.dex||0)+(C.p.st.tdex||0):0;
const halo=g=>!!(G&&G.halo==g);
const priceOn=g=>ACT(g)&&!halo(g);
const godOf=c=>c.tier?c.g:(K[c.id].g||null);
const cap=()=>3+(has('tfaith')?1:0);
const sacd=()=>C.sacT==C.turn,offd=()=>C.offT==C.turn,sacHp=()=>C&&C.sacT==C.turn?Math.min(8,C.sacHp):0;
const monu=u=>Math.min(u?16:12,(u?6:4)+2*(C?C.sanc.orun.length:0));
const blB=()=>3+(has('bloodstone')&&C.bsT!=C.turn?2:0);
const B=n=>{if(!C)return n;const v=Math.max(0,n+X());return v==n?v:`<b class="${v>n?'up':'dn'}">${v}</b>`};
const tmp=(k,n)=>{C.p.st[k]=(C.p.st[k]||0)+n};
function gain(k,n){if(!C)return;const o=C.p.st[k]||0,v=Math.min(cap(),o+n);C.p.st[k]=v;if(v>o)fx('#hero','+'+(v-o)+' '+SNAME[k],'o o-'+SGOD[k])}
function ddmg(e,n){if(!e||e.hp<=0)return;n=Math.max(0,Math.floor(n));const ab=Math.min(e.block,n);e.block-=ab;const m=n-ab;e.hp=Math.max(0,e.hp-m);fx('#f'+e.i,m?'-'+m:'Blocked',m?'o':'b');EnemyRigs.cue(e,'hit');fx('#f'+e.i+' .spr','','','hitR');fx('#f'+e.i+' .spr','','','vfx:pillar');fell(e)}
function cheal(n,c,e){if(C.healed.includes(c.u))return;C.healed.push(c.u);
 if(ACT('varran')){const t=e&&e.hp>0?e:alive()[0];if(t)ddmg(t,n*2);return}
 const h=Math.min(n,G.maxHp-G.hp),ex=n-h;if(h){heal(h);fx('#hero','+'+h+' HP','p')}if(ex&&ACT('aurel'))blk(ex*2,1)}
function sac(n){loseHp(n);C.sacHp=(C.sacT==C.turn?C.sacHp:0)+n;C.sacT=C.turn;
 if(priceOn('aurel')){tmp('tstr',-1);tmp('tdex',-1)}
 if(C.p.st.conqw&&C.cwT!=C.turn){C.cwT=C.turn;buff('str',C.p.st.conqw)}}
function exhaust(c){C.exh.push(c);if(!C.exU.includes(c.u))C.exU.push(c.u);
 if(ACT('mora')){if(C.exT!=C.turn){C.exT=C.turn;C.exN=0}if(C.exN<2){C.exN++;alive().forEach(e=>ddmg(e,3))}}}
const actSanc=()=>[].concat(...(G.oaths||[]).map(g=>C.sanc[g]));
const dormGods=()=>Object.keys(GODS).filter(g=>!ACT(g));
const offerable=()=>actSanc();
function takeS(u){for(const g in C.sanc){const a=C.sanc[g],i=a.findIndex(x=>x.u==u);if(i>=0)return a.splice(i,1)[0]}return null}
function offer(u){const c=takeS(u);if(!c)return 0;fx('#hero','Offered '+name(c),'o o-mora');exhaust(c);C.offT=C.turn;
 if(has('chalice')&&!C.chal){C.chal=1;C.energy++}
 if(C.p.st.soul>0){C.p.st.soul--;alive().forEach(e=>ddmg(e,4));if(has('mbell')&&!C.mb){C.mb=1;C.energy++}}
 if(C.p.st.queen&&C.qT!=C.turn){C.qT=C.turn;gain('soul',1)}return 1}
const offerCh=(c,i)=>((c._ch&&c._ch[i])||[]).reduce((n,u)=>n+offer(u),0);
const divineGods=dorm=>dorm?dormGods():SWN()?G.oaths:has('faithless')?dormGods():[];
function ddraw(n,dorm){const gods=divineGods(dorm);let k=0;const t=performance.now();
 for(let i=0;i<n;i++){if(C.hand.length>=10)break;const el=[].concat(...gods.map(g=>C.sanc[g])).filter(x=>x.dturn!==C.turn);if(!el.length)break;const c=takeS(pick(el).u);c.dturn=C.turn;c.dt=t+k++*85;C.hand.push(c)}return k}
const covenantBonus=()=>G.oaths?.length===1&&has('covenant')&&!C.cov;
function ddFx(n){if(covenantBonus()){C.cov=1;n++}ddraw(n)}
const recallable=t=>actSanc().filter(x=>x.dturn!==C.turn&&(!t||KD(x).t==t));
function recallCh(c,i){const u=c._ch&&c._ch[i];if(u==null||C.hand.length>=10)return;const x=takeS(u);if(!x)return;x.dturn=C.turn;x.dt=performance.now();C.hand.push(x)}
const restorable=()=>C.exh.filter(x=>{const g=godOf(x),k=KD(x);return g&&k.t!='pow'&&k.t!='curse'&&!k.rs});
function restoreCh(c,i){const u=c._ch&&c._ch[i];if(u==null)return;const j=C.exh.findIndex(x=>x.u==u);if(j<0)return;const x=C.exh.splice(j,1)[0];C.sanc[godOf(x)].push(x);fx('#hero','Restored '+name(x),'o o-mora')}
function handEx(c,i){const u=c._ch&&c._ch[i];if(u==null)return;const j=C.hand.findIndex(x=>x.u==u);if(j<0)return;exhaust(C.hand.splice(j,1)[0])}
function eg(c,n){if(C.egen.includes(c.u)){fx('#hero','Energy already used','');return}C.egen.push(c.u);C.energy+=n}
const egT=c=>c&&C&&C.egen.includes(c.u)?' <i class="spent">(Energy used this combat)</i>':'';
/* where a card goes after it is played or discarded: its god's Sanctum, or null for the ordinary piles */
function retS(c){if(c.tmpS)return c.tmpS;const g=godOf(c);if(!g)return null;if(c.seal&&!ACT(g))return null;if(c.tier||!ACT(g)||K[c.id].sw)return g;return null}
/* cards that sit in the ordinary draw pile under a given allegiance (deck-thinning rule: keep at least 8) */
const ordinaryCount=(oaths,deck)=>deck.filter(c=>{const g=godOf(c);if(!g)return true;if(c.tier)return !!c.seal&&!oaths.includes(g);return oaths.includes(g)||!!c.seal}).length;
function meDebuff(e,k,n){if(C.p.st.anoint>0){C.p.st.anoint--;fx('#hero','Anointed: '+STN[k][0]+' prevented','o');
  if(C.p.st.crownl&&C.clT!=C.turn){C.clT=C.turn;blk(C.p.st.crownl,1)}if(has('thorns')&&e)ddmg(e,4);return}buff(k,n)}
function reqMsg(c){const k=KD(c);if(k.once&&C.once.includes(c.u))return 'Already used this combat.';return k.req?k.req(c.up,c):null}
const playable=c=>{const co=cost(c);return co>=0&&co<=C.energy&&!reqMsg(c)};
function runCard(c,e){const k=KD(c);if(k.t=='atk'&&C.p.st.blust>0){C.bl=blB();C.bsT=C.turn;C.p.st.blust--}if(k.t==='atk')C.attackHits=[]; C.resolvingType=k.t;try{k.f(bfUp(c),e,c)}finally{if(k.t==='atk'){C.previousAttack=C.attackHits;delete C.attackHits}C.bl=0;delete C.resolvingType}if(k.once)C.once.push(c.u);neutralAfterCard(c)}
async function sanctify(c){if(G.hero!='oath'||!K[c.id].m||c.tier||!SWN())return false;const dc=G.deck.find(d=>d.u==c.u);if(!dc)return false;
 if(ordinaryCount(G.oaths,G.deck.filter(d=>d!==dc))<8){if(!C.thin){C.thin=1;toast('Your deck is too thin to Sanctify (keep 8 ordinary cards).')}return false}
 let g=G.oaths[0];if(G.oaths.length>1)g=G.oaths[await chooseP('Sanctify '+K[c.id].n,'Which god claims this card?',G.oaths.map(x=>GODS[x].n))||0];
 dc.tier=c.tier=1;dc.g=c.g=g;c.dturn=C.turn;C.sanc[g].push(c);fx('#hero','Sanctified: '+KD(c).n,'o o-'+g);fx('#hero .spr','','','vfx:rune');if(!SIM){RIG.surge=1}return true}
const ascList=from=>G.deck.filter(c=>c.tier==from&&FK[c.id]);
function ascend(c){c.tier++;toast(KD(c).n+' rises to T'+c.tier+', '+TIERN[c.tier]+'.')}
/* player choices are made before a card resolves, so previews and the card itself stay synchronous */
const CANCEL={};
function handChoices(c,statusOnly){return C.hand.filter(x=>x.u!==c.u&&(!statusOnly||['curse','status'].includes(KD(x).t)))}
function moraPenanceReq(u,c){return handChoices(c).length?null:'Needs another card in your hand to Exhaust.'}
async function resolveCh(s,c){
 if(s.k==='breechTarget'){
  if(c._ch[0]==null||!C.p.st.breech||C.dischargeTurn===C.turn)return null;
  const foes=alive();if(foes.length===1)return foes[0].i;
  const choice=await chooseP('Split Breech','Choose the target for the extra shot',foes.map(e=>EN[e.k].n+' ('+e.hp+' HP, position '+(e.i+1)+')'));
  return choice==null?CANCEL:foes[choice].i;
 }
 if(s.k.startsWith('neutral'))return resolveNeutralChoice(s,c);
 if(s.k=='yes'){if(s.ok&&!s.ok())return false;return (await chooseP(name(c),s.q,['Yes','No']))===0}
 let list=[],title=s.q||'';
 if(s.k=='offer')list=offerable();
 else if(s.k=='recall'){list=recallable(s.t);title='Recall a '+(s.t?TN[s.t]:'card')+' from your Sanctum'}
 else if(s.k=='restore'){list=restorable();title='Restore an Exhausted card to its Sanctum'}
 else if(s.k=='hand')list=handChoices(c,s.sc);
 if(s.k=='offer'){const n=s.n||1,out=[];if(!s.opt&&list.length==n)return list.map(x=>x.u);if(s.opt&&!list.length)return [];
  for(let i=0;i<n;i++){const x=await pickP(title+(n>1?` (${i+1} of ${n})`:''),list.filter(y=>!out.includes(y.u)),s.opt?'Skip':'Cancel');if(!x)return s.opt?[]:CANCEL;out.push(x.u)}return out}
 if(!list.length)return s.required?CANCEL:null;
 const x=await pickP(title,list,s.required?'Cancel':'Skip');return x?x.u:s.required?CANCEL:null}
const chDef=s=>s.k=='offer'?(s.opt?[]:offerable().slice(0,s.n||1).map(x=>x.u)):s.k=='yes'?false:null;
function pickP(title,list,cancel){return new Promise(res=>{openPick(title,list,c=>res(c),cancel);MD.onClose=()=>res(null)})}
function chooseP(title,q,opts){return new Promise(res=>{MD={ask:res};$('#modal').innerHTML=`<div class="modal ask" role="dialog" aria-label="${title}"><div class="mhead"><h2>${title}</h2></div><p class="sub">${q}</p><div class="opts">${opts.map((o,i)=>`<button class="btn opt" data-a="mask" data-v="${i}">${o}</button>`).join('')}</div></div>`})}
const START_GOLD=99;
const HEROES={bellfounder:{n:'The Bellfounder',s:'Bellfounder',hp:74,relic:'bf_tongs',deck:()=>[...Array(4)].map(()=>mk('bf_hammer')).concat([...Array(3)].map(()=>mk('bf_ward')),[mk('bf_stoke'),mk('bf_strip'),mk('bf_ring')]),b:'Temper equipment over the battle. Salvage armor for faster upgrades, then let allies answer your Resonance.'},aether:{n:'The Aetherwright',s:'Aetherwright',hp:70,relic:'heart',deck:()=>[...Array(5)].map(()=>mk('strike')).concat([...Array(4)].map(()=>mk('defend')),[mk('bash')]),b:'An aether-punk gunslinger. Discard cartridges to change how your shots fire.'},
oath:{n:'The Oathbound',s:'Oathbound',hp:80,relic:'unbroken',deck:()=>[...Array(4)].map(()=>mk('strike')).concat([...Array(3)].map(()=>mk('guard')),[mk('judgment'),mk('lay'),mk('invoke')]),b:'A wandering knight. Swear an Oath at a Divine shrine and his cards evolve under that god, or stay Unsworn and trust his steel.'}};
let SIM=false;

const TN={atk:'Attack',skl:'Skill',pow:'Power',curse:'Curse',status:'Status'};
const EN={
spore:{n:'Sporeling',hp:[20,24],col:'#7bbf5a',s:'blob',rig:'sporeling',actionPoses:true,w:88,pas:['Burst Spores','When it dies, applies 2 Poison to you.'],ai:t=>[{n:'Spore Cloud',poison:3},{n:'Headbutt',a:6},{n:'Headbutt',a:6}][t%3]},
tick:{n:'Aether Tick',hp:[11,14],col:'#b05a7a',s:'blob',rig:'aethertick',actionPoses:true,w:112,pas:['Charged Crystal','Charges up, then lunges. Siphon heals it for the damage it deals.'],ai:t=>[{n:'Charge',b:4},{n:'Lunge',a:10},{n:'Siphon',a:4,sip:1}][t%3]},
scrap:{n:'Scrapclaw',hp:[42,46],col:'#c9a36b',s:'moth',rig:'scrapclaw',actionPoses:true,w:172,pas:['Overclock','Its canister vents to grant Strength and Block.'],ai:t=>t==0?{n:'Overclock',str:2,b:6}:[{n:'Twin Claws',a:4,x:2},{n:'Scrap Grab',a:6,weak:1}][(t-1)%2]},
rustjaw:{rewardTier:'uncommon',n:'Rustjaw',hp:[38,42],col:'#6b8fbf',s:'beetle',rig:'rustjaw',actionPoses:true,w:150,pas:['Bloodscent','Gains 3 Strength the first time it drops below half HP.'],ai:t=>[{n:'Gnash',a:6,vuln:1},{n:'Maul',a:11},{n:'Hunker',b:9,a:4}][t%3]},
mask:{rewardTier:'uncommon',n:'Veil Mask',hp:[26,30],col:'#8f86c8',s:'ghost',rig:'veilmask',actionPoses:true,w:150,fly:1,pas:['Hollow Veil','Its Phase grants Block that lasts until its next turn.'],ai:t=>[{n:'Hex Gaze',weak:1,vuln:1},{n:'Wail',a:8},{n:'Phase',b:10,a:3}][t%3]},
warden:{n:'Stone Warden',hp:[82,86],col:'#a0a6ad',s:'golem',big:1,rig:'stonewarden',actionPoses:true,w:212,keep:1,pas:['Bulwark','Keeps half its Block between turns. Shield Slam adds its Block to the damage.'],ai:t=>[{n:'Fortify',b:16},{n:'Shield Slam',a:6,slam:1},{n:'Tremor',a:5,x:2,weak:1}][t%3]},
jugg:{n:'Juggernaut',hp:[90,96],col:'#9a7fb0',s:'golem',big:1,rig:'juggernaut',actionPoses:true,paintedIdle:true,w:168,pas:['Overpressure','At half HP its canister vents: +2 Strength and 10 Block (once).'],ai:t=>[{n:'Crushing Fist',a:13},{n:'Hammerfall',a:6,x:2,vuln:1},{n:'Vent',str:2,b:8}][t%3]},
hex:{n:'Hex Mother',pas:['Witch','Curses you, then strikes.'],hp:[68,72],col:'#d0607a',s:'ghost',big:1,img:'hexmother/idle',ar:940/590,w:178,fly:1,paintedIdle:true,actionPoses:true,ai:t=>[{n:'Hexblade',a:9,vuln:2},{n:'Thousand Cuts',a:6,x:3},{n:'Dark Rite',weak:2,str:3}][t%3]},
knight:{n:'Fallen Cathedral Knight',hp:[78,82],col:'#cba96f',big:1,rig:'cathedralknight',actionPoses:true,w:176,ai:t=>[{n:'Spear Thrust',a:10},{n:'Twin Lances',a:7,x:2},{n:'Set Guard',b:12}][t%3]},
king:{n:'The Hollow King',pas:['Hollow Crown','Builds Strength and Block over the fight.'],hp:[180,180],col:'#e8c86a',s:'king',big:1,boss:1,img:'hollowking/idle',ar:840/720,w:184,paintedIdle:true,actionPoses:true,ai:t=>[{n:'Crown of Thorns',b:10,str:2},{n:'Twin Edicts',a:8,x:2},{n:'Hollow Verdict',a:22},{n:'Decree',weak:2,vuln:2,b:8}][t%4]}};
const EASY=[['spore'],['tick','tick'],['scrap']];
const HARD=[['rustjaw'],['spore','tick'],['mask'],['scrap','spore'],['mask','tick'],['rustjaw','tick'],['spore','spore']];
const ELITE=[['warden'],['hex'],['jugg'],['knight']];
const RELICS={bf_tongs:{n:'Foundry Tongs',d:'The first time you gain Temper without Salvage each turn, gain 3 Block.',h:'bellfounder',st:1},bf_crucible:{n:'Deep Crucible',d:'Your Temper cap increases from 6 to 8.',h:'bellfounder',r:'u'},bf_mallet:{n:'Harmonic Mallet',d:'Your attacks consume Resonance for 3 bonus damage per stack instead of 2.',h:'bellfounder',r:'r'},heart:{n:'Ember Heart',d:'Heal 6 HP after each combat.'},fang:{n:'Iron Fang',d:'Start each combat with 1 Strength.'},lantern:{n:'Lantern',d:'Gain 1 extra Energy on your first turn.'},anchor:{n:'Anchor',d:'Start each combat with 10 Block.'},satchel:{n:'Satchel',d:'Draw 2 extra cards on your first turn.'},bell:{n:'Bronze Bell',d:'Enemies start combat with 1 Vulnerable.'},moss:{n:'Mending Moss',d:'Raise Max HP by 8.'},unbroken:{n:'Unbroken Vow',d:'Gain 5 Block at the start of combat.',h:'oath',st:1},
circlet:{n:"Saint's Circlet",d:'Begin combat with 1 Anointed.',h:'oath',r:'c'},
bloodstone:{n:'Bloodstone',d:'The first Bloodlust consumed each turn deals 2 more damage.',h:'oath',r:'c'},
granite:{n:'Heart of Granite',d:'Resolve prevents 1 more damage.',h:'oath',r:'c'},
mbell:{n:'Mourning Bell',d:'The first Soulbound trigger each combat gives 1 Energy.',h:'oath',r:'c'},
pseal:{n:"Pilgrim's Seal",d:'Recover 1 HP after combat.',h:'oath',r:'c'},
testament:{n:'Ancient Testament',d:'Divine Draw 1 after drawing your opening hand.',h:'oath',r:'u'},
sreliq:{n:'Sacred Reliquary',d:'Begin combat with one ordinary card placed into your active Sanctum.',h:'oath',r:'u'},
ring:{n:'Ring of Remembrance',d:'Divine Draw 1 at the start of your third turn.',h:'oath',r:'u'},
chalice:{n:'Ashen Chalice',d:'The first card you Offer each combat gives 1 Energy.',h:'oath',r:'u'},
thorns:{n:'Crown of Thorns',d:'Whenever Anointed prevents a debuff, deal 4 damage to its source.',h:'oath',r:'r'},
key:{n:'Key to the Forgotten',d:'Once per combat, you may Divine Draw from a Dormant Sanctum.',h:'oath',r:'r'},
seal:{n:'Broken Seal',d:'Choose one divine card. It stays accessible whatever your allegiance.',h:'oath',r:'r'},
tfaith:{n:'Testament of Faith',d:'Signature status caps rise by 1.',h:'oath',r:'r'},
legacy:{n:"Saint's Legacy",d:'Immediately Exalt one T2 card to T3.',h:'oath',r:'r'},
inherit:{n:'Divine Inheritance',d:'When you change gods, carry one evolved card into its new divine form at the same tier.',h:'oath',r:'r'},
faithless:{n:'Crown of the Faithless',d:'While Unsworn, Divine Draw reaches any Dormant Sanctum.',h:'oath',r:'r'},
covenant:{n:'Eternal Covenant',d:'While following exactly one god, your first Divine Draw effect each combat draws 1 more card.',h:'oath',r:'r'},
twin:{n:'Twin Covenant',d:'Keep two oaths and draw from both Sanctums. You bear both Divine Laws and both Prices.',h:'oath',r:'l'},
halo:{n:'Broken Halo',d:'Remove one Divine Price (Aurel, Orun or Mora) for the rest of the run.',h:'oath',r:'l'}};
const STN={temper:['Temper','u','Adds power to Equipment cards for this battle. Cap 6, or 8 with Deep Crucible.'],armorDebt:['Brittle','d','Take this much extra damage per attack hit. Gaining Block removes Brittle first, one for one. Cap 12.'],resonance:['Resonance','u','The next Attack from any player consumes all stacks for 2 extra damage each, before Weak and Vulnerable. Cap 6.'],quenched:['Quenched','d','Bellfounder card upgrades and Temper bonuses are suppressed for this many remaining player turns. Stored upgrades return afterward.'],governor:['Governor','u','Your first Attack discard grants temporary Strength after the shot'],shutter:['Shutter','b','Play exactly one Attack this turn to gain Block at turn end'],str:['Str','u','Strength: adds damage to attacks'],tstr:['Str this turn','u','Strength that fades at the end of your turn'],dex:['Dex','b','Dexterity: adds Block to cards'],tdex:['Dex this turn','b','Dexterity that fades at the end of your turn'],anoint:['Anointed','u','Anointed (Aurel): prevents the next debuff applied to you'],blust:['Bloodlust','u','Bloodlust (Varran): your next Attack deals 3 more damage'],resolve:['Resolve','b','Resolve (Orun): cuts the next unblocked attack damage by up to 3'],soul:['Soulbound','p','Soulbound (Mora): when you Offer a card, deal 4 damage to ALL enemies'],crownl:['Crown','b','Crown of Light: the first debuff Anointed prevents each turn gives Block'],conqw:['Will','u',"Conqueror's Will: the first HP sacrifice each turn gives Strength"],fort:['Fortress','b','Living Fortress: the first time Resolve prevents damage each turn, gain Block'],queen:['Embrace','p',"Queen's Embrace: the first Offer each turn gives 1 Soulbound"],vuln:['Vuln','d','Vulnerable: takes 50% more attack damage'],weak:['Weak','d','Weak: deals 25% less attack damage'],poison:['Poison','p','Poison: loses that much HP each turn, then it drops by 1'],metal:['Metal','b','Metallicize: gain Block at end of turn'],brass:['Brass','b','Brass Catcher: draw on your first cartridge discard each turn'],breech:['Breech','u','Split Breech: fire an extra shot on your first cartridge discard each turn']};

/* ---------- helpers ---------- */
const mk=(id,up=0)=>({id,up,u:uid++});
const cost=c=>{const k=KD(c).c;return Array.isArray(k)?k[bfUp(c)?1:0]:k};
const name=c=>(c.id==='strike'&&G?.hero==='oath'?'Sword Stroke':KD(c).n)+(c.up?'+':'');
const has=k=>G&&G.relics.includes(k);
const heal=n=>{G.hp=Math.min(G.maxHp,G.hp+n)};
const canSmith=c=>!c.up&&K[c.id].r>=0&&!K[c.id].m&&!c.tier;
const upgradable=()=>G.deck.filter(canSmith);
const randRelic=(excluded=[])=>{const a=Object.keys(RELICS).filter(k=>!excluded.includes(k)&&!G.relics.includes(k)&&!RELICS[k].st&&(!RELICS[k].h||RELICS[k].h==G.hero));if(!a.length)return null;const W={c:6,u:4,r:2,l:.5},w=k=>W[RELICS[k].r||'c'];let x=Math.random()*a.reduce((t,k)=>t+w(k),0);for(const k of a){x-=w(k);if(x<=0)return k}return a[a.length-1]};
const gainRelic=k=>{G.relics.push(k);if(k=='moss'){G.maxHp+=8;G.hp+=8}
 if(k=='legacy'){const el=ascList(2);if(el.length)openPick("Saint's Legacy: Exalt a card (T2 to T3)",el,c=>{ascend(c);render()},'Later');else toast('No T2 card to Exalt yet.')}
 if(k=='seal'){const el=G.deck.filter(c=>godOf(c)&&!c.seal);if(el.length)openPick('Broken Seal: choose a divine card',el,c=>{c.seal=1;toast(name(c)+' stays accessible whatever your allegiance.');render()},'Later');else toast('You have no divine card to seal yet.')}
 if(k=='halo'){const gs=['aurel','orun','mora'];chooseP('Broken Halo','Remove one Divine Price for the rest of the run.',gs.map(g=>`<b>${GODS[g].n}</b>: ${GODS[g].price}`)).then(i=>{G.halo=gs[i||0];toast(GODS[G.halo].n+"'s price is lifted.");render()})}};
// Per-slot weights in common, uncommon, rare order. Only eligible tiers participate.
const CARD_REWARD_WEIGHTS={common:[75,22,3],uncommon:[55,36,9],elite:[25,50,25],study:[58,35,7]};
function cardChoices(tier){
 const buckets=CARD_REWARD_WEIGHTS[tier].map((weight,index)=>({weight,ids:[...POOL[index+1]]}));
 const choices=[];
 while(choices.length<3){
  const available=buckets.filter(bucket=>bucket.ids.length);
  if(!available.length)break;
  let roll=Math.random()*available.reduce((sum,bucket)=>sum+bucket.weight,0);
  const bucket=available.find(bucket=>(roll-=bucket.weight)<0);
  choices.push(bucket.ids.splice(R(bucket.ids.length),1)[0]);
 }
 return choices
}
function toast(m){const d=document.createElement('div');d.className='toast';d.style.zoom=Z;d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),2000)}
const fx=(sel,txt,cls='',an='')=>Q.push([sel,txt,cls,an]);
function flush(){const q=Q;Q=[];q.forEach(([sel,txt,cls,an])=>{const el=$(sel);if(!el)return;const r=el.getBoundingClientRect();
 if(an=='burst'){if(!RM)for(let k=0;k<18;k++){const s=document.createElement('div');s.className='spark';s.style.left=(r.left+r.width/2+R(30)-15)+'px';s.style.top=(r.top+r.height*.6)+'px';document.body.appendChild(s);const a=Math.random()*Math.PI*2,d=25+R(65);s.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-50}px) scale(.2)`,opacity:0}],{duration:650+R(450),easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>s.remove()}}
 else if(an.startsWith('vfx:'))vfx(an.slice(4),el);
 else if(an){el.classList.remove(an);void el.offsetWidth;el.classList.add(an);if(!an.startsWith('out'))setTimeout(()=>el.classList.remove(an),460)}
 if(txt){const d=document.createElement('div');d.className='pop '+cls;d.textContent=txt;d.style.zoom=Z;d.style.left=(r.left+r.width/2+R(25)-12)/Z+'px';d.style.top=(r.top+r.height*.25+R(15))/Z+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),950)}})}

/* ---------- combat ---------- */
const alive=()=>C.foes.filter(e=>e.hp>0);
const rage=e=>{if(e.k=='rustjaw'&&!e.rg&&e.hp>0&&e.hp*2<e.max){e.rg=1;e.st.str=(e.st.str||0)+3;fx('#f'+e.i,'Bloodscent +3 Str','')}
 if(e.k=='jugg'&&!e.rg&&e.hp>0&&e.hp*2<e.max){e.rg=1;e.st.str=(e.st.str||0)+2;e.block+=10;fx('#f'+e.i,'Overpressure!','i');fx('#f'+e.i+' .spr','','','oc')}};
const fell=e=>{rage(e);if(e.hp<=0&&!e.dieAt){e.dieAt=performance.now();EnemyRigs.cue(e,'death');if(e.k=='spore')forLivingHeroes(()=>meDebuff(null,'poison',2));fx('#f'+e.i+' .spr','','','burst');fx('#f'+e.i+' .spr','','','vfx:shards')}};
function atk(e,b,m=1){if(!e||e.hp<=0)return;let d=b+S()*m+(C.bl||0);if(C.resolvingType==='atk'&&e.st.resonance){d+=e.st.resonance*(has('bf_mallet')?3:2);delete e.st.resonance;}if(C.resolvingType==='atk'){if(C.attackHits&&!C.attackHits.includes(e.i))C.attackHits.push(e.i);d+=e.neutralMark||0;delete e.neutralMark;}if(C.p.st.weak)d*=.75;if(e.st.vuln)d*=1.5;if(priceOn('orun'))d*=.8;d=Math.max(0,Math.floor(d))+(C.resolvingType==='atk'?(e.st.armorDebt||0):0);const ab=Math.min(e.block,d);e.block-=ab;const n=d-ab;e.hp=Math.max(0,e.hp-n);if(n>0&&C.resolvingType==='atk'){e.neutralAttackTurn=C.turn;e.neutralAttackSeat=activeSeat()}fx('#f'+e.i,n?'-'+n:'Blocked',n?'':'b');EnemyRigs.cue(e,'hit');fx('#f'+e.i+' .spr','','','hitR');fx('#f'+e.i+' .spr','','','vfx:slash');if(n>=15)fx('.stage','','','quake');fell(e)}
const blk=(n,raw)=>{if(!raw)n=Math.max(0,n+X());const repay=Math.min(n,C.p.st.armorDebt||0);if(repay){C.p.st.armorDebt-=repay;n-=repay;fx('#hero','Removed '+repay+' Brittle','b');}C.p.block+=n;fx('#hero','+'+n+' Block','b');fx('#hero .spr','','','vfx:ripple')};
const debuff=(e,k,n)=>{if(e&&e.hp>0){e.st[k]=(e.st[k]||0)+n;if(k=='poison')fx('#f'+e.i+' .spr','','','vfx:poison')}};
const buff=(k,n)=>{C.p.st[k]=(C.p.st[k]||0)+n;if(C&&!C.busy&&['str','dex','metal','brass','breech','crownl','conqw','fort','queen'].includes(k)){fx('#hero .spr','','','vfx:rune');fx('#hero .spr','','','vfx:pillar')}};
const loseHp=n=>{const before=G.hp;G.hp=Math.max(1,G.hp-n);neutralHpChanged(before);fx('#hero','-'+n,'');fx('#hero .spr','','','hitL')};
function cardDrawCount(c){const rule=KD(c).drawCount;return typeof rule==='function'?rule(bfUp(c)):rule||0}
function planDraw(n,handSize){
 const room=Math.max(0,10-handSize);
 const count=Math.min(n,room,C.draw.length+C.disc.length);
 const first=Math.min(C.draw.length,count);
 return {count,first,shuffled:count-first,full:room<n&&count===room};
}
function draw(n){
 const {count}=planDraw(n,C.hand.length),t=performance.now();
 for(let i=0;i<count;i++){
  if(!C.draw.length){C.draw=shuf(C.disc);C.disc=[]}
  const c=C.draw.pop();c.dt=t+i*85;C.hand.push(c);
 }
}
function drawForecast(c){
 const n=cardDrawCount(c),k=KD(c),size=C.hand.length-1;
 if(!n&&!k.divineCount)return '';
 const describe=size=>{
  const p=planDraw(n,size);
  let text=p.shuffled?(p.first?'Draw '+p.first+', then reshuffle and draw ':'Reshuffle and draw ')+p.shuffled:'Draw '+p.count;
  if(p.full)text+=' · hand limit';
  else if(p.count<n)text+=' · piles empty';
  return text;
 };
 const choice=k.ch?.(c.up,c).find(s=>s.k==='hand');
 const canExhaust=choice&&C.hand.some(x=>x!==c&&(!choice.sc||['curse','status'].includes(KD(x).t)));
 const base=describe(size),after=canExhaust&&describe(size-1);
 const parts=[];
 if(n)parts.push((k.drawIfLethal?'If lethal · ':'')+base+(after&&after!==base?' / after exhausting: '+after:''));
 if(k.divineCount){
  if(k.ch)parts.push('Divine Draw depends on your choice');
  else{
   const eligible=divineGods(false).flatMap(g=>C.sanc[g]).filter(x=>x.dturn!==C.turn).length;
   const room=10-size-planDraw(n,size).count;
   parts.push('Divine Draw '+Math.min(room,eligible,k.divineCount+Number(!!covenantBonus())));
  }
 }
 return parts.join(' · ');
}
const dec=s=>['weak','vuln'].forEach(k=>{if(s[k])s[k]--});
let combatParty=[], combatEnemyPhase=false;
function focusCombatSeat(seat){
 selectSeat(seat);
 C=combatParty[seat];
 RIG.oath=G.oaths?.[0]||null;
}
// Each hero uses the same card and defense rules against one shared set of foes.
function forLivingHeroes(effect){
 if(SIM||partySize()===1){effect();return}
 const original=activeSeat();
 try{
  for(const seat of livingSeats()){
   focusCombatSeat(seat);
   const first=Q.length;
   effect();
   if(seat!==original)for(let i=first;i<Q.length;i++){
    if(Q[i][0]==='#hero'||Q[i][0]==='#hero .spr')Q[i][0]='#party-seat-'+seat;
   }
  }
 }finally{focusCombatSeat(original)}
}
function startCombat(keys,kind){
 const count=partySize();
 const foes=keys.map((k,i)=>{
  const d=EN[k],base=d.hp[0]+R(d.hp[1]-d.hp[0]+1);
  const floorMultiplier=d.boss?1:1+(G.floor-1)*.03;
  const hp=Math.round(base*floorMultiplier)*count;
  return {k,i,hp,max:hp,block:0,st:{},t:0,int:d.ai(0)};
 });
 combatParty=[];combatEnemyPhase=false;
 for(let seat=0;seat<count;seat++){
  selectSeat(seat);
  C={kind,foes,p:{block:0,st:{}},hand:[],draw:[],disc:[],exh:[],energy:0,turn:0,busy:false,lock:false,sel:-1,won:false,sanc:{aurel:[],varran:[],orun:[],mora:[]},healed:[],once:[],egen:[],exU:[]};
  combatParty.push(C);
  if(G.hp>0)prepareCombatDeck();
 }
 focusCombatSeat(livingSeats()[0]);screen='combat';window.scrollTo(0,0);startTurn();
 if(kind=='boss')banner('Floor 13','The Hollow King');else if(kind=='elite')banner('Elite',EN[keys[0]].n);
}
function prepareCombatDeck(){
 G.oaths=G.oaths||[];
 G.deck.map(c=>({...c,dturn:-1})).forEach(c=>{const g=godOf(c);if(!g)return C.draw.push(c);if(c.tier)return(c.seal&&!ACT(g)?C.draw:C.sanc[g]).push(c);(ACT(g)||c.seal?C.draw:C.sanc[g]).push(c)});
 if(priceOn('mora'))C.draw.push(mk('burden'),mk('burden'));
 shuf(C.draw);
 if(has('circlet'))C.p.st.anoint=1;
 if(has('sreliq')&&SWN()){const el=C.draw.filter(x=>!['curse','status'].includes(KD(x).t));if(el.length){const x=pick(el);C.draw.splice(C.draw.indexOf(x),1);x.tmpS=G.oaths[0];C.sanc[x.tmpS].push(x)}}
 if(has('bell'))C.foes.forEach(e=>e.st.vuln=(e.st.vuln||0)+1);
 if(has('fang'))C.p.st.str=1;
 if(G.hero==='bellfounder')C.p.st.temper=0;
}
function startTurn(){C.turn++; C.previousAttack=[]; C.playedDivine=false; C.playedSanctified=false;

 const boon=C.turn===1?thresholdCombat():{};const keep=Math.min(C.p.block,C.keep||0);C.keep=0;C.p.block=keep+(C.turn==1?(has('anchor')?10:0)+(has('unbroken')?5:0)+(boon.block||0):0);C.lostPrev=C.turn>1&&!!C.hurt;C.hurt=false;C.energy=3+(C.turn==1&&has('lantern')?1:0)+(boon.energy||0);
 if(C.p.st.poison){
  const n=C.p.st.poison,before=G.hp;G.hp=Math.max(0,G.hp-n);neutralHpChanged(before);C.p.st.poison--;
  fx('#hero','-'+n,'p');fx('#hero .spr','','','hitL');fx('#hero .spr','','','vfx:poison');
  if(G.hp<=0){
   if(!livingSeats().length)return die();
   C.busy=true;render();return nextPlayerOrEnemies();
  }
 }
 
 if(C.bfForge)bfTemper(Number(C.bfForge));
 const nd=Math.max(0,5+(C.turn==1&&has('satchel')?2:0)+neutralStartTurn());if(G.hero=='oath'&&SWN()&&actSanc().some(x=>x.dturn!==C.turn)){draw(Math.max(0,nd-1));if(nd>0)ddraw(1)}else draw(nd);
 if(C.turn==1&&has('testament'))ddFx(1);if(C.turn==3&&has('ring'))ddFx(1);
 C.busy=false;C.sel=-1;render()}
function tapCard(i,quick){if(!C||C.busy||C.lock)return;const c=C.hand[i];if(!c)return;const k=KD(c),co=cost(c);
 if(co<0)return toast(name(c)+' cannot be played.');
 if(co>C.energy)return toast('Not enough energy.');
 const rq=reqMsg(c);if(rq)return toast(rq);
 if(k.tg){if(quick&&alive().length==1)return play(i,alive()[0]);C.sel=C.sel==i?-1:i;AP.moved=false;return render()}
 play(i,null)}
async function flyCard(el,tgt){if(!el||RM)return;const r=el.getBoundingClientRect(),g=el.cloneNode(true);g.removeAttribute('data-a');g.classList.add('ghost');g.classList.remove('sel');g.style.cssText=`zoom:${Z};left:${r.left/Z}px;top:${r.top/Z}px;width:${r.width/Z}px;height:${r.height/Z}px;transform:none;animation:none`;document.body.appendChild(g);
 const t=tgt&&tgt.getBoundingClientRect();const dx=t?(t.left+t.width/2-(r.left+r.width/2))/Z:0,dy=t?(t.top+t.height/2-(r.top+r.height/2))/Z:-120;
 try{await g.animate([{transform:'none',opacity:1},{transform:`translate(${dx*.5}px,${dy*.5-40}px) scale(.8) rotate(${dx>0?8:-8}deg)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.3) rotate(${dx>0?18:-18}deg)`,opacity:.15}],{duration:300,easing:'ease-in'}).finished}catch(e){}g.remove()}
async function play(i,e,src){if(!C||C.busy||C.lock)return;const c=C.hand[i];if(!c||!playable(c))return;const k=KD(c);if(k.tg&&(!e||e.hp<=0))return;if(k.targetReq){const rq=k.targetReq(c,e);if(rq)return toast(rq)}C.lock=true;
 const previousChoices=c._ch;c._ch=[];if(k.ch)for(const sp of k.ch(c.up,c)){const r=await resolveCh(sp,c);if(r===CANCEL){if(previousChoices===undefined)delete c._ch;else c._ch=previousChoices;C.lock=false;C.sel=-1;return render()}c._ch.push(r)}
 const el=src&&src.isConnected?src:$(`.hand .card[data-v="${i}"]`);C.energy-=cost(c);C.hand.splice(C.hand.indexOf(c),1);C.sel=-1;
 const fly=flyCard(el,e?$('#f'+e.i+' .spr'):k.t=='atk'?$('.foes'):$('#hero .spr'));render();await fly;
 if(G.hero==='bellfounder'){const state=k.pose||(k.t==='atk'?'attack':'block');rigPose(state,700);if(!RM)await sleep(({attack:459,temper:550,block:302})[state]||0);}else if(k.t=='atk'){rigPose('attack',700);setTimeout(G.hero=='oath'?swingArc:muzzle,G.hero=='oath'?40:90)}else rigPose(k.t=='pow'?'power':'cast',650);
 if(k.t=='atk'&&!RM&&G.hero!=='bellfounder'){fx('#hero .spr','','','outR');render();await sleep(110);fx('#hero .spr','','','retR')}
 if(k.t=='skl'&&e)fx('#f'+e.i+' .spr','','','vfx:vortex');
 runCard(c,e);if(k.t!='pow'){if(k.x)exhaust(c);else{const g=retS(c);if(g)C.sanc[g].push(c);else if(!(await sanctify(c)))C.disc.push(c)}}C.lock=false;render();checkWin()}
function tapFoe(j){if(!C||C.busy||C.lock||C.sel<0)return;const e=C.foes[j];if(e&&e.hp>0)play(C.sel,e)}
function checkWin(){if(C&&!C.won&&!alive().length){C.won=true;C.busy=true;render();setTimeout(winCombat,1100)}}
function hitMe(e,a){let d=a+(e.st.str||0);if(e.st.weak)d*=.75;if(C.p.st.vuln)d*=1.5;d=Math.max(0,Math.floor(d))+(C.p.st.armorDebt||0);const ab=Math.min(C.p.block,d);C.p.block-=ab;C.absorbedByFoe??={};C.absorbedByFoe[e.i]=(C.absorbedByFoe[e.i]||0)+ab;let n=d-ab;
 if(n>0&&C.p.st.resolve>0){const r=Math.min(n,3+(has('granite')?1:0));n-=r;C.p.st.resolve--;fx('#hero','Resolve -'+r,'o o-orun');if(C.p.st.fort&&C.lfT!=C.turn){C.lfT=C.turn;blk(C.p.st.fort,1)}}
 if(n)C.hurt=true;
 if(ab&&ACT('orun')&&e.hp>0){
  const reflected=e.reflected??={},seat=activeSeat();
  const previous=reflected[seat]||0,damage=Math.min(Math.floor(ab*.3),8-previous);
  if(damage>0){reflected[seat]=previous+damage;ddmg(e,damage)}
 }
 const before=G.hp;G.hp=Math.max(0,G.hp-n);neutralHpChanged(before);fx('#hero',n?'-'+n:'Blocked',n?'':'b');fx('#hero .spr','','','hitL');fx('#hero .spr','','',n?'vfx:slashL':'vfx:ring');if(n){rigPose('hurt',430);RIG.flash=.85;RIG.whip=Math.max(RIG.whip,.7)}if(G.hero==='bellfounder'&&!n)rigPose('block',720);if(G.hero==='bellfounder'&&G.hp<=0)rigPose('death',1050);fx('#f'+e.i+' .spr','','','retL');if(n>=15)fx('.stage','','','quake');return n}
async function endTurn(){if(!C||C.busy||C.lock)return;C.busy=true;C.sel=-1;
 C.absorbedByFoe={};neutralEndTurn();if(C.p.st.quenched)C.p.st.quenched--;
 if(C.p.st.metal)blk(C.p.st.metal,1);
 neutralDiscardHand();delete C.p.st.tstr;delete C.p.st.tdex;dec(C.p.st);render();await sleep(400);
 return nextPlayerOrEnemies();
}
function nextPlayerOrEnemies(){
 const next=livingSeats().find(seat=>seat>activeSeat());
 if(next!==undefined){focusCombatSeat(next);return startTurn()}
 combatEnemyPhase=true;
 return enemyTurn();
}
async function enemyTurn(){
 for(const e of C.foes){if(e.hp<=0)continue;
  if(e.st.poison){e.hp=Math.max(0,e.hp-e.st.poison);fx('#f'+e.i,'-'+e.st.poison,'p');EnemyRigs.cue(e,'hit');fx('#f'+e.i+' .spr','','','hitR');fx('#f'+e.i+' .spr','','','vfx:poison');e.st.poison--;fell(e);render();await sleep(380);if(e.hp<=0)continue}
  const d=EN[e.k];e.block=d.keep?Math.floor(e.block/2):0;e.reflected={};const n=e.int;if(n.n)fx('#f'+e.i,n.n,'i');if(n.str||n.poison||n.b>=12||n.n=='Charge'||n.n=='Phase')fx('#f'+e.i+' .spr','','','oc');
  if(n.n=='Charge'||n.str||n.poison)EnemyRigs.cue(e,'charge');else if(n.b)EnemyRigs.cue(e,'defend');
  if(n.str){e.st.str=(e.st.str||0)+n.str;fx('#f'+e.i,'+'+n.str+' Str','')}
  if(n.b)enemyBlock(e,n.b);
  const recipient=n.a&&n.target!=null&&!n.all?routeNeutralAttack(e):null;
  if(n.a)for(let h=0;h<(n.x||1);h++){
   EnemyRigs.cue(e,'attack');if(!RM){fx('#f'+e.i+' .spr','','','outL');render();await sleep(110)}
   const attack=n.a+(n.slam?e.block:0);
   let dealt=0;
   forAttackRecipients(e,recipient,()=>{dealt+=hitMe(e,attack)});
   if(n.sip&&dealt&&e.hp>0){e.hp=Math.min(e.max,e.hp+dealt);fx('#f'+e.i,'+'+dealt,'h')}
   render();await sleep(300);
   if(!livingSeats().length)return die();
   if(e.hp<=0)break;
  }
  if(e.hp<=0)continue;
  forLivingHeroes(()=>{
   if(n.quench)bfSuppress(n.quench);
   if(n.weak)meDebuff(e,'weak',n.weak);
   if(n.vuln)meDebuff(e,'vuln',n.vuln);
   if(n.poison)meDebuff(e,'poison',n.poison);
  });
  dec(e.st);e.t++;e.int=EN[e.k].ai(e.t);render();await sleep(300);
 }
 if(!alive().length)return checkWin();
 combatEnemyPhase=false;
 focusCombatSeat(livingSeats()[0]);return startTurn();
}
function winCombat(){
 if(!C)return;
 const kind=C.kind;
 const rewardTier=kind==='fight'?(C.foes.some(foe=>EN[foe.k].rewardTier==='uncommon')?'uncommon':'common'):kind;
 const defeated=C.foes.filter(foe=>foe.hp<=0).map(foe=>foe.k);
 const originalSeat=activeSeat();for(let seat=0;seat<partySize();seat++){selectSeat(seat);thresholdCombatWon()}selectSeat(originalSeat);
 if(kind==='boss')forLivingHeroes(()=>{if(has('heart'))heal(6);if(has('pseal'))heal(1);creditCombatReward('boss',defeated,0,[],null)});
 selectSeat(livingSeats()[0]);
 combatParty=[];combatEnemyPhase=false;C=null;
 if(kind==='boss'){wipe();screen='win';return render()}
 beginPartyRewards({tier:rewardTier,defeated});
}
function die(){const finish=()=>{wipe();combatParty=[];combatEnemyPhase=false;C=null;screen='dead';render()};if(G?.hero==='bellfounder'&&C&&!SIM&&!RM){C.busy=true;C.lock=true;rigPose('death',1050);setTimeout(finish,1050);}else finish()}


/* ---------- The Threshold ---------- */
const seedRng=seed=>{let x=seed>>>0;return()=>{x=(x+0x6D2B79F5)>>>0;let t=Math.imul(x^(x>>>15),1|x);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296}};
const newSeed=()=>Math.floor(Math.random()*4294967296)>>>0;
const seededPick=(a,rng)=>a[Math.floor(rng()*a.length)];
function sampleBlessings(a,n,rng){const p=a.slice(),out=[];while(p.length&&out.length<n){let r=rng()*p.reduce((sum,b)=>sum+b.weight,0),i=p.findIndex(b=>(r-=b.weight)<0);out.push(p.splice(i<0?p.length-1:i,1)[0])}return out}
const blessing=(id,n,d,flavor,icon,benefit,extra={})=>Object.freeze({id,n,d,flavor,icon,rarity:'standard',benefit,sacrifice:null,unlock:'base',classes:null,weight:1,duration:null,eligible:()=>true,...extra});
const commonRelics=()=>Object.keys(RELICS).filter(k=>!G.relics.includes(k)&&!RELICS[k].st&&!RELICS[k].h&&(RELICS[k].r||'c')==='c');
const safeRemove=()=>G.deck.filter(c=>G.deck.length>1&&(G.hero!=='oath'||ordinaryCount(G.oaths,G.deck.filter(x=>x!==c))>=8));
const transformPool=c=>[...POOL[1],...POOL[2]].filter(id=>id!==c.id&&!K[id].g&&!K[id].m);
const BLESSINGS=Object.freeze([
 blessing('second-breath','Second Breath','Gain 8 maximum HP.','A pulse beneath the stone.','heart',{type:'hp',amount:8}),
 blessing('fortune','Fortune’s Favor','Gain 100 gold.','The forgotten still pay their debts.','coin',{type:'gold',amount:100}),
 blessing('knowledge','Forgotten Knowledge','Choose one of three uncommon class cards.','Ink survives the ages.','hex',{type:'card'},{eligible:()=>POOL[2].length>=3}),
 blessing('purification','Purification','Remove one starting card.','Leave a burden behind.','sword',{type:'remove'},{eligible:()=>safeRemove().length>0}),
 blessing('tempered','Tempered Resolve','Upgrade one starting card.','The forge remembers.','up',{type:'upgrade'},{eligible:()=>upgradable().length>0}),
 blessing('fallen','Relic of the Fallen','Gain a random common neutral relic.','Someone climbed before you.','hex',{type:'relic'},{eligible:()=>commonRelics().length>0}),
 blessing('first-light','First Light','Gain 1 extra Energy on turn one of the next 3 combats.','Carry a spark into the dark.','up',{type:'combat',energy:1},{duration:3}),
 blessing('traveler','Prepared Traveler','Gain two random potions.','The road favors the prepared.','heart',{type:'potions'},{eligible:()=>false}),
 blessing('unwritten','Unwritten Fate','Choose one of three colorless cards.','Not all paths are written.','hex',{type:'colorless'},{eligible:()=>false}),
 blessing('reforged','Reforged Purpose','Transform one starting card into a random common or uncommon class card.','Let the old shape fall away.','sword',{type:'transform'},{eligible:()=>safeRemove().some(c=>transformPool(c).length)}),
 blessing('merchant','Merchant’s Pact','30% off at the first merchant, including removal.','A bargain made in silence.','coin',{type:'merchant',discount:.3},{duration:1}),
 blessing('sheltered','Sheltered Soul','Start the next 3 combats with 8 extra Block.','Stone keeps its promise.','shield',{type:'combat',block:8},{duration:3})
]);
const blessingById=id=>BLESSINGS.find(b=>b.id===id);
const unlockedBlessings=()=>BLESSINGS.filter(b=>(b.unlock==='base'||(G.unlockedBlessings||[]).includes(b.unlock))&&(!b.classes||b.classes.includes(G.hero))&&b.eligible());
function initThreshold(){const rng=seedRng(G.seed^0x54485245),offers=sampleBlessings(unlockedBlessings(),3,rng).map(b=>b.id);if(offers.length!==3)throw Error('Not enough eligible starting blessings');G.threshold={version:1,offers,selected:null,applied:false,pending:null,combatRemaining:0,merchantRemaining:0}}
function finishBlessing(){const t=G.threshold;t.applied=true;t.pending=null;goMap()}
const BLESSING_HANDLERS={
 hp:b=>{G.maxHp+=b.benefit.amount;G.hp+=b.benefit.amount},
 gold:b=>{G.gold+=b.benefit.amount},
 relic:(b,rng)=>{gainRelic(seededPick(commonRelics(),rng))},
 combat:b=>{G.threshold.combatRemaining=b.duration},
 merchant:b=>{G.threshold.merchantRemaining=b.duration},
 card:(b,rng)=>{const p=POOL[2].slice(),choices=[];while(choices.length<3)choices.push(p.splice(Math.floor(rng()*p.length),1)[0]);return {type:'card',choices}},
 remove:()=>({type:'remove',choices:safeRemove().map(c=>c.u)}),
 upgrade:()=>({type:'upgrade',choices:upgradable().map(c=>c.u)}),
 transform:(b,rng)=>{const a=safeRemove().filter(c=>transformPool(c).length);return {type:'transform',choices:a.map(c=>c.u),results:Object.fromEntries(a.map(c=>[c.u,seededPick(transformPool(c),rng)]))}}
};
function selectBlessing(id){const t=G&&G.threshold;if(screen!=='threshold'||!t||t.selected||t.applied||!t.offers.includes(id))return;const b=blessingById(id);if(!b||!b.eligible()||!BLESSING_HANDLERS[b.benefit.type])return;const rng=seedRng(G.seed^0x424c4553);t.selected=id;t.pending=BLESSING_HANDLERS[b.benefit.type](b,rng)||null;if(t.pending){save();render()}else finishBlessing()}
function resolveBlessing(value){const t=G&&G.threshold,p=t&&t.pending;if(screen!=='threshold'||!t||t.applied||!p)return;const v=p.type==='card'?value:Number(value);if(!p.choices.includes(v))return;
 if(p.type==='card'){if(!POOL[2].includes(v))return;G.deck.push(mk(v))}
 else{const c=G.deck.find(x=>x.u===v);if(!c)return;if(p.type==='upgrade'){if(!upgradable().includes(c))return;c.up=1}else if(p.type==='remove'){if(!safeRemove().includes(c))return;G.deck.splice(G.deck.indexOf(c),1)}else if(p.type==='transform'){const id=p.results[v];if(!safeRemove().includes(c)||!transformPool(c).includes(id))return;G.deck[G.deck.indexOf(c)]=mk(id)}else return}
 finishBlessing()}
function thresholdCombat(){const t=G.threshold,b=t&&blessingById(t.selected);return t&&t.applied&&t.combatRemaining>0&&b&&b.benefit.type==='combat'?b.benefit:{}}
function thresholdCombatWon(){if(G.threshold&&G.threshold.combatRemaining>0)G.threshold.combatRemaining--}
function merchantPrice(n){const t=G.threshold,b=t&&blessingById(t.selected);return t&&t.applied&&t.merchantRemaining>0&&b&&b.benefit.type==='merchant'?Math.round(n*(1-b.benefit.discount)):n}

/* ---------- run and map ---------- */
const genMap = (hero, seed) => ActMap.generate(hero, seed);
const avail = () => ActMap.available(G);
function newRun(h){return newRunSeed(h,newSeed())}
function newRunSeed(h,seed){if(!HEROES[h]){screen='pick';return render()}uid=1;const H=HEROES[h];G={hero:h,seed:seed>>>0,hp:H.hp,maxHp:H.hp,gold:START_GOLD,deck:H.deck(),relics:[H.relic],oaths:[],mapSeed:(seed^0x4d415000)>>>0,map:genMap(h,(seed^0x4d415000)>>>0),pos:null,path:[],floor:0};initThreshold();C=null;screen='threshold';save();render()}
let partyDraft=null,roomVisits=null;
function partySize(){return G?.party?.length||1}
function activeSeat(){return G?.seat||0}
function partyMember(i){return G?.party?G.party[i]:i===0?G:null}
function livingSeats(){return Array.from({length:partySize()},(_,i)=>i).filter(i=>partyMember(i)?.hp>0)}
function selectSeat(i){if(G?.party&&Number.isInteger(i)&&G.party[i])G.seat=i}
// Existing card, shop and relic rules read the acting climber through G.
function bindParty(run){
 for(const field of ['hero','hp','maxHp','gold','deck','relics','oaths','halo','threshold']){
  Object.defineProperty(run,field,{configurable:true,get(){return this.party[this.seat][field]},set(value){this.party[this.seat][field]=value}});
 }
 return run
}
function openPartySetup(size,online=false){
 size=Number(size);
 if(![2,3,4].includes(size))return;
 partyDraft={size,heroes:[],online};screen='pick';render()
}
window.coopOpenSetup=window.coopStartParty=size=>openPartySetup(size,true);
window.coopActiveSeat=()=>{
 if(partyDraft)return partyDraft.heroes.length;
 if(screen==='win'||screen==='dead')return -1;
 if(screen==='combat'&&!MD&&(combatEnemyPhase||C?.busy||C?.lock||C?.won))return -1;
 return activeSeat()
};
window.coopPartySize=()=>partyDraft?.size||partySize();
function chooseClimber(h){
 if(!partyDraft)return newRun(h);
 if(!HEROES[h])return;
 partyDraft.heroes.push(h);
 if(partyDraft.heroes.length<partyDraft.size){screen='pick';return render()}
 uid=1;
 const party=partyDraft.heroes.map(hero=>{
  const H=HEROES[hero];
  return {hero,hp:H.hp,maxHp:H.hp,gold:START_GOLD,deck:H.deck(),relics:[H.relic],oaths:[]}
 });
 const seed=newSeed(),mapSeed=(seed^0x4d415000)>>>0;
 G=bindParty({party,seat:0,seed,mapSeed,map:genMap(partyDraft.heroes.includes('oath')?'oath':party[0].hero,mapSeed),pos:null,path:[],floor:0});
 for(let seat=0;seat<party.length;seat++){selectSeat(seat);initThreshold()}selectSeat(0);
 partyDraft=null;goMap()
}
function resumeRun(party){
 const run=load(party);if(!run)return;
 G=run.party?bindParty(run):run;
 const members=G.party||[G];
 for(const member of members){
  member.hero=member.hero||'aether';member.oaths=member.oaths||[];
  member.deck=member.deck.filter(c=>K[c.id]&&(!c.tier||FK[c.id]));
  member.relics=member.relics.filter(k=>RELICS[k])
 }
 uid=1+Math.max(0,...members.flatMap(member=>member.deck.map(c=>c.u||0)));
 const encounter=G.encounter;delete G.encounter;
 if(encounter&&encounterScreens.includes(encounter.screen)){
  screen=encounter.screen;uid=Math.max(uid,encounter.uid||0);
  ({RW,SH,RS,SR}=encounter);
  const ev=encounter.event||encounter.EV;EV=ev?{e:EVENTS[ev.index],done:ev.done,msg:ev.msg}:null;
  roomVisits=encounter.visits||null;C=null;
  if(screen==='combat'){
   combatParty=encounter.party?encounter.party.map(hero=>({...hero,foes:encounter.foes})):[encounter.C];
   combatEnemyPhase=false;focusCombatSeat(activeSeat());C.busy=false;C.lock=false;C.sel=-1;
   if(!alive().length)return winCombat()
  }
  return render()
 }
 if(G.travel?.status==='pending'){
  const {f,l}=G.travel;screen='map';
  if(avail().some(([row,col])=>row===f&&col===l))return enter(f,l)
 }
 goMap()
}
function goMap(){delete G.travel;selectedNode=null;const pending=G.party?G.party.findIndex(p=>p.threshold&&!p.threshold.applied):-1;if(pending>=0)selectSeat(pending);if(G.threshold&&!G.threshold.applied){screen='threshold';save();return render()}if(screen==='shop'&&G.threshold&&G.threshold.merchantRemaining>0)G.threshold.merchantRemaining--;closeModal();roomVisits=null;C=null;selectSeat(livingSeats()[0]);screen='map';save();render()}
function mkShop(){const ids=[];[1,1,2,2,3].forEach(t=>{let id,g=0;do{id=pick(POOL[t])}while(ids.includes(id)&&g++<20);ids.push(id)});
 const neutralOne=pick([...COLORLESS_POOL[1],...COLORLESS_POOL[2]]);ids.push(neutralOne,pick([...COLORLESS_POOL[2],...COLORLESS_POOL[3]].filter(id=>id!==neutralOne)));
 const relics=[];
 while(relics.length<3){
  const k=randRelic(relics.map(item=>item.k));
  if(!k)break;
  relics.push({k,p:merchantPrice(140+R(21)),sold:0});
 }
 return{cards:ids.map(id=>({id,p:merchantPrice({1:50,2:75,3:145}[K[id].r]+R(11)-5),sold:0})),relics,removed:0}
}
function enter(f,l){if(screen!=='map'||(G.threshold&&!G.threshold.applied))return;if(!avail().some(([a,b])=>a==f&&b==l))return;G.travel={status:"active",f,l};G.pos={f,l};G.path.push([f,l]);G.floor=f+1;const t=G.map[f][l].t;
 if(t=='fight')startCombat(pick(f<4?EASY:HARD),'fight');
 else if(t=='elite')startCombat(pick(ELITE),'elite');
 else if(t=='boss')startCombat(['king'],'boss');
 else{
  const seats=livingSeats().filter(i=>t!=='shrine'||partyMember(i).hero==='oath');
  const sharedEvent=t==='event'?drawMysteryRoom(f,l):null;
  beginRoomVisits(seats,{room:t,event:EVENTS.indexOf(sharedEvent)})
 }}
function beginRoomVisits(seats,visit){
 roomVisits={seats:[...seats],...visit};advanceRoom()
}
function advanceRoom(){
 if(screen==='reward'){
  const audit=currentRewardAudit();
  if(audit){
   if(audit.cardOutcome==='pending')audit.cardOutcome='skipped';
   if(audit.relicOutcome==='pending')audit.relicOutcome='skipped';
  }
 }
 if(roomVisits?.seats.length&&screen==='shop'&&G.threshold&&G.threshold.merchantRemaining>0)G.threshold.merchantRemaining--;
 if(!roomVisits||!roomVisits.seats.length)return goMap();
 selectSeat(roomVisits.seats.shift());if(roomVisits.reward)openCombatReward(roomVisits.reward);else openRoom(roomVisits.room,EVENTS[roomVisits.event]);render()
}
function beginPartyRewards(kind){
 beginRoomVisits(livingSeats(),{reward:kind})
}
function creditCombatReward(tier,defeated,bonus,cards,relic){
 const killGold=defeated===null?null:defeated.length*5;
 const gold=(killGold??0)+bonus;
 G.gold+=gold;
 const audit=G.rewardAudit??=[];
 const index=audit.push({floor:G.floor,seat:activeSeat(),hero:G.hero,tier,defeated,killGold,bonus,gold,
  oaths:[...G.oaths],eligibleByRarity:[1,2,3].map(rarity=>POOL[rarity].length),
  cards:cards.map(id=>({id,rarity:K[id].r})),relic,chosenCard:null,claimedRelic:null,
  cardOutcome:cards.length?'pending':'none',relicOutcome:relic?'pending':'none'})-1;
 return {gold,auditIndex:index}
}
function currentRewardAudit(){return G.rewardAudit?.[RW.auditIndex]}
function openCombatReward(reward){
 // Older saves only stored the encounter kind for the remaining party seats.
 const kind=reward.tier??reward;
 const defeated=reward.defeated??null;
  if(has('heart'))heal(6);if(has('pseal'))heal(1);
  const elite=kind==='elite';
  const bonus=(defeated===null?(elite?25:10):(elite?20:2))+R(11);
  const cards=cardChoices(kind==='fight'?'common':kind),relic=elite?randRelic():null;
  RW={...creditCombatReward(kind,defeated,bonus,cards,relic),cards,relic,taken:false,asc:G.hero==='oath'&&(elite||Math.random()<.1)&&ascList(1).length?{from:1}:null};screen='reward'
}
function openRoom(t,sharedEvent){
 if(t==='rest'){RS={done:0,msg:''};screen='rest'}
 else if(t==='shop'){SH=mkShop();screen='shop'}
 else if(t==='shrine'){SR={done:0,msg:'',ex:Math.random()<.2};screen='shrine'}
 else if(t==='event'){EV={e:sharedEvent,done:0,msg:''};screen='event'}
 else{const r=randRelic(),gold=r?20:90;G.gold+=gold;RW={gold,cards:[],relic:r,taken:true,title:'Treasure',asc:G.hero==='oath'&&ascList(2).length?{from:2,free:1}:null};screen='reward'}
}
const MYSTERY_TIERS=[
 {from:1, weights:{common:65,uncommon:28,rare:6,legendary:0,unique:1}},
 {from:5, weights:{common:50,uncommon:32,rare:14,legendary:2,unique:2}},
 {from:9, weights:{common:40,uncommon:34,rare:19,legendary:4,unique:3}}
];
function drawMysteryRoom(floor,lane){
 // Older runs recorded display names in the current event cycle.
 const history=(G.mysteryHistory||[]).map(key=>EVENTS.find(room=>room.n===key)?.id||key);
 const last=history[history.length-1];
 const weights=MYSTERY_TIERS.filter(stage=>stage.from<=floor+1).at(-1).weights;
 const eligible=EVENTS.filter(room=>weights[room.rarity]>0&&(!room.unlock||room.unlock())&&
  (room.rarity!=='unique'||!history.includes(room.id)));
 const candidates=eligible.filter(room=>room.id!==last);
 const pool=candidates.length?candidates:eligible;
 const tiers=Object.entries(weights).filter(([tier])=>pool.some(room=>room.rarity===tier));
 const rng=seedRng(G.seed^0x45564e54^Math.imul(floor+1,65537)^lane);
 let roll=rng()*tiers.reduce((sum,[,weight])=>sum+weight,0);
 const [tier]=tiers.find(([,weight])=>(roll-=weight)<0);
 const peers=pool.filter(room=>room.rarity===tier);
 const unseen=peers.filter(room=>!history.includes(room.id));
 const options=unseen.length?unseen:peers;
 const room=options[Math.floor(rng()*options.length)];
 G.mysteryHistory=[...history,room.id];
 return room;
}
const EVENTS=[
{id:'whispering-shrine',rarity:'rare',n:'Whispering Shrine',t:'A cracked altar hums in the dark. It asks for blood and offers something old in return.',o:[
 {l:'Pray: lose 8 HP, gain a relic',f:()=>{G.hp=Math.max(1,G.hp-8);const r=randRelic();if(r){gainRelic(r);return 'The altar gives you '+RELICS[r].n+'. '+RELICS[r].d}G.gold+=60;return 'The altar is empty. You find 60 gold in the cracks.'}},
 {l:'Leave it to its whispers',f:()=>'You keep walking. The humming fades behind you.'}]},
{id:'wandering-smith',rarity:'common',n:'Wandering Smith',t:'A soot-black smith sits by a portable anvil and offers to rework one of your cards.',o:[
 {l:'Pay 35 gold: upgrade a card',ok:()=>G.gold>=35&&upgradable().length>0,f:()=>{openPick('Upgrade a card (35 gold)',upgradable(),c=>{G.gold-=35;c.up=1;EV.msg='The smith hands back '+name(c)+', still warm.';EV.done=1;render()});return null}},
 {l:'Decline',f:()=>'He shrugs and goes back to hammering.'}]},
{id:'golden-idol',rarity:'uncommon',n:'Golden Idol',t:'An idol of solid gold rests on a pedestal. Every instinct says this is a bad idea.',o:[
 {l:'Take it: gain 90 gold, add Doubt to your deck',f:()=>{G.gold+=90;G.deck.push(mk('doubt'));return 'Heavy in your pack, heavier in your head.'}},
 {l:'Leave it',f:()=>'Wise, probably.'}]},
{id:'mushroom-ring',rarity:'common',n:'Mushroom Ring',t:'Pale mushrooms glow in a perfect circle. The air inside is warm and still.',o:[
 {l:'Sleep in the ring: heal 18 HP',f:()=>{heal(18);return 'You wake up rested, and slightly sparkly.'}},
 {l:'Harvest spores: gain Toxin Dart',f:()=>{G.deck.push(mk('toxin'));return 'You pocket a handful of spores. Toxin Dart added.'}}]},
{id:'burned-library',rarity:'uncommon',n:'Burned Library',t:'Half the shelves are ash. A few pages still glow with stubborn ink.',o:[
 {l:'Study universal techniques: choose 1 of 3 colorless cards',f:()=>{openPick('Learn a colorless technique',colorlessChoices().map(id=>mk(id)),c=>{G.deck.push(c);EV.msg='You learn '+name(c)+'.';EV.done=1;render()});return null}},
 {l:'Study: choose 1 of 3 cards',f:()=>{openPick('Choose a card to add',cardChoices('study').map(id=>mk(id)),c=>{G.deck.push(c);EV.msg='You learn '+name(c)+'.';EV.done=1;render()});return null}},
 {l:'Burn a page: remove a card',ok:()=>G.deck.length>1,f:()=>{openPick('Remove a card',G.deck,c=>{G.deck.splice(G.deck.indexOf(c),1);EV.msg=name(c)+' goes up in smoke.';EV.done=1;render()});return null}}]},
{id:'bellfounder',rarity:'common',n:'The Bellfounder’s Lung',t:'A bronze lung hangs beside the cracked bell. The founder fits a mouthpiece to its ribs. “A short breath for you,” she says, “or a long one from you.”',o:[
 {l:'Breathe in · Recover up to 12 HP',ok:()=>G.hp<G.maxHp,f:()=>{const before=G.hp;heal(12);return 'The bellows fold. You recover '+(G.hp-before)+' HP.'}},
 {l:'Breathe out · Lose 7 HP and gain 5 maximum HP',ok:()=>G.hp>7,f:()=>{G.hp-=7;G.maxHp+=5;G.bellBreath=true;return 'Far above, a second bell answers yours. You lose 7 HP. Your maximum HP rises to '+G.maxHp+'.'}},
 {l:'Pass the mouthpiece back',f:()=>'She wipes the brass clean for the next climber.'}]},
{id:'carbon-choir',rarity:'uncommon',n:'The Carbon Choir',t:'A row of choristers holds black paper against the wall. Each time you move, their hands trace the gesture. The last chorister holds out an ink-stained palm.',o:[
 {l:'Commission an echo · Pay 45 gold to copy a card',ok:()=>G.gold>=45&&G.deck.length>0,f:()=>{openPick('Copy a card for 45 gold',G.deck,c=>{G.gold-=45;G.deck.push({...c,u:uid++});EV.msg='The choir returns two identical impressions of '+name(c)+'.';EV.done=1;render()});return null}},
 {l:'Sit for a portrait · Gain 12 gold',f:()=>{G.gold+=12;G.choirPortrait=true;return 'They pin your silhouette among the missing and press 12 gold into your hand.'}}]},
{id:'last-tollkeeper',rarity:'rare',n:'The Last Tollkeeper',t:'A woman keeps the fare box of a lift whose cables have snapped. She still buys proof of passage. A practiced technique fetches a better price.',o:[
 {l:'Sell a card · Gain 18 gold, or 40 for an upgraded card',ok:()=>G.deck.length>1,f:()=>{openPick('Sell a card · 18 gold (40 if upgraded)',G.deck,c=>{const price=c.up?40:18;G.deck.splice(G.deck.indexOf(c),1);G.gold+=price;EV.msg='The keeper files '+name(c)+' under your floor and counts out '+price+' gold.';EV.done=1;render()});return null}},
 {l:'Keep your deck and take the stairs',f:()=>'She punches a hole in an empty ticket as you pass.'}]},
{id:'victors-foundry',rarity:'legendary',unlock:()=>G.path.slice(0,-1).some(([f,l])=>G.map[f][l].t==='elite'),
 n:'The Victors’ Foundry',t:'The lock opens at the smell of elite blood. A founder lays two things on her bench: a sealed reliquary and the hammer she used to close it.',o:[
 {l:'Open the reliquary · Gain a relic (60 gold if none remain)',f:()=>{const relic=randRelic();if(relic){gainRelic(relic);return 'Inside lies '+RELICS[relic].n+'. '+RELICS[relic].d}G.gold+=60;return 'The reliquary holds 60 gold.'}},
 {l:'Take the hammer · Upgrade up to two random eligible cards',ok:()=>upgradable().length>0,f:()=>{const cards=[...upgradable()],upgraded=[];const rng=seedRng(G.seed^0x464f5247^G.floor^activeSeat());while(cards.length&&upgraded.length<2){const [card]=cards.splice(Math.floor(rng()*cards.length),1);card.up=1;upgraded.push(name(card))}return 'Hammer marks bind the steel of '+upgraded.join(' and ')+'.'}}]},
{id:'missing-procession',rarity:'unique',unlock:()=>G.choirPortrait,
 n:'Procession of the Missing',t:'A column of paper figures climbs the stairs. At its head you recognize a silhouette from the Carbon Choir. The procession stops to let you choose who carries its weight.',o:[
 {l:'Carry the frame · Gain 8 maximum HP and recover 8 HP',f:()=>{G.maxHp+=8;heal(8);return 'You shoulder the frame. Eight paper hands steady you.'}},
 {l:'Cut a figure free · Remove a card and gain 25 gold',ok:()=>G.deck.length>1,f:()=>{openPick('Remove a card and gain 25 gold',G.deck,c=>{G.deck.splice(G.deck.indexOf(c),1);G.gold+=25;EV.msg=name(c)+' slips from the frame. Someone behind you takes a first breath.';EV.done=1;render()});return null}}]},
{id:'borrowed-breath',rarity:'unique',unlock:()=>G.bellBreath,
 n:'The Borrowed Breath',t:'The high bell rings once. Dust rises from its lip in the shape of a lung. The founder left two ropes: one leads to the bellows, the other to a rack of unfinished tools.',o:[
 {l:'Draw the breath back · Recover half your missing HP, rounded up',ok:()=>G.hp<G.maxHp,f:()=>{const amount=Math.ceil((G.maxHp-G.hp)/2);heal(amount);return 'The bell exhales. You recover '+amount+' HP.'}},
 {l:'Temper a technique · Upgrade a chosen card',ok:()=>upgradable().length>0,f:()=>{openPick('Choose a card to temper',upgradable(),c=>{c.up=1;EV.msg='The bell falls silent as you finish '+name(c)+'.';EV.done=1;render()});return null}},
 {l:'Unhook the bronze clapper · Gain 20 gold',f:()=>{G.gold+=20;return 'The salvager weighs the bronze and counts out 20 gold.'}}]}];

/* ---------- views ---------- */
const hudIcon=(name,size)=>`<img class="hud-icon" alt="" src="assets/ui/hud/${name}.png" width="${size}" height="${size}">`;
const statusArt={str:'strength',vuln:'vulnerable',weak:'weak',poison:'poison'};
const oathArt={aurel:'radiance',varran:'conquest',orun:'protection',mora:'twilight'};
const stV=st=>Object.keys(st).filter(k=>st[k]&&STN[k]).map(k=>`<span class="chip ${STN[k][1]}" title="${STN[k][2]}">${statusArt[k]?hudIcon("status-"+statusArt[k],16):""}${STN[k][0]} ${st[k]}</span>`).join('');
const COLORLESS_CARD_ART=Object.freeze({
 feint:'feint',brace:'brace',preparation:'preparation',exploit_opening:'exploit_opening',patience:'patience',recover:'recover'
});
// Oathbound artwork: keys identify the original card and, where applicable, god and evolution tier.
const OATHBOUND_CARD_ART=Object.freeze({
  "guard": "assets/ui/cards/oath-guard.webp",
  "judgment": "assets/ui/cards/oath-judgment.webp",
  "lay": "assets/ui/cards/oath-lay.webp",
  "invoke": "assets/ui/cards/oath-invoke.webp",
  "penance": "assets/ui/cards/oath-penance.webp",
  "reprisal": "assets/ui/cards/oath-reprisal.webp",
  "prayer": "assets/ui/cards/oath-prayer.webp",
  "offering": "assets/ui/cards/oath-offering.webp",
  "ocleave": "assets/ui/cards/oath-ocleave.webp",
  "reckon": "assets/ui/cards/oath-reckon.webp",
  "spommel": "assets/ui/cards/oath-spommel.webp",
  "sfaith": "assets/ui/cards/oath-sfaith.webp",
  "vigil": "assets/ui/cards/oath-vigil.webp",
  "bastion": "assets/ui/cards/oath-bastion.webp",
  "sacret": "assets/ui/cards/oath-sacret.webp",
  "convict": "assets/ui/cards/oath-convict.webp",
  "condemn": "assets/ui/cards/oath-condemn.webp",
  "laststand": "assets/ui/cards/oath-laststand.webp",
  "forbid": "assets/ui/cards/oath-forbid.webp",
  "freewill": "assets/ui/cards/oath-freewill.webp",
  "mresolve": "assets/ui/cards/oath-mresolve.webp",
  "defiance": "assets/ui/cards/oath-defiance.webp",
  "fsteel": "assets/ui/cards/oath-fsteel.webp",
  "lay/aurel/T1": "assets/ui/cards/oath-lay-aurel-t1.webp",
  "lay/aurel/T2": "assets/ui/cards/oath-lay-aurel-t2.webp",
  "lay/aurel/T3": "assets/ui/cards/oath-lay-aurel-t3.webp",
  "lay/varran/T1": "assets/ui/cards/oath-lay-varran-t1.webp",
  "lay/varran/T2": "assets/ui/cards/oath-lay-varran-t2.webp",
  "lay/varran/T3": "assets/ui/cards/oath-lay-varran-t3.webp",
  "lay/orun/T1": "assets/ui/cards/oath-lay-orun-t1.webp",
  "lay/orun/T2": "assets/ui/cards/oath-lay-orun-t2.webp",
  "lay/orun/T3": "assets/ui/cards/oath-lay-orun-t3.webp",
  "lay/mora/T1": "assets/ui/cards/oath-lay-mora-t1.webp",
  "lay/mora/T2": "assets/ui/cards/oath-lay-mora-t2.webp"
});
const cardArt=(c,hero)=>{
 if(COLORLESS_CARD_ART[c.id])return `<img draggable="false" alt="" src="assets/ui/cards/colorless/${COLORLESS_CARD_ART[c.id]}.png">`;
 if(c.id==="strike")return `<img draggable="false" alt="" src="assets/ui/cards/${hero==="oath"?"dawn":"aetherwright"}-strike.png">`;
 if(hero==="oath"||K[c.id]?.h==="oath"){
  const key=c.tier?`${c.id}/${c.g}/T${c.tier}`:c.id;
  const path=Object.prototype.hasOwnProperty.call(OATHBOUND_CARD_ART,key)?OATHBOUND_CARD_ART[key]:null;
  if(path)return `<img draggable="false" alt="" src="${path}">`;
 }
 return ART[KD(c).t];
};
function cardV(c,attrs='',cls=''){const k=KD(c),description=k.d(bfUp(c),c),co=cost(c),g=godOf(c),dorm=g&&G&&G.hero=='oath'&&!ACT(g)&&!c.seal&&!c.tmpS;return `<button class="card t-${k.t} r${k.r}${description.length>90?' wordy verbose':description.length>32?' wordy':''}${c.up?' up':''}${g?' g-'+g:''}${c.tier?' tr'+c.tier:''}${dorm?' dorm':''}${K[c.id].m&&!c.tier?' mal':''} ${cls}" ${attrs}>${co>=0?`<span class="cost">${co}</span>`:''}${c.tier?`<span class="tier" title="${TIERN[c.tier]}">T${c.tier}</span>`:''}<span class="nm">${name(c)}</span><span class="art">${cardArt(c,G?.hero)}</span><span class="ds"><span>${keywordText(description)}</span></span><span class="ty">${TN[k.t]}${k.colorless?' · '+keywordText('Colorless'):''}${g?' · '+GODS[g].n:K[c.id].m?' · '+keywordText('Malleable'):''}${dorm?' · '+keywordText('Dormant'):''}</span></button>`}
function intV(e){const n=e.int,o=[],d0=EN[e.k];if(n.a){const bl=n.slam&&d0.keep?Math.floor(e.block/2):0;let d=n.a+bl+(e.st.str||0);if(e.st.weak)d*=.75;if(C.p.st.vuln)d*=1.5;o.push(`<span class="it a" title="${G.party?'Attacks all living climbers. Damage shown for the active climber.':'Attack'}">${G.party?'All · ':''}${hudIcon("intent-attack",14)}${Math.floor(d)}${n.x>1?'×'+n.x:''}</span>`)}
 if(n.b)o.push(`<span class="it b" title="Block">${hudIcon("intent-block",14)}${n.b}</span>`);if(n.str)o.push(`<span class="it u" title="Buff">${hudIcon("intent-buff",14)}</span>`);if(n.weak||n.vuln||n.poison)o.push(`<span class="it d" title="Debuff">${hudIcon("intent-debuff",14)}${n.poison||''}</span>`);return (n.n?`<span class="iname">${n.n}</span>`:'')+`<span class="irow">${o.join('')}</span>`}
const relicArtwork={
 heart:'ember-heart',fang:'iron-fang',lantern:'lantern',anchor:'anchor',
 satchel:'satchel',bell:'bronze-bell',moss:'mending-moss',unbroken:'pilgrim-star',
 circlet:'saints-circlet',bloodstone:'bloodstone',granite:'heart-of-granite',
 mbell:'mourning-bell',pseal:'pilgrims-seal',testament:'ancient-testament',
 sreliq:'sacred-reliquary',ring:'ring-of-remembrance',chalice:'ashen-chalice',
 thorns:'crown-of-thorns',key:'key-to-the-forgotten',seal:'broken-seal',
 tfaith:'testament-of-faith',legacy:'saints-legacy',inherit:'divine-inheritance',
 faithless:'crown-of-the-faithless',covenant:'eternal-covenant',
 twin:'twin-covenant',halo:'broken-halo'
};
function relicIcon(key){
 const art=relicArtwork[key];
 return art?`<img class="relic-art" src="assets/ui/relics/${art}.png" alt="">`:RELICS[key].n[0];
}
function partyHUD(){
 if(!G.party)return '';
 const enemyTurn=screen==='combat'&&typeof combatEnemyPhase!=='undefined'&&combatEnemyPhase;
 const finished=screen==='dead'||screen==='win';
 const label=finished?'Party':enemyTurn?'Enemy turn':screen==='map'?'Choosing route':screen==='combat'?'Playing':'Choosing';
 return `<section class="party-hud" aria-label="Party"><strong>${finished||enemyTurn?label:'P'+(activeSeat()+1)+' · '+label}</strong>${G.party.map((m,i)=>{
  const block=screen==='combat'&&typeof combatParty!=='undefined'?combatParty?.[i]?.p?.block:0;
  return `<span id="party-seat-${i}" class="${i===activeSeat()&&!finished&&!enemyTurn?'acting':''}">P${i+1} ${HEROES[m.hero].s} · ${m.hp>0?m.hp+'/'+m.maxHp+' HP':'KO'}${block?' · '+block+' Block':''}</span>`
 }).join('')}</section>`
}
function topV(){return `${partyHUD()}<div class="top"><span class="stat hp">${ICO.heart}${G.hp}/${G.maxHp}</span><span class="stat gd">${ICO.coin}${G.gold}</span><span class="stat">Floor ${G.floor}/13</span><span class="relics">${G.relics.map(k=>`<button class="rel" data-relic="${k}" aria-label="${RELICS[k].n}">${relicIcon(k)}</button>`).join('')}</span><button class="btn sm" data-a="deck"><img class="deck-back" alt="" src="assets/ui/cards/${({aether:"aetherwright",oath:"oathbound"})[G.hero]||"universal"}-back.png">Deck ${G.deck.length}</button></div>`}
function partyMenuV(){return `<div class="panel"><h2>Multiplayer</h2><h3>Share one device</h3><p class="sub">Choose your party size. Each climber takes a turn before enemies attack the party. Enemy health scales with the starting party size.</p><div class="row">${[2,3,4].map(n=>`<button class="btn pri" data-a="party" data-v="${n}">${n} players</button>`).join('')}</div><div class="row" data-online-menu></div><button class="btn sm" data-a="title">Back</button></div>`}
let selectedHero='oath';
function pickV(){if(partyDraft)return partyPickV();const k=HEROES[selectedHero]?selectedHero:'oath',h=HEROES[k],r=RELICS[h.relic],oath=k==='oath';return `<section class="ascent-select" aria-label="Choose your climber">
<header class="select-head"><span class="select-brand">Hollow Ascent / Choose your path</span><button class="btn sm" data-a="title">Back</button></header>
<div class="select-body"><figure class="select-scene${oath?'':k==='bellfounder'?' foundry':' neutral'}">${k==='bellfounder'?bellfounderSelectArt():`<img src="${oath?'assets/bg_oath_select.webp':PSET[k].idle}" alt="${oath?'The Oathbound kneels in a ruined circular temple before the gold sun, red warrior, blue mountain and water, and purple moon gods.':h.n+' — existing character artwork'}">`}<figcaption>${oath?'Four gods. One wandering knight.':h.n}</figcaption></figure>
<div class="select-info"><p class="eyebrow">Choose your climber</p><h1>${h.n}</h1><p class="tagline">${oath?'Swear an Oath. Or trust your steel.':k==='bellfounder'?'Shape the battle. Temper your steel.':'One shot or one more card.'}</p><p>${h.b}</p><div class="select-stats"><span>${h.hp} starting HP</span><span>${START_GOLD} starting gold</span></div>
<div class="select-relic"><strong>${r.n}</strong><p>${r.d}</p></div>
${oath?`<div class="select-laws" aria-label="Inspect the four Oaths">${Object.entries(GODS).map(([id,g])=>`<details><summary>${g.n} · ${g.oath}</summary><p>${g.law}</p><p>Price: ${g.price}</p></details>`).join('')}</div>`:''}
<button class="btn" data-a="startdeck">Inspect starting deck</button><button class="btn pri" data-a="begin">Begin Ascent</button></div></div>
<nav class="select-roster" aria-label="Character selection">${Object.entries(HEROES).map(([id,hero])=>`<button class="select-portrait" data-a="hero" data-v="${id}" aria-pressed="${id===k}"><img src="${PSET[id].idle}" alt=""><span>${hero.s}<small>${id===k?'Selected':'Select character'}</small></span></button>`).join('')}<button class="select-portrait" disabled aria-label="Duelist — unavailable"><span class="portrait-blank" aria-hidden="true">—</span><span>Duelist<small>Not yet available</small></span></button></nav></section>`}
// Preview the same deck factory as newRun without consuming IDs or reading a previous combat.
function inspectStartingDeck(){const prior={uid,G,C};try{G={hero:selectedHero,relics:[],oaths:[]};C=null;openPick(HEROES[selectedHero].n+' — starting deck',HEROES[selectedHero].deck(),null);const app=$('#app'),trigger=document.activeElement;app.inert=true;MD.onClose=()=>{app.inert=false;trigger?.focus()};$('#modal .btn').focus()}finally{uid=prior.uid;G=prior.G;C=prior.C}}
function bellfounderSelectArt(){return `<div class="foundry-art"><img src="assets/characters/bellfounder/select.webp" alt="The Bellfounder rests her hammer across her shoulder beside a glowing forge and a bronze bell."><div class="foundry-fx" aria-hidden="true"><i class="forge-glow"></i><i class="forge-smoke"></i>${Array.from({length:9},(_,i)=>`<i class="forge-ember" style="--x:${26+(i*7)%28}%;--dx:${i%2?18:-14}px;--delay:${-i*1.31}s;--duration:${5+i%4}s"></i>`).join('')}</div></div>`}
function partyPickV(){return `<div class="panel pick"><h2>${partyDraft?'Player '+(partyDraft.heroes.length+1)+' of '+partyDraft.size+' · Choose your climber':'Choose your climber'}</h2><p class="sub">Each hero has their own starting deck, relic and cards to find on the way up.</p><div class="heroes">${Object.entries(HEROES).map(([k,h])=>`<button class="hcard" data-a="hero" data-v="${k}"><span class="hp"><img src="${PSET[k].idle}" alt=""></span><b>${h.n}</b><span class="hb">${h.b}</span><span class="hs">${h.hp} HP · ${RELICS[h.relic].n}</span>${k=='oath'?`<span class="oaths">${Object.entries(GODS).map(([o,v])=>`<i class="o-${o}">${v.oath}</i>`).join('')}</span>`:''}</button>`).join('')}</div>${partyDraft?.online?'':'<button class="btn sm" data-a="title">Back</button>'}</div>`}
function oathPreviewV(){const h=HEROES.oath;return `<section class="oath-preview" aria-label="Selected character: The Oathbound"><div class="oath-art" role="img" aria-label="The Oathbound kneels before the four gods"></div><div class="oath-summary"><h1>${h.n}</h1><p class="sub">${h.b}</p><span class="hs">${h.hp} HP · ${RELICS[h.relic].n}</span><div class="oaths">${Object.entries(GODS).map(([o,v])=>`<i class="o-${o}">${v.oath}</i>`).join('')}</div><div class="row"><button class="btn" data-a="pickback">Back to characters</button><button class="btn pri" data-a="oathstart">${partyDraft?'Confirm Oathbound':'Begin ascent'}</button></div></div></section>`}
function titleV(){const s=load(),partySave=load(true);let emb='';for(let i=0;i<14;i++)emb+=`<circle class="emb" cx="${(i*67)%400}" cy="${200+(i*37)%40}" r="${1+(i%3)*.6}" fill="#ff5a36" style="animation-delay:${-(i*.53).toFixed(2)}s"/>`;
 return `<div class="title"><div class="hero" role="img" aria-label="A sealed aether gate in overgrown ruins"><div class="tmark"><h1>Hollow Ascent</h1><p class="kick">A roguelike deckbuilder</p></div></div>
 <div class="tbody"><p class="lede">Climb thirteen floors, shape your deck one card at a time, and topple the Hollow King at the top.</p><div class="row"><button class="btn pri" data-a="new">Single Player</button><button class="btn" data-a="partymenu">Multiplayer</button>${partySave?`<button class="btn" data-a="contparty">Continue party · Floor ${partySave.floor}</button>`:''}${s?`<button class="btn" data-a="cont">Continue solo ${s.threshold&&!s.threshold.applied?'at the Threshold':'from floor '+s.floor}</button>`:''}</div>
 <a class="btn" href="?gallery=1">Reference gallery</a><a class="btn" href="enemy-lab.html">Enemy Animation Lab</a><a class="btn" href="bellfounder-lab.html">Bellfounder Animation Lab</a><details class="how"><summary>How to play</summary><ul><li>Tap a card to play it. If several enemies are alive, attacks ask you to tap a target.</li><li>Each turn you get 3 energy and draw 5 cards. Block fades at the start of your turn.</li><li>Enemy intents show their next move: red attacks, teal blocks, gold buffs, violet debuffs.</li><li>Vulnerable takes 50% more damage, Weak deals 25% less, Poison ticks every turn.</li><li>After fights, add a card or skip. A lean deck is often stronger. Rest sites heal or upgrade.</li><li>On a keyboard: 1 to 9 plays cards, E ends your turn.</li></ul></details><button class="btn sm" data-a="maplab">Map Lab</button></div></div>`}
let selectedNode=null, labRun=null, travelling=false;
function mapV(){return ActMap.render(G,selectedNode)}
function setupLab(seed,hero){
 labRun={hero,mapSeed:seed,map:genMap(hero,seed),pos:null,path:[]};
 selectedNode=null;screen='maplab';render()
}
function labArtV(){
 const {art,root}=ActMap.act;
 return `<details class="lab-art"><summary>Act I asset registry</summary>${Object.entries(art).map(([group,entries])=>
  `<h3>${group}</h3><div>${Object.entries(entries).map(([key,path])=>
   `<figure><img loading="lazy" src="${root+path}" alt=""><figcaption>${key.replaceAll('_',' ')}</figcaption></figure>`).join('')}</div>`).join('')}</details>`
}
function labV(){return `<section class="lab-tools" aria-label="Map Lab">
 <strong>Map Lab</strong><label>Seed <input id="lab-seed" type="number" min="0" max="4294967295" value="${labRun.mapSeed}"></label>
 <label>Hero <select id="lab-hero">${Object.entries(HEROES).map(([id,h])=>`<option value="${id}" ${id===labRun.hero?'selected':''}>${h.s}</option>`).join('')}</select></label>
 <button class="btn" data-a="labApply">Generate</button><button class="btn" data-a="title">Back to title</button></section>`+labArtV()+ActMap.render(labRun,selectedNode)}
function previewNode(key){
 if(travelling||!['map','maplab'].includes(screen))return;
 const run=screen==='map'?G:labRun;
 if(!ActMap.available(run).some(p=>p.join()===key))return;
 selectedNode=key;
 render();$('.node.selected')?.scrollIntoView({block:'center'});$('.route-preview button')?.focus({preventScroll:true})
}
async function travel(){
 if(travelling||!selectedNode||!['map','maplab'].includes(screen))return;
 const lab=screen==='maplab',run=lab?labRun:G;
 const dest=ActMap.available(run).find(p=>p.join()===selectedNode);
 if(!dest)return;
 if(!lab){const [f,l]=dest;run.travel={status:'pending',f,l};if(!save()){delete run.travel;toast('Travel could not be saved. Check browser storage and try again.');return}}
 travelling=true;
 try{
  $('.node.selected')?.classList.add('travel');
  if(!RM){$('.journey-marker animateTransform')?.beginElement?.();await sleep(320)}
  if(screen!==(lab?'maplab':'map')||(lab?labRun:G)!==run)return;
  selectedNode=null;
  const [f,l]=dest;
  if(!lab)return enter(f,l);
  run.pos={f,l};run.path.push(dest);render();($('.node.can')||$('.node.completed:last-of-type'))?.scrollIntoView({block:'center'});
  if(f===run.map.length-1)toast('Act I route complete')
 }finally{travelling=false}
}
function heroV(now){const p=C.p;return `<div class="unit hero${p.block?' guard':''}" id="hero"><span class="spr"><i class="gshadow"></i></span><span class="info"><span class="fn">${HEROES[G.hero||'aether'].s}</span><span class="bar"><i style="width:${G.hp/G.maxHp*100}%"></i></span><span class="hpt">${G.hp}/${G.maxHp}${p.block?` <span class="chip blk">${hudIcon("intent-block",14)}${p.block}</span>`:''}</span><span class="chips">${(G.oaths||[]).map(g=>`<button class="chip oath o-${g}" data-a="oinfo" data-v="${g}" title="${GODS[g].law}">${hudIcon("oath-"+oathArt[g],20)}${GODS[g].oath}</button>`).join('')}${stV(p.st)}</span></span></div>`}
function rigV(d){
 const pose=(name,cls)=>`<img class="${cls}" src="assets/enemies/${d.rig || d.img.split('/')[0]}/${name}.webp" alt="" draggable="false">`;
 const idle=d.paintedIdle?pose('idle',d.fly?'enemy-idle bob fly':'enemy-idle bob'):`<svg class="${d.actionPoses?'enemy-idle':''}" data-rig="${d.rig}" aria-hidden="true"></svg>`;
 const actions=d.actionPoses?pose('attack','enemy-action enemy-attack')+pose('hurt','enemy-action enemy-hurt'):'';
 return `<span class="spr paint">${idle}${actions}</span>`}
function foeV(e,tg,now){const d=EN[e.k],dead=e.hp<=0,el=dead?now-(e.dieAt||0):0,st=dead?(el<800?' dying':' dead'):'';
 return `<button class="unit${d.big?' big':''}${d.img||d.rig?' pw':''}${tg&&!dead?' tgt':''}${st}" id="f${e.i}" data-a="foe" data-v="${e.i}" aria-label="${d.n}" style="${d.img||d.rig?`--w:${d.w};--h:${(d.w/(d.rig?EnemyRigData[d.rig].size[0]/EnemyRigData[d.rig].size[1]:d.ar)).toFixed(1)};`:''}${st==' dying'?`animation-delay:-${el|0}ms`:''}"><span class="ints">${dead?'':intV(e)}${tg&&!dead&&C.hand[C.sel]?.id==='sacret'?`<span class="it b">+${stoneBonus(e)} damage</span>`:''}</span>${d.rig||d.actionPoses?rigV(d):d.img?`<span class="spr paint"><img class="bob${d.fly?' fly':''}" src="assets/enemies/${d.img}.webp" alt="" draggable="false" style="animation-delay:-${(now+e.i*900)%2600|0}ms"></span>`:`<span class="spr"><svg class="bob${d.s=='moth'||d.s=='ghost'?' fly':''}" viewBox="0 0 120 100" style="animation-delay:-${(now+e.i*900)%2600|0}ms" aria-hidden="true">${d.mir?`<g transform="matrix(-1 0 0 1 120 0)">${SPR[d.s](d.col)}</g>`:SPR[d.s](d.col)}</svg></span>`}<span class="info"><span class="fn"${d.pas?` title="${d.pas[0]}: ${d.pas[1]}"`:''}>${d.n}${d.pas?'<i class="pas">◆</i>':''}</span><span class="bar"><i style="width:${e.hp/e.max*100}%"></i></span><span class="hpt">${e.hp}/${e.max}${e.block?` <span class="chip blk">${hudIcon("intent-block",14)}${e.block}</span>`:''}</span><span class="chips">${stV(e.st)}</span></span></button>`}
function handV(){const n=C.hand.length;if(!n)return '<p class="empty">No cards in hand</p>';const mid=(n-1)/2,now=performance.now();
 return C.hand.map((c,i)=>{const o=i-mid,rot=n>1?o*Math.min(4,12/n):0,y=Math.min(24,o*o*Math.min(3.2,16/n)),dl=c.dt?c.dt-now:-999,an=dl>-420&&!RM?`;animation:deal .42s ease-out ${dl|0}ms backwards`:'';
  return cardV(c,`data-a="card" data-v="${i}" style="--offset:${o};--gaps:${Math.max(1,n-1)};--r:${rot.toFixed(2)}deg;--y:${y.toFixed(1)}px;z-index:${i+1}${an}"`,(i==C.sel?'sel ':'')+(playable(c)?'':'no'))}).join('')}
function combatV(){const tg=C.sel>=0,now=performance.now();
 return `<div class="stage biome-${biome(G.floor)}">${scene(G.floor)}<div class="foreground-soften" aria-hidden="true"></div><p class="hint">${C.won?'Victory':combatEnemyPhase?'Enemy turn':C.busy?'Ending turn':tg?'Drag to an enemy, or tap one':'Your turn '+C.turn}</p><output class="draw-forecast" aria-live="polite">${C.sel>=0?drawForecast(C.hand[C.sel]):''}</output><div class="actors">${heroV(now)}<div class="foes">${C.foes.map(e=>foeV(e,tg,now)).join('')}</div></div>${fgV(G.floor)}</div>
 <div class="hand">${handV()}</div>
 <div class="ctl"><div class="orb" title="Energy"><b>${C.energy}</b><small>of 3</small></div><div class="piles">${pileControls()}</div>${has('key')&&!C.keyUsed&&!C.busy&&dormGods().some(g=>C.sanc[g].length)?`<button class="btn sm" data-a="key" title="${RELICS.key.d}">Key</button>`:''}<button class="btn pri" data-a="end" ${C.busy?'disabled':''}>End turn</button></div>`}
const copiesOwned=id=>G.deck.filter(c=>c.id===id&&!c.tier).length;
function rewardV(){const r=RW.relic&&RELICS[RW.relic];return `<div class="panel"><h2>${RW.title||'Victory'}</h2>${RW.gold?`<p class="sub">You found ${RW.gold} gold.</p>`:''}${r?`<button class="btn relbtn" data-a="rrelic"><span class="rel">${relicIcon(RW.relic)}</span><span>Take ${r.n}: ${r.d}</span></button>`:''}
 ${RW.cards.length?`<h3>${RW.ascDone&&!RW.asc.free?'You chose an Ascension':RW.taken?'Card added to your deck':'Choose a card to add'}</h3><div class="row">${RW.cards.map((id,i)=>`<div class="ware">${cardV({id,up:0},RW.taken?'disabled':`data-a="inspectreward" data-v="${i}"`,RW.taken?'no':'')}<span>${copiesOwned(id)} in deck</span></div>`).join('')}</div>`:''}
 ${RW.asc&&!RW.ascDone&&(RW.asc.free||!RW.taken)?`<div class="opts"><button class="btn opt" data-a="rasc">${RW.asc.free?'A divine light rests on the chest. Exalt a card':'Instead of a card, Ascend one'} (T${RW.asc.from} to T${RW.asc.from+1})</button></div>`:''}
 <button class="btn pri" data-a="map">${RW.cards.length&&!RW.taken?'Skip card and continue':'Continue'}</button></div>`}
function shrineV(){const cur=G.oaths||[],mx=has('twin')?2:1,o=[];
 if(!SR.done){Object.entries(GODS).forEach(([g,v])=>{if(cur.includes(g))return;const no=cur.length>=mx?(mx==2?[cur[1],g]:[g]):[...cur,g],ok=ordinaryCount(no,G.deck)>=8,drop=cur.filter(x=>!no.includes(x));
  o.push(`<button class="btn opt god o-${g}" data-a="swear" data-v="${g}" ${ok?'':'disabled'}><b>${drop.length?'Forsake '+drop.map(x=>GODS[x].n).join(' and ')+'. ':''}Swear the Oath of ${v.oath} to ${v.full}</b><small>Law: ${v.law}<br>Price: ${halo(g)?'lifted by Broken Halo.':v.price}${ok?'':'<br>Your deck would drop below 8 ordinary cards.'}</small></button>`)});
  if(cur.length)o.push(`<button class="btn opt" data-a="renounce" ${ordinaryCount([],G.deck)>=8?'':'disabled'}>Renounce your oath and walk Unsworn. Your divine cards fall Dormant.</button>`);
  if(ascList(1).length)o.push(`<button class="btn opt" data-a="sasc" data-v="1">Pray: Ascend a card (T1 Sanctified to T2 Ascended)</button>`);
  if(SR.ex&&ascList(2).length)o.push(`<button class="btn opt" data-a="sasc" data-v="2">Kneel: Exalt a card (T2 Ascended to T3 Exalted)</button>`)}
 return `<div class="panel shrine"><svg class="pic" viewBox="0 0 200 120" aria-hidden="true"><ellipse cx="100" cy="112" rx="70" ry="7" fill="#000" opacity=".5"/><path d="M70 112V60H130V112Z" fill="#1a1210" stroke="#e8c86a" stroke-width="3"/>${Object.values(GODS).map((v,i)=>`<circle cx="${64+i*24}" cy="34" r="8" fill="${v.hex}" opacity=".85"/>`).join('')}<path class="flame" d="M100 66C110 78 110 88 104 96H96C90 88 90 78 100 66Z" fill="#e8c86a"/></svg><h2>${SR.ex?'Exalted shrine':'Divine shrine'}</h2>
 <p class="sub">${SR.msg||(cur.length?'You are sworn to '+cur.map(g=>GODS[g].full).join(' and ')+'.':'You are Unsworn. Four altars wait, each lit by a different god.')+' There is time for one rite.'}</p>${SR.done?'':`<div class="opts">${o.join('')}</div>`}<button class="btn${SR.done?' pri':''}" data-a="map">${SR.done?'Continue':'Walk on'}</button></div>`}
function shopRelics(shop){return shop.relics??(shop.relic?[shop.relic]:[])}
function markPurchase(key){document.querySelector(`[data-receipt="${key}"]`)?.classList.add('fresh-ink')}
function shopV(){
 const relics=shopRelics(SH),fee=merchantPrice(75);
 const entry=(label,price,sold,key)=>`<li data-receipt="${key}" class="${sold?'settled':''}"><span class="ledger-ink"><span>${label}</span> <b>${price}</b></span>${sold?' <small>Sold</small>':''}</li>`;
 const cards=SH.cards.map((offer,i)=>{
  const label=K[offer.id].n;
  return `<button class="bench-card slot-${i}" data-a="inspectware" data-v="${i}" aria-label="${label}, ${offer.sold?'sold':offer.p+' gold'}" ${offer.sold?'disabled':''}>
  <span class="bench-face">${offer.sold?'':cardArt({id:offer.id,up:0},G.hero)+'<strong>'+label+'</strong>'}</span>
  <span class="bench-price">${offer.sold?'Sold':offer.p+' g'}</span></button>`;
 }).join('');
 const bag=relics.map(r=>`<button class="bag-item" data-a="buyrel" data-v="${r.k}" ${r.sold?'disabled':''}>
 ${r.sold?'':`<span class="bag-icon">${relicIcon(r.k)}</span><strong>${RELICS[r.k].n}</strong>`}<span>${r.sold?'Sold':r.p+' g'}</span></button>`).join('');
 const rows=SH.cards.map((s,i)=>entry(K[s.id].n,s.p,s.sold,'card-'+i)).concat(relics.map(r=>entry(RELICS[r.k].n,r.p,r.sold,'relic-'+r.k))).join('');
 return `<section class="bindery" aria-label="The Wayside Bindery">${cards}
 <div class="velvet-bag" role="group" aria-label="Relics for sale">${bag||'Relics sold out'}</div>
 <aside class="bench-ledger" aria-label="Merchant ledger"><ul>${rows}</ul><button class="btn" data-a="remove" ${SH.removed?'disabled':''}>${SH.removed?'Card removed':'Remove a card · '+fee+' gold'}</button></aside>
 </section><button class="btn shop-exit" data-a="map">Leave shop</button>`
}
const restHealing=()=>Math.min(G.maxHp-G.hp,Math.round(G.maxHp*.3));
function restV(){
 const hp=restHealing(),confirm=RS.pending;
 let actions;
 if(RS.done) actions='<button class="btn pri" data-a="map">Continue</button>';
 else if(confirm) actions=`<button class="btn pri" data-a="${confirm==='heal'?'rheal':'map'}">${confirm==='heal'?'Rest · '+G.hp+' → '+(G.hp+hp)+' HP':'Leave without resting or smithing'}</button><button class="btn" data-a="restback">Back</button>`;
 else actions=`<button class="btn" data-a="restpreview" data-v="heal" ${hp?'':'disabled'}>Rest<small>${hp?'Recover '+hp+' HP · '+G.hp+' → '+(G.hp+hp):'Full HP'}</small></button>
 <button class="btn" data-a="rsmith" ${upgradable().length?'':'disabled'}>Smith<small>${upgradable().length?'Preview a card upgrade':'No eligible cards'}</small></button>
 <button class="btn" data-a="restpreview" data-v="skip">Skip</button>`;
 return `<section class="ember-room" aria-label="Rest site"><div class="ember-stage"><span class="ember-mist"></span><span class="ember-light"></span><span class="ember-fire"></span><span class="ember-press"></span>
 <header class="ember-title"><h2>The Ember Landing</h2><p>${RS.msg||'Choose one action before you climb.'}</p></header></div><div class="ember-controls">${actions}</div></section>`
}

function eventV(){const e=EV.e;return `<div class="panel"><svg class="pic" viewBox="0 0 200 120" aria-hidden="true"><ellipse cx="100" cy="114" rx="70" ry="6" fill="#000" opacity=".5"/><path d="M58 114V58C58 31 77 14 100 14S142 31 142 58V114Z" fill="#0d0807" stroke="#e8c86a" stroke-width="3"/><circle cx="100" cy="68" r="22" fill="#ff5a36" opacity=".25"/><circle cx="100" cy="68" r="9" fill="#ff5a36"/><text x="100" y="74" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="16" fill="#1a0d09">?</text></svg><div class="sub" style="text-transform:capitalize">${e.rarity} event</div><h2>${e.n}</h2><p class="sub">${EV.msg||e.t}</p>
 ${EV.done?`<button class="btn pri" data-a="map">Continue</button>`:`<div class="opts">${e.o.map((o,i)=>`<button class="btn opt" data-a="evo" data-v="${i}" ${o.ok&&!o.ok()?'disabled':''}>${o.l}</button>`).join('')}</div>`}</div>`}
function summarizeRareOffers(records){
 const counts=()=>({offers:0,resolved:0,rarePicked:0,lowerRarityPicked:0,skipped:0,ascended:0,pending:0,unknown:0});
 const total=counts(),byEncounter={};
 for(const row of records){
  if(!row.cards?.some(card=>card.rarity===3))continue;
  const picked=row.cards.find(card=>card.id===row.chosenCard);
  let outcome='unknown';
  if(picked)outcome=picked.rarity===3?'rarePicked':'lowerRarityPicked';
  else if(row.ascendedCard)outcome='ascended';
  else if(['pending','skipped'].includes(row.cardOutcome))outcome=row.cardOutcome;
  const group=byEncounter[row.tier]??=counts();
  for(const bucket of [total,group]){
   bucket.offers++;
   bucket[outcome]++;
   if(outcome!=='pending'&&outcome!=='unknown')bucket.resolved++;
  }
 }
 for(const bucket of [total,...Object.values(byEncounter)]){
  bucket.rarePickRate=bucket.resolved?bucket.rarePicked/bucket.resolved:null;
 }
 return {total,byEncounter}
}
function downloadRewardReport(){
 const records=G.rewardAudit||[];
 const report={seed:G.seed,screen,rewards:records,rareOfferSummary:summarizeRareOffers(records)};
 const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
 const link=document.createElement('a');
 link.href=url;link.download='hollow-ascent-rewards-'+G.seed+'.json';link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function endV(){const w=screen=='win';return `<div class="panel end"><svg class="pic" viewBox="0 0 200 120" aria-hidden="true">${w?`<g transform="translate(100 64) scale(4.2)">${NI.boss}</g>`:`<g transform="translate(100 62) scale(4.2)">${NI.elite}</g>`}</svg><h1>${w?'The King falls':'Your climb ends'}</h1><p class="sub">${G.party?(w?`Your ${partySize()} climbers defeated the Hollow King.`:`Your party fell on floor ${G.floor} of 13.`):w?`You toppled the Hollow King with a deck of ${G.deck.length} cards and ${G.relics.length} relics.`:`You fell on floor ${G.floor} of 13 with ${G.deck.length} cards in your deck.`}</p><button class="btn pri" data-a="${G.party?'title':'new'}">${G.party?'Return to title':'Start a new run'}</button> ${G.rewardAudit?.length?'<button class="btn" data-a="rewardreport">Download reward report</button>':''}</div>`}
function thresholdV(){const t=G.threshold,p=t.pending,b=blessingById(t.selected);return `<section class="threshold" aria-label="The Threshold"><h1>The Threshold</h1><p class="sub">${G.party?`Player ${activeSeat()+1} of ${partySize()} · `:""}Choose what you carry into the ascent.</p>${p?`<h2>${b.n}</h2><p class="sub">${b.d}</p><div class="row">${p.choices.map(v=>{const c=p.type==='card'?{id:v,up:0}:G.deck.find(x=>x.u===v);return c?cardV(c,`data-a="blessresolve" data-v="${v}"`):''}).join('')}</div>`:`<div class="threshold-offers">${t.offers.map((id,i)=>{const a=blessingById(id);return `<button class="threshold-offer" style="--delay:${i*130}ms" data-a="bless" data-v="${id}"><span class="threshold-art">${ICO[a.icon]}</span><b>${a.n}</b><span>${a.d}</span><i>${a.flavor}</i><strong>Accept offering</strong></button>`}).join('')}</div>`}</section>`}
const VIEWS={threshold:thresholdV,map:mapV,combat:combatV,reward:rewardV,shop:shopV,rest:restV,shrine:shrineV,event:eventV,dead:endV,win:endV};
function render(){if(screen!=='combat'&&typeof bfUnmount==='function')bfUnmount();hideKeyword();setZoom();PT=null;PV.key='';$('#app').innerHTML=screen=='title'?titleV():screen=='maplab'?labV():screen=='partymenu'?partyMenuV():screen=='pick'?pickV():screen=='oathpreview'?oathPreviewV():topV()+VIEWS[screen]();
 if(screen=='map'){const n=$('.node.can');if(n)try{n.scrollIntoView({block:'center'})}catch(e){}}else if(screen!='combat')window.scrollTo(0,0);
 EnemyRigs.clear();
 if(screen=='combat'){for(const e of C.foes){
  const svg=document.querySelector('#f'+e.i+' [data-rig]');
  if(svg)EnemyRigs.mount(svg,svg.dataset.rig,e);
 }const st=$('.stage');if(st){bgMount(st);ptMount(st)}const hs=$('#hero .spr');if(hs)rigMount(hs)}
 if(G?.travel?.status==='active'&&encounterScreens.includes(screen))save();
 flush();if(screen=='combat'&&C&&C.sel>=0&&!aimOn){aimOn=true;requestAnimationFrame(aimTick)}}
function openPick(title,cards,cb,cancel){const list=cb?cards:[...cards].sort((a,b)=>KD(a).t.localeCompare(KD(b).t)||KD(a).n.localeCompare(KD(b).n));MD={cards:list,cb};
 $('#modal').innerHTML=`<div class="modal" role="dialog" aria-label="${title}"><div class="mhead"><h2>${title}</h2><button class="btn" data-a="mclose">${cb?(cancel||'Cancel'):'Close'}</button></div><div class="grid">${list.map((c,i)=>cardV(c,cb?`data-a="mpick" data-v="${i}"`:'')).join('')||'<p class="sub">No cards to choose.</p>'}</div></div>`}
const PILE_NAMES={draw:'Draw',disc:'Discard',exh:'Exhaust'};
const pileArt={draw:'assets/ui/hud/pile-draw.png',disc:'assets/ui/hud/pile-discard.png',exh:'assets/ui/hud/pile-exhaust.png',sanctums:'assets/maps/act01/icons/shrine.webp'};
function pileIcon(id,size){
 return `<img class="pile-icon" alt="" src="${pileArt[id]}" width="${size}" height="${size}" draggable="false">`;
}
function pileControls(){
 const button=(id,label)=>`<button class="pile-btn" data-a="pile" data-v="${id}" ${C.busy||C.lock?'disabled':''}>${pileIcon(id,22)}${label}</button>`;
 const controls=Object.entries(PILE_NAMES).map(([id,label])=>button(id,label+' '+C[id].length));
 if(G.hero==='oath')controls.push(button('sanctums','Sanctums '+Object.values(C.sanc).reduce((n,p)=>n+p.length,0)));
 return controls.join('');
}
function pileCards(cards){
 const groups=new Map();
 for(const card of cards){
  const face=cardV(card,'tabindex="-1" aria-disabled="true"');
  const used=!!(godOf(card)&&card.dturn===C.turn);
  const label=used?'Divine Draw used this turn':'';
  const key=JSON.stringify([face,label,retS(card),C.once.includes(card.u)]);
  if(groups.has(key))groups.get(key).count++;
  else groups.set(key,{face,label,count:1,name:name(card),key});
 }
 const sorted=[...groups.values()].sort((a,b)=>a.name.localeCompare(b.name)||a.key.localeCompare(b.key));
 return sorted.map(g=>`<figure>${g.face}<figcaption>${g.count>1?'×'+g.count:''} ${g.label}</figcaption></figure>`).join('')||'<p>Empty</p>';
}
function inspectPile(id){
 if(screen!=='combat'||!C||C.busy||C.lock||MD)return;
 const sanctums=id==='sanctums'&&G.hero==='oath';
 if(!sanctums&&!Object.hasOwn(PILE_NAMES,id))return;
 const title=sanctums?'Sanctums':PILE_NAMES[id]+' pile';
 const content=sanctums?Object.entries(C.sanc).map(([g,cards])=>`<section><h3><img class="pile-icon" alt="" width="32" height="32" src="assets/ui/sanctums/${g}.png"> ${GODS[g].sanc} · ${ACT(g)?'Active':'Dormant'} · ${cards.length}</h3><div class="grid">${pileCards(cards)}</div></section>`).join(''):`<div class="grid">${pileCards(C[id])}</div>`;
 MD={pile:id,onClose:()=>$('[data-a="pile"][data-v="'+id+'"]')?.focus()};
 $('#modal').innerHTML=`<div class="modal pile-view" role="dialog" aria-modal="true" aria-label="${title}"><div class="mhead"><h2>${pileIcon(id,28)} ${title}</h2><button class="btn" data-a="mclose">Close</button></div>${id==='draw'?'<p class="sub">Shown alphabetically</p>':''}${content}</div>`;
 $('#modal [data-a="mclose"]').focus();
}
function openSmith(){
 if(screen!=='rest'||RS.done)return;
 const cards=upgradable();
 if(!cards.length)return toast('No cards can be upgraded here.');
 MD={smith:cards,index:-1,onClose:()=>$('[data-a="rsmith"]')?.focus()};
 $('#modal').innerHTML=`<div class="modal smith-dialog" role="dialog" aria-modal="true" aria-label="Upgrade a card">
 <div class="mhead"><h2>Upgrade a card</h2><button class="btn" data-a="mclose">Cancel</button></div>
 <div class="smith-pair" aria-live="polite"></div><div class="smith-list">${cards.map((c,i)=>`<button class="btn" aria-pressed="false" data-a="smithpreview" data-v="${i}">${name(c)}</button>`).join('')}</div>
 <button class="btn pri" data-a="smithconfirm"></button></div>`;
 const list=$('.smith-list');
 const inspect=e=>{const item=e.target.closest('[data-a="smithpreview"]');if(item)previewSmith(Number(item.dataset.v))};
 list.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')inspect(e)});
 list.addEventListener('focusin',inspect);
 previewSmith(0);list.firstElementChild.focus();
}
// Match unchanged words in order so multiple independent edits stay legible.
function markSmithChanges(before,after){
 const tokens=el=>el.textContent.match(/\s+|[\p{L}\p{N}]+|[^\s]/gu)||[];
 const a=tokens(before),b=tokens(after);
 const matches=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)
  matches[i][j]=a[i]===b[j]?1+matches[i+1][j+1]:Math.max(matches[i+1][j],matches[i][j+1]);
 const keptA=new Set(),keptB=new Set();
 for(let i=0,j=0;i<a.length&&j<b.length;){
  if(a[i]===b[j]){keptA.add(i++);keptB.add(j++)}
  else if(matches[i+1][j]>=matches[i][j+1])i++;else j++;
 }
 function paint(el,words,kept){el.replaceChildren(...words.map((word,i)=>{
  if(kept.has(i)||!word.trim())return word;
  const mark=document.createElement('mark');mark.textContent=word;return mark;
 }))}
 if(keptA.size!==a.length||keptB.size!==b.length){paint(before,a,keptA);paint(after,b,keptB)}
}
function previewSmith(i){
 const card=MD?.smith?.[i];if(!card||MD.index===i)return;
 MD.index=i;
 showComparison(card,'Current');
 for(const btn of $('.smith-list').children)btn.setAttribute('aria-pressed',String(Number(btn.dataset.v)===i));
 $('[data-a="smithconfirm"]').textContent='Upgrade '+name(card);
}
function showComparison(card,label){
 const pair=$('.smith-pair');
 const face=(label,c)=>`<figure><figcaption>${label}</figcaption>${cardV(c,'tabindex="-1" aria-disabled="true"')}</figure>`;
 pair.innerHTML=face(label,card)+(canSmith(card)?face('Upgraded',{...card,up:1}):'');
 for(const selector of ['.cost','.ds>span']){
  const [before,after]=pair.querySelectorAll(selector);
  if(before&&after){
   markSmithChanges(before,after);
   if(selector==='.ds>span')for(const face of [before,after]){
    if(!face.querySelector('[data-keyword]'))face.innerHTML=keywordText(face.innerHTML);
   }
  }
 }
}
const rewardTerms=[
 ['Strength','str'],['Dexterity','dex'],['Anointed','anoint'],['Bloodlust','blust'],
 ['Resolve','resolve'],['Soulbound','soul'],['Vulnerable','vuln'],['Weak','weak'],['Poison','poison']
].map(([term,key])=>[term,STN[key][2].split(': ').pop()]).concat([
 ['Retain','Keep the chosen card in your hand when this turn ends.'],
 ['Discard','Move a card out of your hand. Ordinary cards go to the discard pile and can return on a reshuffle. Divine cards follow their Sanctum rules.'],
 ['Colorless','This card can appear for any class.'],
 ['Malleable','This card can Sanctify into a permanent form tied to your oath.'],
 ['Dormant','Its god’s oath is inactive. The card normally waits in that god’s Sanctum.'],
 ['Block','Absorbs incoming attack damage. Normally clears at the start of your next turn.'],
 ['Equipment','Cards marked Equipment gain the Temper bonus specified in their rules.'],
 ['Temper','Battle-only upgrades to Equipment cards. Maximum 6, or 8 with Deep Crucible.'],
 ['Brittle','Take 1 extra damage per attack hit for each stack. Gaining Block removes Brittle first, one for one. Maximum 12.'],
 ['Salvage','Bellfounder Salvage spends Block; the shortfall becomes Brittle. The neutral Salvage card is a separate effect.'],
 ['Resonance','The next Attack from any player consumes all stacks for 2 extra damage each before modifiers. Maximum 6.'],
 ['Exhaust','Moves a card to the Exhaust pile for this combat. It stays in your deck for later fights.','Exhaust(?:ed)?'],
 ['Draw','Move cards into your hand. An empty draw pile reshuffles from Discard. Your hand holds up to 10.'],
 ['Divine Draw','Draw a random eligible card from a Sanctum. Each card can be drawn this way once per turn.'],
 ['Energy','Pay this resource to play a card. Its cost appears in the upper corner.'],
 ['Sanctify','While sworn, playing this card permanently transforms it into a card of your god and places it in their Sanctum. Your ordinary deck must keep at least 8 cards.'],
 ['Unsworn','You have no active oath.'],
 ['Sworn','This card normally returns to its god’s Sanctum after play or discard.'],
 ['Sanctum','A god’s separate card pile. Divine Draw and Recall can move eligible cards from it into your hand.'],
 ['Dormant Sanctum','A god’s card pile while their oath is inactive.'],
 ['Reliquary','Orun’s Sanctum, a separate pile for his cards.'],
 ['Offer','Exhaust a chosen card from an active Sanctum.'],
 ['Recall','Choose an eligible card from an active Sanctum and put it in your hand.'],
 ['Restore','Return an eligible Exhausted divine card to its god’s Sanctum.'],
 ['Divine damage','Ignores Strength, Weak and Vulnerable. Enemy Block still absorbs it.'],
 ['Lethal','This attack reduces its target to zero HP.'],
 ['Once per combat','Each copy can use this effect once in a fight.'],
 ['Sacrifice','Spend HP directly, bypassing Block. A sacrifice leaves at least 1 HP.','sacrific(?:e|ed)'],
 ['Status','A card type for combat conditions such as Burden. It occupies a slot when drawn.'],
 ['Curse','A harmful card in your deck, such as Doubt.'],
 ['Unplayable','This card cannot be played from your hand.'],
 ['Debuff','A harmful status such as Weak, Vulnerable or Poison.']
]);
const cardKeywords=[...rewardTerms].sort((a,b)=>b[0].length-a[0].length);
const keywordPattern=new RegExp('\\b(?:'+cardKeywords.map(([term,,pattern])=>'('+ (pattern||term)+')').join('|')+')\\b','gi');
const keywordGroups={
 status:['Weak','Vulnerable','Debuff'],poison:['Poison'],guard:['Block','Resolve','Dexterity'],
 attack:['Strength','Bloodlust','Lethal','Sacrifice'],divine:['Divine Draw','Divine damage','Unsworn','Sworn','Dormant Sanctum','Reliquary','Sanctify','Anointed','Soulbound','Restore','Recall','Offer']
};
function scanKeywords(html,format){
 // Preserve inline markup used for modified damage and upgrade highlights.
 return html.split(/(<[^>]+>)/g).map(part=>part.startsWith('<')?part:part.replace(keywordPattern,(word,...args)=>{
  const index=args.slice(0,cardKeywords.length).findIndex(value=>value!==undefined);
  return format(word,index);
 })).join('');
}
const keywordPile={Draw:'draw',Discard:'disc',Exhaust:'exh',Sanctum:'sanctums','Dormant Sanctum':'sanctums',Reliquary:'sanctums','Divine Draw':'sanctums'};
function keywordText(html){
 return scanKeywords(html,(word,index)=>{
  const group=Object.keys(keywordGroups).find(key=>keywordGroups[key].includes(cardKeywords[index][0]))||'action';
  const pile=keywordPile[cardKeywords[index][0]];
  return `<span class="card-keyword kw-${group}" data-keyword="${index}">${pile?pileIcon(pile,14):''}${word}</span>`;
 });
}
function rewardDefinitions(rules){
 const indices=new Set();
 scanKeywords(rules,(word,index)=>{indices.add(index);return word});
 return [...indices].map(index=>{const [term,meaning]=cardKeywords[index];return `<dt>${term}</dt><dd>${meaning}</dd>`}).join('');
}
let keywordAnchor=null,keywordPinned=false;
function hideKeyword(){
 if(keywordAnchor)keywordAnchor.removeAttribute('aria-describedby');
 keywordAnchor=null;keywordPinned=false;$('#card-keyword-tip')?.remove();
}
const inspectable='[data-keyword],[data-relic]';
function explainItem(anchor,pin=false){
 const relic=RELICS[anchor.dataset.relic];
 const words=anchor.matches('[data-keyword]')?[anchor]:[...anchor.querySelectorAll('[data-keyword]')];
 const indices=new Set(words.map(word=>Number(word.dataset.keyword)));
 const entries=relic?[[relic.n,relic.d]]:[...indices].map(i=>cardKeywords[i]);
 hideKeyword();if(!entries.length)return;
 keywordAnchor=anchor;keywordPinned=pin;
 const tip=document.createElement('div');tip.id='card-keyword-tip';tip.setAttribute('role','tooltip');
 for(const [term,meaning] of entries){
  const line=document.createElement('div'),label=document.createElement('strong');
  label.textContent=term;line.append(label,' · '+meaning);tip.append(line);
 }
 document.body.append(tip);anchor.setAttribute('aria-describedby',tip.id);
 const r=anchor.getBoundingClientRect(),box=tip.getBoundingClientRect();
 tip.style.left=Math.max(8,Math.min(innerWidth-box.width-8,r.left))+'px';
 tip.style.top=Math.max(8,Math.min(innerHeight-box.height-8,r.top>=box.height+12?r.top-box.height-6:r.bottom+6))+'px';
}
document.addEventListener('pointerover',e=>{
 const item=e.target.closest(inspectable);
 if(e.pointerType==='mouse'&&item&&item!==keywordAnchor&&!keywordPinned&&!e.buttons)explainItem(item);
});
document.addEventListener('pointerout',e=>{
 if(!keywordPinned&&keywordAnchor?.contains(e.target)&&!keywordAnchor.contains(e.relatedTarget))hideKeyword();
});
document.addEventListener('focusin',e=>{
 const item=e.target.closest('.card,[data-relic]');
 if(item?.matches(':focus-visible'))explainItem(item);
});
document.addEventListener('focusout',e=>{if(keywordAnchor===e.target)hideKeyword()});
// Keep inspection gestures isolated even when a release lands on the parent card.
let inspectPress=null;
document.addEventListener('pointerdown',e=>{
 const item=e.target.closest(inspectable);
 if(keywordPinned&&e.target.closest('.hand .art'))hideKeyword();
 inspectPress=(item||keywordPinned)?{id:e.pointerId,item}:null;
 if(inspectPress)e.stopImmediatePropagation();
},true);
document.addEventListener('pointercancel',e=>{
 if(inspectPress?.id===e.pointerId)inspectPress=null;
},true);
document.addEventListener('click',e=>{
 const press=inspectPress;
 inspectPress=null;
 const item=e.target.closest(inspectable);
 if(!item&&!keywordPinned&&!(press&&e.detail>0))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(press&&e.detail>0&&press.item!==item){hideKeyword();return}
 if(item&&!(keywordPinned&&keywordAnchor===item))explainItem(item,true);
 else hideKeyword();
},true);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&keywordAnchor){hideKeyword();e.preventDefault();e.stopImmediatePropagation();return}
 if(keywordPinned&&screen==='combat'&&!MD&&/^[1-9e]$/i.test(e.key)){e.preventDefault();e.stopImmediatePropagation()}
},true);
addEventListener('resize',hideKeyword);
document.addEventListener('scroll',hideKeyword,true);
function inspectReward(v){
 const index=Number(v),offer=RW;
 if(screen!=='reward'||MD||!offer||offer.taken||!Number.isInteger(index)||!offer.cards[index])return;
 const id=offer.cards[index],card={id,up:0},k=KD(card),rules=k.d(card.up,card);
 const source=$('[data-a="inspectreward"][data-v="'+index+'"]');
 MD={reward:{offer,index,id},onClose:()=>{$('#app').inert=false;source?.focus()}};
 const defs=rewardDefinitions(rules);
 $('#modal').innerHTML=`<div class="modal reward-inspect" role="dialog" aria-modal="true" aria-labelledby="reward-title"><div class="reward-sheet">
 <div class="mhead"><h2 id="reward-title">${k.n}</h2><button class="btn" data-a="mclose">Back to rewards</button></div>
 <div class="reward-detail"><div aria-hidden="true">${cardV(card,'disabled')}</div>
 <div><p class="reward-rules">${keywordText(rules)}</p>${defs?`<dl>${defs}</dl>`:''}</div></div>
 <button class="btn pri" data-a="rcard">Take ${k.n}</button></div></div>`;
 $('#app').inert=true;$('#modal [data-a="mclose"]').focus();
}
function inspectWare(v){
 const item=SH?.cards[v];if(screen!=='shop'||MD||!item||item.sold)return;
 const card={id:item.id,up:0},left=G.gold-item.p;
 MD={ware:item,onClose:()=>$('[data-a="inspectware"][data-v="'+v+'"]')?.focus()};
 $('#modal').innerHTML=`<div class="modal smith-dialog" role="dialog" aria-modal="true" aria-label="Inspect ${name(card)}">
 <div class="mhead"><h2>${name(card)}</h2><button class="btn" data-a="mclose">Close</button></div>
 <div class="smith-pair"></div><p>${copiesOwned(item.id)} in deck${K[item.id].m?' · Malleable · can Sanctify':''}</p>
 <button class="btn pri" data-a="buy" ${left<0?'disabled':''}>${left<0?'Need '+(-left)+' more gold':'Buy for '+item.p+' gold · '+left+' left'}</button></div>`;
 showComparison(card,'For sale');$('#modal [data-a="mclose"]').focus();
}
function closeModal(){hideKeyword();const m=MD;MD=null;$('#modal').innerHTML='';if(m&&m.onClose)m.onClose();if(m&&m.ask)m.ask(null)}

/* ---------- input ---------- */
const A={
pile:inspectPile,
 bless:selectBlessing,blessresolve:resolveBlessing,
new:()=>{partyDraft=null;selectedHero='oath';newRun()},partymenu:()=>{screen='partymenu';render()},party:v=>openPartySetup(v),begin:()=>newRun(selectedHero),startdeck:inspectStartingDeck,hero:v=>{if(!HEROES[v])return;if(!partyDraft){selectedHero=v;return render()}if(v==='oath'){screen='oathpreview';render()}else chooseClimber(v)},pickback:()=>{screen='pick';render()},oathstart:()=>chooseClimber('oath'),title:()=>{partyDraft=null;screen='title';render()},oinfo:v=>toast(GODS[v].oath+' ('+GODS[v].full+'). Law: '+GODS[v].law+' Price: '+(halo(v)?'lifted.':GODS[v].price)),
cont:()=>resumeRun(false),contparty:()=>resumeRun(true),
deck:()=>openPick('Your deck ('+G.deck.length+' cards)',G.deck,null),
maplab:()=>setupLab(1,'aether'),labApply:()=>{const seed=$('#lab-seed');if(!seed.value||!seed.reportValidity())return;setupLab(seed.valueAsNumber,$('#lab-hero').value)},
previewNode,travel,
card:v=>tapCard(+v),foe:v=>tapFoe(+v),end:()=>endTurn(),
inspectreward:inspectReward,
rcard:()=>{
 const chosen=MD?.reward;
 if(screen!=='reward'||!chosen||chosen.offer!==RW||RW.taken||RW.cards[chosen.index]!==chosen.id)return;
 G.deck.push(mk(chosen.id));const audit=currentRewardAudit();if(audit){audit.chosenCard=chosen.id;audit.cardOutcome='picked'}RW.taken=true;closeModal();render();
 ($('[data-a="rrelic"]')||$('[data-a="rasc"]')||$('[data-a="map"]'))?.focus();
},
rrelic:()=>{if(!RW.relic)return;gainRelic(RW.relic);const audit=currentRewardAudit();if(audit){audit.claimedRelic=RW.relic;audit.relicOutcome='claimed'}toast('Gained '+RELICS[RW.relic].n);RW.relic=null;render()},
map:advanceRoom,
rewardreport:downloadRewardReport,
inspectware:inspectWare,
buy:()=>{
 const item=MD?.ware;
 if(screen!=='shop'||!item||item.sold||!SH.cards.includes(item)||G.gold<item.p)return;
 G.gold-=item.p;item.sold=1;G.deck.push(mk(item.id));closeModal();render();markPurchase('card-'+SH.cards.indexOf(item));
 ($('[data-a="inspectware"]')||$('[data-a="map"]'))?.focus();
},
buyrel:async key=>{
 if(screen!=='shop'||MD)return;
 const r=shopRelics(SH).find(item=>item.k===key);if(!r||r.sold)return;
 if(G.gold<r.p){await chooseP(RELICS[r.k].n,RELICS[r.k].d+' Need '+(r.p-G.gold)+' more gold.',['Close']);return}
 const choice=await chooseP(RELICS[r.k].n,RELICS[r.k].d,['Cancel','Buy for '+r.p+' gold']);
 if(choice!==1||screen!=='shop'||!shopRelics(SH).includes(r)||r.sold||G.gold<r.p)return;
 G.gold-=r.p;r.sold=1;gainRelic(r.k);render();markPurchase('relic-'+r.k);
},
remove:()=>{
 if(screen!=='shop'||MD||SH.removed)return;
 const shop=SH,p=merchantPrice(75);if(G.gold<p)return toast('Not enough gold.');
 openPick('Choose a card to remove',G.deck,async c=>{
  const choice=await chooseP('Remove '+name(c)+'?', 'Permanently remove this card from your deck.', ['Cancel','Remove for '+p+' gold']);
  if(choice!==1||screen!=='shop'||SH!==shop||SH.removed||G.gold<p||!G.deck.includes(c))return;
  G.gold-=p;SH.removed=1;G.deck.splice(G.deck.indexOf(c),1);toast(name(c)+' removed.');render();
 });
},
restpreview:v=>{if(screen!=='rest'||RS.done||!['heal','skip'].includes(v))return;RS.pending=v;render();$('.ember-controls .btn')?.focus()},
restback:()=>{const prior=RS.pending;delete RS.pending;render();$('[data-a="restpreview"][data-v="'+prior+'"]')?.focus()},
rheal:()=>{if(screen!=='rest'||RS.done||RS.pending!=='heal'||!restHealing())return;const b=G.hp;heal(restHealing());RS.done=1;RS.msg='You rest by the fire and recover '+(G.hp-b)+' HP.';render()},
rsmith:openSmith,
smithpreview:v=>previewSmith(Number(v)),
smithconfirm:()=>{
 const card=MD?.smith?.[MD.index];
 if(screen!=='rest'||RS.done||!card||!upgradable().includes(card))return;
 card.up=1;RS.done=1;RS.msg='You hammer '+name(card)+' into shape.';
 closeModal();render();$('.ember-press')?.classList.add('strike');$('[data-a="map"]')?.focus();
},
evo:v=>{if(EV.done)return;const o=EV.e.o[+v];if(o.ok&&!o.ok())return;const m=o.f();if(m!=null){EV.msg=m;EV.done=1}render()},
mpick:v=>{const c=MD.cards[+v],cb=MD.cb;MD.onClose=null;closeModal();if(cb)cb(c)},
mask:v=>{const r=MD&&MD.ask;MD=null;$('#modal').innerHTML='';if(r)r(+v)},
key:()=>{if(!C||C.busy||C.lock||C.keyUsed)return;C.keyUsed=1;if(!ddraw(1,1))toast('The Dormant Sanctums are empty.');render()},
rasc:()=>{if(!RW.asc||RW.ascDone||(RW.taken&&!RW.asc.free))return;const f=RW.asc.from;openPick((f==1?'Ascend':'Exalt')+` a card (T${f} to T${f+1})`,ascList(f),c=>{ascend(c);RW.ascDone=1;const audit=currentRewardAudit();if(audit){audit.ascendedCard=c.id;audit.cardOutcome='ascended'}if(!RW.asc.free)RW.taken=true;render()})},
swear:v=>{if(SR.done||!GODS[v])return;const cur=G.oaths,mx=has('twin')?2:1,no=cur.length>=mx?(mx==2?[cur[1],v]:[v]):[...cur,v];if(ordinaryCount(no,G.deck)<8)return;
 const drop=cur.filter(x=>!no.includes(x)),back=G.deck.some(c=>c.tier&&c.g==v);G.oaths=no;SR.done=1;
 SR.msg=`You swear the Oath of ${GODS[v].oath} to ${GODS[v].full}. ${GODS[v].law}${drop.length?' The cards of '+drop.map(x=>GODS[x].n).join(' and ')+' fall Dormant.':''}${back?' Your old '+GODS[v].sanc+' wakes at the tiers you left it.':''}`;
 if(drop.length&&has('inherit')){const el=G.deck.filter(c=>c.tier&&FK[c.id]&&drop.includes(c.g));if(el.length)openPick('Divine Inheritance: carry one card to '+GODS[v].n,el,c=>{c.g=v;SR.msg+=' '+name(c)+' crosses over to '+GODS[v].n+'.';render()},'Skip')}
 render()},
renounce:()=>{if(SR.done||ordinaryCount([],G.deck)<8)return;const was=G.oaths.map(g=>GODS[g].n).join(' and ');G.oaths=[];SR.done=1;SR.msg=`You lay down your oath to ${was}. Your divine cards fall Dormant, waiting.`;render()},
sasc:v=>{if(SR.done)return;const f=+v;openPick((f==1?'Ascend':'Exalt')+` a card (T${f} to T${f+1})`,ascList(f),c=>{ascend(c);SR.done=1;SR.msg=name(c)+' rises to '+TIERN[c.tier]+'.';render()})},
mclose:closeModal};
document.addEventListener('click',e=>{if(e.detail>0&&performance.now()-ignoreClick<350)return;const b=e.target.closest('[data-a]');if(!b&&C&&C.sel>=0&&screen=='combat'&&e.target.closest('.stage')){C.sel=-1;return render()}if(!b||b.disabled)return;const f=A[b.dataset.a];if(f)f(b.dataset.v)});
document.addEventListener('keydown',e=>{if(!MD&&e.target.matches?.('.node.can')&&['Enter',' '].includes(e.key)){e.preventDefault();return previewNode(e.target.dataset.v)}if(MD?.pile&&e.key==='Tab'){e.preventDefault();return $('#modal [data-a="mclose"]').focus()}if(MD&&e.key=='Escape')return closeModal();if(screen!='combat'||!C||MD)return;
 if(e.key>='1'&&e.key<='9')tapCard(+e.key-1,true);else if(e.key=='e'||e.key=='E')endTurn();else if(e.key=='Escape'&&C.sel>=0){C.sel=-1;render()}});
/* ---------- hero rig: painted art on a deforming WebGL mesh ---------- */
const RIG={cv:null,gl:null,img:{},wt:{},tex:{},buf:{},pose:'idle',until:0,whip:0,flash:0,loop:false,fail:false,last:0,oath:null,surge:0,gi:0,gc:[1,1,1]};
const PSET={bellfounder:{idle:'assets/characters/bellfounder/portrait.png'},aether:{idle:'assets/hero_idle.webp',attack:'assets/hero_attack.webp',cast:'assets/hero_cast2.webp',power:'assets/hero_cast.webp',hurt:'assets/hero_hurt.webp'},
oath:{idle:'assets/oath/idle.webp',attack:'assets/oath/attack.webp',cast:'assets/oath/cast.webp',power:'assets/oath/power.webp',hurt:'assets/oath/hurt.webp'}};
/* per pose: h = height relative to idle, ax = horizontal anchor (body centre), b = blade line in texture uv (hilt end, tip) */
const PMETA={oath:{T:1.5,idle:{h:1,ax:.51,b:[.42,.537,.997,.643]},attack:{h:.735,ax:.51,b:[.6,.329,1,.369]},hurt:{h:.93,ax:.5,b:[.274,.59,.75,.849]},cast:{h:1.4,ax:.61,b:[.762,.263,.762,.003]},power:{h:.61,ax:.58,b:[.743,.395,.74,.997]}}};
const HK=()=>(G&&G.hero)||'aether',RK=k=>HK()+':'+k;
const BF_UI={actor:null,svg:null,seat:null};
function bfUnmount(){if(BF_UI.actor)BF_UI.actor.destroy();BF_UI.actor=null;BF_UI.svg=null;BF_UI.seat=null;}
function bfMount(spr){if(typeof BellfounderRig==='undefined')return;if(!BF_UI.actor||BF_UI.seat!==activeSeat()){bfUnmount();BF_UI.svg=document.createElementNS('http://www.w3.org/2000/svg','svg');BF_UI.svg.setAttribute('class','bellfounder-rig');BF_UI.svg.setAttribute('aria-label','The Bellfounder');BF_UI.actor=BellfounderRig.mount(BF_UI.svg,{reducedMotion:RM});BF_UI.seat=activeSeat();BF_UI.actor.play('idle');const cue=C?.bfCue;if(cue){const clip=BellfounderData.clips[cue.state];if(clip?.terminal)BF_UI.actor.sample('death',1);else if(clip&&performance.now()-cue.at<clip.duration)BF_UI.actor.play(cue.state);}}spr.appendChild(BF_UI.svg);}
const PIMG=new Proxy({},{get:(_,k)=>PSET[HK()][k]});
const GX=20,GY=30;
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
function rigWeights(im,k,h){if(h=='oath')return oathWeights(im,k);const c=document.createElement('canvas'),W=c.width=Math.round(im.width/2),H=c.height=Math.round(im.height/2),x=c.getContext('2d');x.drawImage(im,0,0,W,H);const d=x.getImageData(0,0,W,H).data;
 let w=new Float32Array(GX*GY*2);
 for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const u=i/(GX-1),v=j/(GY-1);let cape=0,hair=0,n=0;
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const px=Math.min(W-1,Math.max(0,Math.round(u*(W-1)+a*W/GX/4))),py=Math.min(H-1,Math.max(0,Math.round(v*(H-1)+b*H/GY/4))),o=(py*W+px)*4;if(d[o+3]<100)continue;const r=d[o],g=d[o+1],bl=d[o+2];n++;
   if(r>55&&r>g*1.5&&r>bl*1.1)cape++;const mx=Math.max(r,g,bl),mn=Math.min(r,g,bl);if(mn>140&&mx-mn<40)hair++}
  const hm=k=='idle'?(v<.2||(u>.56&&u<.86&&v<.34)):v<.22;
  w[(j*GX+i)*2]=n?cape/n*sm(.2,.6,v)*(1-sm(.8,.95,v)):0;w[(j*GX+i)*2+1]=n&&hm?Math.min(1,hair/n*1.6):0}
 for(let p=0;p<2;p++){const o=new Float32Array(w.length);for(let j=0;j<GY;j++)for(let i=0;i<GX;i++)for(let ch=0;ch<2;ch++){let s=0,c=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=GX||jj>=GY)continue;s+=w[(jj*GX+ii)*2+ch];c++}o[(j*GX+i)*2+ch]=s/c}w=o}
 return w}
function oathWeights(im,k){const c=document.createElement('canvas'),W=c.width=Math.round(im.width/2),H=c.height=Math.round(im.height/2),x=c.getContext('2d');x.drawImage(im,0,0,W,H);const d=x.getImageData(0,0,W,H).data,M=PMETA.oath[k],hv={idle:.17,attack:.17,hurt:.2,cast:.33,power:.2}[k]||.18;
 let w=new Float32Array(GX*GY*2);
 for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const u=i/(GX-1),v=j/(GY-1);let cape=0,hair=0,n=0;
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const px=Math.min(W-1,Math.max(0,Math.round(u*(W-1)+a*W/GX/4))),py=Math.min(H-1,Math.max(0,Math.round(v*(H-1)+b*H/GY/4))),o=(py*W+px)*4;if(d[o+3]<100)continue;const r=d[o],g=d[o+1],bl=d[o+2];n++;
   if(r>140&&g>115&&r-bl>22&&r-bl<95&&r>=g)cape++;if(r>45&&r<150&&r>g*1.12&&g>bl*1.05&&r-bl>25)hair++}
  const out=sm(.06,.3,Math.abs(u-M.ax));
  w[(j*GX+i)*2]=n?cape/n*sm(.18,.55,v)*(.35+.65*out):0;w[(j*GX+i)*2+1]=n&&v<hv?Math.min(1,hair/n*1.4):0}
 for(let p=0;p<2;p++){const o=new Float32Array(w.length);for(let j=0;j<GY;j++)for(let i=0;i<GX;i++)for(let ch=0;ch<2;ch++){let s=0,c=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=GX||jj>=GY)continue;s+=w[(jj*GX+ii)*2+ch];c++}o[(j*GX+i)*2+ch]=s/c}w=o}
 return w}
function rigLoad(){for(const h of Object.keys(PSET).filter(h=>h!=='bellfounder'))for(const k in PSET[h]){const key=h+':'+k,im=new Image();im.onload=()=>{RIG.img[key]=im;try{RIG.wt[key]=rigWeights(im,k,h)}catch(e){RIG.wt[key]=new Float32Array(GX*GY*2)}};im.crossOrigin='anonymous';im.src=PSET[h][k]}}
const VS=`attribute vec2 a_uv;attribute vec2 a_w;uniform float u_t,u_whip,u_ax;uniform vec2 u_sc,u_off;varying vec2 v_uv;
void main(){vec2 p=a_uv;float t=u_t;float b=.5+.5*sin(t*2.1);float up=clamp((.56-p.y)/.56,0.,1.);
p.y-=up*.013*b;p.x+=up*up*.006*sin(t*1.05);
float amp=.016+u_whip*.05;p.x+=a_w.x*amp*sin(t*1.7+p.y*5.+p.x*2.);p.y+=a_w.x*amp*.35*cos(t*1.9+p.x*4.);
p.x+=a_w.y*(.007+u_whip*.02)*sin(t*2.6+p.y*9.);p.y+=a_w.y*.004*cos(t*2.3+p.x*7.);
gl_Position=vec4(vec2(p.x-u_ax,1.-p.y)*u_sc+u_off,0.,1.);v_uv=a_uv;}`;
const FS=`precision mediump float;varying vec2 v_uv;uniform sampler2D u_tex;uniform float u_tf,u_flash,u_pur,u_gi,u_asp;uniform vec2 u_b0,u_b1;uniform vec3 u_gc;
void main(){vec4 c=texture2D(u_tex,v_uv);float pur=u_pur*smoothstep(.06,.3,c.b-max(c.g,c.r*.85));c.rgb*=1.+pur*(.22+.22*sin(u_tf*4.));
if(u_gi>.001){vec2 a=vec2(u_b0.x*u_asp,u_b0.y),ab=vec2(u_b1.x*u_asp,u_b1.y)-a,q=vec2(v_uv.x*u_asp,v_uv.y);float t=clamp(dot(q-a,ab)/dot(ab,ab),0.,1.);float d=length(q-a-ab*t);
 float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float steel=smoothstep(.3,.55,mx)*(1.-smoothstep(.1,.24,mx-mn*1.0));
 float core=steel*(1.-smoothstep(.007,.016,d));float sh=.75+.25*sin(u_tf*5.-t*12.);
 c.rgb=mix(c.rgb,(u_gc*.75+vec3(.45))*c.a,core*min(1.,u_gi)*sh);
 c.rgb+=u_gc*(exp(-d/.018)*.75+exp(-d/.05)*.25)*u_gi*sh*smoothstep(0.,.08,t)*.85;}
c.rgb+=u_flash*c.a*.9;gl_FragColor=c;}`;
function rigInit(){const cv=document.createElement('canvas');cv.className='rig';RIG.cv=cv;let gl=null;try{gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true})}catch(e){}
 if(!gl){RIG.fail=true;return}
 const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
 try{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw gl.getProgramInfoLog(p);gl.useProgram(p);RIG.p=p}catch(e){RIG.fail=true;return}
 const uv=new Float32Array(GX*GY*2);for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){uv[(j*GX+i)*2]=i/(GX-1);uv[(j*GX+i)*2+1]=j/(GY-1)}
 const idx=[];for(let j=0;j<GY-1;j++)for(let i=0;i<GX-1;i++){const a=j*GX+i;idx.push(a,a+1,a+GX,a+1,a+GX+1,a+GX)}
 RIG.uvb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,RIG.uvb);gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW);
 RIG.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,RIG.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);RIG.n=idx.length;
 RIG.L={uv:gl.getAttribLocation(RIG.p,'a_uv'),w:gl.getAttribLocation(RIG.p,'a_w'),t:gl.getUniformLocation(RIG.p,'u_t'),tf:gl.getUniformLocation(RIG.p,'u_tf'),whip:gl.getUniformLocation(RIG.p,'u_whip'),ax:gl.getUniformLocation(RIG.p,'u_ax'),pur:gl.getUniformLocation(RIG.p,'u_pur'),gi:gl.getUniformLocation(RIG.p,'u_gi'),asp:gl.getUniformLocation(RIG.p,'u_asp'),b0:gl.getUniformLocation(RIG.p,'u_b0'),b1:gl.getUniformLocation(RIG.p,'u_b1'),gc:gl.getUniformLocation(RIG.p,'u_gc'),sc:gl.getUniformLocation(RIG.p,'u_sc'),off:gl.getUniformLocation(RIG.p,'u_off'),fl:gl.getUniformLocation(RIG.p,'u_flash')};
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);RIG.gl=gl;
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();RIG.fail=true})}
function rigTex(k,h){const gl=RIG.gl,im=RIG.img[k],t=RIG.tex[k];if(t&&t.h==h)return t.t;if(t)gl.deleteTexture(t.t);
 const c=document.createElement('canvas');c.height=Math.min(im.height,h);c.width=Math.round(im.width*c.height/im.height);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);
 const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
 [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR));[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE));
 RIG.tex[k]={t:tx,h};return tx}
function rigPose(k,ms){if(G?.hero==='bellfounder'){const state=({hurt:'hit',cast:'temper',power:'temper'})[k]||k;if(C)C.bfCue={state,at:performance.now()};if(BF_UI.actor&&BF_UI.seat===activeSeat())BF_UI.actor.play(state);return;}if(!RIG.img[RK(k)])return;RIG.pose=k;RIG.until=performance.now()+ms;RIG.whip=1}
const VFX={
slash:{w:1.25,kf:[{transform:'scale(.45) rotate(-35deg)',opacity:0},{transform:'scale(1) rotate(0)',opacity:1,offset:.28},{transform:'scale(1.2) rotate(12deg)',opacity:0}],d:440},
slashL:{src:'slash',w:1.05,dx:-.1,kf:[{transform:'scale(-.45,.45) rotate(35deg)',opacity:0},{transform:'scale(-1,1)',opacity:1,offset:.28},{transform:'scale(-1.2,1.2) rotate(-12deg)',opacity:0}],d:420},
ripple:{w:1.7,dy:.42,kf:[{transform:'scale(.3)',opacity:0},{transform:'scale(1)',opacity:1,offset:.35},{transform:'scale(1.35)',opacity:0}],d:760},
ring:{w:1.2,kf:[{transform:'scale(.5) rotate(0)',opacity:0},{transform:'scale(1) rotate(90deg)',opacity:.9,offset:.4},{transform:'scale(1.1) rotate(160deg)',opacity:0}],d:800},
rune:{w:1.9,dy:.43,kf:[{transform:'scale(.6)',opacity:0},{transform:'scale(1)',opacity:1,offset:.3},{transform:'scale(1.05)',opacity:0}],d:1200},
pillar:{w:.6,dy:-.05,kf:[{transform:'translateY(40%) scaleY(.4)',opacity:0},{transform:'translateY(0) scaleY(1)',opacity:1,offset:.35},{transform:'translateY(-10%) scaleY(1.15)',opacity:0}],d:950},
vortex:{w:1.15,kf:[{transform:'scale(.3) rotate(0)',opacity:0},{transform:'scale(1) rotate(120deg)',opacity:1,offset:.4},{transform:'scale(.8) rotate(260deg)',opacity:0}],d:820},
poison:{src:'motes_green',w:1,kf:[{transform:'scale(.6)',opacity:0},{transform:'scale(1) translateY(-6%)',opacity:1,offset:.3},{transform:'scale(1.2) translateY(-18%)',opacity:0}],d:820},
shards:{w:1.5,kf:[{transform:'scale(.4)',opacity:1},{transform:'scale(1.7) rotate(25deg)',opacity:0}],d:950}};
function vfx(k,el){const v=VFX[k];if(!v||!el||RM)return;const r=el.getBoundingClientRect(),i=document.createElement('img');i.src=`assets/fx/${v.src||k}.webp`;i.className='vfx';const W=r.width*v.w;i.style.width=W+'px';i.style.left=(r.left+r.width/2+(v.dx||0)*r.width)+'px';i.style.top=(r.top+r.height/2+(v.dy||0)*r.height)+'px';document.body.appendChild(i);i.animate(v.kf,{duration:v.d,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'}).onfinish=()=>i.remove()}
function muzzle(){if(RM||!RIG.cv||!RIG.cv.isConnected||!RIG.img['aether:attack'])return;/* rects are visual px */const r=RIG.cv.getBoundingClientRect(),im=RIG.img['aether:attack'],fh=r.height*.96,fw=fh*im.width/im.height,x=r.left+r.width/2+(.9-.5)*fw,y=r.bottom-r.height*.0075-fh*(1-.17);
 for(let k=0;k<14;k++){const s=document.createElement('div');s.className='spark';s.style.background=k%3?'#c9a2ff':'#fff';s.style.boxShadow='0 0 10px #a46bff';s.style.left=x+'px';s.style.top=y+'px';document.body.appendChild(s);const a=(Math.random()-.5)*1.1,d=30+R(70);s.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(.2)`,opacity:0}],{duration:350+R(300),easing:'ease-out'}).onfinish=()=>s.remove()}}
function swingArc(){if(RM||!RIG.cv||!RIG.cv.isConnected)return;const r=RIG.cv.getBoundingClientRect(),O=G&&G.oaths&&G.oaths[0]?GODS[G.oaths[0]]:null,col=O?O.hex:'#f3e9d7',w=r.height*.55;
 const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','-50 -50 100 100');s.setAttribute('class','sarc');s.style.cssText=`left:${r.left+r.width*.66-w/2}px;top:${r.bottom-r.height*.42-w/2}px;width:${w}px;height:${w}px;filter:drop-shadow(0 0 ${O?8:4}px ${col})`;
 s.innerHTML=`<path d="M-38-30C8-50 50-14 36 34C40-6 14-30-38-30Z" fill="${col}"/><path d="M-30-30C6-44 42-14 32 26C34-2 10-25-30-30Z" fill="#fff" opacity=".75"/>`;document.body.appendChild(s);
 s.animate([{transform:'rotate(-55deg) scale(.6)',opacity:0},{transform:'rotate(-5deg) scale(1)',opacity:1,offset:.3},{transform:'rotate(25deg) scale(1.1)',opacity:0}],{duration:380,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'}).onfinish=()=>s.remove()}
function rigMount(spr){if(G?.hero==='bellfounder'){bfMount(spr);return;}bfUnmount();if(!RIG.cv&&!RIG.fail)rigInit();if(RIG.fail||!RIG.cv){if(!spr.querySelector('.rigimg'))spr.insertAdjacentHTML('beforeend',`<img class="rigimg" src="${PIMG.idle}" alt="">`);return}
 RIG.cv.classList.toggle('tall',HK()=='oath');spr.appendChild(RIG.cv);if(!RIG.loop){RIG.loop=true;RIG.last=performance.now();requestAnimationFrame(rigTick)}}
function rigTick(now){const cv=RIG.cv,gl=RIG.gl;if(screen!='combat'||!cv.isConnected||RIG.fail){RIG.loop=false;return}requestAnimationFrame(rigTick);
 const stg=$('.stage');if(stg&&!RM){const t=now/1000;stg.style.perspectiveOrigin=`${(50+Math.sin(t*.16)*2.5).toFixed(2)}% ${(45+Math.sin(t*.11)*1).toFixed(2)}%`}
 const dt=Math.min(.05,(now-RIG.last)/1000);RIG.last=now;RIG.whip*=Math.pow(.12,dt);RIG.flash*=Math.pow(.004,dt);
 const dpr=Math.min(3,devicePixelRatio||1),cr=cv.getBoundingClientRect(),W=Math.round(cr.width*dpr),H=Math.round(cr.height*dpr);if(!W||!H)return;if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}
 if(now>RIG.until)RIG.pose='idle';let pk=RIG.pose,k=RK(pk);if(!RIG.img[k]||!RIG.wt[k]){pk='idle';k=RK(pk)}if(!RIG.img[k]||!RIG.wt[k])return;
 const MM=PMETA[HK()],M=(MM&&MM[pk])||{h:1,ax:.5},TT=(MM&&MM.T)||1;
 if(!RIG.buf[k]){RIG.buf[k]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,RIG.buf[k]);gl.bufferData(gl.ARRAY_BUFFER,RIG.wt[k],gl.STATIC_DRAW)}
 const im=RIG.img[k],fh=1.92*M.h/TT,fw=fh*(im.width/im.height)*(H/W);
 gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rigTex(k,Math.ceil(H*.98*M.h/TT)));
 gl.bindBuffer(gl.ARRAY_BUFFER,RIG.uvb);gl.enableVertexAttribArray(RIG.L.uv);gl.vertexAttribPointer(RIG.L.uv,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,RIG.buf[k]);gl.enableVertexAttribArray(RIG.L.w);gl.vertexAttribPointer(RIG.L.w,2,gl.FLOAT,false,0,0);
 gl.uniform1f(RIG.L.t,RM?0:now/1000);gl.uniform1f(RIG.L.tf,RM?0:(now/1000)%62.83);gl.uniform1f(RIG.L.whip,RM?0:RIG.whip);gl.uniform1f(RIG.L.fl,RIG.flash);gl.uniform2f(RIG.L.sc,fw,fh);gl.uniform2f(RIG.L.off,0,-.985);gl.uniform1f(RIG.L.ax,M.ax);gl.uniform1f(RIG.L.pur,HK()=='aether'?1:0);
 RIG.surge*=Math.pow(.25,dt);const O=RIG.oath&&OATHS[RIG.oath],tgt=O&&M.b?.5+.12*Math.sin(now/420)+RIG.surge*1.1:0;RIG.gi+=(tgt-RIG.gi)*Math.min(1,dt*8);if(O)RIG.gc=O.col;
 gl.uniform1f(RIG.L.gi,RM?Math.min(RIG.gi,.6):RIG.gi);gl.uniform1f(RIG.L.asp,im.width/im.height);const B=M.b||[0,0,0,1];gl.uniform2f(RIG.L.b0,B[0],B[1]);gl.uniform2f(RIG.L.b1,B[2],B[3]);gl.uniform3f(RIG.L.gc,RIG.gc[0],RIG.gc[1],RIG.gc[2]);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,RIG.ib);gl.drawElements(gl.TRIANGLES,RIG.n,gl.UNSIGNED_SHORT,0)}
rigLoad();

/* ---------- damage preview ---------- */
const PV={key:''};
function simCard(c,ti){c=structuredClone(c);const orig=C,gh=G.hp,ql=Q.length,oldUid=uid;let res=null;SIM=true;try{C=structuredClone(orig);const e=ti==null?null:C.foes[ti];const k=KD(c);c._ch=(k.ch?k.ch(c.up,c):[]).map(chDef);runCard(c,e);res={loss:C.foes.map((f,i)=>Math.max(0,orig.foes[i].hp-f.hp)),blk:C.p.block-orig.p.block}}catch(err){}SIM=false;C=orig;G.hp=gh;uid=oldUid;Q.length=ql;return res}
function showDrawForecast(card){
 const output=$('.draw-forecast');if(output)output.textContent=card?drawForecast(card):'';
}
for(const event of ['pointerover','focusin','pointerdown']){
 document.addEventListener(event,e=>{
  const btn=e.target.closest('.hand [data-a="card"]');
  if(btn&&C&&!C.busy&&!C.lock&&!MD)showDrawForecast(C.hand[Number(btn.dataset.v)]);
 });
}
for(const event of ['pointerout','focusout']){
 document.addEventListener(event,e=>{
  const btn=e.target.closest('.hand [data-a="card"]');
  if(btn&&!btn.contains(e.relatedTarget)&&!drag)showDrawForecast(C?.hand[C.sel]);
 });
}
function clearPreview(){document.querySelectorAll('.pv,.pvn').forEach(x=>x.remove());document.querySelectorAll('.unit.lethal').forEach(x=>x.classList.remove('lethal'))}
function setPreview(ci,ti,cardEl){const key=ci<0?'':ci+':'+ti;if(key===PV.key)return;PV.key=key;clearPreview();const c=C&&C.hand[ci];
 PT=ti!=null&&ti!=='all'&&C?C.foes[ti]:null;
 const el=cardEl||$(`.hand .card[data-v="${ci}"]`);if(c&&el){showDrawForecast(c);const ds=el.querySelector('.ds');if(ds)ds.innerHTML='<span>'+keywordText(KD(c).d(bfUp(c),c))+'</span>'}
 if(!c||ti==null){PT=null;return}
 const r=simCard(c,ti==='all'?null:ti);PT=null;if(!r)return;
 r.loss.forEach((l,i)=>{const f=C.foes[i],u=$('#f'+i);if(!l||!u||f.hp<=0)return;const nh=f.hp-l,bar=u.querySelector('.bar'),hp=u.querySelector('.hpt');
  if(bar)bar.insertAdjacentHTML('beforeend',`<i class="pv" style="left:${nh/f.max*100}%;width:${l/f.max*100}%"></i>`);
  if(hp)hp.insertAdjacentHTML('beforeend',`<span class="pvn">${nh<=0?'Lethal':'-'+l}</span>`);if(nh<=0)u.classList.add('lethal')});
 if(r.blk>0){const hp=$('#hero .hpt');if(hp)hp.insertAdjacentHTML('beforeend',`<span class="pvn b">+${r.blk}</span>`)}}

/* ---------- targeting arrow ---------- */
let AP={x:0,y:0,moved:false},aimOn=false,drag=null,ignoreClick=-Infinity;
const liveFoe='.unit[data-a=foe]:not(.dead):not(.dying)';
function aimTick(){const svg=$('#aim'),on=screen=='combat'&&C&&C.sel>=0&&!C.busy&&!C.lock;
 if(!on){svg.style.display='none';document.querySelectorAll('.unit.aimed').forEach(u=>u.classList.remove('aimed'));if(PV.key&&!(drag&&drag.g))setPreview(-1);aimOn=false;return}
 const card=$('.hand .card.sel');if(!card){svg.style.display='none';return requestAnimationFrame(aimTick)}
 svg.style.display='block';const cr=card.getBoundingClientRect(),sx=cr.left+cr.width/2,sy=cr.top+10;
 let over=null;if(AP.moved){const el=document.elementFromPoint(AP.x,AP.y);over=el&&el.closest(liveFoe)}else over=$(liveFoe);
 document.querySelectorAll('.unit.aimed').forEach(u=>{if(u!==over)u.classList.remove('aimed')});if(over)over.classList.add('aimed');
 setPreview(C.sel,over?+over.dataset.v:null);
 let ex=AP.x,ey=AP.y;if(over){const r=over.querySelector('.spr').getBoundingClientRect();ex=r.left+r.width/2;ey=r.top+r.height*.45}
 const qx=sx+(ex-sx)*.1,qy=Math.min(sy,ey)-Math.max(70,Math.abs(ex-sx)*.4);
 const P=$('#aimP');P.setAttribute('d',`M${sx} ${sy}Q${qx} ${qy} ${ex} ${ey}`);const L=P.getTotalLength(),gap=24*Z,ph=RM?0:(performance.now()/24)%gap;let h='';
 for(let d=ph;d<L-30;d+=gap){const p=P.getPointAtLength(d),q=P.getPointAtLength(Math.min(L,d+1)),a=Math.atan2(q.y-p.y,q.x-p.x)*57.2958,sc=(.55+.55*d/L)*Z;h+=`<path d="M-5-6L3 0L-5 6" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${sc.toFixed(2)})"/>`}
 if(L>4){const p=P.getPointAtLength(L),q=P.getPointAtLength(L-3),a=Math.atan2(p.y-q.y,p.x-q.x)*57.2958;h+=`<path class="head" d="M-15-13L7 0L-15 13L-9 0Z" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${(over?1.2:1)*Z})"/>`}
 svg.style.color=over?'var(--gold)':'var(--ember)';$('#aimG').innerHTML=h;requestAnimationFrame(aimTick)}
document.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;ignoreClick=-Infinity;AP.x=e.clientX;AP.y=e.clientY;const b=e.target.closest('.hand .card[data-a=card]');if(!b||!C||C.busy||C.lock)return;const i=+b.dataset.v,c=C.hand[i];if(!c||!playable(c))return;const tg=!!KD(c).tg;
 const artPress=tg&&C.sel!==i&&!!e.target.closest('.art');
 drag={i,id:e.pointerId,x:e.clientX,y:e.clientY,active:false,tg,artPress,el:b,lx:e.clientX,tilt:0};
 if(artPress){C.sel=i;AP.moved=false;render()}});
function dragMove(){const d=drag;if(!d||!d.g)return;const vx=AP.x-d.lx;d.lx=AP.x;d.tilt=Math.max(-14,Math.min(14,d.tilt*.8+vx*.9));d.g.style.left=(AP.x-d.ox)/Z+'px';d.g.style.top=(AP.y-d.oy)/Z+'px';d.g.style.transform=`scale(1.08) rotate(${d.tilt.toFixed(1)}deg)`;
 const h=$('.hand'),ready=!!h&&AP.y<h.getBoundingClientRect().top+16;d.ready=ready;d.g.classList.toggle('ready',ready);setPreview(ready?d.i:-1,ready?'all':null,d.g);const st=$('.stage');if(st)st.classList.toggle('drop',ready);const hi=$('.hint');if(hi)hi.textContent=ready?'Release to play':'Drag up to play'}
function endFree(){showDrawForecast(null);const st=$('.stage');if(st)st.classList.remove('drop');setPreview(-1)}
document.addEventListener('pointermove',e=>{if(drag&&e.pointerId!==drag.id)return;AP.x=e.clientX;AP.y=e.clientY;if(C&&C.sel>=0)AP.moved=true;
 if(drag&&!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12){drag.active=true;if(!C||C.busy||C.lock){drag=null;return}
  if(drag.tg){C.sel=drag.i;AP.moved=true;render()}
  else{if(C.sel>=0){C.sel=-1;render();drag.el=$(`.hand .card[data-v="${drag.i}"]`)}const b=drag.el,r=b.getBoundingClientRect(),g=b.cloneNode(true);g.removeAttribute('data-a');g.classList.add('dragcard');g.classList.remove('sel');g.style.cssText=`zoom:${Z};left:${r.left/Z}px;top:${r.top/Z}px;width:${r.width/Z}px;height:${r.height/Z}px;animation:none`;drag.ox=drag.x-r.left;drag.oy=drag.y-r.top;document.body.appendChild(g);drag.g=g;b.classList.add('lifted')}}
 if(drag&&drag.g)dragMove()},{passive:true});
document.addEventListener('pointerup',e=>{const d=drag;if(!d||d.id!==e.pointerId)return;drag=null;
 if(d.artPress||d.active)ignoreClick=performance.now();
 if(!d.active||!C)return;
 if(!d.tg){endFree();const g=d.g;if(!g)return;
  if(d.ready&&!C.busy&&!C.lock&&C.hand[d.i]&&playable(C.hand[d.i])){play(d.i,null,g);g.remove();return}
  const hint=$('.hint');if(hint)hint.textContent='Your turn '+C.turn;const r=d.el.getBoundingClientRect(),gr=g.getBoundingClientRect();
  const fin=()=>{g.remove();d.el.classList.remove('lifted')};if(RM)return fin();
  g.animate([{transform:g.style.transform},{transform:`translate(${(r.left-gr.left)/Z}px,${(r.top-gr.top)/Z}px) scale(1) rotate(0)`}],{duration:180,easing:'ease-out'}).onfinish=fin;return}
 if(C.busy||C.lock)return;const el=document.elementFromPoint(e.clientX,e.clientY),u=el&&el.closest(liveFoe);if(u&&C.sel>=0){const f=C.foes[+u.dataset.v];if(f&&f.hp>0)return play(C.sel,f)}C.sel=-1;AP.moved=false;render()});
document.addEventListener('pointercancel',e=>{if(!drag||drag.id!==e.pointerId)return;
 if(drag.g){drag.g.remove();drag.el.classList.remove('lifted');endFree()}
 if(drag.tg&&C?.sel===drag.i&&(drag.artPress||drag.active)){C.sel=-1;render()}drag=null});
setZoom();let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{setZoom();if(screen=='combat'&&C&&!C.busy&&!C.lock)render()},150)});
if(new URLSearchParams(location.search).get('lab')==='map')setupLab(1,'aether');
if (new URLSearchParams(location.search).get('gallery') === '1') {
  screen = 'gallery';
  import('./tools/reference-gallery.mjs').then(({mountGallery}) => mountGallery($('#app'), {
    cards:K, forms:FK, relics:RELICS, gods:GODS, statuses:STN, statusArt, oathArt,
    cardArt, relicIcon, hudIcon, definition:KD, cost, types:TN
  })).catch(error => { $('#app').textContent = 'Gallery could not load: ' + error.message; });
} else render();
if (combatLab && screen !== "gallery") {
  import('./tools/combat-lab.mjs').then(({mountLab}) => {
    const encounters = [
      ...[...EASY, ...HARD].map(keys => ({keys, kind:'fight'})),
      ...ELITE.map(keys => ({keys, kind:'elite'})),
      {keys:['king'], kind:'boss'}
    ];
    mountLab({
      heroes:HEROES, gods:GODS, enemies:EN, encounters,
      start(hero, oath, floor, encounter) {
        newRun(hero);
        delete G.threshold;
        G.floor = floor;
        G.pos = {f:floor - 1, l:0};
        G.path = Array.from({length:floor}, (_, f) => [f, 0]);
        G.map[floor - 1][0].t = encounter.kind;
        G.oaths = oath ? [oath] : [];
        startCombat(encounter.keys, encounter.kind);
      },
      mechanics:{
        cardInfo:card => ({uid:card.u, id:card.id, name:name(card), cost:cost(card),
          playable:playable(card), targeted:Boolean(KD(card).tg)}),
        playCard:(uid, target) => play(C.hand.findIndex(card => card.u === uid), C.foes[target]),
        endTurn,
        choose:(action, value) => A[action](value)
      },
      snapshot:() => ({url:location.href, screen, run:G, combat:C,rareOfferSummary:summarizeRareOffers(G?.rewardAudit||[])})
    });
  }).catch(error => {
    const message = document.createElement('p');
    message.textContent = 'Combat Lab could not start: ' + error.message;
    document.body.prepend(message);
  });
}
})();
