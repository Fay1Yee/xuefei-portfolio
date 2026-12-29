// Whole, individually sourced images. Each project has its own reading order.
const file=name=>new URL('./library/'+name,import.meta.url).href;
export function field19(i,kit){
  const {h,div,section,photo,heading,caption,copy,label,identity,project}=kit;
  const lead=(name,text)=>div('field-lead',heading(name),copy(text));
  if(project.slug==='emotion-canvas'){
    const still=(sample,name,alt)=>section('hue-still hue-'+sample,
      photo('hue-'+sample,alt),div('hue-title',heading(name)));
    return [
      section('hue-hero',identity(),
        div('hue-samples',
          photo('hue-base','White ridged phone back with a raised camera surround.','shell',true),
          photo('hue-film-gold','Translucent film with a band of blue above warm gold.','gold',true),
          photo('hue-film-blue','Translucent film with a pale blue wash.','blue',true)),
        div('hue-intro',heading('Snowlit Harmony'),copy('I layered three translucent films beneath a removable phone back. For the blue of a mountain at sunrise, I chose films 67, 23 and 56.'))),
      section('hue-bench',lead('A change of light','The ridges in the cover draw the colours into fine vertical bands. Lift the cover and swap a single film to change the colour of the whole phone back.'),
        h('video',{className:'journey-film',src:file('films.mp4'),poster:file('hue-swap.webp'),width:1280,height:720,
          muted:true,controls:true,preload:'none',playsInline:true,'aria-label':'Hands swap the translucent films and fit the phone back into place.'})),
      still('green','Green Misfit','A geometric phone back against deep green reflections.'),
      still('neon','Neon Aftertaste','A violet back catches the light beside an amber drink.'),
      still('summer','3pm Summer','A gold striped phone on paper in warm afternoon light.'),
      section('hue-digital',lead('Creative Screen X','What if a photograph could change the back of the phone? In this digital concept, you pick an image, choose three colours from it and preview the result.'),
        div('hue-pair',photo('hue-select','Choose a photograph to match a mood.','device'),photo('hue-preview','A blue-to-pink gradient on the preview screen.','device'))),
      section('hue-finish',photo('hue-pattern','A deep violet pixel pattern covers the back.'),photo('hue-memory','A small photo appears inside a pale pink and grey composition.'))
    ];
  }
  if(project.slug==='flowing-ink'){
    const paper=project.document ?? project.links?.find(link=>link.href?.startsWith("https://doi.org/"));
    switch(i){
      case 0:return [
        section('ink-arrival',identity(),photo('ink-hero','A visitor faces a projected canal scene and a line of verse.','',true),
          div('ink-citation',copy('What might the Grand Canal have sounded like? In my installation, each rowing stroke changes the soundscape and the ink projected around you.'),
            paper && h('a',{href:paper.href,target:'_blank',rel:'noreferrer'},paper.label+' ↗')))
      ];
      case 1:return [
        section('ink-place',photo('ink-boat','An ink boat on a long stretch of canal.'),
          div('ink-thought',heading('I hear boats and birds.'),copy('I grew up beside a canal in Changzhou. When I think of the water, the sounds come back first.'))),
        section('ink-count',div('ink-figure',h('strong',null,'706'),label('texts')),div('ink-figure',h('strong',null,'85'),label('collections')),
          copy('Few early recordings survive. I went back to written accounts, looking for what people heard along the canal.'))
      ];
      case 2:return [
        section('ink-archive',lead('What does a boatman sound like?','A line about a boatman gave me a starting point. Where would he be standing? What would I hear when he pulled on a rope?'),
          div('ink-leaves',
            div('ink-leaf',photo('ink-market','Ink study of a street and rooftops.')),
            div('ink-leaf',photo('ink-rain','An ink study of rain over water.')),
            div('ink-leaf',photo('ink-waves','Crests of waves in ink.'))),
          copy('I used clues in the texts to build a sound library, then paired the sounds with projected images. I organised 144 generated images into three sets of 48.'))
      ];
      case 3:return [
        section('ink-pace',lead('A pause on the water','Row to set the pace. Stand still and the sounds drift apart. In a separate take, pulling on a rope brings the sounds closer together.'),
          photo('ink-river','Brush marks describe rippling water.'))
      ];
      case 4:return [
        section('ink-trial',div('ink-caption',heading('Being there, or being precise?')),
          copy('In a pilot study, six participants controlled the same sounds in two ways. They reported a stronger sense of presence with full-body movement and more precise, repeatable control with buttons and a keyboard.')),
        section('ink-install',
          div('ink-hall',photo('ink-setup','Monitor and speakers in the installation.'),
            photo('ink-projection','A laptop lights up the sheer projection fabric.'),
            photo('ink-passage','The hanging projection seen from the side of the gallery.')),
          caption('From one body to a room','At the exhibition, one visitor could steer the journey while others watched the same stretch of water.'))
      ];
    }
  }
  if(project.slug==='wondermates'){
    const mate=(name,part)=>div('wm-mate',photo('wonder-'+name.toLowerCase(),name+' on the shared wheeled body.'),h('h4',null,name),label(part));
    switch(i){
      case 0:return [
        section('wm-cover',div('wm-preamble',identity(),
          copy('Imagine a child putting two leaves on the table. Two little robots roll up to take a look. What happens when they notice different things?')),
          photo('wonder-hero','A child holds a magnifier over two leaves as Star and Ask face the page.','',true))
      ];
      case 1:return [
        section('wm-leaves',lead('Why do these leaves look different?','Star notices that one leaf is wider. Ask wonders whether the leaves came from the same plant. The child can move the robots closer and decide what to look for next.'),
          photo('wonder-leaves','The leaves at the centre of the observation.')),
        section('wm-questions',photo('wonder-pair','Two companions approach the same object.'),
          caption('Who gets to answer?','I wanted the companions to prompt another look. One offers an idea. The other questions it. The child decides how to check.'))
      ];
      case 2:return [
        section('wm-lineup',lead('A hat changes the conversation','I compared six characters in a questionnaire about shape, ability and personality. Three of them show how a different headpiece and tool can suggest a different way of looking.'),
          div('wm-trio',mate('Star','Find a detail'),mate('Wizard','Try a change'),mate('Ask','Question an idea'))),
        section('wm-parts',photo('wonder-parts','A hat, tool and wheeled body separated for assembly.'),
          caption('One body, many roles','The headpiece suggests a point of view. A hand suggests an action. In the proposed editor, a child could pair printable parts with a character profile.')),
        section('wm-store',heading('In-store concept'),
          h('ol',null,...[
            ['choose','Choose a robot','Star beside a pencil and order slip'],
            ['assemble','Fit the parts','A star and heart plug into the robot'],
            ['pay','Check and pay','A contactless card and reader'],
            ['collect','Collect the order','A packed robot with its receipt']
          ].map(([name,title,alt])=>h('li',{key:name},
            h('img',{className:'study-asset',src:file('wonder-'+name+'.svg'),width:320,height:240,alt,loading:'lazy'}),
            label(title)))))
      ];
      case 3:return [
        section('wm-bridge',lead('Can a fold make a bridge stronger?','In this scenario, Star notices the paper bending under a coin. The child slides Wizard between Star and Ask to hear another idea.'),
          photo('wonder-bridge','The companions gather around a paper bridge.')),
        section('wm-experiment',
          div('wm-test',photo('wonder-flat','A flat sheet of paper used as a bridge.'),caption('Wizard’s suggestion','Try folding the paper into a zigzag.')),
          div('wm-test',photo('wonder-folded','The bridge after folding the paper.'),caption('Ask’s question','If we use the same coin and keep the gap the same, which bridge bends less?')))
      ];
      case 4:return [
        section('wm-prototype',heading('An orange and a tape measure'),
          copy('I built two wheeled robots and tracked them with one overhead camera. In each trial, Wizard and Star took eight turns, pairing each line with a movement. A camera on each robot is part of the proposed design.')),
        section('wm-observation',copy(project.chapters[i].body))
      ];
    }
  }
  if(project.slug==='wisp'){
    const rule=(n,title,body)=>div('ws-rule',label(n),caption(title,body));
    switch(i){
      case 0:return [
        section('ws-cover',
          div('ws-intro',identity(),heading('Chase a target that can change its mind.'),
            copy('I built HALO, a handheld ring, and GILT, a flying target. In the proposed game, the player who catches GILT sets its heading for the next 2.5 seconds.')),
          div('ws-catch',
            photo('wisp-halo','HALO, a handheld ring with a small display on the grip.','ws-ring',true),
            photo('wisp-gilt','GILT, the flying target, approaching the ring.','ws-flyer',true)))
      ];
      case 1:return [
        section('ws-court',heading('Who controls the next move?'),
          photo('wisp-court','Two players and two goals share one court.'),
          div('ws-rules',
            rule('01','Pursue','Both sides chase the same target. GILT can change course on its own.'),
            rule('02','Intercept','Catch GILT in the ring to take control. Only a goal changes the score.'),
            rule('03','Redirect','Aim the ring and press the button. GILT follows your lead for 2.5 seconds, then chooses its own course.')))
      ];
      case 2:return [
        section('ws-match',lead('A match in simulation','In Webots, I modelled two players chasing a target with a spherical guard. A catch changes who controls the next launch. Players score only when GILT passes through a goal.'),
          photo('wisp-match','A green player and a blue player face each other across a simulated court.')),
        section('ws-client',photo('wisp-client','The operator’s application with the attitude display and flight panel.'),
          caption('At the controls','The operator can see why a command was blocked and take over when needed.'))
      ];
      case 3:return [
        section('ws-grip',heading('From an arm’s reach to a thumb press'),
          photo('wisp-handle','The display and confirmation button on the grip just below the ring.'),
          div('ws-decision',copy('I compared the sweep of the ring with the reach of the arm, then used hand measurements to position the display and button together.'),
            copy('The thin arrow follows the ring. Pressing the button freezes a thicker arrow so you can see which direction you chose, even as your hand moves.')))
      ];
      case 4:return [
        section('ws-engineering',div('ws-path',
          photo('wisp-cage','Early concept with one spherical enclosure.'),photo('wisp-open','Later study with a separate rim around each propeller.')),
          lead('How much of the target should be open?','I compared three guard designs in a simulated 2 m/s wind at 45°. In the first 100 ms, GILT’s open lattice drifted the least at 0.85 mm, compared with 1.18 mm for PUFF and 2.21 mm for RUSH.'))
      ];
      case 5:return [
        section('ws-prototype',lead('A ring, a target and a folding goal','I mounted the electronics along the grip and ran the wires around the rim. On the folding goal, I tested the two infrared beams separately.'),
          photo('wisp-prototype','Full prototype set with ring, folding goal, target and printed guards.')),
        section('ws-physical',div('ws-hold',photo('wisp-handheld','Holding HALO above the table.')),
          div('ws-detail',photo('wisp-airframe','GILT with yellow printed guards.')))
      ];
    }
  }
}
