/* Articulated rig derived from eight preserved source pieces. */
const BellfounderRig = (()=>{
  const ns='http://www.w3.org/2000/svg';let serial=0;
  const smooth=t=>t*t*(3-2*t);
  function track(p,keys){for(let i=1;i<keys.length;i++)if(p<=keys[i][0]){const [a,x]=keys[i-1],[b,y]=keys[i];return x+(y-x)*smooth((p-a)/(b-a));}return keys.at(-1)[1];}
  function pose(state,p){
    if(!BellfounderData.clips[state])throw new Error('Unknown animation: '+state);
    p=Math.max(0,Math.min(1,p));
    const angles={torso:0,head:0,hammerArm:0,shieldArm:0,hammerForearm:0,shieldForearm:0,coat:0,hair:0};
    if(state==='idle'){
      const phase=p*Math.PI*2,w=Math.sin(phase),lag=1-Math.cos(phase);
      angles.torso=.4*w;angles.head=-.5*w+.12*lag;angles.hammerArm=.45*w;angles.shieldArm=-.3*w;
      angles.hammerForearm=.25*w;angles.shieldForearm=-.2*w;
      angles.coat=.7*w-.22*lag;angles.hair=.9*w-.3*lag;
    }else if(state==='attack'){
      angles.hammerArm=track(p,[[0,0],[.30,18],[.38,18],[.56,-75],[.60,-75],[.70,-79],[.88,-16],[1,0]]);
      angles.hammerForearm=track(p,[[0,0],[.30,45],[.38,45],[.56,-35],[.60,-35],[.70,-29],[.88,-8],[1,0]]);
      angles.torso=track(p,[[0,0],[.30,-3],[.38,-3],[.56,5],[.60,5],[.72,4],[1,0]]);
      angles.head=-angles.torso*.6;angles.shieldArm=track(p,[[0,0],[.28,8],[.56,-8],[1,0]]);
      angles.shieldForearm=track(p,[[0,0],[.28,7],[.56,5],[1,0]]);
      angles.coat=track(p,[[0,0],[.30,1.2],[.38,1.2],[.56,-4.4],[.70,-5.1],[.88,1.5],[1,0]]);
      angles.hair=track(p,[[0,0],[.30,1.0],[.38,1.0],[.56,-2.0],[.70,-5.0],[.88,1.8],[1,0]]);
    }else if(state==='block'){
      angles.shieldArm=track(p,[[0,0],[.26,-21],[.42,-21],[.48,-16],[.58,-20],[.74,-20],[1,0]]);
      angles.shieldForearm=track(p,[[0,0],[.26,-21],[.42,-21],[.48,-15],[.58,-20],[.74,-20],[1,0]]);
      angles.torso=track(p,[[0,0],[.26,-2],[.42,-2],[.49,-4],[.62,-2],[.74,-2],[1,0]]);angles.head=-angles.torso;
      angles.hammerForearm=track(p,[[0,0],[.26,-5],[.74,-5],[1,0]]);
      angles.coat=track(p,[[0,0],[.42,.4],[.56,1.2],[.73,-.7],[1,0]]);angles.hair=-angles.coat;
    }else if(state==='temper'){
      angles.torso=track(p,[[0,0],[.25,2],[.5,4],[.6,3],[1,0]]);
      angles.head=track(p,[[0,0],[.25,8],[.62,8],[1,0]]);
      angles.shieldArm=track(p,[[0,0],[.25,-8],[.5,-8],[.54,-5],[.65,-8],[1,0]]);
      angles.shieldForearm=track(p,[[0,0],[.25,-6],[.65,-6],[1,0]]);
      angles.hammerArm=track(p,[[0,0],[.25,-38],[.35,-28],[.5,-55],[.54,-55],[.65,-40],[1,0]]);
      angles.hammerForearm=track(p,[[0,0],[.25,-40],[.35,-45],[.5,-25],[.54,-25],[.65,-35],[1,0]]);
      angles.coat=track(p,[[0,0],[.5,-1],[.72,.6],[1,0]]);angles.hair=-angles.coat;
    }else if(state==='death'){
      const slump=track(p,[[0,0],[.15,.3],[.35,.2],[.75,1],[1,1]]);
      angles.torso=-16*slump;angles.head=35*slump;
      angles.hammerArm=14*slump;angles.hammerForearm=-9*slump;
      angles.shieldArm=10*slump;angles.shieldForearm=5*slump;
      angles.coat=track(p,[[0,0],[.3,2],[.6,-2],[1,1]]);angles.hair=-angles.coat;
    }else if(state==='hit'){
      const recoil=track(p,[[0,0],[.14,1],[.27,1],[.60,.25],[.82,-.07],[1,0]]);
      angles.torso=-7*recoil;angles.head=track(p,[[0,0],[.23,5],[.4,4],[.72,-.5],[1,0]]);angles.hammerArm=9*recoil;angles.shieldArm=7*recoil;
      angles.hammerForearm=-12*recoil;angles.shieldForearm=-8*recoil;
      angles.coat=track(p,[[0,0],[.3,3],[.65,-1.2],[1,0]]);angles.hair=track(p,[[0,0],[.3,3.5],[.7,-1],[1,0]]);
    }
    return angles;
  }
  function opacity(state,p){return state==='death'?1-track(Math.max(0,Math.min(1,p)),[[0,0],[.55,0],[1,1]]):1;}
  // Rendering subdivisions reuse the original alpha sprites. Overlap covers the
  // elbow and waist seams; no generated replacement pixels are introduced.
  const bones={...BellfounderData.parts,
    hammerForearm:{parent:'hammerArm',pivot:[310,465]},
    shieldForearm:{parent:'shieldArm',pivot:[642,470]},
    hammer:{...BellfounderData.parts.hammer,parent:'hammerForearm'},
    shield:{...BellfounderData.parts.shield,parent:'shieldForearm'},
    coat:{parent:'torso',pivot:[465,510]},hair:{parent:'head',pivot:[415,125]}
  };
  const layers=[
    {id:'leftLeg',sprite:'leftLeg'},{id:'rightLeg',sprite:'rightLeg'},
    {id:'coat',sprite:'torso',clip:[200,508,600,500]},
    {id:'torso',sprite:'torso',clip:[200,200,600,324]},
    {id:'hair',sprite:'head',clip:[280,20,136,300]},
    {id:'head',sprite:'head',clip:[413,20,200,300]},
    {id:'hammer',sprite:'hammer'},
    {id:'hammerArm',sprite:'hammerArm',clip:[150,240,300,248]},
    {id:'hammerForearm',sprite:'hammerArm',clip:[150,442,300,200]},
    {id:'shieldArm',sprite:'shieldArm',clip:[500,240,250,252]},
    {id:'shieldForearm',sprite:'shieldArm',clip:[500,446,250,220]},
    {id:'shield',sprite:'shield'}
  ];
  function local([x,y],angle=0){const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180);return [c,s,-s,c,x-c*x+s*y,y-s*x-c*y];}
  function multiply([a,b,c,d,x,y],[e,f,g,h,u,v]){return [a*e+c*f,b*e+d*f,a*g+c*h,b*g+d*h,a*u+c*v+x,b*u+d*v+y];}
  function point([a,b,c,d,x,y],[u,v]){return [a*u+c*v+x,b*u+d*v+y];}
  function matrices(angles){const result={};function visit(key){if(result[key])return result[key];const b=bones[key],m=local(b.pivot,angles[key]);return result[key]=b.parent?multiply(visit(b.parent),m):m;}Object.keys(bones).forEach(visit);return result;}
  function el(tag,attrs={}){const n=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);return n;}
  function mount(svg,{source=null,assetRoot='assets/characters/bellfounder/',onImpact=()=>{},reducedMotion=false}={}){
    const id='bell-'+(++serial),defs=el('defs'),nodes={};
    svg.replaceChildren();svg.setAttribute('viewBox','-280 -60 1500 1260');svg.append(defs);
    for(const layer of layers){
      const key=layer.id,part=BellfounderData.parts[layer.sprite],clip=el('clipPath',{id:id+'-'+key,clipPathUnits:'userSpaceOnUse'});
      clip.append(el('polygon',{points:part.path.map(p=>p.join(',')).join(' ')}));defs.append(clip);
      const outer=el('g',{'data-part':key,'data-source':layer.sprite}),content=el('g'),inner=el('g',{transform:`translate(${part.at}) scale(${part.scale}) translate(${-part.box[0]} ${-part.box[1]})`});
      if(layer.clip){const [x,y,width,height]=layer.clip,mask=el('clipPath',{id:id+'-slice-'+key,clipPathUnits:'userSpaceOnUse'});mask.append(el('rect',{x,y,width,height}));defs.append(mask);content.setAttribute('clip-path',`url(#${id}-slice-${key})`);}
      if(source){inner.append(el('image',{href:source,width:1536,height:1024,'clip-path':`url(#${id}-${key})`}));content.append(inner);}
      else content.append(el('image',{href:assetRoot+layer.sprite+'.png',x:part.at[0],y:part.at[1],width:part.box[2]*part.scale,height:part.box[3]*part.scale}));
      outer.append(content);
      svg.append(outer);nodes[key]=outer;
    }
    let previousState=null;
    function render(state,p){const angles=pose(state,p),m=matrices(angles);for(const key in nodes)nodes[key].setAttribute('transform','matrix('+m[key].join(' ')+')');
      svg.style.opacity=opacity(state,p);
      if(state!==previousState){for(const layer of layers)svg.append(nodes[layer.id]);if(state==='attack'||state==='temper'){svg.append(nodes.hammer,nodes.hammerArm,nodes.hammerForearm);}previousState=state;}
      return angles;}
    let state='idle',start=0,frame=0,running=false,fired=false,destroyed=false;
    function tick(now){if(!running)return;const clip=BellfounderData.clips[state];let p=(now-start)/clip.duration;
      if(state==='idle')p=reducedMotion?0:p%1;
      else {if(clip.impact!==undefined&&!fired&&p>=clip.impact){fired=true;onImpact(state);}
        if(p>=1){if(clip.terminal){render(state,1);running=false;return;}state='idle';start=now;p=0;}}
      render(state,reducedMotion?0:p);frame=requestAnimationFrame(tick);
    }
    function play(next='idle'){if(destroyed)return;if(!BellfounderData.clips[next])throw new Error('Unknown animation: '+next);state=next;start=performance.now();fired=false;if(!running){running=true;frame=requestAnimationFrame(tick);}}
    function stop(){running=false;cancelAnimationFrame(frame);}
    render('idle',0);
    return {play,stop,sample(next,p){if(destroyed)return;stop();state=next;return render(next,p);},destroy(){stop();destroyed=true;svg.replaceChildren();},get state(){return state;}};
  }
  return {pose,mount,track,bones,layers,matrices,point,opacity};
})();
if(typeof module!=='undefined')module.exports=BellfounderRig;

