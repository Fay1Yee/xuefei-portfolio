// Mirror the studio's visible layers, without adding a guard at the site root.
// Store only IDs in history. Callbacks live for this document, not across reloads.
const session = performance.timeOrigin;
const layers = [];
const entries = new Map();
let serial = 0;
let target = null;
let traversing = false;
let queued = false;
const ids = () => layers.map(layer => layer.id);
const saved = () => {
  const state = history.state?.fayeStudio;
  return state?.session === session ? state.path : [];
};
const stateFor = path => ({...history.state, fayeStudio:{session,path}});
const matches = (a,b) => a.length === b.length && a.every((id,i)=>id === b[i]);

export function showLayer(name, close, reopen) {
  if (layers.at(-1)?.name === name) return;
  const restored = entries.get(target?.[layers.length]);
  const layer = {id:restored?.name === name ? restored.id : ++serial, name, close, reopen};
  layers.push(layer);
  entries.set(layer.id, layer);
  if (!restored) {
    // A fresh visit after Back discards the browser's forward branch too.
    for (const id of entries.keys()) if (!ids().includes(id)) entries.delete(id);
    if (!traversing) history.pushState(stateFor(ids()), '');
  }
  schedule();
}

export function hideLayer(name) {
  if (layers.at(-1)?.name !== name) return;
  layers.pop();
  if (!target && !traversing && saved().length > layers.length) {
    // The site control already closed this layer. Consume only its own entry.
    traversing = true;
    history.back();
  }
  schedule();
}

function schedule() {
  if (queued) return;
  queued = true;
  queueMicrotask(() => {
    queued = false;
    if (!target || traversing) return;
    const current = ids();
    if (matches(current,target)) {
      target = null;
      return;
    }
    // Animation callbacks schedule the next step when the case is ready.
    if (current.some((id,i)=>id !== target[i])) layers.at(-1).close();
    else entries.get(target[current.length])?.reopen();
  });
}

window.addEventListener('popstate', () => {
  const path = saved();
  if (traversing) {
    traversing = false;
    if (!matches(ids(),path)) history.pushState(stateFor(ids()), '');
    return;
  }
  if (!layers.length && !path.length) return;
  target = path;
  schedule();
});

export function connectStudio(scene, work, notes, activate) {
  const reopen = id => {
    if (scene.getState().scene.state !== 'returning' &&
        notes.getState().phase === 'closed' && work.getState().phase === 'closed') activate(id);
  };
  notes.subscribe((next,prev) => {
    if (next.phase === prev.phase) return;
    if (next.phase === 'focusing') {
      showLayer('note',()=>notes.getState().send('BACK'),()=>reopen(next.id));
    }
    if (['resetting','retracting'].includes(next.phase)) hideLayer('note');
    schedule();
  });
  work.subscribe((next,prev) => {
    if (next.phase === prev.phase) return;
    if (next.phase === 'opening') {
      showLayer('case',()=>{
        if (work.getState().phase === 'browse') work.getState().send('CLOSE');
      },()=>reopen('work'));
    }
    if (next.phase === 'extracting') {
      showLayer('project',()=>{
        if (work.getState().phase === 'reading') work.getState().send('BACK');
      },()=>{
        const w = work.getState();
        if (w.phase !== 'browse') return;
        w.select(next.selected);
        w.send('READ');
      });
    }
    if (next.phase === 'retracting') hideLayer('project');
    if (next.phase === 'closing') hideLayer('case');
    schedule();
  });
  scene.subscribe((next,prev) => {
    if (next.scene.state === prev.scene.state && next.workView === prev.workView) return;
    // In the non-WebGL reader, overlay and workView own both levels.
    if (next.scene.source === 'nav' && next.overlay && !prev.overlay) {
      showLayer('flat',()=>scene.getState().closeOverlay(),()=>scene.getState().openOverlay(next.overlay));
    }
    if (next.workView != null && prev.workView == null) {
      showLayer('flat-project',()=>scene.getState().setWorkView(null),
        ()=>scene.getState().setWorkView(next.workView));
    }
    if (next.workView == null && prev.workView != null) hideLayer('flat-project');
    if (next.scene.state === 'overlayClosing') hideLayer('flat');
    schedule();
  });
}
