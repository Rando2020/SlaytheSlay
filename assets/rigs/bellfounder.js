/* Eight-piece portrait rig. No combat rules or timing depend on this renderer. */
const BellfounderRig = (()=>{
  const ns='http://www.w3.org/2000/svg';let serial=0;
  const smooth=t=>t*t*(3-2*t);
  function track(p,keys){for(let i=1;i<keys.length;i++)if(p<=keys[i][0]){const [a,x]=keys[i-1],[b,y]=keys[i];return x+(y-x)*smooth((p-a)/(b-a));}return keys.at(-1)[1];}
  function pose(state,p){
    if(!BellfounderData.clips[state])throw new Error('Unknown animation: '+state);
    p=Math.max(0,Math.min(1,p));
    const angles={torso:0,head:0,hammerArm:0,shieldArm:0};
    if(state==='idle'){
      const w=Math.sin(p*Math.PI*2);angles.torso=.65*w;angles.head=-.8*w;angles.hammerArm=.8*w;angles.shieldArm=-.55*w;
    }else if(state==='attack'){
      angles.hammerArm=track(p,[[0,0],[.28,28],[.56,-86],[.67,-80],[1,0]]);
      angles.torso=track(p,[[0,0],[.28,-3],[.56,5],[.7,4],[1,0]]);
      angles.head=-angles.torso*.6;angles.shieldArm=track(p,[[0,0],[.28,8],[.56,-8],[1,0]]);
    }else if(state==='block'){
      angles.shieldArm=track(p,[[0,0],[.28,-28],[.42,-31],[.55,-26],[.7,-28],[1,0]]);
      angles.torso=track(p,[[0,0],[.28,-2],[.42,-4],[.7,-2],[1,0]]);angles.head=-angles.torso;
    }else if(state==='hit'){
      const recoil=track(p,[[0,0],[.18,1],[.42,.7],[1,0]]);
      angles.torso=-7*recoil;angles.head=5*recoil;angles.hammerArm=9*recoil;angles.shieldArm=7*recoil;
    }
    return angles;
  }
  function el(tag,attrs={}){const n=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);return n;}
  function mount(svg,{source=null,assetRoot='assets/characters/bellfounder/',onImpact=()=>{},reducedMotion=false}={}){
    const id='bell-'+(++serial),defs=el('defs'),nodes={};
    svg.replaceChildren();svg.setAttribute('viewBox','-160 -60 1320 1260');svg.append(defs);
    for(const key of BellfounderData.order){
      const part=BellfounderData.parts[key],clip=el('clipPath',{id:id+'-'+key,clipPathUnits:'userSpaceOnUse'});
      clip.append(el('polygon',{points:part.path.map(p=>p.join(',')).join(' ')}));defs.append(clip);
      const outer=el('g',{'data-part':key}),inner=el('g',{transform:`translate(${part.at}) scale(${part.scale}) translate(${-part.box[0]} ${-part.box[1]})`});
      if(source){inner.append(el('image',{href:source,width:1536,height:1024,'clip-path':`url(#${id}-${key})`}));outer.append(inner);}
      else outer.append(el('image',{href:assetRoot+key+'.png',x:part.at[0],y:part.at[1],width:part.box[2]*part.scale,height:part.box[3]*part.scale}));
      svg.append(outer);nodes[key]=outer;
    }
    function transform(key,angles){const part=BellfounderData.parts[key];const own=angles[key]?`rotate(${angles[key]} ${part.pivot.join(' ')})`:'';return (part.parent?transform(part.parent,angles)+' ':'')+own;}
    let previousState=null;
    function render(state,p){const angles=pose(state,p);for(const key in nodes)nodes[key].setAttribute('transform',transform(key,angles));
      if(state!==previousState){for(const key of BellfounderData.order)svg.append(nodes[key]);if(state==='attack'){svg.append(nodes.hammer,nodes.hammerArm);}previousState=state;}
      return angles;}
    let state='idle',start=0,frame=0,running=false,fired=false;
    function tick(now){if(!running)return;const clip=BellfounderData.clips[state];let p=(now-start)/clip.duration;
      if(state==='idle')p=reducedMotion?0:p%1;
      else {if(clip.impact!==undefined&&!fired&&p>=clip.impact){fired=true;onImpact(state);}
        if(p>=1){state='idle';start=now;p=0;}}
      render(state,reducedMotion?0:p);frame=requestAnimationFrame(tick);
    }
    function play(next='idle'){if(!BellfounderData.clips[next])throw new Error('Unknown animation: '+next);state=next;start=performance.now();fired=false;if(!running){running=true;frame=requestAnimationFrame(tick);}}
    function stop(){running=false;cancelAnimationFrame(frame);}
    render('idle',0);
    return {play,stop,sample(state,p){stop();return render(state,p);},destroy(){stop();svg.replaceChildren();},get state(){return state;}};
  }
  return {pose,mount,track};
})();
if(typeof module!=='undefined')module.exports=BellfounderRig;
