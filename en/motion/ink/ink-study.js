// The 27 November camera, projection, pose and ink feeds share the recorded Max/MSP mix.
// The second take begins at frame 1522 in the face-masked 24 fps review film.
const videoURL = new URL('./waterside.mp4', import.meta.url).href;
const posterURL = new URL('./waterside.jpg', import.meta.url).href;
const cut = 1522 / 24;
const bookmarks = [
  { at: 0, clock: '0:00', name: 'Arrival' },
  { at: 12, clock: '0:12', name: 'Listen' },
  { at: Math.ceil(cut * 1000) / 1000, clock: '1:03', name: 'Rope pull' }
];

export function InkStudy({React, readable = true}) {
  const h = React.createElement;
  const clip = React.useRef(null);
  const pending = React.useRef(null);
  const [active, setActive] = React.useState(null);
  const [failed, setFailed] = React.useState(false);
  const description = React.useId();

  React.useEffect(() => {
    const player = clip.current;
    if (!readable) {
      player.pause();
      return;
    }
    // Fit the frame and both cue buttons inside the tilted document viewport.
    const scroll = player.closest('.reading-scroll');
    const fit = () => {
      if (scroll) player.parentElement.style.maxWidth = Math.max(240, (scroll.clientHeight - 62) * 16 / 9) + 'px';
    };
    const sizing = scroll && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    if (scroll) { sizing?.observe(scroll); fit(); }
    // The browser owns playback, sound, seeking and fullscreen, including on phones.
    // Leaving the chapter never starts or restarts audio.
    function onVisibility() { if (document.hidden) player.pause(); }
    const observer = typeof IntersectionObserver === 'undefined' ? null :
      new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting && !document.fullscreenElement &&
            !player.webkitDisplayingFullscreen && document.pictureInPictureElement !== player)
          player.pause();
      });
    observer?.observe(player);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      sizing?.disconnect();
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      player.pause();
    };
  }, [readable]);

  function follow() {
    const player = clip.current;
    if (player && pending.current === null && player.readyState > 0)
      setActive(player.currentTime >= cut ? 2 : player.currentTime >= 12 ? 1 : 0);
  }
  function seekAfterLoad() {
    const player = clip.current;
    if (pending.current === null || !player.readyState) return;
    const at = pending.current;
    pending.current = null;
    player.currentTime = at;
    follow();
  }
  function frameFilm() {
    const player=clip.current;
    const scroll=player?.closest('.reading-scroll');
    if (!scroll || document.fullscreenElement || player.webkitDisplayingFullscreen) return;
    let top=0, node=player;
    while (node && node!==scroll) { top+=node.offsetTop; node=node.offsetParent; }
    const bottom=top+player.offsetHeight+48;
    if (node && (scroll.scrollTop>top || scroll.scrollTop+scroll.clientHeight<bottom))
      scroll.scrollTop=Math.max(0,top-5);
  }
  function choose(index) {
    frameFilm();
    const player = clip.current;
    pending.current = bookmarks[index].at;
    setActive(index);
    if (player.readyState > 0) seekAfterLoad();
    else {
      // A chapter jump is also possible before the first press of Play.
      player.preload = 'metadata';
      player.load();
    }
  }
  return h('section', {className:'ink-study', 'aria-label':'Flowing Ink Resonator recording'},
    h('video', {
      ref:clip, src:videoURL, poster:posterURL, preload:'none',
      controls:true, playsInline:true, width:1280, height:720,
      'aria-label':'Waterside village and rope pull with the original stereo soundscape',
      'aria-describedby':description,
      onLoadedMetadata:seekAfterLoad, onSeeked:follow, onPlay:()=>{frameFilm();follow()}, onTimeUpdate:follow,
      onKeyDown:e => { if (e.key !== 'Escape') e.stopPropagation(); },
      onError:()=>setFailed(true), onCanPlay:()=>setFailed(false)
    }),
    failed ? h('a',{href:videoURL, className:'ink-film-link'},'Open the recording ↗') :
      h('div', {className:'ink-takes',role:'group','aria-label':'Jump to a scene'},
        bookmarks.map(({name,clock,at},index)=>h('button',{
          key:name, type:'button', disabled:!readable,
          'aria-label':'Jump to '+name+' at '+clock, 'aria-current':active===index?'time':undefined,
          'data-seconds':at, onClick:()=>choose(index)
        },h('span',null,clock),name))),
    h('p',{id:description,className:'ink-film-note'},
      'Sound begins at 0:12. The projection, ink and tracked movement share the original Max/MSP recording, including a reconnection notice. The village arrival was staged. The rope pull comes from an earlier take.')
  );
}
