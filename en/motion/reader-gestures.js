// All measurements stay in the paper's own coordinate space. The desktop reader
// inherits a 3D perspective transform, while the phone reader lives in a portal.
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function localBox(node, root) {
  let x = 0, y = 0;
  for (let p = node; p && p !== root; p = p.offsetParent) {
    x += p.offsetLeft;
    y += p.offsetTop;
    if (p.offsetParent) {
      x += p.offsetParent.clientLeft;
      y += p.offsetParent.clientTop;
    }
  }
  for (let p = node.parentElement; p && p !== root; p = p.parentElement) {
    x -= p.scrollLeft;
    y -= p.scrollTop;
  }
  return {x, y, w:node.offsetWidth, h:node.offsetHeight};
}

// Move the existing dialog, clipping it first to the visible part of the plate.
// In detail view the board may be panned. Use the visible window as the anchor.
function zoomFrames(root, box, trigger) {
  const small = trigger?.querySelector('img');
  const page = trigger?.closest('.reading-scroll');
  const pane = box.querySelector('.reading-lightbox__scroll');
  const large = pane?.querySelector('img');
  const fade = [{opacity:0}, {opacity:1}];
  if (!small || !page || !large || !root.contains(small)) return fade;
  const from = localBox(small, root), clip = localBox(page, root);
  const outer = localBox(box, root), view = localBox(pane, root);
  const to = localBox(large, root);
  const width = Math.min(to.w, pane.clientWidth);
  const height = Math.min(to.h, pane.clientHeight);
  if (!width || !height || !from.w || !from.h) return fade;
  const left = Math.max(0, clip.x - from.x);
  const top = Math.max(0, clip.y - from.y);
  const right = Math.min(from.w, clip.x + page.clientWidth - from.x);
  const bottom = Math.min(from.h, clip.y + page.clientHeight - from.y);
  if (bottom - top < 8 || right - left < 8) return fade;
  const scale = Math.min(from.w / width, from.h / height);
  const x = view.x - outer.x + pane.clientLeft;
  const y = view.y - outer.y + pane.clientTop;
  const dx = from.x - outer.x + (from.w - width * scale) / 2 - x * scale;
  const dy = from.y - outer.y + (from.h - height * scale) / 2 - y * scale;
  const inset = [
    Math.max(y, (from.y + top - outer.y - dy) / scale),
    outer.w - Math.min(x + width, (from.x + right - outer.x - dx) / scale),
    outer.h - Math.min(y + height, (from.y + bottom - outer.y - dy) / scale),
    Math.max(x, (from.x + left - outer.x - dx) / scale)
  ];
  return [
    {transformOrigin:'0 0', transform:'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')',
      clipPath:'inset(' + inset.map(v => Math.max(0,v) + 'px').join(' ') + ')', opacity:.93},
    {transformOrigin:'0 0', transform:'translate(0px,0px) scale(1)', clipPath:'inset(0px 0px 0px 0px)', opacity:1}
  ];
}

export function useReaderMotion(React, ref, readable, chapterIndex, lightbox, pickedButton, slug) {
  const running = React.useRef({turn:null, zoom:null, closing:false});
  const current = React.useRef(chapterIndex);
  const measure = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current;
    if (!readable || !root) return;
    const nav = root.querySelector('.reading-chapters');
    const state = running.current;
    const reset = () => {
      state.turn?.cancel();
      state.zoom?.cancel();
      state.turn = state.zoom = null;
      state.closing = false;
    };
    if (!nav) return reset;
    const tabs = Array.from(nav.querySelectorAll('button'));
    function position(move) {
      const tab = tabs[current.current];
      if (!tab || !tab.offsetWidth) return;
      nav.dataset.readerRule = move && nav.hasAttribute('data-reader-rule') ? 'move' : 'rest';
      nav.style.setProperty('--reader-rule-left',tab.offsetLeft + 'px');
      nav.style.setProperty('--reader-rule-width',tab.offsetWidth + 'px');
    }
    measure.current = position;
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => position(false)) : null;
    observer?.observe(nav);
    tabs.forEach(tab => observer?.observe(tab));
    position(false);
    return () => {
      observer?.disconnect();
      measure.current = null;
      delete nav.dataset.readerRule;
      nav.style.removeProperty('--reader-rule-left');
      nav.style.removeProperty('--reader-rule-width');
      reset();
    };
  }, [readable, ref, slug]);

  React.useLayoutEffect(() => {
    const changed = current.current !== chapterIndex;
    current.current = chapterIndex;
    if (readable) measure.current?.(changed);
  }, [chapterIndex, readable, slug]);

  React.useLayoutEffect(() => {
    const state = running.current;
    if (!readable || !lightbox) return;
    const root = ref.current;
    const box = root?.querySelector('.reading-lightbox');
    state.turn?.cancel();
    state.closing = false;
    const source = pickedButton.current;
    if (box?.animate && !reduced()) {
      if (source) source.dataset.readerOrigin = "";
      state.zoom = box.animate(zoomFrames(root, box, pickedButton.current), {
        duration:275, easing:'cubic-bezier(.19,.75,.23,1)'
      });
    }
    return () => {
      source?.removeAttribute("data-reader-origin");
      state.zoom?.cancel();
      state.zoom = null;
      state.closing = false;
    };
  }, [lightbox, readable, ref, pickedButton, slug]);

  function turn(nextIndex) {
    const state = running.current;
    state.turn?.cancel();
    const sheet = ref.current?.querySelector('.reading-scroll');
    if (!readable || lightbox || !sheet?.animate || reduced() || nextIndex === chapterIndex) return;
    const direction = nextIndex > chapterIndex ? 1 : -1;
    const offset = Math.min(26, sheet.clientWidth * .045) * direction;
    // The existing synchronous jump places the next leaf behind the stationary tabs.
    // Native scrolling never enters this path. Never duplicate a video or a canvas.
    state.turn = sheet.animate([
      {transform:'translateX(' + offset + 'px) skewY(' + direction * .24 + 'deg)', opacity:.74,
        boxShadow:(-direction * 5) + 'px 0 13px -5px rgba(22,39,54,.23)'},
      {transform:'translateX(0px) skewY(0deg)', opacity:1, boxShadow:'0px 0 0px 0px rgba(22,39,54,0)'}
    ], {duration:225, easing:'cubic-bezier(.18,.72,.21,1)'});
  }

  function close(done) {
    const state = running.current;
    if (state.closing) return;
    const root = ref.current;
    const box = root?.querySelector('.reading-lightbox');
    state.closing = true;
    if (!box?.animate || !readable || reduced()) {
      queueMicrotask(() => { if (state.closing && ref.current) done(); });
      return;
    }
    const previous = state.zoom;
    if (previous?.playState === 'running' && previous.currentTime > 0) {
      previous.reverse();
      previous.playbackRate = -1.4;
    } else {
      previous?.cancel();
      state.zoom = box.animate(zoomFrames(root, box, pickedButton.current).reverse(), {
        duration:195, easing:'cubic-bezier(.37,.01,.22,1)', fill:'forwards'
      });
    }
    const animation = state.zoom;
    const finish = () => {
      if (state.closing && state.zoom === animation && box.isConnected) done();
    };
    animation.finished.then(finish,finish);
  }
  return {turn,close};
}
