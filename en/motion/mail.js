// The cards, hit targets and file tabs share the original project order.
const prints = [
  {file:1, slug:'flowing-ink', title:'Flowing Ink', full:'Flowing Ink Resonator', accent:'#1e393f'},
  {file:3, slug:'wondermates', title:'WonderMates', full:'WonderMates', accent:'#ba3022'},
  {file:4, slug:'wisp', title:'WISP', full:'WISP', accent:'#1846c9'}
];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = x => Math.max(0,Math.min(1,x));
const smooth = x => { x=clamp(x); return x*x*(3-2*x); };
const spring = x => 1 - Math.exp(-6.7*x)*(Math.cos(6.6*x)+.7*Math.sin(6.6*x));
const controls = [];
const pointer = {x:0,y:0};
let hovered = -1;
let wake = () => {};
export const mail = {
  choice:null,
  launch(index) {
    if (this.choice !== null) return false;
    this.choice = index;
    wake();
    return true;
  },
  reset() { this.choice = null; hovered = -1; wake(); }
};

// Project all four corners of each moving print into native, focusable buttons.
// A native scroll or pinch can start anywhere, including on a photograph.
export function PrintTargets({React, pick}) {
  const h = React.createElement;
  function hover(i) { hovered = i; wake(); }
  return h('div',{className:'print-targets',role:'group','aria-label':'Open a featured project'},
    prints.map(({file,full},i) => h('button',{
      type:'button', key:file, ref:button => { controls[i] = button; },
      'aria-label':'Open ' + full, 'data-project':prints[i].slug,
      onPointerEnter:e => { if (e.pointerType !== 'touch') hover(i); },
      onPointerLeave:() => hover(-1), onFocus:e => { if(e.currentTarget.matches(':focus-visible')) hover(i); }, onBlur:() => hover(-1),
      onClick:() => pick(file)
    })));
}

function paper(w,h) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  return canvas.getContext('2d');
}

function makePrint(item, texture, wakeUp) {
  const height = item.file===3?940:790;
  const ctx = paper(800,height);
  const {title,slug,file,accent} = item;
  const tex = texture(ctx.canvas);
  const img = new Image();
  ctx.fillStyle='#fffdf3';
  ctx.fillRect(0,0,800,height);
  ctx.fillStyle=accent;
  ctx.font='700 69px Arial,sans-serif';
  ctx.letterSpacing='-3px';
  ctx.fillText(title,file===4?70:35,89,592);
  ctx.letterSpacing='0px';
  ctx.font='bold 54px "Anonymous Pro",monospace';
  ctx.fillText('0'+(file+1),file===1?647:685,83);
  ctx.fillStyle='#d9e0dc'; ctx.fillRect(28,120,744,497);
  img.onload=()=>{
    ctx.drawImage(img,28,120,744,497);
    tex.needsUpdate=true;
    wakeUp();
  };
  img.src=new URL('./prints/'+slug+'.webp',import.meta.url).href;
  return tex;
}

function printEnvelope() {
  const ctx=paper(1800,1130);
  ctx.fillStyle='#fffdf4'; ctx.strokeStyle='#fffdf4';
  ctx.font='bold 180px Arial,sans-serif';
  ctx.letterSpacing='-9px';
  ctx.fillText('Faye Zhou',90,913);
  ctx.letterSpacing='1px';
  ctx.font='bold 41px "Anonymous Pro",monospace';
  ctx.fillText('INDUSTRIAL & INTERACTION DESIGN',103,1011);
  // The postal cancellation and paper plane sit on the front of the actual envelope.
  ctx.save();ctx.translate(1412,844);ctx.rotate(-.18);
  ctx.lineWidth=6;
  for(const radius of [157,124]) {
    ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();
  }
  ctx.textAlign='center';ctx.font='bold 33px "Anonymous Pro",monospace';
  ctx.fillText('HANGZHOU',0,-60);
  ctx.fillText('2026',0,92);
  ctx.lineJoin='round';ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-78,-13);ctx.lineTo(80,-30);ctx.lineTo(5,51);ctx.lineTo(-7,18);
  ctx.lineTo(-78,-13);ctx.moveTo(-7,18);ctx.lineTo(80,-30);ctx.stroke();
  for (let n=-1;n<=1;n++) {
    ctx.beginPath();ctx.moveTo(-103,n*33);ctx.bezierCurveTo(-187,42+n*33,-231,-42+n*33,-326,n*33);ctx.stroke();
  }
  ctx.restore();
  return ctx.canvas;
}

export function createMail({React, CanvasTexture, SRGB, Vector, Box}) {
  const h=React.createElement;
  function texture(source) {
    const tex=new CanvasTexture(source); tex.colorSpace=SRGB; tex.anisotropy=4;
    return tex;
  }
  const point = new Vector();
  function printGeometry(item,i,art,refs) {
    const height=art.image.height/art.image.width;
    const offset=(.9875-height)/2;
    return h('group',{key:item.slug,ref:m=>{refs[i]=m;},name:'Print '+item.title},
      h(Box,{size:[1,height,.012],at:[0,offset,0],radius:.006,color:'#f6f1e4',rough:.94}),
      h('mesh',{position:[0,offset,.007]},
        h('planeGeometry',{args:[1,height]}),
        h('meshBasicMaterial',{map:art,toneMapped:false})));
  }

  function useMail(invalidate,phase) {
    const state=React.useRef({start:0,last:0,x:0,y:0,lift:[0,0,0],refs:[]}).current;
    const [ink, ...images]=React.useMemo(()=>[texture(printEnvelope()),
      ...prints.map(p=>makePrint(p,texture,invalidate))],[invalidate]);
    React.useEffect(()=>{
      if(phase !== 'reveal') return;
      state.start=performance.now();
      wake=invalidate;
      function follow(e) {
        if(e.pointerType==='touch'||reduced.matches) return;
        pointer.x=clamp(e.clientX/innerWidth)*2-1;
        pointer.y=1-clamp(e.clientY/innerHeight)*2;
        invalidate();
      }
      function clear(){pointer.x=pointer.y=0; hovered=-1;invalidate();}
      window.addEventListener('pointermove',follow,{passive:true});
      document.documentElement.addEventListener('pointerleave',clear);
      reduced.addEventListener('change',clear);
      invalidate();
      return ()=>{
        wake=()=>{};
        window.removeEventListener('pointermove',follow);
        document.documentElement.removeEventListener('pointerleave',clear);
        reduced.removeEventListener('change',clear);
      };
    },[phase,invalidate,state]);

    function frame(group,camera,size,progress,land) {
      const {width:w,height:h}=size;
      const now=performance.now();
      const age=Math.max(0,(now-state.start)/1000);
      const still=reduced.matches;
      const dt=Math.min(.06,(now-state.last)/1000);
      state.last=now;
      const follow=1-Math.exp(-10*dt);
      const isFlying=mail.choice !== null;
      const ready=phase==='reveal'&&progress < .115;
      const opening=still||!state.start?1:spring(clamp(age/.92));
      const spread=1-smooth(progress/(isFlying?.53:.16));
      const small=w<700;
      const intensity=still?0:spread;
      state.x+=(pointer.x-state.x)*follow;
      state.y+=(pointer.y-state.y)*follow;
      let moving=age<1.65||Math.abs(pointer.x-state.x)+Math.abs(pointer.y-state.y)>.001;
      if(phase==='reveal'&&spread>0) {
        group.rotateY((state.x*.115-.24*(1-opening))*intensity);
        group.rotateX((-state.y*.09+.28*(1-opening))*intensity);
        group.rotateZ((.19*(1-opening)+.018*state.x)*intensity);
        group.scale.multiplyScalar(1-.28*(1-opening)*intensity);
        group.translateY(-.63*(1-opening)*intensity);
        group.updateWorldMatrix(true,false);
      }
      for (let i=0;i<3;i++) {
        const print=state.refs[i],button=controls[i],slot=i-1;
        if(!print)continue;
        const selected=mail.choice===prints[i].file;
        const open=still?1:spring(clamp((age-.22-(slot===0?.115:slot<0?.04:.19))/1.11));
        const goal=ready&&hovered===i?1:0;
        state.lift[i]+=(goal-state.lift[i])*(still?1:1-Math.exp(-14*dt));
        if(Math.abs(goal-state.lift[i])>.001) moving=true;
        const rise=still?0:state.lift[i];
        const fly=selected?smooth(progress/.63):0;
        const lift=open*spread;
        print.visible=phase==='reveal'&&(spread>0||fly>0&&fly<1);
        const usable=ready&&!isFlying&&lift>.65;
        if(button) {
          button.hidden=!usable;
          button.dataset.raised=goal?'true':'false';
        }
        if(!print.visible)continue;
        const motion=still?0:Math.sin(Math.min(age,1.6)*Math.PI/1.6);
        const scale=(small?.82:1.02)*(1+rise*.065);
        const sx=small?.707:.90;
        print.scale.setScalar(scale);
        print.position.set(
          slot*sx*lift+state.x*.045*intensity,
          -.04+lift*((small?.967:.984)-Math.abs(slot)*(small?.103:.122)+rise*(slot===0?.11:.155))+fly*2.8,
          (slot===0?-.049:-.125)+.022*rise+fly*.28
        );
        print.rotation.set(-.035*lift+state.y*.07*intensity,
          -slot*.075*lift+.04*state.x*intensity,
          -slot*(small?.21:.28)*lift*(1-rise*.58)+.028*state.x*intensity+motion*.025*slot);
        if(!button||!usable)continue;
        // The area under the envelope is occluded and cannot be selected.
        print.updateWorldMatrix(false,false);
        const corners=[];
        for(const [x,y] of [[-.5,.49],[.5,.49],[.5,-.22],[-.5,-.22]]){
          point.set(x,y,.008).applyMatrix4(print.matrixWorld).project(camera);
          corners.push([(point.x+1)*w/2,(1-point.y)*h/2]);
        }
        const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1]);
        const x=Math.min(...xs),y=Math.min(...ys);
        button.style.cssText='left:'+x+'px;top:'+y+'px;width:'+(Math.max(...xs)-x)+'px;height:'+(Math.max(...ys)-y)+'px;clip-path:polygon('+corners.map(([u,v])=>(u-x)+'px '+(v-y)+'px').join(',')+')';
      }
      if (moving&&!still&&phase==='reveal'&&spread>0) invalidate();
    }
    const artwork=h(React.Fragment,null,
      ...prints.map((item,i)=>printGeometry(item,i,images[i],state.refs)),
      h('mesh',{position:[0,0,.036]},
        h('planeGeometry',{args:[1.8,1.13]}),
        h('meshBasicMaterial',{map:ink,transparent:true,depthWrite:false,alphaTest:.03,toneMapped:false})));
    return {frame,artwork};
  }
  return useMail;
}
