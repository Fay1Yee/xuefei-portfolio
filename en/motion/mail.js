import {filmButton} from './intro/player.js?build=rack28';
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
    el.toggleAttribute('data-exit',progress>.463);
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
      animation.current=animate.to(driver,{value:reading,delay:.06,duration:1.08,ease:'none',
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
    animation.current=animate.to(driver,{value:1,duration:Math.max(.18,(1-start)*2.04),ease:'none',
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
        h('div',{className:'rack-letter-actions'},filmButton(h,'letter'),h('button',{type:'button',onClick:()=>proceed(true)},'View all work ↗'))),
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
  const ink='#182e47', blue='#1746bb';
  const serif='"Instrument Serif", Georgia, serif', sans='"Instrument Sans", sans-serif';
  const text=(s,y,font,color=ink,x=94)=>{
    t.fillStyle=color; t.font=font;
    while(t.measureText(s).width>1210 && /[0-9]+px/.test(font)){
      font=font.replace(/([0-9]+)px/,(_,n)=> (Number(n)-1)+'px');t.font=font;
    }
    t.fillText(s,x,y);
  };
  t.fillStyle='#fffdf6';t.fillRect(0,0,1400,1560);
  t.fillStyle='#ffda33';t.fillRect(94,84,31,31);
  t.letterSpacing='5px';
  text('A LETTER TO YOU',115,'560 42px '+sans,ink,155);
  t.letterSpacing='0px';
  t.fillStyle='#a1b1bc'; t.fillRect(94,167,1212,2);
  text('Hello, I’m Faye.',422,'italic 400 204px '+serif,blue,90);
  const body='430 66px '+sans;
  text('I study Industrial Design at the',603,body);
  text('China Academy of Art.',687,body);
  text('I explore interaction, physical',873,body);
  text('objects and human–AI experiences.',957,body);
  text('Here are a few things I have been',1090,body);
  text('making. Take your time.',1174,body);
  t.fillStyle='#a1b1bc';t.fillRect(94,1260,1212,2);
  text('Faye Zhou',1434,'italic 400 103px '+serif,ink,94);
  // A small air-mail cancellation ties the paper to its envelope.
  t.save();t.translate(1187,1402);t.rotate(-.20);t.scale(.89,.89);t.lineWidth=5;t.strokeStyle=blue;
  t.beginPath();t.arc(0,0,114,0,Math.PI*2);t.stroke();
  t.beginPath();t.moveTo(-72,-18);t.lineTo(66,-31);t.lineTo(0,53);t.lineTo(-8,15);
  t.lineTo(-72,-18);t.moveTo(-8,15);t.lineTo(66,-31);t.stroke();
  for(let i=-1;i<=1;i++){
    t.beginPath();t.moveTo(-98,i*31);t.bezierCurveTo(-158,32+i*31,-200,-32+i*31,-257,i*31);t.stroke();
  }
  t.restore();
  return page;
}

// Back of the lower leaf, visible only as the paper folds.
export function reverseArt(){
  const page=document.createElement('canvas');
  page.width=1120;page.height=626;
  const ctx=page.getContext('2d');
  ctx.fillStyle='#fffdf6';ctx.fillRect(0,0,1120,626);
  ctx.strokeStyle='#acbcc8';ctx.lineWidth=2;
  ctx.strokeRect(40,40,1040,546);
  ctx.fillStyle='#1746bb';
  ctx.textAlign='center';ctx.font='italic 400 139px "Instrument Serif",Georgia,serif';
  ctx.fillText('Faye Zhou',560,346);
  ctx.fillStyle='#132a4a';
  ctx.font='530 24px "Instrument Sans",sans-serif';ctx.letterSpacing='5px';
  ctx.fillText('INDUSTRIAL DESIGN   /   2026',560,418);
  ctx.fillStyle='#ffda33';ctx.fillRect(547,155,26,26);
  return page;
}
