// The four screens illustrate the same visit. Render the same typeset UI
// at both scales, without sampling an enlarged screenshot of the original.
const paths = {
  home:'M2 11 12 2l10 9M5 9v12h5v-7h4v7h5V9',
  back:'M15 5l-7 7 7 7',
  next:'M3 12h18m-7-7 7 7-7 7',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4m-9 7h1m3 0h1m3 0h1m-9 3h1m3 0h1',
  ask:'M7 19H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-7l-5 3Zm2-11c0-4 6-4 6 0 0 2-3 2-3 4m0 3v.2',
  check:'m5 12 5 5L20 7',
  lock:'M7 10V7a5 5 0 0 1 10 0v3M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2Zm6 4v3',
  show:'M7 19H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-7l-5 3Zm3-11v6m4-6v6',
  wait:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 5v7l5 3',
  agree:'M17 14h2q2 0 2 2v6l-5-3h-6M6 15H4q-2 0-2-2V5q0-2 2-2h12q2 0 2 2v6q0 2-2 2h-6l-4 3Zm1-7 2 2 4-4',
  medicine:'M5 12 12 5c5-5 12 2 7 7l-7 7c-5 5-12-2-7-7ZM9 8l7 7',
  note:'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6m7-4 4 4-10 10-5 1 1-5Z',
  play:'M7 4v16l13-8Z'
};

export function visitScreen(h, kind, caption, enlarge) {
  const el = (name,...children) => h('span',{className:'mm-'+name},...children);
  const icon = name => h('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.55,
    strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:paths[name]}));
  const tile = (symbol,title,sub,selected) =>
    el('option'+(selected?' mm-chosen':''),el('symbol',icon(symbol)),el('stack',el('item',title),el('sub',sub)),el('tick',selected&&icon('check')));
  const action = (text,next=false) => el('primary',text,next&&icon('next'));
  const clips = (symbol,title,line,stamp) => el('glass mm-clip',
    el('row',icon(symbol),title),el('quote',line),
    el('clipbar',el('play',icon('play')),h('svg',{viewBox:'0 0 106 24',fill:'none',stroke:'currentColor',strokeWidth:2,strokeLinecap:'round','aria-hidden':true},
      ...[1,3,2,6,4,9,6,3,1,4,3,2,2,4,8,6,3,4,2,3,7,8,5,3,1,3,6,3,2,4,6,2,1,2,1].map((v,i)=>
        h('path',{key:i,d:'M'+(i*3+2)+' '+(12-v)+'v'+(v*2)}))),stamp));
  function contents(){
    switch(kind){
      case 'share': return el('flow',
        el('title','Choose what to share'),
        el('intro','Select the notes you want your clinician to see.'),
        el('glass mm-options',
          el('item','For this visit'),
          tile('calendar','Symptoms','Cycle changes and discomfort',false),
          tile('ask','Questions','What should we discuss next?',true)),
        el('glass mm-privacy',icon('lock'),el('stack',el('item','Always private'),el('sub','Diary entries, audio and transcripts stay out of this view.'))),
        action('Preview my question',true),el('secondary','Cancel'));
      case 'displayquestions': return el('flow',
        el('title','For my clinician'),
        el('intro','Only your selected question is visible.'),
        el('glass mm-question',el('symbol',icon('ask')),el('item','My question'),el('prompt','What should we discuss next?')),
        el('notice',icon('lock'),'On this screen only. Nothing sent.'),
        action('Close display'),el('secondary','Ask for a pause'));
      case 'pause': return el('flow',
        el('glass mm-request',
          el('pause-mark',icon('show')),el('title','I need a pause'),
          el('intro','Please stop and explain what happens next.')),
        el('glass mm-steps',el('item','Show this screen or ask aloud.'),
          el('row',...['show','wait','agree'].map((name,i)=>h('span',{className:'mm-step',key:name},
            el('symbol',icon(name)),['Ask to pause','Wait for a reply','Agree on what’s next'][i])))),
        el('notice','After you’ve talked it through'),action('We’ve agreed on the next step'),el('secondary','Back to my notes'));
      case 'memo': return el('flow',
        el('title','My visit notes'),el('intro','14 June 2025 · Draft from recording'),
        clips('medicine','Medication','“Take it after food.”','00:34–00:48'),
        clips('calendar','Follow-up','“Book a review in two weeks.”','01:42–01:55'),
        el('notice',icon('lock'),'Audio and transcripts stay private.'),
        action('Save notes'),el('secondary',icon('note'),'Edit my note'));
    }
  }
  const name={share:'Visit notes',displayquestions:'Your care, your choice',pause:'Visit support',memo:'After my visit'}[kind];
  function render(){
    return el('phone',el('screen mm-'+kind,
      el('petals',el('rose'),el('leaf'),el('stem'),el('leaf mm-left'),el('heart','+')),
      el('bar','9:41',h('svg',{viewBox:'0 0 72 14','aria-hidden':true,fill:'currentColor'},
        h('path',{d:'M1 9h3v4H1zM6 6h3v7H6zM11 3h3v10h-3zM16 1h3v12h-3zM25 5q9-8 18 0l-2 2q-7-6-14 0zm3 3q6-6 12 0l-2 2q-4-4-8 0zm3 3q3-3 6 0l-3 3Z'}),
        h('rect',{x:49,y:2,width:21,height:11,rx:3,stroke:'currentColor',fill:'none'}),h('rect',{x:50.5,y:3.5,width:18,height:8,rx:2}))),
      el('nav',el('back',icon('back')),name,el('home',icon('home'))),
      contents(),el('bottom')));
  }
  const trigger = enlarge ? h('button',{className:'mm-zoom',type:'button','aria-haspopup':'dialog',
    'aria-label':'Enlarge screen — '+caption,onClick:e=>enlarge({preview:render,caption},e.currentTarget)},render()) : render();
  return h('div',{className:'phone-state'},trigger,el('caption',caption));
}
