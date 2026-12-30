import {visitScreen} from './momora.js?build=rose46';
import {products19} from './products19.js?build=studio42';
import {play19} from './play19.js?build=studio42';
import {field19} from './field19.js?build=studio42';
import {library} from './library.js?build=gesture21';
import {originals} from './originals.js?build=care45';

const titles = {
  'flowing-ink':['Interactive installation','Changzhou','The sound archive','On the water','Pilot and exhibition'],
  wondermates:['Tangible interaction','Two points of view','Character design','Tabletop conversations','Prototype trials'],
  wisp:['Physical play','Rules of play','Simulation','HALO in the hand','Engineering studies','Field tests'],
  felo:['Pet care','Shell and inserts','Carrier training','Material studies','Physical prototype'],
  limiplay:['Make room for play','From photo to meal','The backlog','Pixiu','The controls','Inside the case'],
  paytag:['Wearable services','From prompt to textile','Inside the printer','Everyday use'],
  'emotion-canvas':['Colour and materials'],
  momora: ['Gynaecological care', 'At the clinic', 'The patient’s perspective', 'Before and during a visit', 'Prototype walkthrough', 'Finding the room'],
  nio: ['EV service concept', 'Driver research', 'Comparing stops', 'In the car', 'At the station']
};
const asset = name => new URL('./originals/'+name,import.meta.url).href;

// The board is a reference, requested only when the reader opens it.
// Nothing in a story depends on a board's dimensions or its pixel coordinates.
export function independentPages({React,project,cover,titleRef,enlarge,study,trial}) {
  const {slug,chapters,title,timeframe,role}=project;
  const h=React.createElement;
  const div=(className,...children)=>h('div',{className},...children);
  const section=(name,...children)=>div('compose '+name,...children);
  const heading=(label)=>h('h3',null,label);
  const copy=(label)=>h('p',null,label);
  const label=(line)=>h('span',{className:'study-label'},line);
  const caption=(name,text)=>div('field-caption',heading(name),copy(text));
  const photo=(name,alt,extra='',eager=false)=>{
    const [width,height]=originals[name]||library[name];
    return h('img',{className:'study-asset '+extra,src:originals[name]?asset(name+'.webp'):new URL('./library/'+name+'.webp',import.meta.url).href,alt,width,height,
      decoding:'async',loading:eager?'eager':'lazy',draggable:false});
  };
  const identity=()=>h('header',{className:'reading-title identity'},
    h('h1',{ref:titleRef,tabIndex:-1,className:['momora','wondermates','wisp'].includes(slug)?'with-wordmark':''},
      slug==='momora' && originals.wordmark && photo('wordmark','','mark',true),
      slug==='wondermates' && h('img',{src:new URL('./library/wonder-logo.svg',import.meta.url).href,width:460,height:164,alt:'',className:'study-asset mark'}),
      slug==='wisp' && h('img',{src:new URL('./library/wisp-logo.svg',import.meta.url).href,width:620,height:154,alt:'',className:'study-asset mark'}),
      h('span',null,title)),
    h('span',{className:'byline'},role+'  ·  '+timeframe));
  const phone=(name,alt)=>photo('screen-'+name,alt,'device',name==='home');
  const screen=(name,caption)=>visitScreen(h,name,caption,enlarge);
  const careScene=(image,alt,name,action)=>div('mm-story',photo(image,alt),screen(name,action));
  function momora(index){
    switch(index) {
      case 0:
        return [
          section('meeting',identity(),
            h('p',{className:'dedication'},'On her journey to health, we walk toget(her).'),
            div('waiting-room',photo('pair','A patient and clinician in conversation.','illustration',true),
              phone('home','Momora home screen with a visit handbook and options for preparing for care.'))),
          section('margin-note',copy('A patient may know what she wants to ask long before she feels ready to say it. I designed Momora so she can prepare in private, decide what to share and ask for a pause during a gynaecology appointment.'))
        ];
      case 1:
        return [
          section('clinic-log',div('field-lead',heading('Privacy starts at the door.'),
            copy('An open door at the clinic meant another patient could walk in during an examination. I wanted to understand how that lack of privacy affected the conversation.')),
            div('clinic-pictures',div('reception',photo('desk','Guidance desk at the clinic.')),
              div('chairs',photo('lobby','A row of seats in the waiting area.')))),
          section('listening',caption('Patient','Worrying about being judged made it harder to describe symptoms.'),
            caption('Clinician','A busy schedule left little time to explain medical terms or check what the patient understood.'))
        ];
      case 2:
        return [
          section('patient-path',heading('When does a question go unasked?'),
            div('moments',...[
              ['story1','At home','She notices a change and wonders whether to ask for help.'],
              ['story3','In the waiting room','She has time to prepare, but little privacy.'],
              ['story4','In the consultation','She has to decide which details she can say out loud.']
            ].map(([image,name,text])=>div('moment',photo(image,'Illustration of the patient '+name.toLowerCase()+'.'),caption(name,text))))),
          section('handbook',photo('printed','The printed handbook in the patient’s hands.'),
            caption('Something to take away','I put the steps of a visit and the choices a patient can make into a handbook she can read at her own pace.'))
        ];
      case 3:
        return [
          section('care-strip',heading('She decides what to share.'),
            div('care-pair',div('choice',careScene('private','A patient writes a private note and selects what to show.','share','Select notes'),
              caption('Prepare in private','Symptoms and questions have separate controls. Her diary stays private.')),
              div('choice',careScene('pause','The patient holds up her phone to her clinician.','pause','Ask for a pause'),
                caption('Ask for a pause','If speaking feels difficult, she can hold up her phone to ask the clinician to stop and explain.'))))
        ];
      case 4:
        return [
          section('mm-series',div('mm-lead',heading('Preparing for the visit'),
            copy('When Momora asks about her cycle, she can skip the question, say she’s unsure or ask why it matters. She reviews the draft before sharing it.')),
            div('mm-trio',screen('prepare','Prepare with AI'),screen('chat','Answer at her own pace'),screen('summary','Review the draft'))),
          section('phone-sequence',div('field-lead',heading('One question, in her own words'),
            copy('I tested what a clinician would see if I shared one question. Only that question appeared on my phone. My symptoms and diary stayed private.')),
            div('phone-duo',screen('share','Select one question'),screen('displayquestions','Show it on the phone'))),
          section('mm-series',div('mm-lead',heading('Time to take it in'),
            copy('She can ask to pause and agree on the next step with her clinician. With permission, she can record an explanation and replay the part she needs later.')),
            div('mm-trio',screen('pause','Ask for a pause'),screen('record','Record with consent'),screen('memo','Listen again'))),
          section('phone-sequence mm-reverse',div('field-lead',heading('Between visits'),
            copy('A private diary gives her space to write freely. A separate chart helps her see how her comfort has changed over the week.')),
            div('phone-duo',screen('diary','Write a private entry'),screen('status','Look back at the week'))),
          section('phone-sequence',div('field-lead',heading('A follow-up visit'),
            copy('She can find the notes and prescription from her last visit, then choose a time to see the clinician again.')),
            div('phone-duo',screen('history','Find a past visit'),screen('booking','Choose a time')))
        ];
      case 5:
        return [
          section('clinic-model',heading('From reception to Room 1'),
            div('storeys',
              div('storey ground',photo('ground','First floor with the route from check-in past reception to the lift.'),caption('1F','Check in and find the lift.')),
              div('storey upper',photo('upper','Second floor with the route to the waiting area and consulting rooms.'),caption('2F','Follow the signs to the waiting area.')))),
          section('wayfind',div('junction',photo('sign','Hanging sign for Rooms 1 and 2 and the examination room.')),
            div('room-phone',photo('corridor','Phone guidance at the door to Room 1.'))),
          section('review-notes',heading('What the walkthrough revealed'),
            copy('Two women and a healthcare worker tried the walkthrough. Their feedback supported gentler wording and clearer explanations of medical terms.'),
            copy('In a separate written review, two clinicians highlighted the need for clear directions to the room and clear instructions about medication.'))
        ];
    }
  }
  // Project 3 survey, March–April 2026, Q9 and Q11. Each person could
  // select several answers. Scale each bar by all 18 responses.
  function survey(name,items){
    return div('survey-plot',h('h4',null,name),
      ...items.map(([text,count])=>div('survey-row',h('span',null,text),
        h('span',{'aria-hidden':true,className:'measure'},h('i',{style:{width:(100*count/18)+'%'}})),h('b',null,count+' / 18'))));
  }
  function route(name,drive,wait){
    return div('itinerary',div('route-key',h('strong',null,name),h('span',null,(drive+wait)+' min')),
      h('div',{className:'route-clock','aria-hidden':true},h('span',{className:'travel',style:{width:drive/36*100+'%'}},drive),
        h('span',{className:'queue',style:{width:wait/36*100+'%'}},wait)),
      h('span',{className:'time-access'},drive+' minutes driving and '+wait+' minutes waiting'));
  }
  function nio(index) {
    switch(index){
      case 0:
        return [
          section('alpine',photo('mountains','The mountain landscape used in the high-altitude navigation interface.','landscape',true),
            div('route-title',identity(),copy(project.summary))),
          section('route-intro',copy('On the Sichuan–Tibet route, is it worth driving farther for a shorter wait at a battery swap station?'))
        ];
      case 1:
        return [
          section('survey',div('field-lead',heading('Planning a charging stop'),
            copy('In a 2026 survey, 17 of 18 respondents wanted to know how far it was to the next station. Six chose queue information. Respondents could select multiple answers.')),
            div('survey-pair',
              survey('Route information',[['Distance to the next station',17],['Queue at the station',6],['Signal coverage',5]]),
              survey('Services while waiting',[['A clean place to rest',11],['Hot drinks or snacks',11],['Toilets and washing facilities',10]]))),
          section('design-question',copy('I put driving time and waiting time side by side. A longer drive can mean a shorter trip.'))
        ];
      case 2:
        return [
          section('time-trade',heading('Which stop saves time?'),
            copy('In this example, driving four minutes farther cuts the wait from 24 minutes to four. The driver reaches the front of the queue 16 minutes sooner.'),
            div('clock-key',label('Driving'),label('Waiting')),
            div('itineraries',route('Nearest station',12,24),route('Alternative station',16,4))),
          section('decision-screen',photo('decision20','Dashboard comparing a 36-minute drive and wait with a 20-minute alternative.'))
        ];
      case 3:
        return [
          section('drive-film',div('field-lead',heading('Back on the road'),
            copy('After the driver chooses a station, the dashboard switches from comparing stops to navigation. The view changes with the terrain and time of day.')),
            h('video',{className:'journey-film',src:asset('journey20.mp4'),poster:asset('road.webp'),width:1440,height:960,
              muted:true,controls:true,preload:'none',playsInline:true,'aria-label':'Native dashboard prototype from station selection through mountain and night navigation.'}),
            label('Playback at 3× speed')),
          section('regional',heading('A face for each place'),
            copy('I gave NOMI five expressions using colours and motifs from stops along the journey.'),
            div('regional-line',...['West Lake','Kangding','Litang','Nyingchi','Lhasa'].map((city,i)=>
              div('regional-face',photo('face-'+['lake','kangding','litang','nyingchi','lhasa'][i],city+' NOMI expression.'),label(city)))))
        ];
      case 4:
        return [
          section('engine',div('field-lead',heading('Extra batteries at peak times'),
            copy('I proposed a temporary expansion pod for busy periods. Guide rails align its racks with the station so the existing stacker can reach the additional batteries.')),
            div('engineering-views',div('engineering-figure',photo('rack','Open-sided battery expansion rack.')),
              div('engineering-figure',photo('connected','Cutaway of the expanded station and its battery racks.')))),
          section('arrival-scene',heading('A stop along the pass'),
            copy('While drivers wait, the station’s exterior display introduces local landscapes and stories.'),
            div('mountain-pass',photo('mountain-pass21','Concept illustration of the proposed battery swap station and its glazed display beside a mountain road.','pass-illustration')))
        ];
    }
  }
  const kit={h,div,section,photo,heading,caption,copy,label,identity,project};
  function compose(i){
    if(slug==='momora')return momora(i);
    if(slug==='nio')return nio(i);
    if(slug==='limiplay')return play19(i,kit);
    if(slug==='felo'||slug==='paytag')return products19(i,kit);
    return field19(i,kit);
  }
  const pages=chapters.map((chapter,i)=>{
    const image=chapter.images[0];
    return h('section',{key:chapter.number,id:'chapter-'+slug+'-'+i,'data-volume':slug,'data-chapter':i,
        className:'reading-chapter independent-page',ref:i===0?cover:undefined},
      h('h2',{className:'chapter-anchor',tabIndex:-1},titles[slug][i]),
      !enlarge && h('a',{href:image.src,target:'_blank',rel:'noreferrer',className:'source-link',
        'aria-label':'Full board for '+titles[slug][i]},'Full board ↗'),
      div('chapter-content',...compose(i)),study(chapter.number),trial(chapter.number));
  });
  return h(enlarge?React.Fragment:'div',enlarge?null:{className:'reader-flat'},...pages);
}

// Play the original recording on first sight. Respect manual pause, motion
// preferences, the lightbox and the reader's position when leaving the film.
export function useJourneyFilm(React,cover,slug,readable){
  React.useEffect(()=>{
    const root=cover.current?.closest('.reading-scroll');
    const film=root?.querySelector('.journey-film');
    if(!film||!readable||!window.IntersectionObserver)return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let played=false;
    const stop=()=>film.pause();
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio<.12){stop();return}
      if(entry.intersectionRatio>=.48 && !reduce.matches && !played && film.paused && !film.currentTime){
        played=true;
        film.muted=true;
        film.play().catch(()=>{});
      }
    },{root,threshold:[0,.12,.48]});
    observer.observe(film);
    const hide=()=>{if(document.hidden||reduce.matches)stop()};
    const reader=root.closest('.reading-surface');
    const modal=new MutationObserver(()=>{if(reader.querySelector('.reading-lightbox'))stop()});
    if(reader)modal.observe(reader,{childList:true,subtree:true});
    document.addEventListener('visibilitychange',hide);
    reduce.addEventListener('change',hide);
    return ()=>{
      stop();observer.disconnect();modal.disconnect();
      document.removeEventListener('visibilitychange',hide);
      reduce.removeEventListener('change',hide);
    };
  },[cover,slug,readable]);
}
