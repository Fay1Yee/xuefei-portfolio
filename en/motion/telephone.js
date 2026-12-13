// Stations of the molded receiver. The grip flares into each cup, without
// overlapping spheres. Every station describes x, crown, underside and half depth.
const stations=[
  [0,1.211,1.049,.111],[.145,1.208,1.044,.112],[.265,1.195,1.023,.118],
  [.348,1.177,.978,.133],[.405,1.159,.918,.164],[.460,1.145,.873,.198],
  [.521,1.135,.862,.219],[.592,1.126,.862,.226],[.658,1.111,.862,.214],
  [.722,1.083,.872,.181],[.766,1.049,.891,.133],[.793,1.003,.924,.079],
  [.8,.966,.966,0]
];
function shell(){
  const data=stations.slice(1).reverse().map(([x,...rest])=>[-x,...rest]).concat(stations);
  const pts=[],faces=[],count=56,intervals=6*(data.length-1);
  const pow=x=>Math.sign(x)*Math.pow(Math.abs(x),.858);
  for(let i=0;i<=intervals;i++){
    const j=Math.min(data.length-2,Math.floor(i/6)),u=i/6-j;
    const [x,top,bottom,width]=data[j].map((b,k)=>{
      const a=data[Math.max(0,j-1)][k],c=data[j+1][k],d=data[Math.min(data.length-1,j+2)][k];
      return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*b-a-3*c+d)));
    });
    for(let m=0;m<count;m++){
      const angle=2*Math.PI*m/count;
      pts.push(x,(top+bottom)/2+(top-bottom)*.5*pow(Math.cos(angle)),-.34+width*pow(Math.sin(angle)));
      if(i===0)continue;
      const a=(i-1)*count+m,b=(i-1)*count+(m+1)%count;
      faces.push(a,b,a+count,b,b+count,a+count);
    }
  }
  return {p:new Float32Array(pts),i:new Uint16Array(faces)};
}
export function telephoneParts({React,Box,Paint,SRGB}) {
  const h=React.createElement, geo=shell();
  const red='#e83226',garnet='#891e19',dark='#491717',metal='#bbc2c9';
  const surface=(color,roughness=.32,metalness=0)=>h('meshStandardMaterial',{color,roughness,metalness});
  function disk(r0,r1,d,y,color,rough=.34){
    return h('mesh',{position:[0,y,0],castShadow:true,receiveShadow:true},
      h('cylinderGeometry',{args:[r0,r1,d,56]}),surface(color,rough));
  }
  function bead(radius,tube,y,color,metalness=.06){
    return h('mesh',{position:[0,y,0],rotation:[Math.PI/2,0,0]},
      h('torusGeometry',{args:[radius,tube,10,64]}),surface(color,.26,metalness));
  }
  function faceMap(){
    const paper=document.createElement('canvas');
    paper.width=paper.height=512;
    const ctx=paper.getContext('2d');ctx.translate(256,256);
    ctx.fillStyle='#91261e';ctx.fillRect(-256,-256,512,512);
    for(const [radius,num] of [[0,1],[68,6],[134,12],[196,18]])for(let k=0;k<num;k++){
      const a=Math.PI*2*(k+.25)/num,x=radius*Math.cos(a),y=radius*Math.sin(a);
      ctx.fillStyle='#db5745';ctx.beginPath();ctx.arc(x,y+3,20,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#321417';ctx.beginPath();ctx.arc(x,y-2,18,0,Math.PI*2);ctx.fill();
    }
    const map=new Paint(paper);map.colorSpace=SRGB;return map;
  }
  // The speaker cap threads onto a shoulder, with a narrow parting line.
  function cup(sign,map) {
    return h('group',{key:sign,position:[sign*.572,0,-.34],scale:[1,1,1.04]},
      disk(.201,.212,.041,.896,red),bead(.202,.011,.906,red),
      disk(.21,.21,.013,.872,dark),bead(.206,.006,.878,garnet),
      disk(.211,.198,.032,.848,red),bead(.201,.011,.84,red),
      disk(.198,.181,.014,.828,garnet),bead(.180,.007,.820,garnet),
      h('mesh',{position:[0,.820,0],rotation:[Math.PI/2,0,0]},
        h('circleGeometry',{args:[.16,48]}),h('meshStandardMaterial',{map,roughness:.6})));
  }
  function Receiver(){
    const map=React.useMemo(faceMap,[]);
    React.useEffect(()=>()=>map.dispose(),[map]);
    const normal=React.useCallback(mesh=>{if(mesh)mesh.geometry.computeVertexNormals()},[]);
    return h('group',{name:'Molded receiver'},
      h('mesh',{ref:normal,castShadow:true,receiveShadow:true},
        h('bufferGeometry',null,
          h('bufferAttribute',{attach:'attributes-position',args:[geo.p,3]}),
          h('bufferAttribute',{attach:'index',args:[geo.i,1]})),
        h('meshPhysicalMaterial',{color:red,roughness:.305,clearcoat:.34,clearcoatRoughness:.23})),
      cup(-1,map),cup(1,map),
      h('group',{position:[.785,.941,-.34],rotation:[0,0,-1.91]},
        disk(.037,.052,.085,.023,garnet),
        ...[0,.018,.036,.054].map((v,k)=>h('group',{key:k},bead(.044-k*.004,.005,v,dark)))));
  }
  function Cradle(){
    return h('group',{name:'Handset supports'},
      ...[-1,1].map(sign=>h('group',{key:sign,position:[sign*.572,0,-.34]},
        h(Box,{size:[.235,.189,.262],at:[0,.711,0],radius:.048,color:red,rough:.34}),
        h(Box,{size:[.209,.031,.226],at:[0,.806,0],radius:.013,color:dark}),
        h(Box,{size:[.19,.05,.20],at:[0,.048,.03],radius:.017,color:'#272636'}),
        h(Box,{size:[.184,.038,.18],at:[0,.035,.657],radius:.013,color:'#272636'}),
        h(Box,{size:[.195,.024,.202],at:[0,.056,.657],radius:.008,color:garnet}))),
      h('group',{position:[.787,.24,.30],rotation:[0,0,-Math.PI/2]},
        disk(.027,.042,.067,.005,dark),bead(.035,.004,.012,garnet)),
      h('group',{position:[0,.641,-.298]},disk(.068,.078,.043,.014,garnet),
        disk(.045,.045,.075,.058,metal),bead(.044,.005,.09,metal)),
      h(Box,{size:[.76,.144,.021],at:[0,.308,.541],radius:.01,color:garnet}),
      h(Box,{size:[.71,.115,.01],at:[0,.308,.554],radius:.005,color:'#431619'}));
  }
  return {Receiver,Cradle};
}
