import {hasOriginals,independentPages,useJourneyFilm} from './independent.js?build=original18';
import {ChapterStory,useChapterScroll,headings} from './scroll.js?build=original18';
import {useUnfold,TrialFilm} from './reveal.js?build=original18';
// The chapter index belongs to the published file. Studies follow their board.
const studyChapter = {'flowing-ink':'04',wondermates:'03',wisp:'05'};

function GuardComparison({React,readable,ObjectStudy}) {
  const h=React.createElement;
  const [open,setOpen]=React.useState(false);
  return h('details',{
    className:'guard-comparison',
    onToggle:event=>setOpen(event.currentTarget.open)
  },
    h('summary',null,'Compare guard shapes'),
    open && h(ObjectStudy,{React,project:'wisp',readable})
  );
}

export function ReaderPages({React,project,readable,enlarge,titleRef,InkStudy,ObjectStudy}) {
  const h=React.createElement;
  const {slug,title,chapters,role,timeframe,status,document:paper,presentation}=project;
  const links=paper?[paper]:(project.links||[]);
  const flat=!enlarge;
  const facts=[['Role',role],['Period',timeframe],['Context',status!==role?status:null]];
  const overview=h('header',{className:'reading-title'},
    h('p',null,project.eyebrow||project.type),
    h('h1',{ref:titleRef,tabIndex:-1,className:flat?'project-title':undefined},title),
    h('p',null,project.summary),
    h('dl',null,facts.map(([label,value])=>value && h('div',{key:label},
      h('dt',null,label),h('dd',null,value)))),
    links.map(link=>h('p',{className:'reading-document',key:link.href},
      h('a',{href:link.href,target:'_blank',rel:'noreferrer'},link.label+' ↗'))),
    presentation && h('p',{className:'reading-document'},
      h('a',{href:presentation.href,target:'_blank',rel:'noreferrer'},
        'Read in full screen '+presentation.pages+' pages ↗'),
      h('a',{href:presentation.download},'Download original presentation ↓'))
  );

  function board(image,index) {
    const img=h('img',{
      src:image.src, alt:image.alt, width:1684, height:595,
      loading:index===0?'eager':'lazy', decoding:'async'
    });
    const label=image.caption||image.alt;
    const zoom=flat
      ? h('a',{className:'reading-image',href:image.src,target:'_blank',rel:'noreferrer',
          'aria-label':'Open full-size image: '+label},img)
      : h('button',{className:'reading-image',type:'button',
          onClick:event=>enlarge(image,event.currentTarget),
          'aria-label':'Enlarge: '+label,'aria-haspopup':'dialog'},img);
    return h('figure',{key:image.src,className:[flat?"project-image":"",index?"source-print":""].join(" ")},
      image.video?h('video',{controls:true,playsInline:true,preload:'none',
          poster:image.src,src:image.video,'aria-label':label}):zoom,
      h('figcaption',null,h('span',null,index===0?label:'Full board '+chapters[index].number),!image.video && h('span',{
        className:'reader-zoom-hint','aria-hidden':true},index?'Full board ↗':flat?'Full size ↗':'Enlarge ↗'))
    );
  }

  function study(number) {
    if (studyChapter[slug]!==number) return null;
    if (slug==='flowing-ink') return h(InkStudy,{React,readable});
    if (slug==='wondermates') return h(ObjectStudy,{React,project:slug,readable});
    return h(GuardComparison,{React,readable,ObjectStudy});
  }

  const cover=React.useRef(null);
  const standalone=hasOriginals(slug);
  useUnfold(React,cover,standalone?null:slug,readable,flat);
  useJourneyFilm(React,cover,slug,readable);
  useChapterScroll(React,cover,slug,flat);
  if(standalone)return independentPages({React,project,cover,titleRef,enlarge});
  const pages=chapters.map((chapter,index)=>h('section',{
      key:chapter.number, ref:index===0?cover:undefined, id:'chapter-'+slug+'-'+index,
      'data-chapter':index,'data-volume':slug, className:index?'reading-chapter body-chapter':'reading-chapter'
    },
    index===0?overview:h('div',{className:'chapter-sign'},
      h('span',null,chapter.number),h('h2',{tabIndex:-1},headings[slug]?.[index-1] || chapter.title),
      chapter.images.map(image=>board(image,index))),
    index===0 && chapter.images.map(image=>board(image,index)),
    index>0 && h(ChapterStory,{React,slug,part:chapter.number,image:chapter.images[0]}),
    chapter.body && index===0 && h('p',{className:'reader-outcome'},chapter.body),
    chapter.video && h('figure',null,h('video',{
        controls:true,playsInline:true,preload:'none',poster:chapter.images[0]?.src,
        src:chapter.video,'aria-label':title+' / '+chapter.title+' demonstration'
      }),h('figcaption',null,title+' / Prototype demonstration')),
    ((slug==="wisp"&&chapter.number==="06")||(slug==="wondermates"&&chapter.number==="05")) && h(TrialFilm,{React,slug,readable}),
    study(chapter.number),
    chapter.body && index>0 && h('p',{className:'reader-outcome'},chapter.body),
    slug==='emotion-canvas' && ['01','colours','screen'].map(part=>
      h(ChapterStory,{key:part,React,slug,part,image:chapter.images[0]}))
  ));
  // Return siblings so the original scroll and resize observers still see each chapter.
  return flat?h('div',{className:'reader-flat'},pages):h(React.Fragment,null,pages);
}
