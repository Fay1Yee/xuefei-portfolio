const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const lerp=(a,b,t)=>a+(b-a)*t;
const cubic=(a,b,c,d,t)=>{const k=1-t;return k*k*k*a+3*k*k*t*b+3*k*t*t*c+t*t*t*d};
// One path for both directions. Lift the bottom edge over the lip before
// moving towards the camera. Position, rotation and size share the same clock.
export const previewHeight = 1.63;
export function transport({sheet,face,layer,slot,scale,at,rotation,timeline,reduced,back,done}){
  const start=sheet.position.clone(),from=sheet.quaternion.clone(),initial=face.scale.clone();
  const A=back?{x:slot[0],y:previewHeight,z:slot[2]}:start,B=back?start:at;
  const small=back?scale:initial,large=back?initial:{x:1,y:1};
  const q0=back?rotation:from,q1=back?from:rotation;
  const clock={value:back?1:0};
  function update(){
    const u=clock.value;
    const t=smooth((u-.19)/.81);
    const edge=2.32,peak=.42;
    // The vertical tangents meet at the apex. The sheet is still advancing
    // there, so the bend never feels like a second click.
    const y=u<peak?cubic(A.y,A.y+.49,edge,edge,u/peak)
                  :cubic(edge,edge,B.y,B.y,(u-peak)/(1-peak));
    const z=u<peak?cubic(A.z,A.z,A.z,.44,u/peak)
                  :cubic(.44,.44+(.44-A.z)*.73,B.z,B.z,(u-peak)/(1-peak));
    sheet.position.set(lerp(A.x,B.x,t),y,z);
    sheet.quaternion.slerpQuaternions(q0,q1,t);
    sheet.rotateZ(-.074*Math.sin(t*Math.PI));
    const fit=smooth((u-.355)/.645);
    face.scale.set(lerp(small.x,large.x,fit),lerp(small.y,large.y,fit),1);
    const label=face.children.find(child=>child.name==='IndexTab')
    if(label)label.scale.set(1-.15*fit,1-.595*fit,1)
    const image=face.children.find(child=>child.name==='PrintedCover')
    if(image){
      image.scale.y=face.scale.x/scale.x*scale.y/face.scale.y;
      if(image.material)image.material.opacity=1-smooth((u-.59)/.20)
    }
    if(layer.current)layer.current.style.opacity=String(smooth((u-.73)/.26));
  }
  timeline.to(clock,{value:back?0:1,duration:reduced?0:back?.54:.72,ease:'none',onUpdate:update}).call(done)
}
export const colors={
  momora:['#ba3563','#ffb8d5'], 'flowing-ink':['#59503b','#d8ceb4'],
  nio:['#026660','#63e2d1'],wondermates:['#be382b','#ffb201'],
  wisp:['#246633','#8bee63'],felo:['#97460c','#f4c753'],
  limiplay:['#1a4cc2','#f7d027'],paytag:['#5253a7','#bfb9ff'],
  'emotion-canvas':['#514d92','#bfcbec']
}
export function paperColor(slug){
  const [ink,tint]=colors[slug]||['#1645b9','#ffe039'];
  const print={momora:'#ffe3ee','flowing-ink':'#171814',nio:'#102932',wondermates:'#fff1d3',wisp:'#10291c',felo:'#f6cc64',limiplay:'#2153bc',paytag:'#e2e6fd','emotion-canvas':'#d5def3'}
  return {'--file-ink':ink,'--file-tint':tint,'--print':print[slug]||'#f6f7fa'}
}
export function settleHeader({hud,slug,phase,reduced}){
  if(!hud||phase!=='browse'||reduced||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const select=hud.querySelector('.work-selection'),rail=hud.querySelector('.work-file-strip')
  if(!select||!rail)return;
  const active=rail.querySelector('[aria-pressed=true]')
  if(!active)return;
  const index=Array.from(rail.children).indexOf(active)
  const old=hud.dataset.folder;
  const sign=index<Number(old)?-1:1;
  hud.dataset.folder=String(index)
  if(old==null){
    Array.from(rail.children).forEach((item,i)=>{
      item.animate([{opacity:0,translate:'0 16px',rotate:'-2deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],{duration:285,delay:Math.min(150,i*19),fill:'backwards',easing:'cubic-bezier(.18,.75,.18,1)'})
    })
  }
  if(old===String(index))return;
  for(const node of select.querySelectorAll('.work-kicker,h2,.work-selection__summary,.work-selection__no b')){
    node.getAnimations().forEach(animation=>animation.cancel())
    node.animate([{opacity:.2,translate:'0 '+sign*(node.matches('b')?18:10)+'px'},{opacity:1,translate:'0 0'}],{duration:232,easing:'cubic-bezier(.18,.8,.25,1)'})
  }
}
