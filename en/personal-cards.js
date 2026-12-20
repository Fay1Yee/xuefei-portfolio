import {filmButton} from './motion/intro/player.js?build=rack28';
// A personal note, the three tracks on the recorder, and a reply address.
// The desk and its non-WebGL alternative use the same content and controls.
const asset=path=>new URL(path,import.meta.url).href;
const portrait=asset('./scene/assets/profile/xuefei-portrait.webp');
const tracks=[
  {name:'Research',title:'What does rowing add?',project:'Flowing Ink Resonator',
   story:'In our pilot, six people shaped the same sounds by rowing and by pressing keys. They described feeling more immersed when rowing. Keys made it easier to repeat a sound.',
   methods:'Paired trials, interviews, thematic analysis',tools:'TouchDesigner, Max/MSP, MIDI keyboard',
   art:asset('./motion/skills/rowing-and-keys.jpg'),width:761,height:670,
   alt:'Two setups from our study. A participant faces the canal projection, then uses a keyboard to control the same sounds.'},
  {name:'Prototype',title:'A controller for my phone',project:'LIMIPLAY',
   story:'I printed the case and wired the joystick, dial and button to a breadboard. Then I programmed the tiny screen above the controls to animate Pixiu, my pixel companion.',
   methods:'3D printing, circuit assembly, firmware',tools:'ESP32-C6, Arduino, TFT display',
   art:asset('./motion/library/play-bench.webp'),width:932,height:740,
   alt:'Two printed LIMIPLAY cases, with a joystick, dial and button wired up on my workbench.'},
  {name:'Interaction',title:'Who’s speaking?',project:'WonderMates',
   story:'I paired each line with a gesture. Star swivels as it imagines a train track. Wizard backs up and turns to explain the hook.',
   methods:'Motion design, turn-taking, projection mapping',tools:'Overhead camera, projector, two wheeled robots',
   art:asset('./motion/skills/wondermates-turns.jpg'),film:asset('./motion/skills/wondermates-turns.mp4'),
   width:1280,height:720,alt:'Star, in yellow, swivels. Wizard, in blue, backs away and turns. The projected line follows the speaker.'}
];

// Original tabletop take, frames 258–408 at 30 fps. The dialogue comes from
// the simultaneous projection recording. Wizard starts at source frame 334.
function RobotTrial({R,item,active}){
  const h=R.createElement;
  const film=R.useRef(null);
  const [speaker,setSpeaker]=R.useState(0);
  const [failed,setFailed]=R.useState(false);
  R.useEffect(()=>{
    const el=film.current;
    if(!el||!active||failed)return;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const pause=()=>{if(reduced.matches||document.hidden)el.pause()};
    if(!reduced.matches&&!document.hidden)el.play().catch(()=>{});
    reduced.addEventListener('change',pause);
    document.addEventListener('visibilitychange',pause);
    return ()=>{
      reduced.removeEventListener('change',pause);
      document.removeEventListener('visibilitychange',pause);
      el.pause();
    };
  },[active,failed]);
  const sync=e=>setSpeaker(e.currentTarget.currentTime<(334-258)/30?0:1);
  const line=(id,name,words)=>h('span',{'data-speaking':!failed&&speaker===id},h('b',null,name),h('span',null,words));
  return h('figure',{className:'robot-trial'},
    failed?h('img',{src:item.art,width:item.width,height:item.height,alt:item.alt}):
      h('video',{ref:film,src:item.film,poster:item.art,width:item.width,height:item.height,
        playsInline:true,preload:'auto',muted:true,controls:true,tabIndex:0,
        'aria-label':item.alt,onTimeUpdate:sync,onSeeked:sync,onError:()=>setFailed(true)}),
    h('figcaption',null,
      line(0,'Star','It looks like a little train track!'),
      line(1,'Wizard','I think the hook helps you start at an edge.')));
}
const names={about:'About',skills:'Skills',contact:'Contact'};
function rotary(h){
  return h('svg',{className:'note-dial',viewBox:'0 0 340 156','aria-hidden':true,fill:'none',stroke:'currentColor',strokeWidth:2},
    h('path',{className:'dial-wire',pathLength:1,d:'M-6 117 H20 C37 117 40 75 26 75 C10 75 20 117 49 117 C65 117 69 75 55 75 C39 75 49 117 78 117 C94 117 98 75 84 75 C68 75 78 117 107 117 C123 117 127 75 113 75 C97 75 107 117 136 117 C176 117 167 78 190 78'}),
    h('circle',{cx:260,cy:78,r:70}),h('circle',{cx:260,cy:78,r:35}),
    h('g',{className:'dial-turn'},...Array.from({length:10},(_,i)=>{
      const a=(57+i*31)*Math.PI/180;
      return h('circle',{key:i,cx:260+53*Math.cos(a),cy:78+53*Math.sin(a),r:10.4,fill:'currentColor',stroke:'none'})
    })),
    h('path',{d:'M285 99l27 31 10-12-31-24z',fill:'currentColor'}),
    h('path',{strokeWidth:2.7,d:'M242 89l36-22-15 29-5-13-16 6Zm16-6 20-16',strokeLinejoin:'round'}));
}

export function PersonalCard({React:R,store,profile,archive,catalog,id,width,height}) {
  const {phase,send,module,select}=store();
  return R.createElement(StudioNote,{R,profile,archive,catalog,id,width,height,current:module,select,active:phase==='reading',close:()=>send('BACK')});
}
export function FlatNote({React:R,...props}){
  const [current,select]=R.useState(0);
  return R.createElement(StudioNote,{...props,R,current,select,flat:true,active:true});
}
function StudioNote({R,profile,archive,catalog,id,width,height,current,select,active,close,flat}){
  const h=R.createElement;
  const box=(className,...children)=>h('div',{className},...children);
  const p=text=>h('p',null,text);
  const details=(title,...children)=>h('details',{className:'note-more'},h('summary',null,title),box('note-history',...children));
  const ref=R.useRef(null), address=R.useRef(null), timer=R.useRef(null);
  const [status,setStatus]=R.useState('');
  // Warm just the three stills as the recorder opens. The camera take is
  // requested only when the Interaction tab mounts.
  R.useEffect(()=>{
    if(id!=='skills')return;
    for(const track of tracks){
      const image=new Image();
      image.src=track.art;
      image.decode?.().catch(()=>{});
    }
  },[id]);
  const uid=R.useId();
  const title=uid+'-title';
  R.useEffect(()=>{
    if(active&&!flat)ref.current?.querySelector('.pc-return')?.focus({preventScroll:true});
    return ()=>clearTimeout(timer.current);
  },[active,flat]);
  const field=(name,value)=>h('div',{key:name},h('dt',null,name),h('dd',null,value));
  function about(){
    return h(R.Fragment,null,
      box('note-signature',
        box('note-photo',h('img',{src:portrait,alt:'Faye’s pixel portrait',draggable:false})),
        box('note-intro',h('h1',{id:title,style:{fontSize:'min(8.3cqw, 59px)'}},'Xuefei (Faye) Zhou'),p('Industrial & interaction design'))),
      filmButton(h,'about'),
      box('note-bio',
        p('I study Industrial Design at China Academy of Art in Hangzhou. I make physical objects and interactive systems, and I explore how people work and play with AI.'),
        p('Sometimes I start with a sound I remember from the canal back home. Sometimes it’s a question, like how to ask for a pause during a medical exam. I build prototypes to see what people do next.')),
      box('note-more-list',
        details('Education & experience',
          h('article',null,h('h2',null,archive.education.school),p(archive.education.programme),
            h('ul',null,...archive.education.facts.map(f=>h('li',{key:f},f)))),
          ...archive.experience.map(job=>h('details',{className:'note-entry',key:job.id},
            h('summary',null,h('small',null,job.period),h('span',null,job.title)),
            box('entry-body',h('strong',null,job.role),p(job.description),job.result&&p(job.result))))),
        details('Recognition',h('ul',null,...archive.awards.map(a=>h('li',{key:a},a))))));
  }
  function skills(){
    const item=tracks[current]||tracks[0];
    function tabKey(e){
      const next={ArrowRight:(current+1)%3,ArrowLeft:(current+2)%3,Home:0,End:2}[e.key];
      if(next===undefined)return;
      e.preventDefault();e.stopPropagation();select(next);
      ref.current.querySelectorAll('[role=tab]')[next].focus({preventScroll:true});
    }
    return h(R.Fragment,null,
      h('h1',{id:title},'How I work'),
      h('div',{className:'note-track',role:'tablist','aria-label':'Skills',style:{'--track':current}},
        ...tracks.map((t,k)=>h('button',{type:'button',role:'tab',key:t.name,'aria-selected':k===current,'aria-controls':uid+'-panel',id:uid+'-tab'+k,
          tabIndex:k===current?0:-1,onKeyDown:tabKey,onClick:()=>select(k)},t.name))),
      h('div',{className:'note-page',role:'tabpanel',tabIndex:0,id:uid+'-panel','aria-labelledby':uid+'-tab'+current},
        h('div',{className:'note-focus',key:current,'data-track':current},
          box('note-story',h('small',null,item.project),h('h2',null,item.title),p(item.story)),
          item.film?h(RobotTrial,{R,item,active}):
            h('figure',null,h('img',{src:item.art,width:item.width,height:item.height,alt:item.alt}))),
        h('dl',null,field('Methods',item.methods),field('Tools',item.tools))),
      flat&&details('All skills & tools',...catalog.map(t=>h('article',{key:t.no},h('h2',null,t.title),p(t.desc),h('dl',null,...t.rows.map(r=>field(r.k,r.v)))))));
  }
  function contact(){
    const href='mailto:'+profile.email;
    async function copy(){
      clearTimeout(timer.current);
      try{
        await navigator.clipboard.writeText(profile.email);
        setStatus('Address copied');
      }catch{
        const selection=window.getSelection();
        if(selection&&address.current){
          const range=document.createRange();range.selectNodeContents(address.current);
          selection.removeAllRanges();selection.addRange(range);
          setStatus('Address selected. Use Copy on your device.');
        }else setStatus('Select the address to copy it.');
      }
      timer.current=setTimeout(()=>setStatus(''),3500);
    }
    return h(R.Fragment,null,
      box('note-welcome',h('h1',{id:title},'Say hello'),rotary(h)),
      box('note-invite',p('I’d love to hear what caught your eye. If you have a question about a project or an idea we could explore together, write to me.')),
      box('note-direct',
        h('a',{className:'note-address',href,ref:address},profile.email),
        box('note-actions',h('a',{href},'Write an email',h('span',{'aria-hidden':true},' ↗')),
          h('button',{'data-copy':'',type:'button',onClick:copy},'Copy address')),
        h('span',{className:'note-status',role:'status','aria-live':'polite'},status)),
      box('note-from',h('em',null,'Faye Zhou'),h('span',null,'Hangzhou, China')));
  }
  function onKeyDown(e){
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
    if(e.key!=='Tab'||flat)return;
    const all=[...ref.current.querySelectorAll('button,a[href],summary,[tabindex="0"]')].filter(n=>n.tabIndex>=0&&n.getClientRects().length);
    if(e.shiftKey&&e.target===all[0]){e.preventDefault();all.at(-1)?.focus()}
    else if(!e.shiftKey&&e.target===all.at(-1)){e.preventDefault();all[0]?.focus()}
  }
  const attrs=flat?{}:{role:'dialog','aria-modal':true};
  return h('section',{className:'personal-card studio-note pc-'+id+(flat?' flat-note':' spatial-sheet'),ref,style:{width,height},...attrs,'aria-labelledby':title,
    tabIndex:-1,onKeyDown,'data-current':active?'yes':'no'},
    h('header',{className:'note-top'},h('span',null,names[id]),h('button',{className:'pc-return',type:'button',onClick:close},'Back to studio',h('span',{'aria-hidden':true},' ×'))),
    box('pc-scroll',box('note-inner',id==='about'?about():id==='skills'?skills():contact())));
}
