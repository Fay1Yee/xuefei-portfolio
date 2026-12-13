// The little paper plane belongs to the postmark. Its flight and the fold
// share the native scroll position, including when the visitor scrolls back.
const clamp=t=>Math.min(1,Math.max(0,t));
const smooth=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
function curve(t,a,b,c,d){
  const q=1-t
  return q*q*q*a+3*q*q*t*b+3*q*t*t*c+t*t*t*d;
}
function path(t,w,h,sx,sy){
  // Unit Bézier tangents at the bank keep the heading continuous.
  const right=Math.min(w*.405, sx+w*.222), crown=h*.245;
  const apex=Math.min(w*.205,right*.75), lift=Math.min(w*.174,136);
  const ax=apex,ay=crown;
  if(t<.49) {
    const k=t/.49;
    return [curve(k,sx,right,right,ax),curve(k,sy,sy+(ay-sy)*.23,ay,ay)];
  }
  const k=(t-.49)/.51;
  return [curve(k,ax,ax-(right-ax)*1.04,-w*.19,-w*.122),curve(k,ay,ay,ay-lift*.52,h*.16)];
}
const nose=[.64,0,0],keel=[-.38,0,-.225],lower=[-.41,-.038,.025],upper=[-.41,.038,.025];
const facets=[
 ['#1948ba',[nose,[-.58,.51,.16],upper]],
 ['#c0d8ff',[nose,upper,keel]],['#102e7e',[nose,keel,lower]],
 ['#3068ec',[nose,lower,[-.58,-.51,.16]]],
 ['#ffdd49',[[.615,0,.004],[-.55,-.5,.167],[-.515,-.426,.151]]],
 ['#f8faff',[[.605,0,.006],[-.475,.42,.146],[-.55,.494,.168]]],
 ['#153aa6',[[.63,0,.004],lower,upper]]
].map(([color,faces])=>[color,new Float32Array(faces.flat())]);
export function PostPlane({React:R,frame,entrance,scene}){
  const h=R.createElement,root=R.useRef(),craft=R.useRef(),dashes=R.useRef();
  const trail=R.useMemo(()=>new Float32Array(6*30),[]);
  frame(({camera,size})=>{
    const g=root.current;if(!g)return;
    const p=entrance.getState().progress;
    g.visible=p>.46&&p<.995&&!scene.getState().scene.reduced;
    if(!g.visible){
      // Warm the paper materials while the envelope is still sealed.
      if(!g.userData.warm) {g.userData.warm=true;g.visible=true;g.scale.setScalar(.00001);g.position.set(0,-500,0)}
      return;
    }
    const t=clamp((p-.46)/.535),w=size.width,H=size.height;
    const top=H<490?64:w<700?93:95,bottom=H<490?69:w<700?94:114;
    const fit=Math.max(.17,Math.min((w-(w<700?58:90))/648,(H-top-bottom)/724,.92));
    const shift=w<700?Math.min(59,Math.max(0,(H-fit*724)/2-top)):0;
    const trace=at=>path(at,w,H,225*fit,(bottom-top)/2+shift-289*fit);
    const a=trace(t),b=trace(t+.001);
    const depth=H/(800*Math.tan(54*Math.PI/360));
    camera.updateMatrixWorld();
    g.position.set(0,0,-depth*.48).applyMatrix4(camera.matrixWorld);
    g.quaternion.copy(camera.quaternion);g.scale.setScalar(.48/400);
    const plane=craft.current,span=Math.min(154,w*.20,H*.22);
    plane.position.set(a[0],a[1],0);
    plane.scale.setScalar((42*fit+span*smooth(0,.33,t))*(1-smooth(.43,1,t))*.86);
    plane.rotation.set(-.17+.84*Math.sin(t*5.45),-.22-.24*Math.sin(t*3.14),Math.atan2(b[1]-a[1],b[0]-a[0]),'ZYX');
    const line=dashes.current;
    const range=Math.min(.29,t);
    let j=0;
    for(let n=0;n<30;n++){
      const k=t-((n+1)*.0123);
      if(k<Math.max(0,t-range))break;
      if(n<2)continue;
      const from=trace(k),to=trace(k+.006);
      trail.set([from[0],from[1],-2,to[0],to[1],-2],j);j+=6;
    }
    line.geometry.attributes.position.needsUpdate=true;
    line.geometry.setDrawRange(0,j/3);
    line.material.opacity=.9*(1-smooth(.70,.98,t));
  });
  const attr=arr=>h('bufferAttribute',{attach:'attributes-position',args:[arr,3]})
  return h('group',{ref:root,visible:false,name:'Letter_Postmark_Flight'},
    h('group',{ref:craft},facets.map(([color,arr],i)=>h('mesh',{key:i,frustumCulled:false,renderOrder:800+i,raycast:()=>null},
      h('bufferGeometry',null,attr(arr)),h('meshBasicMaterial',{color,side:2,toneMapped:false,depthTest:false,depthWrite:false})))),
    h('lineSegments',{ref:dashes,renderOrder:798,frustumCulled:false,raycast:()=>null},
      h('bufferGeometry',null,attr(trail)),
      h('lineBasicMaterial',{color:'#1843a7',transparent:true,depthTest:false,depthWrite:false,toneMapped:false})));
}
