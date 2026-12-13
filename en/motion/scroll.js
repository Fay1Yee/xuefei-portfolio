import {sequences} from './details.js?build=folio17';
import {artwork} from './artwork.js?build=folio17';

export const headings = {
  momora:['Clinic observations','Patient notes','A consultation','Prototype','Two floors of care'],
  'flowing-ink':['Changzhou','The archive','Along the water','From pilot to exhibition'],
  nio:['On the Sichuan–Tibet route','Choosing a station','In the car','At the station'],
  wondermates:['Imaginary companions','A kit of parts','The shared table','Two tabletop trials'],
  wisp:['The proposed game','Simulation','HALO in the hand','Engineering studies','Physical trials'],
  felo:['The shared shell','Access at home','Materials','Prototype in use'],
  limiplay:['The play loop','Why sort photos?','Pixiu','Physical controls','Inside the prototype'],
  paytag:['From prompt to fabric','Inside PayTag','Services and permissions']
};

// One continuous document. Illustrations, text and footage have separate
// positions. The browser can lay out every sentence before the artwork arrives.
export function ChapterStory({React,slug,part,image}) {
  const h=React.createElement, frames=sequences[slug]?.[part];
  if (!frames || !image) return null;
  const box=(className,...content)=>h('div',{className},...content);
  const row=(name,...content)=>box('compose '+name,...content);
  const line=(text,c='')=>h('p',{className:'voice '+c},text);
  const title=(text,c='')=>h('h3',{className:'verse '+c},text);
  const tag=text=>h('span',{className:'annotation'},text);
  const note=(i,format='',head,body)=>box('narration '+format,
    head!==false && title(head||frames[i][4]),line(body||frames[i][5]));
  const text=i=>line(frames[i][5]);
  const url=id=>new URL('./art/'+id+'.webp',import.meta.url).href;
  function photo(id,alt,style='') {
    const [width,height]=artwork[id];
    return h('div',{className:'original '+style,style:{'--native':width+'px'}},
      h('img',{src:url(id),width,height,alt,loading:'lazy',decoding:'async',draggable:false}));
  }
  function art(i,style='') {
    const id=slug+'-'+part+'-'+i,[x,y,w,hgt,,,alt]=frames[i];
    if(artwork[id])return photo(id,alt,style);
    // Keep a small detail in its original context when no denser master exists.
    return h('div',{className:'original from-print '+style,
      style:{aspectRatio:w+'/'+hgt,'--native':Math.floor(1.2*w)+'px'}},
      h('img',{src:image.src,alt,loading:'lazy',decoding:'async',draggable:false,
        style:{width:(1684/w*100)+'%',left:(-x/w*100)+'%',top:(-y/hgt*100)+'%'}}));
  }
  function strip(which,i=0){
    const ink=which==='canal';
    return box('sequence-crop '+which,
      h('img',{src:new URL('./film/'+which+'-strip.webp',import.meta.url).href,
        alt:ink?'A boat travels past the houses of a canal village in the ink projection.':
          'In the handheld trial, GILT approaches the ring, hovers inside it and flies out.',
        loading:'lazy',decoding:'async',draggable:false,
        style:{left:-(i%6)*100+'%',top:-Math.floor(i/6)*100+'%'}}));
  }
  function script(){
    switch(slug+'-'+part){
      case 'flowing-ink-02':
        return [
          row('tributary',box('recollection',tag('Grand Canal · Jiangsu'),note(0,'lead')),art(0,'map')),
          row('corpus',box('archive-words',note(1,'feature','Listening through literature',
            'Few early recordings survive. I read 706 texts from 85 collections, listening for clues to what people heard along the water.')),
            art(1,'corpus-wheel'),
            box('readings',...['Largest collection','Next four collections','Other 80 collections'].map((v,i)=>
              box('quantity',h('strong',null,['11.6%','25.8%','62.6%'][i]),tag(v)))))
        ];
      case 'flowing-ink-03':
        return [
          row('collection',box('inventory',title('144'),text(0)),art(0,'library')),
          row('projection-plan',art(1),note(1,'feature'))
        ];
      case 'flowing-ink-04':
        return [
          row('crossing',title('Enter the village','river-title'),text(0)),
          row('canal-journey',box('moving-water',strip('canal'))),
          row('sound-score',...frames.slice(1).map((f,i)=>note(i+1,'small')))
        ];
      case 'flowing-ink-05':
        return [
          row('pilot',box('session',art(0),title('At the keyboard')),box('session',art(1),title('In the scene')),
            box('voices',tag('Exploratory pilot'),title('Six people, two ways to play'),text(0),text(1))),
          row('installation',art(2),note(2,'feature'))
        ];
      case 'momora-02':
        return [row('threshold',box('questions',note(0,'lead'),art(1)),box('door',art(0),note(1,'small')))];
      case 'momora-03':
        return [row('care',art(0),box('private',note(0,'feature'),note(1,'small'))),row('handover',art(1))];
      case 'momora-04':
        return [row('care-sketch',box('diary',art(0),note(0)),box('sharing',note(1),art(1))),
          row('pause',note(2,'lead'),art(2))];
      case 'momora-05': {
        const screens=['Visit summary','Choose what to share','Ask for a pause','Record with consent','Replay the visit'];
        const screen=i=>photo('notes-'+i,screens[i],'phone-note');
        return [row('paper-trail',note(0,'feature'),box('fan',screen(0),screen(1),screen(2))),
          row('hospital',box('voice-memo',box('duet',screen(3),screen(4)),note(1,'small')),
            box('arrival',art(2),note(2)))];
      }
      case 'momora-06':
        return [row('floors',box('downstairs',tag('1F'),art(0),note(0)),box('upstairs',tag('2F'),art(1),note(1))),
          row('wayfinding',box('walk',art(2),note(2,'small')),box('signs',note(3,'small'),art(3)))];
      case 'nio-02':
        return [row('altitude',title('How far to the next stop?','wide-title'),box('horizon',art(0),text(0))),
          row('priorities',box('stat',title('46%'),text(1)),art(1),box('rest',art(2),text(2)))];
      case 'nio-03':
        return [row('routes',...frames.map((f,i)=>box('journey',box('journey-graphic',art(i)),
          box('minutes',h('strong',null,i?'20':'36'),tag('min')),box('duration',tag(i?'16 min driving + 4 min waiting':'12 min driving + 24 min waiting'),text(i)))))];
      case 'nio-04': {
        const places=['West Lake','Kangding','Litang','Nyingchi','Lhasa'];
        return [row('windshield',box('city',photo('nio-city',frames[0][6]),note(0)),
          box('terrain',note(1),photo('nio-route',frames[1][6]))),
          row('nomi',note(2,'feature'),box('waypoints',...places.map(place=>box('stop',
            photo(place.toLowerCase().replace(' ','-'),place+' NOMI expression'),tag(place)))))];
      }
      case 'nio-05':
        return [row('charging',note(0,'feature'),art(0)),row('pod',box('mechanism',art(1),note(1,'small')),
          box('mountains',art(2),note(2,'small')))];
      case 'wondermates-02':
        return [row('specimen',art(0),note(0,'lead')),row('duologue',box('profiles',art(1),note(1)),box('two-voices',note(2),art(2)))];
      case 'wondermates-03':
        return [row('parts',box('hats',note(0,'feature'),art(0)),box('base',art(1),note(1,'small'))),
          row('banter',note(2,'small'),art(2))];
      case 'wondermates-04':
        return [row('tabletop',box('ask',art(0),note(0,'small')),
          box('star',note(1,'feature'),art(1))),row('bridge',art(2),note(2,'feature'))];
      case 'wondermates-05':
        return [row('wizard',box('chassis',art(0),note(0)),
          box('camera',note(1,'feature'),art(1))),row('citrus',note(2,'feature'),art(2))];
      case 'wisp-02':
        return [row('rules',title('Chase. Catch. Release.','wide-title'),
          box('handheld',strip('ring'),tag('Handheld ring trial')),
          box('control',...frames.map((f,i)=>box('turn',tag(['GILT','Player','GILT'][i]),note(i,'small')))))];
      case 'wisp-03':
        return [row('arena',box('court',art(0),note(0,'feature')),box('operator',note(1),art(1)))];
      case 'wisp-04':
        return [row('grip',box('sweep',note(0),art(0),art(1),note(1,'small')),
          box('handle',art(2),note(2)))];
      case 'wisp-05':
        return [row('circuit',art(0),note(0,'feature')),row('drift',note(1),art(1))];
      case 'wisp-06':
        return [row('bench',box('hardware',art(0),note(0)),box('wires',note(1),art(1)),box('lcd',art(2),note(2,'small')))];
      case 'felo-02':
        return [row('enclosure',note(0,'lead'),art(0)),row('discs',art(1),note(1))];
      case 'felo-03':
        return [row('passageway',box('cat',art(0),note(0)),box('home',note(1,'feature'),art(1)),box('doors',art(2),note(2)))];
      case 'felo-04':
        return [row('fabric',art(0),box('paw',note(0,'feature'),art(1),note(1,'small'))),row('dish',art(2),note(2))];
      case 'felo-05':
        return [row('physical',...frames.map((f,i)=>box('take',
          art(i),box('timing',title(f[4]),tag('00:'+ [31,34,36,37,39,42][i])),text(i))))];
      case 'limiplay-02':
        return [row('play-loop',...frames.map((f,i)=>box('beat',title(f[4]),art(i),tag(i%2?'Concept':'Prototype'),text(i))))];
      case 'limiplay-03':
        return [row('pressure',box('drive',title('81.5%'),text(0),art(0)),box('swipe',art(1),note(1)))];
      case 'limiplay-04':
        return [row('guardian',box('mascot',art(0),note(0,'feature')),box('pixiu',art(1),note(1)))];
      case 'limiplay-05':
        return [row('cook',...frames.map((f,i)=>box('level',art(i),note(i))))];
      case 'limiplay-06':
        return [row('workbench',box('fittings',art(0),note(0,'small')),box('wiring',note(1,'feature'),art(1)),
          box('pixel',art(2),note(2,'small')))];
      case 'paytag-02':
        return [row('printer',box('permission',note(0),art(0)),box('writer',box('spool',photo('writer','The prompt writer, seen from the front.'),photo('roll','Layers of blue textile unwinding from a roll.')),note(1,'feature'))),
          row('bands',note(2,'feature'),box('textiles',...['Shopping wristband','Coffee sleeve','Festival band'].map((label,i)=>photo('band-'+i,label))))];
      case 'paytag-03':
        return [row('tear',box('keepsake',art(0),note(0)),box('printhead',note(1,'feature'),art(1)),box('stack',art(2),note(2)))];
      case 'paytag-04':
        return [row('ticket',box('passport',art(0),note(0)),box('account',note(1,'feature'),art(1))),
          row('coffee',art(2),note(2,'small'))];
      case 'emotion-canvas-01':
        return [row('compose-colour',box('samples',note(0,'feature'),box('transparencies',...[-1,0,1].map((s,i)=>
          h('div',{className:'film',style:{'--side':s}},photo('emotion-canvas-01-0','Film '+[67,23,56][i])))),art(1),note(1,'small')),
          box('tray',art(2),note(2,'feature')))];
      case 'emotion-canvas-colours':
        return [row('colour-title',title('Four colour stories','wide-title')),
          ...[[0,1],[2,3]].map(([a,b])=>row('colour-ribbon tone-'+a,
            box('shade',art(a),note(a)),box('shade',art(b),note(b))))];
      case 'emotion-canvas-screen':
        return [row('smart-back',box('changing',title('Creative Screen X'),art(0),text(0)),box('personal',art(1),note(1)))];
    }
  }
  return h('div',{className:'folio', 'data-part':part,'data-book':slug},...(script()||[]));
}

// A single read per composition. Track its position in the paper, because the
// perspective of the studio and the mobile portal have different screen geometry.
function track(root,blocks){
  const query=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.min(1,Math.max(0,x)), ease=x=>x*x*(3-2*x);
  let request=0, dirty=true, height=0;
  const rows=blocks.map(el=>({el,film:el.querySelector('.sequence-crop img')}));
  // Reserve the taller arrangement once at each paper width. Text wrapping
  // in a moving column must not push the next section out from under the reader.
  const flexible=blocks.filter(el=>el.matches(
    '.paper-trail,.tributary,.corpus,.collection,.routes,.nomi,.tabletop,.rules,.physical,.play-loop,.printer,.bands,.colour-ribbon'));
  let measuredWidth=-1;
  function reserve(){
    const width=root.hasAttribute('data-flow') ? root.clientWidth : 0;
    if(width===measuredWidth)return;
    measuredWidth=width;
    for(const el of flexible)el.style.removeProperty('min-height');
    if(!width)return;
    const limits=flexible.map(()=>0);
    const progress=flexible.map(el=>el.style.getPropertyValue('--unfold'));
    // Two-up photo captions may wrap partway through the movement.
    const samples=width<=640 && root.querySelector('.physical,.play-loop') ? [0,.25,.5,.75,1] : [0,.5,1];
    for(const amount of samples){
      for(const el of flexible)el.style.setProperty('--unfold',amount);
      flexible.forEach((el,i)=>{limits[i]=Math.max(limits[i],el.offsetHeight)});
    }
    flexible.forEach((el,i)=>{
      el.style.setProperty('--unfold',progress[i]);
      el.style.minHeight=limits[i]+'px';
    });
  }
  function measure(){
    height=root.clientHeight;
    root.style.setProperty('--port',height+'px');
    root.toggleAttribute('data-flow',!query.matches && height>260);
    reserve();
    for(const item of rows){
      const el=item.el;
      item.y=0;
      for(let n=el;n&&n!==root;n=n.offsetParent)item.y+=n.offsetTop;
      item.h=el.offsetHeight;
      item.last=null;
    }
  }
  function draw(){
    request=0;
    if(dirty){dirty=false;measure()}
    if(!root.hasAttribute('data-flow'))return;
    const y=root.scrollTop;
    for(const row of rows){
      const {el,h}=row;
      const at=row.y-y;
      if(at>height+64||at<-h-64||row.last===at)continue;
      row.last=at;
      const open=clamp((height-at)/(height+h));
      const inView=clamp((height-at)/Math.min(height*.94,h*.85+height*.27));
      // The leading edge opens each composition. Its trailing edge changes the
      // balance as the reader passes. There is no current slide or scroll capture.
      el.style.setProperty('--unfold',ease(clamp((height*.82-at)/(height*.44+h*.54))).toFixed(4));
      el.style.setProperty('--start',(1-ease(inView)).toFixed(4));
      el.style.setProperty('--drift',(1-2*ease(open)).toFixed(4));
      el.style.setProperty('--finish',ease(clamp((open-.48)*2)).toFixed(4));
      if(row.film){
        const progress=row.film.closest('.canal')
          ?clamp((height*.36-at)/(h-height*.28))
          :clamp((height*.63-at)/(h+height*.14));
        const index=Math.round(progress*35);
        if(index!==row.frame){
          row.frame=index;
          row.film.style.left=-(index%6)*100+'%';
          row.film.style.top=-Math.floor(index/6)*100+'%';
        }
      }
    }
  }
  function next(){if(!request)request=requestAnimationFrame(draw)}
  function resize(){dirty=true;next()}
  function reflow(){measuredWidth=-1;resize()}
  document.fonts?.addEventListener('loadingdone',reflow);
  const ro=new ResizeObserver(resize);
  ro.observe(root);
  root.querySelectorAll('.reading-chapter').forEach(el=>ro.observe(el));
  root.addEventListener('scroll',next,{passive:true});
  query.addEventListener('change',resize);
  draw();
  return ()=>{
    cancelAnimationFrame(request);ro.disconnect();
    document.fonts?.removeEventListener('loadingdone',reflow);
    for(const el of flexible)el.style.removeProperty('min-height');
    root.removeEventListener('scroll',next);query.removeEventListener('change',resize);
    root.removeAttribute('data-flow');root.style.removeProperty('--port');
  };
}
export function useChapterScroll(React,cover,slug,flat){
  React.useLayoutEffect(()=>{
    const root=cover.current?.closest('.reading-scroll');
    if(!root||flat||typeof ResizeObserver==='undefined')return;
    return track(root,Array.from(root.querySelectorAll('.compose')));
  },[cover,slug,flat]);
}
