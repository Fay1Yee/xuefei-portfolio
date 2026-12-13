// The browser receives only the rendered viewpoints. All three guards share
// a camera path so a visitor can switch shapes without changing the angle.
const guards = ['gilt', 'rush', 'puff'];
const views = 39;
const frameURL = (star, i) => {
  const name = star ? 'star' : guards[Math.floor(i / views)];
  return new URL(`./frames/${name}-${star ? i : i % views}.webp`, import.meta.url).href;
};

export function ObjectStudy({ React, readable, project }) {
  if (project !== 'wondermates' && project !== 'wisp') return null;
  return React.createElement(Study, { key: project, React, readable, star: project === 'wondermates' });
}

function Study({ React, readable, star }) {
  const h = React.createElement;
  const panel = React.useRef(null), canvas = React.useRef(null), action = React.useRef(null);
  const seen = React.useRef(false), current = React.useRef(0), drag = React.useRef(null);
  const [index, setIndex] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [message, setMessage] = React.useState('Loading view…');
  const last = star ? 72 : views * guards.length - 1;
  const choices = star ? ['Assembled', 'Exploded'] : ['GILT', 'RUSH', 'PUFF'];
  const active = star ? Number(index >= 20 && index <= 51) : Math.floor(index / views);

  React.useEffect(() => {
    if (!readable) return;
    const surface = canvas.current;
    const context = surface.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const frames = new Map();
    let live = true, inView = false, running = false, token = 0, timer = 0;
    const ready = (i) => {
      if (frames.has(i)) return frames.get(i);
      const image = new Image();
      image.decoding = 'async';
      image.src = frameURL(star, i);
      const promise = image.decode().then(() => image).catch(() => {
        frames.delete(i);
        return null;
      });
      frames.set(i, promise);
      // Keep only a short decoded window, especially on phones.
      if (frames.size > 12) frames.delete(frames.keys().next().value);
      return promise;
    };
    const stop = () => {
      running = false;
      token++;
      clearTimeout(timer);
      if (live) setPlaying(false);
    };
    async function show(i) {
      const ticket = ++token;
      const img = await ready(i);
      if (!live || token !== ticket) return;
      if (!img) {
        stop();
        setMessage('View unavailable. Select Play to retry.');
        return;
      }
      context.drawImage(img, 0, 0);
      setMessage('');
      current.current = i;
      setIndex(i);
      if (!running || i === last) return stop();
      for (let k = i + 1; k <= Math.min(i + 6, last); k++) ready(k);
      timer = setTimeout(() => show(i + 1), 1000 / 24);
    }
    const play = () => {
      stop();
      seen.current = true;
      if (!inView || document.hidden) return;
      running = true;
      setPlaying(true);
      show(0);
    };
    action.current = {
      toggle: () => running ? stop() : play(),
      seek(i) {
        seen.current = true;
        stop();
        show(Math.max(0, Math.min(last, Math.round(i))));
      }
    };
    const enter = visible => {
      inView = visible;
      if (!visible) return stop();
      if (star && !seen.current && !reduced.matches && !navigator.connection?.saveData && !document.hidden) play();
      else show(current.current);
    };
    const pause = () => { if (running) stop(); };
    const page = () => { if (document.hidden) pause(); };
    const observer = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(entries => {
          const entry = entries[entries.length - 1];
          enter(entry.isIntersecting && entry.intersectionRatio >= .25);
        }, { threshold: [.25] }) : null;
    if (observer) observer.observe(surface);
    else enter(true);
    document.addEventListener('visibilitychange', page);
    reduced.addEventListener?.('change', pause);
    return () => {
      live = false;
      stop();
      action.current = null;
      observer?.disconnect();
      frames.clear();
      document.removeEventListener('visibilitychange', page);
      reduced.removeEventListener?.('change', pause);
    };
  }, [readable, star, last]);

  function seek(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    action.current?.seek((event.clientX - rect.left) / rect.width * last);
  }
  const title = star ? 'Star’s removable parts' : 'WISP guard shapes';
  const description = star ? 'The headpiece and hand separate from the same wheeled body.'
    : 'Switch guards to compare their profiles at the same scale and angle.';
  return h('div', { ref: panel, className: 'os-study', role: 'group', 'aria-label': title },
    h('div', { className: 'os-head' },
      h('strong', null, title),
      h('span', null, 'Design visualization')),
    h('canvas', {
      ref: canvas, className: 'os-frame', width: star ? 768 : 918, height: star ? 640 : 612,
      role: 'img', 'aria-label': star ? 'Star, a wheeled robot with a yellow star and a red heart' :
        choices[active] + ' guard viewed from above',
      onPointerDown(event) {
        if (event.button !== 0 || !event.isPrimary) return;
        drag.current = { x: event.clientX, y: event.clientY, id: event.pointerId, moved: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove(event) {
        const start = drag.current;
        if (!start || start.id !== event.pointerId) return;
        if (!start.moved && Math.abs(event.clientX - start.x) <= Math.max(4, Math.abs(event.clientY - start.y))) return;
        start.moved = true;
        seek(event);
      },
      onLostPointerCapture() { drag.current = null; }
    }),
    message && h('div', { role: 'status', className: 'os-message' }, message),
    h('div', { className: 'os-select' }, choices.map((label, i) =>
      h('button', { type: 'button', key: label, 'aria-pressed': i === active,
        onClick: () => action.current?.seek(star ? i * 36 : i * views + index % views)
      }, label))),
    h('div', { className: 'os-transport' },
      h('button', { type: 'button', onClick: () => action.current?.toggle() }, playing ? 'Pause' : seen.current ? 'Replay' : 'Play'),
      h('input', { type: 'range', min: 0, max: last, step: 1, value: index,
        'aria-label': star ? 'Scrub Star’s assembly' : 'Scrub the guard comparison',
        'aria-valuetext': choices[active] + ' · ' + Math.round(100 * index / last) + '%',
        onKeyDown: e => { if (e.key.startsWith('Arrow') || ['Home','End','PageUp','PageDown'].includes(e.key)) e.stopPropagation(); },
        onChange: e => action.current?.seek(Number(e.target.value))
      })),
    h('div', { className: 'os-notes' }, description));
}
