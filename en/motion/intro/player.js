import {showLayer,hideLayer} from '../navigation.js?build=nav31';
// One on-demand player shared by the letter, the 3D desk and the flat reader.
const movie = new URL('./after-hours-720.mp4', import.meta.url).href;
const original = new URL('./after-hours.mp4', import.meta.url).href;
const poster = new URL('./after-hours.jpg', import.meta.url).href;
const captions = new URL('./after-hours.en.vtt', import.meta.url).href;
const hash = '#after-hours';
let dialog, video, opener;

// 48 short measurements from the final stereo mix, in playback order.
const peaks = [1,1,3,5,5,4,4,5,5,4,4,6,6,6,6,6,5,5,5,6,5,5,5,6,5,5,5,6,6,6,6,6,5,4,5,7,6,4,9,9,9,8,9,7,7,8,4,1];
const wave = peaks.map((v,i)=>'M'+(i*3+1)+' '+(10-v)+'v'+(v*2)).join('');

export function filmButton(h, where) {
  return h('button', {
    className:'rack-play rack-play--'+where, type:'button', 'aria-haspopup':'dialog',
    'aria-label':'Watch intro, After Hours, 1 minute 10 seconds',
    onClick:e=>{e.stopPropagation(); openFilm(e.currentTarget);}
  },
  h('i',{'aria-hidden':true}), h('strong',null,'Watch intro'),
  h('svg',{viewBox:'0 0 144 20', 'aria-hidden':true, preserveAspectRatio:'none'},
    h('path',{d:wave,fill:'none',stroke:'currentColor',strokeWidth:1.8})),
  h('time',{dateTime:'PT70S'},'01:10'));
}

function install() {
  dialog=document.createElement('dialog');
  dialog.className='rack-film';
  dialog.setAttribute('aria-labelledby','rack-film-name');
  dialog.innerHTML=`
    <div class="rack-film-panel">
      <header>
        <span class="rack-film-led" aria-hidden="true"></span>
        <h2 id="rack-film-name">After Hours <span>/ Faye Zhou</span></h2>
        <button type="button" autofocus aria-label="Close video">Close <b aria-hidden="true">×</b></button>
      </header>
      <video controls playsinline preload="none" width="1920" height="1080" aria-label="Faye Zhou’s video introduction">
        <track kind="captions" srclang="en" label="English">
      </video>
      <div class="rack-film-fallback" role="alert" hidden>Playback unavailable. <a>Open the MP4 directly ↗</a></div>
    </div>`;
  document.body.append(dialog);
  video=dialog.querySelector('video');
  video.poster=poster;
  video.querySelector('track').src=captions;
  const fallback=dialog.querySelector('.rack-film-fallback');
  fallback.querySelector('a').href=original;
  video.addEventListener('error',()=>{if(dialog.open && video.hasAttribute('src'))fallback.hidden=false;});
  video.addEventListener('playing',()=>dialog.classList.add('is-playing'));
  video.addEventListener('pause',()=>dialog.classList.remove('is-playing'));
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('close',()=>{
    hideLayer('intro');
    delete document.body.dataset.introOpen;
    video.pause();
    video.removeAttribute('src');
    video.load();
    fallback.hidden=true;
    if(location.hash===hash) history.replaceState(history.state,'',location.pathname+location.search);
    if(opener?.isConnected)opener.focus({preventScroll:true});
    opener=null;
  });
}
function openFilm(button) {
  if(!dialog)install();
  if(dialog.open)return;
  opener=button;
  dialog.showModal();
  if(button)showLayer('intro',()=>dialog.close(),()=>openFilm(button));
  document.body.dataset.introOpen="";
  video.src=movie;
  if(button)video.play().catch(()=>{}); // Native controls remain available if autoplay is blocked.
}
function syncLink(){
  if(location.hash===hash)openFilm(null);
  else if(dialog?.open)dialog.close();
}
window.addEventListener('hashchange',syncLink);
window.addEventListener('pagehide',()=>video?.pause());
syncLink();
