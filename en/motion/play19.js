// Keep the original frame of each source. The two tiny characters share the
// same transparent stage in the game files, on opposite sides of the screen.
export function play19(i, kit) {
  const { div, section, photo, heading, caption, copy, label, identity } = kit;
  switch (i) {
    case 0:
      return [
        section('lp-cover',
          div('lp-intro', identity(),
            copy('Could sorting photos feel like cooking a meal for a little companion?'),
            label('Individual project by Xuefei Zhou · October 2025 to July 2026')),
          photo('play-game', 'Phone with the three controls mounted below a tile game.', 'lp-game', true),
          div('lp-wake',
            photo('play-rest', 'Pixiu asleep.', 'lp-sprite', true),
            copy('I made a phone case with a detachable controller. It sits on the back until you move it to the front to play.')))
      ];
    case 1:
      return [
        section('lp-conveyor',
          div('lp-first', heading('One photo comes down the belt.'),
            copy('My sorting prototype starts with six sample photos. Choose whether to keep the first one or set it aside for review. Press the blue button to send it on its way.')),
          photo('play-belt', 'A photo on the conveyor above the three physical controls.', 'lp-landscape'),
          label('Game render · The photo travels for 600 ms. The next one appears after a 400 ms pause.')),
        section('lp-recipe',
          div('lp-stove',
            photo('play-pan', 'A pixel wok with vegetables above a flame.'),
            photo('play-companion', 'Pixiu holding a gold coin.', 'lp-sprite')),
          div('lp-recipe-story', heading('What would a photo taste like?'),
            copy('I imagined a little press turning a cleared photo into an ingredient. In the cooking prototype you can turn up the heat and toss the pan. Feeding the finished dish to Pixiu is the ending I proposed.')))
      ];
    case 2:
      return [
        section('lp-memory',
          div('lp-pressure', heading('81.5%'),
            copy('of respondents had considered upgrading their phone storage.'),
            label('Survey reported by Xinhua and China Youth Daily')),
          div('lp-prints',
            photo('play-road', 'A winding road in the mountains, captioned Travel to Dali.'),
            photo('play-notes', 'Equations on a blackboard, captioned Math class.')),
          div('lp-return', heading('Which of these would I look for again?'),
            copy('More storage would let me put off that question. I compared apps for clearing duplicates with tools for saving things to revisit. I kept coming back to the same problem. After a few swipes, sorting felt like more scrolling.'),
            copy('I wanted a reason to start with just a few pictures. A button gives each choice a physical ending. Pixiu gives me someone to come back to.')))
      ];
    case 3:
      return [
        section('lp-guardian',
          div('lp-tradition', heading('A guardian for the things we keep'),
            copy('In Chinese folklore, Pixiu gathers and guards wealth. My little guardian groups similar items, clears the excess, collects useful finds and helps me act on them.')),
          div('lp-stage',
            photo('play-clear', 'Pixiu beside a blue bin.', 'lp-bin'),
            photo('play-collect', 'Pixiu putting items in a box.', 'lp-box')),
          label('Two poses for the small display · Clear and collect')),
        section('lp-persona',
          photo('play-profile', 'The proposed Zen Pixiu profile with interests in tea and daily rituals.'),
          caption('A taste for tea', 'I sketched a profile that could grow with what you saved. A collection of tea rituals might bring out Zen Pixiu.'))
      ];
    case 4:
      return [
        section('lp-control',
          photo('play-trial', 'The six-photo browser trial paused after an undo, with a photo back on the conveyor.', 'lp-phone'),
          div('lp-choice', heading('Choose, then confirm'),
            copy('Move the yellow joystick left for review or right to keep. The blue button confirms. On the phone you can pause, hold a photo or undo a choice.'),
            label('The browser trial simulates the controller and the small display.'),
            div('lp-thermostat',
              photo('play-heat', 'The cooking dial and its blue index mark.'),
              caption('Turn up the heat', 'The middle dial has seven heat settings. At the middle setting, a dish takes 45 seconds.')))),
        section('lp-beyond',
          div('lp-after', heading('A second life for saved things'),
            copy('I also explored how the app could group saved items by topic. A reading note could take you back to its source, or a saved guide could help you find a quiet place nearby.')),
          photo('play-saved', 'A reading summary with a link back to the saved source.', 'lp-summary'),
          photo('play-nearby', 'A quiet workspace in the proposed nearby guide.', 'lp-guide'))
      ];
    case 5:
      return [
        section('lp-release',
          div('lp-shift', heading('From the back to the front'),
            copy('The panel slides out of the rear housing and attaches below the phone screen. I separated the case, carrier, display cover and control caps in the model to check how they fit together.')),
          photo('play-open', 'The lower control module released from the back of the case.', 'lp-released'),
          photo('play-parts', 'Exploded model showing the case, carrier, screen cover and control caps.', 'lp-explode'),
          label('CAD assembly · 19 solids')),
        section('lp-socket',
          photo('play-port', 'Bottom edge of the control panel showing clearance for the connector.'),
          caption('Room for a cable', 'I left an opening below the controls. The rails and contacts for a separate display battery are a design study. Charging performance remains untested.')),
        section('lp-workbench',
          div('lp-wires',
            photo('play-bench', 'Jumper wires run between the case, a breadboard and a USB lead.'),
            label('Breadboard, local display and USB power')),
          div('lp-firmware', heading('Two screens, one choice'),
            copy('I printed the shell and controls and wired a bench prototype. I programmed the ESP32-C6 to send each choice to the phone over Bluetooth and animate Pixiu on the local display over SPI.')),
          photo('play-lit', 'A hand holds the printed case with its small display lit.', 'lp-powered'),
          div('lp-evidence', copy('The printed case holds a working display. The next test is whether Pixiu responds consistently to each choice on the phone.'))),
      ];
    default: return [];
  }
}
