import {sequences} from './details.js?build=story16';

// Only a sequence that changes state holds its place. Comparisons and process
// notes move through the page normally, so adjacent chapters have different rhythms.
const directions = {
  momora:          { '04':'conversation', '06':'floors' },
  'flowing-ink':   { '04':'gestures', '05':'projection' },
  nio:             { '03':'route', '04':'cockpit' },
  wondermates:     { '04':'turns' },
  wisp:            { '02':'possession', '04':'reach' },
  felo:            { '05':'assembly' },
  limiplay:        { '02':'pixels', '05':'console' },
  paytag:          { '02':'textile', '03':'layers' },
  'emotion-canvas':{ '01':'films', colours:'palettes' }
};
const labels = {
  conversation:['Before the visit','At the appointment','During the examination'],
  floors:['1F · Arrival','2F · Consultation','Walkthroughs','Clinical review'],
  gestures:['Village · Arrival','Village · Movement','Village · Stillness','Rope trial'],
  projection:['Pilot · Buttons and keys','Pilot · Body movement','Exhibition'],
  route:['36 min','20 min'],
  cockpit:['Choose a stop','Follow the terrain','Arrive'],
  turns:['Position','Conversation','Experiment'],
  possession:['Proposed play · GILT','Proposed play · Player','Proposed play · GILT'],
  reach:['In play','At arm’s length','In the hand'],
  assembly:['00:31','00:34','00:36','00:37','00:39','00:42'],
  pixels:['Prototype','Concept','Prototype','Concept'],
  console:['Photo grid','Controls','Cooking'],
  textile:['In the app','At the writer','On the object'],
  layers:['Memory','Product','Material'],
  films:['67 + 23 + 56','Three layers','The finished back'],
  palettes:['Morning','Shade','Night','Afternoon']
};
const sections = {
  '01':'Three films, one colour', colours:'Four colour stories', screen:'Creative Screen X'
};
// The colour study starts with the three original film samples separated, so
// their placement can converge before revealing the exploded and finished backs.
function films(h,src,alt) {
  return h('div',{className:'film-samples',role:'img','aria-label':alt},
    [48,178,308].map((x,i)=>h('div',{key:x,style:{'--side':i-1}},
      detail(h,src,[x,226,68,145,null,null,'']))));
}
// 36 actual frames from each recording. A single small contact sheet avoids
// repeatedly seeking a long video as a finger changes direction.
const strips = {
  gestures: {file:'canal', ratio:544/306, stills:[0,12,23,35], credit:'Ink projection'},
  possession: {file:'ring', ratio:512/466, stills:[0,18,35], credit:'Handheld ring trial'}
};
function cell(index){
  return {left:-(index%6)*100+'%',top:-Math.floor(index/6)*100+'%'};
}
function strip(h,cut,i,alt) {
  const {file,ratio,stills,credit}=strips[cut];
  const src=new URL('./film/'+file+'-strip.webp',import.meta.url).href;
  return h('div',{className:'story-strip',style:{'--aspect':ratio}},
    h('div',null,h('img',{src,alt,style:cell(stills[i]),loading:'lazy',decoding:'async',draggable:false})),
    h('span',null,credit));
}
const digits = n => String(n).padStart(2,'0');
function detail(h,src,frame) {
  const [x,y,w,height,,,alt] = frame;
  // Bound magnification for very small originals. The strip is a window onto the
  // same decoded plate, so a crop costs no extra request and never alters the file.
  return h('div',{className:'detail-window',style:{
      '--ratio':w/height, '--cap': Math.ceil(w*(w<190?1.55:1.65))+'px'
    }},h('img',{src,alt,loading:'lazy',decoding:'async',draggable:false,
      style:{width:(1684/w*100)+'%',left:(-x/w*100)+'%',top:(-y/height*100)+'%'}}));
}

export function ChapterStory({React,slug,part,image}) {
  const h=React.createElement, frames=sequences[slug]?.[part];
  if (!frames || !image) return null;
  const cut=directions[slug]?.[part], total=frames.length;
  const intro=slug==='emotion-canvas' && h('h2',{className:'story-subhead'},sections[part]);
  function step(frame,i) {
    const stamp=labels[cut]?.[i];
    return h('div',{key:i,className:'story-step','data-frame':i,style:{'--step':i}},
      h('div',{className:'story-art'},strips[cut]?strip(h,cut,i,frame[6]):cut==='films'&&i===0?films(h,image.src,frame[6]):detail(h,image.src,frame)),
      h('div',{className:'story-words'},
        stamp && h('div',{className:'story-stamp'},stamp),
        h('h3',null,frame[4]), h('p',null,frame[5])));
  }
  return h(React.Fragment,null,intro,
    h('div',{className:'story-passage', 'data-story':slug, 'data-part':part,
        'data-cut':cut||'spread','data-count':total,style:{'--frames':total}},
      h('div',{className:'story-stage'},
        frames.map(step),
        cut && h('div',{'aria-hidden':true,className:'story-track'},
          h('span',null,digits(1)),h('div',null,h('i')),h('span',null,digits(total))))));
}

const clamp=t=>Math.min(1,Math.max(0,t));
const smooth=t=>t*t*(3-2*t);
function yFrom(node,scroll){
  let top=0;
  for(let p=node; p && p!==scroll; p=p.offsetParent) top+=p.offsetTop;
  return top;
}

// Use local coordinates throughout. The desk applies a perspective transform to
// the reader. A screen-space rect would produce a different timing at each edge.
function attach(scroll) {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const blocks=Array.from(scroll.querySelectorAll('.story-passage'),el=>({
    el, cut:el.dataset.cut, strip:el.querySelector('.story-strip img'), stage:el.firstElementChild, track:el.querySelector('.story-track'),
    items:Array.from(el.querySelectorAll('.story-step'),node=>({node,art:node.firstElementChild}))
  }));
  if(!blocks.length)return;
  let height,raf=0,measure=true,lastTime=0,enabled=false;
  function layout(){
    height=scroll.clientHeight;
    const narrow=scroll.clientWidth<590;
    enabled=!motion.matches && height>0;
    const canPin=height>=(narrow?420:320);
    scroll.style.setProperty('--port',height+'px');
    scroll.toggleAttribute('data-scenes',enabled);
    for(const g of blocks) {
      if(g.strip)Object.assign(g.strip.style,cell(0));
      g.el.style.removeProperty('--join');
      g.raw=null;
    }
    if (!enabled) return;
    for(const group of blocks){
      if(group.cut==='spread')continue;
      const perStep=({assembly:.33,gestures:.47,route:.78,palettes:.41,films:.61})[group.cut] ?? .55;
      group.el.style.setProperty('--distance',Math.round(Math.max(155,height*perStep)*(group.items.length-1))+'px');
      group.el.toggleAttribute('data-linear',!canPin);
    }
    // Never pin a caption that cannot fit vertically, even with larger system type.
    for(const g of blocks) {
      if(g.cut!=='spread' && (g.items[0].art.clientHeight<125 || g.items.some(({node})=>node.lastElementChild.scrollHeight>node.lastElementChild.clientHeight+2)))
        g.el.setAttribute('data-linear','');
    }
    for(const g of blocks) {
      g.pin=g.cut!=='spread' && !g.el.hasAttribute('data-linear');
      g.y=yFrom(g.el,scroll);
      g.h=g.el.offsetHeight;
      g.depth=g.stage.offsetHeight;
      g.range=g.h-g.depth;
      g.t=null;
      for(const item of g.items) {
        item.pos=yFrom(item.art,scroll);
        item.height=item.art.offsetHeight;
        item.t=null;
      }
    }
  }
  function show(g,phase) {
    const count=g.items.length;
    const active=Math.round(phase);
    if(g.active!==active){
      g.active=active;
      g.track.firstChild.textContent=digits(active+1);
      g.el.dataset.at=active;
      for(let i=0;i<count;i++)g.items[i].node.toggleAttribute('data-current',i===active);
    }
    if(g.cut==='films')g.el.style.setProperty('--join',smooth(clamp(phase*2.4)).toFixed(4));
    g.el.style.setProperty('--head',((phase+1)/count).toFixed(4));
    g.items.forEach(({node},i)=>{
      const d=i-phase, dist=Math.abs(d);
      // Signed distance lets a sequence run in either direction without a queue
      // of animations. Adjacent photos stay in view in a contact strip.
      node.style.setProperty('--d',d.toFixed(4));
      node.style.setProperty('--near',clamp(2-dist).toFixed(4));
      node.style.setProperty('--a',Math.min(1,dist).toFixed(4));
      node.style.setProperty('--in',clamp(d).toFixed(4));
      node.style.setProperty('--out',clamp(-d).toFixed(4));
      node.style.setProperty('--face',clamp(1-dist).toFixed(4));
    });
  }
  function render(now) {
    raf=0;
    if(measure){measure=false;layout()}
    if(!enabled)return;
    const top=scroll.scrollTop, dt=lastTime?Math.max(1,now-lastTime):100;
    lastTime=now;
    let again=false;
    for (const g of blocks) {
      if(top+height<g.y-15 || top>g.y+g.h+15)continue;
      if(!g.pin){
        for(let i=0;i<g.items.length;i++){
          const a=g.items[i];
          const delay=(a.pos===g.items[0].pos)?i*.065:0;
          const t=smooth(clamp((top+height*(1-delay)-a.pos)/(Math.min(a.height*.84,height*.43))));
          if(a.t===t)continue;
          a.t=t;
          a.node.style.setProperty('--lift',(1-t).toFixed(4));
        }
        continue;
      }
      const end=g.items.length-1;
      // The natural scrolling captions have generous dwell between cuts. A short
      // damped interpolation finishes the last cut if the wheel stops midway.
      const progress=clamp((top-g.y+(height-g.depth)*.5)/Math.max(1,g.range));
      const raw=progress*end, base=Math.floor(raw), frac=raw-base;
      const aim=base+smooth(clamp((frac-.24)/.52));
      if(g.raw!==raw){
        g.raw=raw;g.lastScroll=now;
        if(g.strip)Object.assign(g.strip.style,cell(Math.round(progress*35)));
      }
      const target=now-g.lastScroll>110?Math.round(raw):aim;
      if(g.t===target) {
        if(aim!==Math.round(raw)&&now-g.lastScroll<=110)again=true;
        continue;
      }
      const delta=g.t===null?Infinity:target-g.t;
      if(Math.abs(delta)>1.38 || Math.abs(delta)<.002)g.t=target;
      else {g.t+=delta*(1-Math.exp(-Math.min(dt,38)/49));again=true}
      show(g,g.t);
    }
    if(again)schedule();
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(render)}
  function resize(){measure=true;schedule()}
  const ro=new ResizeObserver(resize);
  ro.observe(scroll);
  for(const ch of scroll.querySelectorAll('.reading-chapter'))ro.observe(ch);
  scroll.addEventListener('scroll',schedule,{passive:true});
  motion.addEventListener('change',resize);
  render(performance.now());
  return ()=>{
    ro.disconnect();
    cancelAnimationFrame(raf);
    scroll.removeEventListener('scroll',schedule);
    motion.removeEventListener('change',resize);
    scroll.removeAttribute('data-scenes');
    scroll.style.removeProperty('--port');
  }
}

export function useChapterScroll(React,cover,slug,flat){
  React.useLayoutEffect(()=>{
    // The flat reader, print and reduced-motion modes expose every still in order.
    const scroll=cover.current?.closest('.reading-scroll');
    if(!scroll||flat||typeof ResizeObserver==='undefined')return;
    return attach(scroll);
  },[cover,slug,flat]);
}
