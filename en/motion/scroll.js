// A single read per composition. Track its position in the paper, because the
// perspective of the studio and the mobile portal have different screen geometry.
function track(root,blocks){
  const query=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.min(1,Math.max(0,x)), ease=x=>x*x*(3-2*x);
  let request=0, dirty=true, height=0;
  const rows=blocks.map(el=>({el}));
  // Reserve the taller arrangement once at each paper width. Text wrapping
  // in a moving column must not push the next section out from under the reader.
  const flexible=blocks.filter(el=>el.matches(
    '.care-strip,.clinic-log,.engine,.ink-install,.ws-physical,.wm-experiment,.felo-film,.felo-strip,.pay-record'));
  let measuredWidth=-1;
  function reserve(){
    const width=root.hasAttribute('data-flow') ? root.clientWidth : 0;
    if(width===measuredWidth)return;
    measuredWidth=width;
    for(const el of flexible)el.style.removeProperty('min-height');
    if(!width)return;
    const limits=flexible.map(()=>0);
    const progress=flexible.map(el=>el.style.getPropertyValue('--unfold'));
    // Two-up photo captions may wrap partway through the movement.
    const samples=root.querySelector('.wm-experiment,.felo-film,.pay-record') ? [0,.25,.5,.75,1] : [0,.5,1];
    for(const amount of samples){
      for(const el of flexible)el.style.setProperty('--unfold',amount);
      flexible.forEach((el,i)=>{limits[i]=Math.max(limits[i],el.offsetHeight)});
    }
    flexible.forEach((el,i)=>{
      el.style.setProperty('--unfold',progress[i]);
      el.style.minHeight=limits[i]+'px';
    });
  }
  function measure(){
    height=root.clientHeight;
    root.style.setProperty('--port',height+'px');
    root.toggleAttribute('data-flow',!query.matches && height>260);
    reserve();
    for(const item of rows){
      const el=item.el;
      item.y=0;
      for(let n=el;n&&n!==root;n=n.offsetParent)item.y+=n.offsetTop;
      item.h=el.offsetHeight;
      item.last=null;
    }
  }
  function draw(){
    request=0;
    if(dirty){dirty=false;measure()}
    if(!root.hasAttribute('data-flow'))return;
    const y=root.scrollTop;
    for(const row of rows){
      const {el,h}=row;
      const at=row.y-y;
      if(at>height+64||at<-h-64||row.last===at)continue;
      row.last=at;
      const open=clamp((height-at)/(height+h));
      const inView=clamp((height-at)/Math.min(height*.94,h*.85+height*.27));
      // The leading edge opens each composition. Its trailing edge changes the
      // balance as the reader passes. There is no current slide or scroll capture.
      el.style.setProperty('--unfold',ease(clamp((height*.82-at)/(height*.44+h*.54))).toFixed(4));
      el.style.setProperty('--start',(1-ease(inView)).toFixed(4));
      el.style.setProperty('--drift',(1-2*ease(open)).toFixed(4));
      el.style.setProperty('--finish',ease(clamp((open-.48)*2)).toFixed(4));
    }
  }
  function next(){if(!request)request=requestAnimationFrame(draw)}
  function resize(){dirty=true;next()}
  function reflow(){measuredWidth=-1;resize()}
  document.fonts?.addEventListener('loadingdone',reflow);
  const ro=new ResizeObserver(resize);
  ro.observe(root);
  root.querySelectorAll('.reading-chapter').forEach(el=>ro.observe(el));
  root.addEventListener('scroll',next,{passive:true});
  query.addEventListener('change',resize);
  draw();
  return ()=>{
    cancelAnimationFrame(request);ro.disconnect();
    document.fonts?.removeEventListener('loadingdone',reflow);
    for(const el of flexible)el.style.removeProperty('min-height');
    root.removeEventListener('scroll',next);query.removeEventListener('change',resize);
    root.removeAttribute('data-flow');root.style.removeProperty('--port');
  };
}
export function useChapterScroll(React,cover,slug,flat){
  React.useLayoutEffect(()=>{
    const root=cover.current?.closest('.reading-scroll');
    if(!root||flat||typeof ResizeObserver==='undefined')return;
    return track(root,Array.from(root.querySelectorAll('.compose')));
  },[cover,slug,flat]);
}
