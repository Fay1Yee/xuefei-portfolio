import {independentPages,useJourneyFilm} from './independent.js?build=gesture21';
import {useChapterScroll} from './scroll.js?build=gesture21';
import {TrialFilm} from './reveal.js?build=gesture21';
// The chapter index belongs to the published file. Keep each study with its corresponding chapter.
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
  const {slug}=project;
  function study(number) {
    if (studyChapter[slug]!==number) return null;
    if (slug==='flowing-ink') return h(InkStudy,{React,readable});
    if (slug==='wondermates') return h(ObjectStudy,{React,project:slug,readable});
    return h(GuardComparison,{React,readable,ObjectStudy});
  }

  const cover=React.useRef(null);
  useJourneyFilm(React,cover,slug,readable);
  useChapterScroll(React,cover,slug,!enlarge);
  const trial=number=>((slug==='wisp'&&number==='06')||(slug==='wondermates'&&number==='05'))
    ?h(TrialFilm,{React,slug,readable}):null;
  return independentPages({React,project,cover,titleRef,enlarge,study,trial});
}
