import {products19} from './products19.js?build=gallery19';
import {play19} from './play19.js?build=gallery19';
import {field19} from './field19.js?build=gallery19';
import {library} from './library.js?build=gallery19';
import {originals} from './originals.js?build=gallery19';

const titles = {
  'flowing-ink':['Interactive installation','Changzhou','The sound archive','On the water','Pilot and exhibition'],
  wondermates:['Tangible interaction','Two points of view','Character design','Tabletop conversations','Prototype trials'],
  wisp:['Physical play','Rules of play','Simulation','HALO in the hand','Engineering studies','Field tests'],
  felo:['Pet care','Shell and inserts','Carrier training','Material studies','Physical prototype'],
  limiplay:['Make room for play','From photo to meal','The backlog','Pixiu','The controls','Inside the case'],
  paytag:['Wearable services','From prompt to textile','Inside the printer','Everyday use'],
  'emotion-canvas':['Colour and materials'],
  momora: ['Gynecology care', 'At the clinic', 'The patient’s perspective', 'Before and during a visit', 'Prototype walkthrough', 'Finding the room'],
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
  function momora(index){
    switch(index) {
      case 0:
        return [
          section('meeting',identity(),
            h('p',{className:'dedication'},'On her journey to health, we walk toget(her).'),
            div('waiting-room',photo('pair','A patient and clinician in conversation.','illustration',true),
              phone('home','Momora home screen with a visit handbook and options for preparing for care.'))),
          section('margin-note',copy('A patient may know what she wants to ask long before she feels ready to say it. I designed Momora so she can prepare in private, decide what to share and ask to pause during a gynecology visit.'))
        ];
      case 1:
        return [
          section('clinic-log',div('field-lead',heading('Privacy starts at the door.'),
            copy('An open door at the clinic meant another patient could walk in during an examination. I wanted to understand how that lack of privacy affected the conversation.')),
            div('clinic-pictures',div('reception',photo('desk','Guidance desk at the clinic.'),label('The guidance desk')),
              div('chairs',photo('lobby','A row of seats in the waiting area.'),label('The waiting area')))),
          section('listening',caption('Patient','Worry about being judged made it harder to describe symptoms.'),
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
            div('care-pair',div('choice',photo('private','The patient writes a private note, then chooses which details to share.'),
              caption('Prepare in private','Symptoms and questions are separate choices. The diary stays private.')),
              div('choice',photo('pause','The patient holds up the pause screen to her clinician.'),
                caption('Ask for a pause','She can show the screen or ask aloud. They agree on the next step before continuing.'))))
        ];
      case 4:
        return [
          section('phone-sequence',div('field-lead',heading('Sharing just one question'),
            copy('I tested the prototype by sharing only a question. The clinician’s view showed that question and kept the symptoms and diary private.')),
            div('phone-duo',div('phone-state',phone('share','Sharing settings with independent options for symptoms and questions.'),label('Choose the notes')),
              div('phone-state',phone('displayquestions','For my clinician view showing just the selected question.'),label('Show one question')))),
          section('remember',div('phone-state',phone('pause','I need a pause screen, with the next steps for resuming.'),label('During the visit')),
            caption('A record to return to','With permission, the patient can record an explanation and replay it later. She can also write a private memo.'),
            div('phone-state',phone('memo','A visit memo with recordings about medication and follow-up.'),label('After the visit')))
        ];
      case 5:
        return [
          section('clinic-model',heading('From reception to Room 1'),
            div('storeys',
              div('storey ground',photo('ground','First floor with the route from check-in past reception to the lift.'),caption('1F','Check in and find the lift.')),
              div('storey upper',photo('upper','Second floor with the route to the waiting area and consulting rooms.'),caption('2F','Follow the signs to the waiting area.')))),
          section('wayfind',div('junction',photo('sign','Hanging sign for Rooms 1 and 2 and the examination room.'),label('At the junction')),
            div('room-phone',photo('corridor','Phone guidance at the door to Room 1.'),label('At the door'))),
          section('review-notes',heading('What the walkthrough revealed'),
            copy('Two women and a healthcare worker tried the walkthrough. Their feedback supported gentler wording and clearer explanations of medical terms.'),
            copy('In a separate written review, two clinicians highlighted directions and medication details. While waiting, patients can choose which notes to show their doctor.'))
        ];
    }
  }
  // Percentages transcribed from NIO Route, board 02, user research.
  // Keep the source's rounded values and give each plot the same scale.
  function survey(name,items){
    return div('survey-plot',h('h4',null,name),
      ...items.map(([text,value])=>div('survey-row',h('span',null,text),
        h('span',{'aria-hidden':true,className:'measure'},h('i',{style:{width:2*value+'%'}})),h('b',null,value+'%'))));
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
          section('route-intro',copy('On the Sichuan–Tibet route, I followed one decision from the dashboard to the station. Where should a driver stop when the nearest battery swap has a long queue?'))
        ];
      case 1:
        return [
          section('survey',div('field-lead',heading('Planning a charging stop'),
            copy('Drivers cared most about distance, followed by the queue. At the station, their most popular choice was a place to rest while the car charged or the battery was swapped.')),
            div('survey-pair',
              survey('Route priorities',[['Distance to the next station',46],['Queue at the station',17],['Signal coverage',14],['Food, toilets and rest',9],['Emergency support',9],['Other',6]]),
              survey('Preferred service',[['Energy and a basic rest area',47],['Energy with a short stop',24],['Energy and a local experience',18],['Services tailored to the route',12]])),
            h('small',null,'Survey responses, rounded to whole percentages.')),
          section('design-question',label('Design decision'),copy('I put driving time and waiting time on the same screen, while there was still time to change course.'))
        ];
      case 2:
        return [
          section('time-trade',heading('The nearest station takes longer.'),
            copy('In this prototype journey, driving four minutes farther saves sixteen minutes overall.'),
            div('clock-key',label('Driving'),label('Waiting')),
            div('itineraries',route('Nearest station',12,24),route('Alternative station',16,4))),
          section('decision-screen',photo('decision','Dashboard comparing a 36-minute stop with a 20-minute alternative on the route.'),label('Comparing stations in the dashboard prototype'))
        ];
      case 3:
        return [
          section('drive-film',div('field-lead',heading('Back on the road'),
            copy('Once the driver picks a station, the map gives way to the mountain road. The interface changes with the terrain and time of day.')),
            h('video',{className:'journey-film',src:asset('journey.mp4'),poster:asset('road.webp'),width:1440,height:960,
              muted:true,controls:true,preload:'none',playsInline:true,'aria-label':'Native dashboard prototype from station selection through mountain and night navigation.'}),
            label('Dashboard prototype  ·  Screen recording at 3× speed')),
          section('regional',heading('A face for each place'),
            copy('I gave NOMI five expressions using colours and motifs from stops along the journey.'),
            div('regional-line',...['West Lake','Kangding','Litang','Nyingchi','Lhasa'].map((city,i)=>
              div('regional-face',photo('face-'+['lake','kangding','litang','nyingchi','lhasa'][i],city+' NOMI expression.'),label(city)))))
        ];
      case 4:
        return [
          section('engine',div('field-lead',heading('Extra batteries at peak times'),
            copy('I proposed a temporary expansion pod for busy periods. Guide rails align its racks with the station so the existing stacker can reach the additional batteries.')),
            div('engineering-views',div('engineering-figure',photo('rack','Open-sided battery expansion rack.'),label('Expansion pod')),
              div('engineering-figure',photo('connected','Cutaway of the expanded station and its battery racks.'),label('Connected to the station')))),
          section('arrival-scene',heading('A stop along the pass'),
            copy('While drivers wait, the station’s exterior display introduces local landscapes and stories.'),
            div('mountain-pass',photo('passage','Mountain pass with a roadside gateway.','high-pass'),photo('station','Proposed swap station with a vehicle and glazed display wing.','station-model')))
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
    const source=enlarge ? {type:'button','aria-haspopup':'dialog',onClick:e=>enlarge(image,e.currentTarget)}
      : {href:image.src,target:'_blank',rel:'noreferrer'};
    return h('section',{key:chapter.number,id:'chapter-'+slug+'-'+i,'data-volume':slug,'data-chapter':i,
        className:'reading-chapter independent-page',ref:i===0?cover:undefined},
      div('study-line',h('h2',{tabIndex:-1},h('span',null,chapter.number),titles[slug][i]),
        h(enlarge?'button':'a',{...source,className:'source-link reading-image','aria-label':'View original board '+chapter.number+' for '+title},'Full board ↗')),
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
