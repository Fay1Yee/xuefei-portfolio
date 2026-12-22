export function showShorts(){
 const dialog=document.createElement('dialog')
 dialog.style.cssText='padding:0;border:0;background:#12151a;width:100%;height:100dvh;max-width:none;max-height:none;margin:0'
 dialog.innerHTML='<iframe title="Studio shorts" src="./shorts/" style="display:block;border:0;width:100%;height:100%"></iframe>'
 document.body.append(dialog)
 dialog.onclose=()=>dialog.remove()
 dialog.showModal()
}
export function Projector({Html,React,Box,Ring,Label,useThree,scene,shape,frame}){
 const h=React.createElement, narrow=useThree(s=>s.size.width/s.size.height<1.1)
 const invalidate=useThree(s=>s.invalidate)
 const ready=scene(s=>s.phase==='scene'&&!s.overlay), reduced=scene(s=>s.scene.reduced)
 const reels=React.useRef([]), lens=React.useRef(), lamp=React.useRef(), body=React.useRef()
 const [visible,setVisible]=React.useState(false)
 const over=React.useRef(false), travel=React.useRef(0)
 function hover(active){
   if(over.current===active)return
   over.current=active
   setVisible(active)
   document.body.style.cursor=active?'pointer':''
   invalidate()
 }
 React.useEffect(()=>{if(!ready)hover(false);return ()=>hover(false)},[ready])
 frame((_,dt)=>{
   if(!body.current)return
   const target=Number(over.current&&ready), step=Math.min(dt,.045)
   let v=travel.current+(target-travel.current)*(1-Math.exp(-step*12))
   if(Math.abs(target-v)<.002)v=target
   travel.current=v
   lamp.current.emissiveIntensity=v*3
   if(!reduced){
     lens.current.position.z=.28+.08*v
     body.current.rotation.y=-.22+.14*v
     reels.current.forEach((r,i)=>{if(r)r.rotation.z-=step*v*(i?2.45:1.8)})
   }
   if(v!==target||(!reduced&&v))invalidate()
 })
 const plate=React.useMemo(()=>shape(.224,5,.134,.057,.04),[])
 const ink='#151b29',steel='#bdc9d7',gold='#ffb914',dark='#303844',red='#e63a1b'
 const box=(size,at,color,radius=.01,metal=0)=>h(Box,{size,at,color,radius,metal})
 const mat=(color,metalness=.45,roughness=.28)=>h('meshStandardMaterial',{color,metalness,roughness})
 const disc=(z,r,t,color)=>h('mesh',{position:[0,0,z],rotation:[Math.PI/2,0,0],castShadow:true},h('cylinderGeometry',{args:[r,r,t,56]}),mat(color))
 const ring=(z,r,t,color)=>h(Ring,{at:[0,0,z],r,t,color})
 const group=(position,...children)=>h('group',{position},...children)
 const reel=(x,i)=>h('group',{position:[x,.801,0]},
   box([.092,.302,.062],[0,-.113,-.115],dark),
   disc(0,i?.166:.198,.103,'#3b2219'),disc(0,.092,.147,ink),
   h('group',{ref:r=>reels.current[i]=r},
    ...[-.078,.06].map(z=>h('mesh',{key:z,position:[0,0,z],castShadow:true},
     h('extrudeGeometry',{args:[plate,{depth:.014,bevelThickness:.003,bevelSize:.003,bevelSegments:2,curveSegments:20}]}),mat(steel,.63))),
    ring(.076,.216,.009,steel),ring(.078,.064,.009,dark),disc(.082,.046,.035,gold),
    box([.052,.014,.008],[0,0,.101],ink)))
 return h('group',{name:'Studio Shorts',scale:narrow?.82:1,position:narrow?[1.10,.022,2.57]:[.57,.022,2.07],
   onClick:e=>{if(ready&&e.delta<6){e.stopPropagation();hover(false);showShorts()}},
   onPointerOver:e=>{if(ready&&e.pointerType!=='touch'){e.stopPropagation();hover(true)}},
   onPointerOut:()=>hover(false)},
   h(Html,{position:[0,1.19,0],center:true,style:{pointerEvents:'none'},zIndexRange:[5,0]},
     h('span',{className:'object-label','data-visible':visible&&ready},'STUDIO SHORTS ↗')),
   h('group',{ref:body,rotation:[0,-.22,0]},
    box([.97,.08,.42],[0,.043,0],ink,.025),
    box([1.07,.49,.52],[0,.317,0],gold,.064),
    box([1.078,.044,.521],[0,.103,0],steel,.018,.6),
    box([1.076,.451,.016],[0,.329,-.131],dark),
    box([1.027,.425,.037],[0,.319,.256],ink,.018),
    box([1.002,.398,.039],[0,.32,.261],'#fff1c8',.018,.22),
    reel(-.249,0),reel(.249,1),
    group([-.258,.319,.286],disc(.009,.196,.037,ink),ring(.033,.18,.014,steel)),
    h('group',{ref:lens,position:[-.258,.319,.28]},
      disc(.079,.161,.15,dark),ring(.064,.16,.011,gold),disc(.128,.174,.076,ink),
      ring(.105,.171,.006,steel),ring(.162,.17,.009,steel),ring(.17,.137,.013,dark),
      disc(.168,.126,.01,'#060c1b'),ring(.177,.103,.006,'#405077'),
      h('mesh',{position:[0,0,.177],scale:[1,1,.28]},h('sphereGeometry',{args:[.094,40,20]}),
       h('meshPhysicalMaterial',{color:'#152f62',roughness:.1,metalness:.38,clearcoat:1})),
      ring(.196,.066,.004,'#4091a9')),
    box([.486,.135,.021],[.207,.407,.287],ink),
    h(Label,{text:'FZ  /  SHORTS',at:[.205,.407,.299],size:[.448,.143],bg:ink,color:'#fff8dc'}),
    group([.061,.221,.29],disc(0,.066,.034,dark),disc(.021,.05,.028,steel),disc(.037,.028,.01,red)),
    ...Array.from({length:7},(_,i)=>h('group',{key:i},box([.018,.104,.012],[.171+.032*i,.225,.282],dark))),
    group([.427,.225,.287],disc(0,.038,.016,ink),
      h('mesh',{position:[0,0,.013]},h('sphereGeometry',{args:[.025,16,12]}),
       h('meshStandardMaterial',{ref:lamp,color:red,emissive:'#ff4c08',emissiveIntensity:0}))),
    h('group',{position:[.533,.335,0],rotation:[0,Math.PI/2,0]},
      disc(0,.128,.025,dark),disc(.026,.103,.044,steel),disc(.052,.072,.014,ink),
      box([.087,.016,.01],[0,0,.063],'#ffdb42')),
    box([.2,.033,.115],[.335,.565,.158],ink),box([.14,.037,.085],[.335,.591,.158],red)))
}
