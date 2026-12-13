// Camera and projection are the two halves of one 18 fps prototype recording.
// The soundscape is a separate 18 s export from the prototype's sound engine.
const film = new URL('./gesture.mp4', import.meta.url).href;
const poster = new URL('./gesture.jpg', import.meta.url).href;
const audio = new URL('./soundscape.mp3', import.meta.url).href;
const duration = 13.5;
const fps = 18;

// Quarter-second RMS envelope of the soundscape, normalized to its loudest bin.
const levels = [38,34,42,85,100,75,64,50,44,40,83,51,58,40,42,43,57,80,41,41,45,59,49,47,45,47,39,48,37,78,62,52,38,35,32,33,43,31,30,35,51,30,32,39,37,33,34,36,57,73,59,49,49,43,44,96,72,61,81,73,50,52,81,61,53,49,58,58,47,55,30,14];
const wave = levels.map((level, i) => 'M' + (2 + i * 4) + ' ' + (16 - level * .14) + 'v' + level * .28).join(' ');

function glyph(h, playing, ended) {
  const d = playing ? 'M5 4h5v16H5zm9 0h5v16h-5z'
    : ended ? 'M5 4v5h5 M5 9a8 8 0 1 1-.4 5' : 'M6 3v18l14-9z';
  return h('svg', { viewBox:'0 0 24 24', width:18, height:18, 'aria-hidden':true },
    h('path', { d, fill:ended ? 'none' : 'currentColor', stroke:ended ? 'currentColor' : 'none', strokeWidth:2 }));
}

export function InkStudy({ React, readable = true }) {
  const { createElement:h, useRef, useState, useEffect } = React;
  const region = useRef(null);
  const video = useRef(null);
  const sound = useRef(null);
  const touch = useRef(null);
  const pending = useRef(null);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [listening, setListening] = useState(false);
  const [time, setTime] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [failure, setFailure] = useState('');
  const active = near && readable;
  const ended = time >= duration && !playing;
  const action = playing ? 'Pause' : ended ? 'Replay' : 'Play';

  useEffect(() => {
    if (!readable) return;
    if (!window.IntersectionObserver) { setNear(true); return; }
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin:'160px 0px',
    });
    observer.observe(region.current);
    return () => observer.disconnect();
  }, [readable]);

  useEffect(() => {
    if (!active) {
      pending.current = null;
      setPlaying(false);
      setListening(false);
      setTime(0);
      setElapsed(0);
      setFailure('');
      return;
    }
    const clip = video.current;
    const track = sound.current;
    const stop = () => { clip.pause(); track.pause(); touch.current = null; };
    const onHide = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      stop();
    };
  }, [active]);

  // Update the brush in step with playback. No ambient animation while paused.
  useEffect(() => {
    if (!active || !playing) return;
    let request;
    function tick() {
      const now = video.current.currentTime;
      if (!touch.current && pending.current == null) setTime(Math.min(duration, now));
      request = requestAnimationFrame(tick);
    }
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [active, playing]);

  function applySeek() {
    const clip = video.current;
    if (pending.current == null || !clip.readyState) return;
    clip.currentTime = pending.current;
    pending.current = null;
  }

  function seek(seconds) {
    video.current.pause();
    const value = Math.max(0, Math.min(duration, Math.round(seconds * fps) / fps));
    setTime(value);
    pending.current = value;
    applySeek();
  }

  function slide(event) {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width) seek(duration * (event.clientX - box.left) / box.width);
  }

  function start(event) {
    if (!active || !event.isPrimary || event.button !== 0) return;
    touch.current = { id:event.pointerId, x:event.clientX, y:event.clientY, moved:false };
    event.currentTarget.setPointerCapture(event.pointerId);
    // Wait for intent on a touch screen so a vertical swipe scrolls the dossier.
    if (event.pointerType === 'mouse') slide(event);
  }

  function move(event) {
    const path = touch.current;
    if (!path || path.id !== event.pointerId) return;
    if (!path.moved) {
      const x = Math.abs(path.x - event.clientX);
      const y = Math.abs(path.y - event.clientY);
      if (Math.max(x, y) < 4) return;
      if (event.pointerType !== 'mouse' && y > x) { touch.current = null; return; }
      path.moved = true;
    }
    slide(event);
  }

  const drag = {
    onPointerDown:start, onPointerMove:move,
    onPointerUp:event => {
      if (touch.current?.id === event.pointerId) slide(event);
      touch.current = null;
    },
    onPointerCancel:() => { touch.current = null; },
    onLostPointerCapture:() => { touch.current = null; },
  };

  function keys(event) {
    const step = event.shiftKey ? 1 : 1 / fps;
    const targets = { ArrowRight:time + step, ArrowUp:time + step, ArrowLeft:time - step,
      ArrowDown:time - step, Home:0, End:duration, PageUp:time + 1, PageDown:time - 1 };
    if (!(event.key in targets)) return;
    event.preventDefault();
    event.stopPropagation();
    seek(targets[event.key]);
  }

  function toggle(media, name) {
    if (!media.paused) { media.pause(); return; }
    if (media.ended || (name === 'film' && ended)) media.currentTime = 0;
    setFailure('');
    media.play().catch(error => {
      if (error.name !== 'AbortError') setFailure(name);
    });
  }

  const playback = name => ({
    onPlay:() => name === 'film' ? setPlaying(true) : setListening(true),
    onPause:() => name === 'film' ? setPlaying(false) : setListening(false),
    onEnded:() => name === 'film' ? setTime(duration) : setElapsed(18),
    onError:() => { if (active) setFailure(name); },
  });

  return h('section', { ref:region, className:'ink-study', 'aria-label':'Flowing Ink Resonator prototype recording',
    style:{ '--ink-progress':(100 * time / duration) + '%', '--ink-audio':(100 * elapsed / 18) + '%' } },
    h('div', { className:'ink-study__labels' },
      h('span', null, 'Body movement'), h('span', null, 'Ink response')),
    h('div', { className:'ink-study__screen', ...drag },
      h('video', { ref:video, width:1280, height:360, playsInline:true, muted:true,
        poster:active ? poster : undefined, src:active ? film : undefined, preload:'metadata',
        'aria-label':'A participant moves her arms and leans. The view from the boat shifts along the ink canal.',
        onLoadedMetadata:applySeek, ...playback('film') })),
    h('div', { className:'ink-study__deck' },
      h('button', { type:'button', className:'ink-study__play', disabled:!active,
        'aria-label':action + ' prototype recording', onClick:() => toggle(video.current, 'film') },
        glyph(h, playing, ended), h('span', null, action)),
      h('div', { className:'ink-study__rail', role:'slider', tabIndex:active ? 0 : -1,
        'aria-label':'Seek through the gesture recording', 'aria-valuemin':0, 'aria-valuemax':duration,
        'aria-valuenow':Number(time.toFixed(2)), 'aria-valuetext':time.toFixed(2) + ' seconds',
        onKeyDown:keys, ...drag },
        h('svg', { viewBox:'0 0 500 24', preserveAspectRatio:'none', 'aria-hidden':true },
          h('path', { d:'M0 10.5C90 8.5 165 12 242 10.7S446 10 500 11L500 13.5Q346 12 219 14T0 14Z' }),
          h('path', { d:'M1 16.8Q87 15 205 16.6Q79 16.5 1 17.6ZM130 9Q198 7.4 379 8.8Q264 8 130 9.8Z', opacity:.48 })),
        h('span', { className:'ink-study__tip', 'aria-hidden':true })),
      h('span', { className:'ink-study__time', 'aria-hidden':true }, time.toFixed(1), ' / 13.5 s')),
    h('div', { className:'ink-study__hint' }, 'Drag across the film to follow a gesture frame by frame.'),
    h('audio', { ref:sound, preload:'none', src:active ? audio : undefined,
      onTimeUpdate:event => setElapsed(Math.min(18, event.currentTarget.currentTime)), ...playback('audio') }),
    h('button', { type:'button', disabled:!active, className:'ink-study__sound',
      'aria-label':(listening ? 'Pause' : 'Play') + ' canal soundscape, separate 18-second stereo recording',
      onClick:() => toggle(sound.current, 'audio') },
      glyph(h, listening, elapsed >= 18 && !listening),
      h('span', { className:'ink-study__sound-copy' }, h('strong', null, 'Canal soundscape'),
        h('span', null, 'Separate stereo recording')),
      h('span', { className:'ink-study__wave', 'aria-hidden':true },
        [0,1].map(k => h('svg', { key:k, viewBox:'0 0 288 32', preserveAspectRatio:'none' },
          h('path', { d:wave, fill:'none', stroke:'currentColor', strokeWidth:2 })))),
      h('span', { 'aria-hidden':true }, (18 - Math.floor(elapsed)) + ' s')),
    failure && h('a', { className:'ink-study__fallback', href:failure === 'film' ? film : audio },
      failure === 'film' ? 'Open the prototype recording' : 'Open the stereo recording'));
}
