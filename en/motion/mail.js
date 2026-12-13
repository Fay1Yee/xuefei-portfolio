// One native scroll range, with the unfolded letter as its resting position.
const reading = .46;
const bio = 'I study Industrial Design at the China Academy of Art.';
export function introduction(React, D) {
  const h = React.createElement;
  return h('div',{className:'letter-text'},
    h('h1',null,D.greeting),h('p',null,bio),h('p',null,D.focus),h('p',null,D.welcome));
}

export function Letter({React, D, entrance, finish, reduced, animate}) {
  const h = React.createElement;
  const frame = React.useRef(null), animation=React.useRef(null);
  const phase = React.useRef('opening'), direct = React.useRef(false);
  function cancel() {
    animation.current?.kill();
    animation.current=null;
  }
  function arrive() {
    if (phase.current==='done') return;
    cancel();
    phase.current='done';
    entrance.getState().setProgress(1);
    if(direct.current) entrance.getState().requestWork();
    finish();
  }
  function pose(progress) {
    const el=frame.current;
    if(!el||phase.current==='done')return;
    entrance.getState().setProgress(progress);
    el.style.setProperty('--entrance-progress',String(progress));
    el.dataset.step=progress<.38?'ready':progress<.605?'read':'land';
    if(progress>=.999)arrive();
  }
  function distance() {
    const el=frame.current;
    return Math.max(1,el.scrollHeight-el.clientHeight);
  }
  React.useLayoutEffect(()=>{
    const el=frame.current;
    if(phase.current==='done')return;
    function hold(){
      phase.current='reading';
      pose(reading);
    }
    if(reduced||phase.current!=='opening')hold();
    else {
      const driver={value:0};
      pose(0);
      animation.current=animate.to(driver,{value:reading,delay:.12,duration:1.14,ease:'power1.inOut',
        onUpdate:()=>pose(driver.value),onComplete:hold});
    }
    return cancel;
  },[reduced]);
  function proceed(toWork=false) {
    if(phase.current==='done')return;
    direct.current=toWork;
    cancel();
    if(reduced){arrive();return;}
    const start=entrance.getState().progress;
    phase.current='leaving';
    const driver={value:start};
    animation.current=animate.to(driver,{value:1,duration:Math.max(.4,(1-start)*2.75),ease:'power2.inOut',
      onUpdate:()=>{
        if(!frame.current)return;
        frame.current.scrollTop=distance()*Math.max(0,(driver.value-reading)/(1-reading));
        pose(driver.value);
      },onComplete:arrive});
  }
  function interrupt() {
    if(phase.current!=='leaving')return;
    cancel();
    direct.current=false;
    phase.current='reading';
  }
  function scroll() {
    if(phase.current==='leaving'||phase.current==='done')return;
    const amount=Math.min(1,Math.max(0,frame.current.scrollTop/distance()));
    if(phase.current==='opening'&&amount<.01)return;
    cancel();
    phase.current='reading';
    if(reduced) { if(amount>.16)arrive(); return; }
    pose(reading+amount*(1-reading));
  }
  const enter=()=>proceed(false);
  return h('section',{ref:frame,className:'entrance-scroll',tabIndex:0,'aria-label':D.label,
    onScroll:scroll,onWheel:interrupt,onTouchMove:interrupt,
    onKeyDown:e=>{if(e.target===frame.current&&['Enter',' '].includes(e.key)){e.preventDefault();enter();}}},
    h('div',{className:'entrance-track'},h('div',{className:'entrance-viewport'},
      h('header',{className:'entrance-tools'},
        h('span',null,'FAYE ZHOU / 2026'),
        h('div',null,h('button',{type:'button',onClick:()=>proceed(true)},'View all work ↗'))),
      h('div',{className:'entrance-copy'},introduction(React,D)),
      h('footer',{className:'entrance-footer'},
        h('button',{className:'entrance-scroll-cue',type:'button',onClick:enter},
          h('span',null,'Enter my studio'),h('b',{'aria-hidden':'true'},'↓'))))));
}

// The canvas is split at y=780 to match the two physical halves of the letter.
export function letterArt() {
  const page=document.createElement('canvas');
  page.width=1400;page.height=1560;
  const t=page.getContext('2d');
  const ink='#142844', blue='#1648cd', mono='"Anonymous Pro",monospace';
  const text=(s,y,font,color=ink,x=94)=>{
    t.fillStyle=color;t.font=font;t.fillText(s,x,y,1212);
  };
  t.fillStyle='#fffef8';t.fillRect(0,0,1400,1560);
  t.fillStyle='#ffda33';t.fillRect(94,78,34,34);
  text('A LETTER TO YOU',112,'700 48px '+mono,ink,158);
  t.fillStyle='#9caeb5'; t.fillRect(94,159,1212,3);
  t.letterSpacing='-9px';
  text('Hello,',361,'bold 191px Arial,sans-serif');
  text('I’m Faye.',562,'bold 194px Arial,sans-serif',blue);
  t.letterSpacing='0px';
  text('I study Industrial Design at the',683,'63px Arial,sans-serif');
  text('China Academy of Art.',757,'63px Arial,sans-serif');
  text('I explore interaction, physical',885,'63px Arial,sans-serif');
  text('objects and human–AI experiences.',959,'63px Arial,sans-serif');
  text('Here are a few things I have been',1080,'63px Arial,sans-serif');
  text('making. Take your time.',1156,'63px Arial,sans-serif');
  t.fillStyle='#a1afba';t.fillRect(94,1270,1212,3);
  text('Faye Zhou',1435,'700 68px '+mono,ink);
  // A small air-mail cancellation ties the paper to its envelope.
  t.save();t.translate(1165,1385);t.rotate(-.20);t.lineWidth=5;t.strokeStyle=blue;
  t.beginPath();t.arc(0,0,114,0,Math.PI*2);t.stroke();
  t.beginPath();t.moveTo(-72,-18);t.lineTo(66,-31);t.lineTo(0,53);t.lineTo(-8,15);
  t.lineTo(-72,-18);t.moveTo(-8,15);t.lineTo(66,-31);t.stroke();
  for(let i=-1;i<=1;i++){
    t.beginPath();t.moveTo(-98,i*31);t.bezierCurveTo(-158,32+i*31,-200,-32+i*31,-257,i*31);t.stroke();
  }
  t.restore();
  return page;
}
