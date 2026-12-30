import {originals} from './originals.js?build=care45';

// Momora / Visit screens in Project1. The reader and zoom view share the
// same 2× Figma export for each step of the visit.
const descriptions = {
  prepare: 'The assistant offers prompts for drafting questions, checking previous notes and asking about care.',
  chat: 'A private conversation about cycle changes. She can skip a question, say she is unsure or ask why it matters.',
  summary: 'She reviews what to share and can write a private note or ask permission to record.',
  record: 'A recording in progress with elapsed time, a waveform and controls to pause or finish.',
  status: 'Seven days of comfort check-ins with the latest three entries.',
  history: 'A searchable list of past visits with a summary, prescription details and visit rating.',
  booking: 'Dr Zhou’s appointment calendar with Saturday 5 July at noon selected.',
  diary: 'A private mood diary with a daily reflection and an option to write an entry.',
  share: 'Choose what to share. Only Questions is selected. Symptoms are unchecked. The diary, audio and transcripts stay private.',
  displayquestions: 'For my clinician. “What should we discuss next?” Only this question is visible on the phone. Nothing has been sent.',
  pause: 'I need a pause. “Please stop and explain what happens next.” Ask to pause, wait for a reply and agree on the next step.',
  memo: 'My visit notes. The draft pairs “Take it after food” and “Book a review in two weeks” with the relevant audio clips. Both notes can be edited before saving.'
};

export function visitScreen(h, kind, caption, enlarge) {
  const asset = 'screen-' + kind;
  const [width, height] = originals[asset];
  const src = new URL('./originals/' + asset + '.webp?build=care45', import.meta.url).href;
  const render = () => h('span', {className:'mm-phone'},
    h('img', {className:'mm-screen', src, width, height, alt:descriptions[kind], decoding:'async'}));
  const trigger = enlarge ? h('button', {
    className:'mm-zoom', type:'button', 'aria-haspopup':'dialog',
    'aria-label':'Enlarge screen — ' + caption,
    onClick:e => enlarge({preview:render, caption}, e.currentTarget)
  }, render()) : render();
  return h('div', {className:'phone-state', 'data-screen':kind}, trigger, h('span', {className:'mm-caption'}, caption));
}
