// Three desk objects, each with a reversible path. Distances are in object-local units.
// Motion is driven only while parts are moving. Dragging the parent changes the
// camera-space endpoint, never the coordinates of the slot.
const mix = (a, b, t) => a + (b-a)*t;
function ramp(p, lo, hi) {
  const t = Math.max(0, Math.min(1, (p-lo)/(hi-lo)));
  return t*t*(3-2*t);
}

export function operateDesk({id, opening, reduced, gate, receiver, wheel, gsap, invalidate, complete}) {
  let live = true;
  const seq = gsap.timeline({paused:true, onUpdate:invalidate, onComplete:() => {
    if (live) complete();
  }});
  const move = (part, key, value, start, duration, ease='sine.inOut') =>
    seq.to(part, {[key]:value, duration, ease}, start);
  if (id === 'about') {
    // Unlatch the top bar at its metal pin. A full quarter turn clears the ID.
    move(gate.rotation, 'z', opening ? -1.67 : 0, 0, opening ? .34 : .29, 'power2.inOut');
  } else if (id === 'skills') {
    move(gate.rotation, 'x', opening ? -1.12 : 0, 0, opening ? .34 : .31, 'power2.inOut');
  } else if (opening) {
    // One end leaves the cradle first. The handset drives the existing cord mesh.
    move(receiver.rotation, 'z', -.155, 0, .2);
    move(receiver.position, 'y', .47, 0, .42, 'power2.inOut');
    move(receiver.rotation, 'z', -.075, .2, .22);
    move(wheel.rotation, 'z', reduced ? 0 : -1.24, .09, .33, 'power2.inOut');
  } else if (receiver.position.y < .4) {
    // An interrupted pickup should never lift a resting handset.
    move(receiver.position, 'y', 0, 0, .18);
    move(receiver.rotation, 'z', 0, 0, .18);
    move(wheel.rotation, 'z', 0, 0, .18);
  } else {
    move(receiver.rotation, 'z', -.135, 0, .17);
    move(receiver.position, 'y', .095, 0, .26);
    move(receiver.position, 'y', 0, .26, .12);
    move(receiver.rotation, 'z', 0, .17, .21);
    move(wheel.rotation, 'z', 0, 0, .19, 'power2.out');
  }
  if (reduced) {
    seq.progress(1, true);
    invalidate();
    queueMicrotask(() => { if (live) complete(); });
  } else seq.play();
  return () => { live = false; seq.kill(); };
}

// Roll the free edge of the paper, or unfold the concertina creases of the
// telephone slip. Geometry is flat before the print layer reaches the viewer.
const rows = 32;
function shapePaper(mesh, height, amount, ticket) {
  const geom = mesh.geometry, attr = geom.attributes.position;
  if (mesh.userData.bend === amount) return;
  mesh.userData.bend = amount;
  const step = height/rows;
  let y = height/2, z = 0;
  for (let n = 0; n <= rows; n++) {
    for (let k = 2*n; k <= 2*n+1; k++) {
      attr.setY(k, y);
      attr.setZ(k, z);
    }
    const angle = ticket ? amount*2.45*Math.pow(n/rows, 2.4)
                         : amount*(Math.floor(n/8)%2 ? -1 : 1)*1.06;
    y -= step*Math.cos(angle);
    z += step*Math.sin(angle);
  }
  attr.needsUpdate = true;
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
}

// The portal on narrow screens sits outside the canvas. Project its three
// basis points in homogeneous coordinates so it rides on the paper all the
// way to the screen edges, including during the return trip.
function projectPage(node, group, camera, width, height, V) {
  group.updateWorldMatrix(true, false);
  const proj = camera.projectionMatrix.elements;
  function screen(x,y) {
    const v = new V(x/400,y/400,.024).applyMatrix4(group.matrixWorld)
      .applyMatrix4(camera.matrixWorldInverse);
    return v.set(width*(v.x*proj[0]-v.z)/2, height*(-v.y*proj[5]-v.z)/2, -v.z);
  }
  const o=screen(-width/2,height/2);
  const x=screen(width/2,height/2).sub(o).divideScalar(width);
  const y=screen(-width/2,-height/2).sub(o).divideScalar(height);
  node.style.transform = 'matrix3d('+[x.x,x.y,0,x.z,y.x,y.y,0,y.z,0,0,1,0,o.x,o.y,0,o.z].join(',')+')';
}

export function deskNoteComponent({React:R, portal, CanvasTexture, sRGB, gsap, Vector3:V, Quaternion:Q, Euler,
  useStore, scene, useThree, useFrame, fit, models, Box, Label, colors,
  Portrait, photo, Html, Reader}) {
  const h=R.createElement;
  function Print({mobile, node, active, id, width, height}) {
    const local=R.useRef(null);
    const bind=R.useCallback(el=>{local.current=el;node(el)},[node]);
    R.useLayoutEffect(()=>{
      if (active && !local.current?.contains(document.activeElement))
        local.current?.querySelector('.pc-return')?.focus({preventScroll:true});
    },[active,mobile]);
    const sheet = h('div', {className:mobile?'mobile-reader desk-print':'desk-print',ref:bind,
      inert:active?undefined:true, style:{width,height}}, h(Reader,{id,width,height}));
    return mobile ? portal(sheet, document.body) : sheet;
  }
  function Stationery({ticket}) {
    const map=R.useMemo(()=>{
      // Leave the leader clean. Print the guide marks onto the paper itself
      // so the creases, shadows and ink all move together.
      const c=document.createElement('canvas');
      c.width=512; c.height=512;
      const g=c.getContext('2d');
      g.fillStyle=ticket?'#f1ebde':'#fbeddd';g.fillRect(0,0,512,512);
      if(ticket){
        for(const x of [18,494]){
          for(let y=86;y<502;y+=27){
            g.fillStyle='#a99b83';g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.fill();
          }
        }
        g.fillStyle='#bbac8e';
        for(const x of [36,474])g.fillRect(x,78,2,434);
        g.fillStyle='#b8bec1';
        for(let y=132;y<482;y+=47)g.fillRect(70,y,372,1.6);
        g.fillStyle='#345696';g.fillRect(70,92,100,6);
        for(let x=360;x<444;x+=7)g.fillRect(x,85,x%3+2,20);
      }else{
        g.fillStyle='#ae3431';g.fillRect(33,105,446,4);
        g.fillRect(33,119,446,1.5);
        for(let y=191;y<460;y+=65)g.fillRect(38,y,436,1.5);
        g.strokeStyle='#b34139';g.lineWidth=4;
        for(const r of [31,24]){g.beginPath();g.arc(444,59,r,0,Math.PI*2);g.stroke()}
        for(let k=0;k<3;k++){
          const y=46+k*12;g.beginPath();g.moveTo(326,y);
          g.bezierCurveTo(351,y-18,378,y+18,416,y);g.stroke();
        }
      }
      const texture=new CanvasTexture(c);texture.colorSpace=sRGB;return texture;
    },[ticket]);
    R.useEffect(()=>()=>map.dispose(),[map]);
    return h('meshStandardMaterial',{map,side:2,roughness:.94});
  }
  function BadgeFace({picture,ink}) {
    return h(R.Fragment,null,
      h('group',{ref:ink},h(Label,{text:'FAYE ZHOU',at:[0,.504,.013],size:[.722,.133]}),
      h(Label,{text:'DESIGN / HCI / AI',at:[0,.364,.013],size:[.722,.084],color:colors.blue}),
      [.077,0,-.077].map(y=>h(Box,{key:y,size:[.257,.017,.004],at:[.191,y,.014],color:'#a4b6cd'})),
      h(Label,{text:'ABOUT ME   ↗',at:[0,-.49,.013],size:[.722,.105],bg:colors.yellow})),
      h(R.Suspense,{fallback:null},h('mesh',{ref:picture,position:[-.174,-.021,.014],scale:[.324,.39,1]},
        h('planeGeometry',{args:[1,1]}),
        h(Portrait,{url:photo,transparent:true,alphaTest:.01,depthWrite:false}))));
  }
  function alignPortrait(node, width, height) {
    const sheet=node.querySelector('.studio-note'), image=sheet?.querySelector('.note-photo img');
    if(!image?.offsetHeight || sheet.querySelector('.pc-scroll').scrollTop>0) return null;
    let left=0,top=0;
    for(let el=image;el && el!==sheet && el!==node;el=el.offsetParent){
      left+=el.offsetLeft;top+=el.offsetTop;
    }
    return [(left+image.offsetWidth/2)/width-.5,.5-(top+image.offsetHeight/2)/height,
      image.offsetWidth/width,image.offsetHeight/height];
  }
  return function DeskNote({id,reels,dial}) {
    const model=models[id], badge=id==='about', ticket=id==='skills';
    const pose=R.useRef(null), paper=R.useRef(null), front=R.useRef(null);
    const picture=R.useRef(null),ink=R.useRef(null);
    const print=R.useRef(null), curl=R.useRef(null);
    const path=R.useRef({p:0,angles:[0,0]});
    const {phase, id:selected, send}=useStore();
    const {camera,size,invalidate}=useThree();
    const reduced=scene(s=>s.scene.reduced);
    const mobile=size.width<=700;
    const width=mobile ? size.width : Math.round(Math.min(704,size.width*(size.width<1050?.72:.56)));
    const height=mobile ? size.height : Math.round(Math.min(badge?760:ticket?690:620,size.height*.82));
    const w=width/400, hgt=height/400;
    const active=selected===id && ['presenting','reading','retracting'].includes(phase);
    const reading=phase==='reading';
    const assignPrint=R.useCallback(el=>{print.current=el;if(el)invalidate()},[invalidate]);

    // The printable surface is inert until reading. Listen before the first
    // camera frame so Escape also works immediately after a keyboard activation.
    R.useLayoutEffect(()=>{
      function cancel(event) {
        if (event.key!=='Escape' || event.defaultPrevented) return;
        const note=useStore.getState();
        if (note.id!==id || !['focusing','opening','presenting'].includes(note.phase)) return;
        event.preventDefault();
        event.stopPropagation();
        note.send('BACK');
      }
      document.addEventListener('keydown',cancel,true);
      return ()=>document.removeEventListener('keydown',cancel,true);
    },[id]);

    R.useLayoutEffect(()=>{
      if (selected!==id) return;
      if (phase==='focusing') {
        // Start the latch or handset during the camera approach. The paper
        // stays in the slot until the mechanism has cleared it.
        const engage=()=>{
          const note=useStore.getState();
          if (note.id!==id || note.phase!=='focusing') return;
          scene.getState().send({type:'FOCUS_DONE'});
          note.send('FOCUSED');
        };
        if (reduced) {
          engage();
          return;
        }
        const cue=gsap.delayedCall(.14,engage);
        return ()=>cue.kill();
      }
      if (phase==='resetting') {
        // Reuse the normal return flight even when cancelled before focus.
        // The camera retreats as the object closes.
        const view=scene.getState();
        if (view.scene.overlay!==id) return;
        if (view.scene.state==='focusing') view.send({type:'FOCUS_DONE'});
        view.closeOverlay();
        view.send({type:'OVERLAY_EXITED'});
      }
    },[id,selected,phase,reduced]);

    R.useLayoutEffect(()=>{
      const pathState=path.current;
      if (!active || reading) {
        pathState.p=active?1:0;
        invalidate();
        return;
      }
      pathState.registration=undefined;
      const out=phase==='presenting';
      if (!out) scene.getState().closeOverlay();
      if (ticket) {
        // Start at the exact reel angles left by hovering or changing a track.
        const travel=5.4*ramp(pathState.p,0,.86);
        pathState.angles=reels.map((r,j)=>r.current.rotation.z-(j?-travel:travel));
      }
      let live=true;
      const finish=()=>{
        if (!live || useStore.getState().phase!==phase) return;
        send(out?'SURFACE_READY':'SURFACE_STOWED');
        if (out) scene.getState().send({type:'OVERLAY_ENTERED'});
      };
      const end=out?1:0;
      // Escape reverses a partial extraction from its actual position.
      const distance=Math.abs(end-pathState.p);
      let tween;
      if (reduced || distance<.01) {
        pathState.p=end;
        invalidate();
        queueMicrotask(finish);
      } else {
        tween=gsap.to(pathState,{p:end,duration:distance*(out ? .72 : .51)*(badge ? 1.04 : ticket ? 1.07 : .97),
          ease:'none',onUpdate:invalidate,onComplete:finish});
      }
      return ()=>{live=false;tween?.kill()};
    },[active,phase,reading,reduced,ticket,badge,reels,invalidate,send]);

    useFrame(()=>{
      const root=pose.current, page=paper.current, face=front.current;
      if (!root?.parent || !page || !face) return;
      const state=path.current, p=state.p;
      if (!ticket && !badge && dial.current && (reading || reduced)) dial.current.rotation.z=0;
      const [sw,sh]=model.card;
      const [x,y,z]=model.slot;
      if (!active) {
        root.position.set(x,y,z);
        root.quaternion.identity();
        page.scale.set(sw/w,sh/hgt,1);
        face.position.set(0,0,0);
        face.visible=true;
        if (picture.current) {
          picture.current.position.set(-.174,-.021,.014);
          picture.current.scale.set(.324,.39,1);
        }
        if (ink.current && state.ink!==1) {
          ink.current.visible=true; state.ink=1;
          ink.current.traverse(o=>{if(o.material)o.material.opacity=1});
        }
        if(curl.current) shapePaper(curl.current,hgt,0,ticket);
        return;
      }
      const {target,rotation}=fit(camera,root.parent,size.width,size.height,width,height,mobile);
      if (!mobile && width/size.width < .6) {
        const drift=Math.min(.037,(.6-width/size.width)/2);
        const right=new V(1,0,0).applyQuaternion(camera.quaternion)
          .applyQuaternion(root.parent.getWorldQuaternion(new Q).invert());
        target.addScaledVector(right,size.width/400*drift);
      }
      const at=root.position;
      let wide, tall, reveal, turn, bend=0;
      if (badge) {
        // The bottom edge must clear the sleeve before any forward motion.
        const lift=ramp(p,0,.4), glide=ramp(p,.395,1);
        wide=ramp(p,.47,.95); tall=ramp(p,.51,.96);
        at.set(x,mix(y,2.45,lift),z).lerp(target,glide);
        at.z+=.2*Math.sin(Math.PI*glide);
        turn=glide;
        root.quaternion.setFromEuler(new Euler(-.16*Math.sin(Math.PI*glide),
          -.28*Math.sin(Math.PI*glide),-.105*Math.sin(Math.PI*glide)));
        reveal=ramp(p,.685,.815);
      } else if (ticket) {
        const feed=ramp(p,0,.355), rise=ramp(p,.19,.81), glide=ramp(p,.25,1);
        wide=ramp(p,.42,.95); tall=ramp(p,.21,.87);
        at.set(mix(x,target.x,glide),mix(y,target.y,rise)+.17*Math.sin(Math.PI*rise),
          mix(mix(z,1.105,feed),target.z,glide));
        turn=glide;
        bend=ramp(p,.13,.45)*(1-ramp(p,.45,.77));
        root.quaternion.setFromEuler(new Euler(-.34*Math.sin(Math.PI*rise),.05*feed,0));
        reveal=ramp(p,.57,.82);
        if (!reading && !reduced) reels.forEach((r,j)=>{
          r.current.rotation.z=path.current.angles[j]+(j?-1:1)*5.4*ramp(p,0,.86);
        });
      } else {
        // A folded telephone message comes forward, banks to the side and opens.
        const feed=ramp(p,0,.32), arc=ramp(p,.19,1), swing=Math.sin(Math.PI*arc);
        wide=ramp(p,.23,.74); tall=ramp(p,.34,.94);
        at.set(mix(x,target.x,arc)+.29*swing,mix(y,target.y,arc)+.23*swing,
          mix(mix(z,1.18,feed),target.z,arc));
        turn=arc;
        bend=ramp(p,.18,.4)*(1-ramp(p,.4,.72));
        root.quaternion.setFromEuler(new Euler(-.34*swing,.29*swing,-.29*swing));
        reveal=ramp(p,.59,.83);
        if (!reading && !reduced && dial.current) {
          dial.current.rotation.z=-1.24*(1-ramp(p,0,.52))+.035*Math.sin(Math.PI*ramp(p,.52,.67));
        }
      }
      root.quaternion.slerp(rotation,turn);
      const pw=mix(sw,w,wide), ph=mix(sh,hgt,tall);
      page.scale.set(pw/w,ph/hgt,1);
      if(curl.current)shapePaper(curl.current,hgt,bend,ticket);
      face.visible=reveal<.98;
      if (!badge) {
        face.position.y=(ph-sh)*.5;
        if (!ticket) {
          face.visible=p<.38;
          face.position.x=-.1*ramp(p,.2,.38);
        }
      }
      if (badge && !reading && ink.current && picture.current) {
        // Register the physical portrait with the same image in the typeset ID.
        // Only measure once per trip, before the handoff.
        if (p>.45 && print.current && state.registration===undefined)
          state.registration=alignPortrait(print.current,width,height);
        const [tx,ty,tw,th]=state.registration||[-.32,.22,.20,.24];
        const morph=ramp(p,.45,.68);
        picture.current.position.set(mix(-.174,tx*pw,morph),mix(-.021,ty*ph,morph),.014);
        picture.current.scale.set(mix(.324,tw*pw,morph),mix(.39,th*ph,morph),1);
        ink.current.visible=p<.66;
        const alpha=1-ramp(p,.495,.66);
        if (state.ink!==alpha) {
          state.ink=alpha;
          ink.current.traverse(child=>{
            if(child.material) {child.material.transparent=true;child.material.opacity=alpha}
          });
        }
      }
      const el=print.current;
      if (el) {
        if (id==='contact' && p>.72 && !el.hasAttribute('data-linked')) el.setAttribute('data-linked','');
        if (mobile && p<1 && reveal>0) projectPage(el,page,camera,width,height,V);
        else if(mobile && p===1) el.style.transform='none';
        if (ticket) {
          el.style.clipPath=reveal===1?'none':'inset(0 0 '+(100*(1-reveal))+'% 0)';
        }
        el.style.opacity=ticket?(reveal>0?'1':'0'):String(reveal);
      }
    });
    return h('group',{ref:pose,name:id+'_extractable_card'},
      h('group',{ref:paper},
        badge?h(Box,{size:[w,hgt,.018],color:colors.paper,radius:.012}):
          h('mesh',{ref:curl,castShadow:true,receiveShadow:true},
            h('planeGeometry',{args:[w,hgt,1,rows]}),
            h(Stationery,{ticket})),
        active&&h(Html,{transform:true,wrapperClass:'world-reader-viewport',distanceFactor:1,
          position:[0,0,.024],zIndexRange:[40,30],style:{pointerEvents:reading?'auto':'none'}},
          h(Print,{mobile,node:assignPrint,active:reading,id,width,height}))),
      h('group',{ref:front},badge?h(BadgeFace,{picture,ink}):
        h(Label,{text:ticket?'TOOLS / 03':'LET’S TALK ↗',at:[0,0,.012],
          size:[model.card[0]*.92,model.card[1]*.85],bg:ticket?colors.yellow:colors.paper})));
  };
}
