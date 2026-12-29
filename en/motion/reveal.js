// A short, project-specific opening mask over the existing uncropped board.
// No second image request. No animation is needed to access the plate.
const clamp=x=>Math.max(0,Math.min(x,1));
const paint={
  momora:['#ffe3ee','#f75a90'], 'flowing-ink':['#171814','#ece2c9'],
  nio:['#102932','#16dfd1'], wondermates:['#fff1d3','#ff5e42'],
  wisp:['#10291c','#a6ff44'],felo:['#f6cc64','#fffbef'],
  limiplay:['#2153bc','#ffe243'],paytag:['#e2e6fd','#6b75bc'],
  'emotion-canvas':['#d5def3','#ece0bc']
};
function draw(ctx,id,p,w,h){
  const [base,accent]=paint[id];
  const t=1-(1-p)**1.72, r=Math.hypot(w,h);
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=1;ctx.clearRect(0,0,w,h);
  ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
  ctx.fillStyle=accent;ctx.strokeStyle=accent;
  const hole=()=>ctx.globalCompositeOperation='destination-out';
  function circle(x,y,rad){
    ctx.beginPath();ctx.arc(x,y,Math.max(0,rad),0,2*Math.PI);ctx.fill();
  }
  switch(id){
    case 'momora': {
      // The heart inside Momora's wordmark.
      ctx.save();ctx.translate(w*.201,h*.32);
      function heart(size){
        ctx.save();ctx.scale(size,size);
        ctx.beginPath();ctx.moveTo(0,.91);
        ctx.bezierCurveTo(-.28,.64,-1,.18,-1,-.32);
        ctx.bezierCurveTo(-1,-.99,-.24,-1.06,0,-.57);
        ctx.bezierCurveTo(.24,-1.06,1,-.99,1,-.32);
        ctx.bezierCurveTo(1,.18,.28,.64,0,.91);ctx.fill();ctx.restore();
      }
      const radius=r*(.057+1.16*p**1.4);
      heart(radius+5);hole();heart(radius);ctx.restore();break
    }
    case 'flowing-ink': {
      // Unequal brush hairs leave a dry leading edge.
      hole();
      for(let i=0;i<92;i++){
        const y=i*h/92,grain=Math.sin(i*97.3)*.036+Math.sin(i*.085)*.06;
        const right=(t*1.26-.125+grain+Math.cos(i*1.23)*.026)*w;
        ctx.globalAlpha=.5;ctx.fillRect(0,y,Math.max(0,right+9),h/92+2);
        ctx.globalAlpha=1;ctx.fillRect(0,y,Math.max(0,right),h/92+1)
      }
      break
    }
    case 'nio': {
      // One route bends along the dash, then opens into the whole view.
      const path=new Path2D();
      path.moveTo(-w*.12,h*.7);path.lineTo(w*.4,h*.7);
      path.bezierCurveTo(.54*w,.7*h,.52*w,.37*h,.64*w,.37*h);
      path.lineTo(w*1.12,h*.37);
      ctx.lineCap='round';
      ctx.setLineDash([1.5*w*clamp(p/.52),w*2]);
      ctx.lineWidth=4+1.72*h*clamp((p-.31)/.62);ctx.stroke(path);
      hole();ctx.lineWidth=Math.max(.01,ctx.lineWidth-6);ctx.stroke(path);ctx.setLineDash([]);break
    }
    case 'wondermates':{
      for(const v of [0,1]){
        const size=.034*w+.39*r*clamp((p-v*.08)/.87)**1.12;
        ctx.globalCompositeOperation='source-over';ctx.fillStyle=v?'#fbb91c':accent;
        circle(w*(.24+.52*v),h*.5,size+4);hole();circle(w*(.24+.52*v),h*.5,size)
      }
      break
    }
    case 'wisp': {
      const x=w*(.2+.56*t), y=h*(.65-.30*Math.sin(t*Math.PI));
      const radius=r*(.052+.90*p**1.4);
      ctx.beginPath();ctx.arc(x,y,radius+7,0,Math.PI*2);ctx.lineWidth=1.8;ctx.stroke();
      circle(x,y,radius+2.4);hole();circle(x,y,radius);break
    }
    case 'felo':{
      const open=w*.52*t;
      ctx.fillRect(w/2-open-5,0,2*open+10,h);
      hole();ctx.fillRect(w/2-open,0,2*open,h);break
    }
    case 'limiplay':{
      const side=w/28;
      for(let i=0;i<28;i++)for(let j=0;j*side<h;j++){
        const v=t*1.42-i/35-j/60-((13*i+17*j)%11)/41;
        if(v<0)continue;
        ctx.globalCompositeOperation=v<.068?'source-over':'destination-out';
        ctx.fillRect(Math.floor(i*side),Math.floor(j*side),Math.ceil(side)+1,Math.ceil(side)+1);
      }
      break
    }
    case 'paytag':{
      for(let i=0;i<8;i++){
        const y=i*h/8,u=clamp((t*1.37-.042*i));
        ctx.globalCompositeOperation='source-over';ctx.fillRect(w*u,y,4,h/8)
        hole();ctx.fillRect(0,Math.floor(y),w*u,Math.ceil(h/8)+1)
      }
      break
    }
    default:{
      ctx.clearRect(0,0,w,h);
      for(let n=0;n<3;n++){
        const left=clamp(t*1.43-.2*n)*w;
        ctx.globalAlpha=.73;
        ctx.fillStyle=['#b7b0dd','#6c85bd','#f4dcb2'][n];
        ctx.fillRect(left,0,w-left,h)
      }
    }
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
export function useUnfold(R,cover,slug,readable,flat) {
  const once=R.useRef(false)
  R.useLayoutEffect(()=>{
    if(!readable||once.current||!paint[slug])return;
    const start=cover.current,base=start?.querySelector('.reading-image');
    if(!base||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const image=base.querySelector('img');
    if(!image)return;
    let request=0,live=true,mask;
    function unfold(){
      if(!live||once.current||!base.offsetWidth)return;
      once.current=true;
      const rect=base.getBoundingClientRect();
      if(rect.bottom<=0||rect.top>=innerHeight)return;
      mask=document.createElement('canvas');mask.setAttribute('aria-hidden','true');mask.className='opening-print';
      mask.width=Math.min(1400,Math.round(base.offsetWidth*1.5));mask.height=Math.round(mask.width*595/1684);
      const ctx=mask.getContext('2d');if(!ctx)return;
      base.after(mask);
      const parent=base.closest('figure');
      parent.style.setProperty('--plate-h',base.offsetHeight+'px');
      const duration=slug==='flowing-ink'?760:620;
      const time=performance.now();
      function frame(now) {
        const p=clamp((now-time)/duration);
        if(!live||p>=1){mask.remove();return}
        draw(ctx,slug,p,mask.width,mask.height)
        mask.style.opacity=String(clamp((1-p)/.24));
        request=requestAnimationFrame(frame)
      }
      frame(time);
    }
    if(image.complete&&image.naturalWidth)unfold();
    else image.addEventListener('load',unfold,{once:true});
    return ()=>{live=false;image.removeEventListener('load',unfold);cancelAnimationFrame(request);mask?.remove()}
  },[slug,readable,cover,flat]);
}

const shots={
  wisp:{title:'Flight trials',first:'Tabletop takeoff',second:'Handheld ring',at:6.6,width:720,height:1280},
  wondermates:{title:'Two robots, one object',text:'Watch the projected line move between the robots and the object. When the robots turn, their bodies can hide part of the text.',first:'Orange',second:'Tape measure',at:4.5,width:1280,height:720}
};
export function TrialFilm({React:R,slug,readable}){
  const h=R.createElement,ref=R.useRef(null),seen=R.useRef(false);
  const shot=shots[slug],path=ext=>new URL('./film/'+slug+'.'+ext,import.meta.url).href;
  const [second,setSecond]=R.useState(false);
  R.useEffect(()=>{
    const v=ref.current;
    if(!v||!readable||typeof IntersectionObserver==='undefined')return;
    let visible=false;
    function leave(){
      if(!document.fullscreenElement&&!v.webkitDisplayingFullscreen&&document.pictureInPictureElement!==v)v.pause();
    }
    function hide(){if(document.hidden)leave()}
    const io=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(!visible){leave();return}
      if(entry.intersectionRatio>=.55&&!seen.current&&!document.hidden&&!navigator.connection?.saveData&&
          !matchMedia('(prefers-reduced-motion: reduce)').matches){
        seen.current=true;v.muted=true;v.play().then(()=>{if(!visible||!v.isConnected)leave()}).catch(()=>{});
      }
    },{threshold:[0,.55]});
    io.observe(v);document.addEventListener('visibilitychange',hide);
    return ()=>{io.disconnect();document.removeEventListener('visibilitychange',hide);v.pause()}
  },[readable])
  return h(slug==='wisp'?'figure':'section',{className:'trial-film trial-'+slug,'aria-label':shot.title},
    h('video',{controls:true,preload:'none',ref,muted:true,playsInline:true,poster:path('jpg'),src:path('mp4'),
      width:shot.width,height:shot.height,'aria-label':shot.title,
      onPlay:()=>seen.current=true,onTimeUpdate:e=>setSecond(e.currentTarget.currentTime>=shot.at)}),
    slug==='wisp' ? h('figcaption',{className:'ws-takes'},
      h('h3',null,shot.title),
      ...[shot.first,shot.second].map((name,i)=>h('button',{
        key:name,type:'button','aria-label':'Play '+name,
        'aria-current':Number(second)===i?'true':undefined,
        onClick:()=>{
          const v=ref.current;
          v.currentTime=i?shot.at:0;
          v.play().catch(()=>{v.focus()});
        }},
        name)))
    : h('div',null,h('p',{className:'trial-take'},second?'02 / '+shot.second:'01 / '+shot.first),
      h('h3',null,shot.title),h('p',null,shot.text)))
}
