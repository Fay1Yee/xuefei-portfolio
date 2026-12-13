// Single source images only. The page provides chapter navigation and the full-board link.
export function products19(i, kit) {
  const {h, div, section, photo, heading, caption, copy, label, identity, project} = kit;
  const lead = (title, text) => div('field-lead', heading(title), copy(text));
  if (project.slug === 'felo') {
    switch (i) {
      case 0:
        return [
          section('felo-opening',
            div('felo-intro', identity(),
              copy('What if a cat could get to know its carrier long before the first trip?'),
              label('Core77 Design Awards 2026 · Home & Living · Student Notable')),
            photo('felo-carrier', 'A tabby cat approaches the open door of a yellow Felo carrier.', 'felo-portrait', true)),
          section('felo-credit',
            heading('A familiar place at home'),
            copy('Our team designed a carrier that opens into a resting place or a passage. I researched the materials and developed the colours, finishes and surfaces a cat can touch.'))
        ];
      case 1:
        return [
          section('felo-build',
            lead('One shell, two halves', 'A cord runs around the outside, joining the halves for travel. Undo the cord at home and the entrance can open up beyond the front door.'),
            photo('felo-exploded', 'Oval door parts and round inserts line up on either side of the yellow carrier.'),
            label('Front door   /   Split shell   /   Interchangeable inserts'))
        ];
      case 2:
        return [
          section('felo-model',
            div('felo-first',
              photo('felo-paper', 'Hands hold a small cardboard model bound with red cord.'),
              label('A paper model to study the split and the path of the cord')),
            lead('Start with the door open', 'At home, the cat can choose when to approach. Familiar bedding goes inside and the exit stays clear. The door closes briefly only after the cat enters willingly.')),
          section('felo-research',
            label('Carrier training · Pratsch et al., 2018'),
            copy('In a six-week study of 22 cats, transport stress fell more in the group that practised using a carrier. That finding shaped our decision to keep Felo out between trips.'))
        ];
      case 3:
        return [
          section('felo-touch',
            lead('What a paw meets', 'I kept the rim the same and changed the surface inside it. Rope, cardboard, sisal and cork were the four materials on my shortlist.'),
            photo('felo-inserts', 'Five notched inserts show a woven surface, a plain disc, perforations and a radial pattern.'),
            div('felo-notes',
              caption('At home', 'A woven centre gives a cat a small patch to explore while the shell stays smooth.'),
              caption('On the move', 'Clear or perforated faces let the cat look out. A shallow cup can sit against the same rim.')))
        ];
      case 4: {
        const still = (file, time, step, alt) => div('felo-still',
          photo('felo-' + file, alt), div('felo-time', h('span', null, step), label('00:' + time)));
        return [
          section('felo-film',
            lead('From carrier to passage', 'We made a physical prototype to see how the cord would loosen and how the same two halves could sit together.'),
            div('felo-strip',
              still('lift', 31, 'Lift', 'A braided cord lifts the yellow prototype off the table.'),
              still('set-down', 34, 'Set down', 'Hands steady the carrier as the cord falls slack.'),
              still('divide', 36, 'Separate', 'The cord comes free of the seam.'))),
          section('felo-strip',
            still('align', 37, 'Align', 'Both openings face upward as the shells stand side by side.'),
            still('stack', 39, 'Stack', 'One open shell sits on the other.'),
            still('reorient', 42, 'Turn over', 'The openings turn toward the floor to form a low passage.'))
        ];
      }
    }
  }
  if (project.slug === 'paytag') {
    const screen = (file, title, text) => div('pay-screen',
      photo('pay-' + file, title + ' screen. ' + text), label(title));
    switch (i) {
      case 0:
        return [
          section('pay-opening',
            div('pay-intro', identity(),
              copy('What can a piece of fabric remember?')),
            photo('pay-draw', 'A hand draws a blue strip of fabric from the PayTag writer.', 'pay-hands', true)),
          section('pay-credit',
            heading('A role you can hold'),
            div('pay-description',
              copy('I designed a concept for writing an AI role onto a strip of fabric. Touch brings the role to hand. The app keeps the record and manages access.'),
              label('My work included product planning, interface design and the AI concept video.')))
        ];
      case 1:
        return [
          section('pay-travel',
            photo('pay-travel', 'An orange textile band wraps around a blue passport holder.'),
            lead('Where did we buy this?', 'A receipt might tell you the price. The place, the date and a voice note from that afternoon could bring back the rest of the story.')),
          section('pay-pair',
            div('pay-compose',
              photo('pay-writer', 'A handheld writer with a round spool above a small keyboard.'),
              caption('Give it a role', 'Choose a role such as “memory keeper” and enter a prompt on the writer.')),
            div('pay-ribbon',
              photo('pay-roll', 'The layers of blue textile separate as the roll unwinds.'),
              caption('Tear off a length', 'The writer links the role to a strip of fabric. Wrap it around the object you want to remember.')))
        ];
      case 2:
        return [
          section('pay-inside',
            lead('Inside the writer', 'The design routes fabric from a spool past a printhead. Rollers guide each segment through the case.'),
            photo('pay-assembly', 'The separated casing reveals the keyboard, roll of textile and internal components.'),
            caption('Five proposed layers', 'A flexible top covers display fibres, conductive mesh, power and NFC. Sections of adhesive let each length attach to an object.')),
          section('pay-confirm',
            photo('pay-tap', 'A wrist wearing a textile band approaches a contactless reader.'),
            lead('A touch to confirm', 'For a payment, the wearer would bring the band to a reader. The app would manage spending limits and permission to pay.'))
        ];
      case 3:
        return [
          section('pay-record',
            lead('Keep the tag, change access', 'In the app, you could choose a tag, revisit its history or revoke permission. The fabric would stay on the object.'),
            div('pay-screens',
              screen('library', 'Fabric library', 'Coloured strips identify different roles.'),
              screen('calendar', 'Weekly record', 'Tags and purchases appear on a calendar.'),
              screen('permissions', 'Permissions', 'The Keeper role appears beside its payment settings.'))),
          section('pay-break',
            photo('pay-coffee', 'A hand holds an iced coffee with a yellow textile sleeve beside a laptop.'),
            caption('A little time to focus', 'At a desk, the sleeve could mark a stretch of focused work. The app would keep the coffee order and the day’s tasks together.'))
        ];
    }
  }
  return [];
}
