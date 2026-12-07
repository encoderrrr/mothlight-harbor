// story.js — the whole tale of Mothlight Harbor in one place: the objects
// Wren can carry, the hotspots in each scene, every conversation with Noa
// the ferryman (who remembers what you asked and what you did), and the
// puzzle chain that relights the great beacon before the mail boat arrives.
//
// The chain, solved from the story rather than by rubbing items together:
//   notice board -> the beacon needs lamp oil and a flame
//   doormat      -> brass key -> unlock the workshop
//   workshop     -> horseshoe magnet; dock -> rope; combine the two
//   pier shallows-> fish up Noa's spectacles -> trade for her flint striker
//   oil barrel   -> fill the empty can from the crates
//   beacon       -> oil in the reservoir, flint to the wick, crank to wind
//                   the lens turning — and the Petrel comes home.

export const ITEMS = {
  key: { name: 'Brass key', blurb: 'Keeper Bram\'s spare, still warm from under the mat.' },
  rope: { name: 'Rope coil', blurb: 'Good harbour rope. Smells of tar and low tide.' },
  can: { name: 'Empty oil can', blurb: 'Bone dry. It rattles when shaken, hopefully.' },
  fullcan: { name: 'Full oil can', blurb: 'Finest lamp oil, no. 3. Heavy with promise.' },
  magnet: { name: 'Horseshoe magnet', blurb: 'Strong enough to lift a toolbox. Or spectacles.' },
  magnetRope: { name: 'Magnet on a rope', blurb: 'A fishing rod for lost metal things.' },
  specs: { name: 'Spectacles', blurb: 'Round brass frames, one lens fogged with harbour water.' },
  flint: { name: 'Flint striker', blurb: 'Noa\'s steel and flint. Sparks like a tiny thunderstorm.' },
  crank: { name: 'Crank handle', blurb: 'Winds the beacon lens so the beam sweeps the roads.' },
};

export function freshState() {
  return {
    scene: 'dock',
    inventory: [],
    selected: null,
    flags: {
      keyTaken: false, canTaken: false, ropeTaken: false, magnetTaken: false,
      crankTaken: false, specsTaken: false, doorUnlocked: false,
      noaHasSpecs: false, reservoirFilled: false, crankFitted: false, lit: false,
      readBoard: false, metNoa: false, askedLantern: false, askedFlint: false,
      complimentedBoat: false, catPetted: false, gullFed: false,
    },
    wren: { x: 470, face: 1, targetX: null, walkPhase: null, pending: null },
    dialogue: null, choices: null,
    startedAt: null, finishedAt: null, hintsUsed: 0, clicks: 0,
  };
}

export const GROUND_Y = { dock: 516, workshop: 512, beacon: 512 };
export const SCENE_NAMES = {
  dock: 'Gullhaven Dock — dusk',
  workshop: 'The Lantern Workshop',
  beacon: 'The Great Beacon',
};

// Hotspots: rect is what the cursor feels, standX is where Wren walks to.
export function hotspotsFor(state) {
  const f = state.flags;
  if (state.scene === 'dock') {
    return [
      { id: 'door', x: 162, y: 318, w: 98, h: 176, standX: 214, face: -1,
        label: f.doorUnlocked ? 'Workshop door — go in' : 'Workshop door (locked)' },
      { id: 'mat', x: 148, y: 500, w: 132, h: 36, standX: 214, face: -1,
        label: f.keyTaken ? 'Doormat' : 'Doormat — something glints' },
      { id: 'board', x: 362, y: 254, w: 158, h: 154, standX: 441, face: -1, label: 'Harbour notice board' },
      { id: 'crates', x: 546, y: 350, w: 176, h: 152, standX: 612, face: -1,
        label: f.canTaken ? 'Crates (and one cat)' : 'Crates — an oil can on top' },
      { id: 'ropePost', x: 738, y: 322, w: 66, h: 182, standX: 770, face: -1,
        label: f.ropeTaken ? 'Lantern post' : 'Lantern post — rope coil' },
      { id: 'noa', x: 800, y: 268, w: 250, h: 222, standX: 742, face: 1,
        label: f.noaHasSpecs ? 'Noa the ferryman' : 'Noa the ferryman — talk' },
      { id: 'shallows', x: 946, y: 492, w: 150, h: 48, standX: 1008, face: 1,
        label: f.specsTaken ? 'The shallows' : 'Shallows — something glints' },
      { id: 'beaconView', x: 1158, y: 140, w: 118, h: 220, standX: 1120, face: 1,
        label: f.lit ? 'The great beacon, lit' : 'The great beacon, dark' },
    ];
  }
  if (state.scene === 'workshop') {
    return [
      { id: 'stove', x: 92, y: 262, w: 146, h: 226, standX: 262, face: -1, label: 'Stove and kettle' },
      { id: 'window', x: 80, y: 60, w: 208, h: 250, standX: 200, face: -1, label: 'Window over the harbour' },
      { id: 'bench', x: 342, y: 300, w: 416, h: 176, standX: 500, face: -1,
        label: f.magnetTaken ? 'Workbench' : 'Workbench — a horseshoe magnet' },
      { id: 'shelves', x: 350, y: 84, w: 342, h: 150, standX: 520, face: -1, label: 'Shelves of lamp glass' },
      { id: 'chart', x: 704, y: 72, w: 184, h: 156, standX: 796, face: -1, label: 'Harbour chart' },
      { id: 'barrel', x: 802, y: 316, w: 128, h: 168, standX: 864, face: -1, label: 'Lamp oil barrel' },
      { id: 'toolbox', x: 942, y: 368, w: 144, h: 114, standX: 1014, face: -1,
        label: f.crankTaken ? 'Toolbox' : 'Toolbox — a crank handle' },
      { id: 'dockDoor', x: 232, y: 262, w: 108, h: 228, standX: 286, face: -1, label: 'Door to the dock' },
      { id: 'beaconDoor', x: 1126, y: 254, w: 108, h: 232, standX: 1180, face: 1, label: 'Stair door to the beacon' },
    ];
  }
  return [
    { id: 'hatch', x: 86, y: 434, w: 130, h: 102, standX: 196, face: -1, label: 'Hatch down to the workshop' },
    { id: 'reservoir', x: 444, y: 368, w: 104, h: 118, standX: 462, face: 1,
      label: f.reservoirFilled ? 'Oil reservoir (full)' : 'Oil reservoir (empty)' },
    { id: 'wick', x: 540, y: 140, w: 200, h: 204, standX: 640, face: -1,
      label: f.lit ? 'The great lantern, burning' : 'The great lantern and its wick' },
    { id: 'socket', x: 738, y: 392, w: 150, h: 92, standX: 800, face: -1,
      label: f.crankFitted ? (f.lit ? 'Winding crank — turning' : 'Winding crank — wind it') : 'Crank socket (empty)' },
    { id: 'gull', x: 1078, y: 398, w: 92, h: 62, standX: 1046, face: 1, label: 'A gull, unimpressed' },
    { id: 'petrel', x: 900, y: 366, w: 220, h: 104, standX: 1010, face: 1,
      label: f.lit ? 'The mail boat Petrel, coming home' : 'The mail boat Petrel, waiting' },
  ];
}

const line = (who, text) => ({ who, text });
const say = (...lines) => ({ lines });

function give(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}
function take(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
}
export function has(state, item) { return state.inventory.includes(item); }

// Combining two inventory objects. Returns a result or null.
export function combineItems(state, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'magnet+rope') {
    take(state, 'magnet'); take(state, 'rope'); give(state, 'magnetRope');
    state.selected = 'magnetRope';
    return { sound: 'clink', lines: [
      line('Wren', 'Magnet, meet rope. Rope, meet magnet.'),
      line('', 'You have made a magnet on a rope — a fishing rod for lost metal things.'),
    ] };
  }
  if (pair === 'can+flint' || pair === 'flint+fullcan') {
    return { sound: 'no', lines: [line('Wren', 'Oil and sparks, in my satchel, indoors? Bram would have words. Strong ones.')] };
  }
  if (pair === 'key+specs') {
    return { sound: 'no', lines: [line('Wren', 'The key does not need spectacles. It knows where it lives.')] };
  }
  return null;
}

// Examining an inventory object on its own (right-click, or click when held).
export function examineItem(state, item) {
  return say(line('Wren', ITEMS[item].blurb));
}

function talkToNoa(state) {
  const f = state.flags;
  if (!f.metNoa) {
    f.metNoa = true;
    return {
      lines: [
        line('Noa', 'Evening, Wren. Mind the mooring rope — and mind my temper, it\'s frayed as that rope.'),
        line('Wren', 'Evening, Noa. The beacon\'s dark and Bram\'s abed with a fever. It\'s my errand tonight.'),
        line('Noa', 'Then Gullhaven\'s in small, capable hands. Ask me what you need, love.'),
      ],
      choices: noaChoices(state),
    };
  }
  if (has(state, 'specs') && !f.noaHasSpecs) {
    return {
      lines: [line('Wren', 'Noa — look what the shallows gave back.')],
      choices: [
        { text: 'Give Noa her spectacles', apply: (s) => giveSpecs(s) },
        { text: 'Keep them a moment longer', apply: () => say(line('Noa', 'Is that…? Wren. WREN. Are those my spectacles you\'re waving about?')) },
      ],
    };
  }
  if (f.lit) {
    return say(
      line('Noa', 'There she burns! Look at that beam sweep the roads. Bram will hear of this, and so will the Petrel\'s crew.'),
      line('Wren', 'All in a night\'s work.'),
      line('Noa', 'Hah. Keeper\'s apprentice no more, I\'d say.'),
    );
  }
  if (f.noaHasSpecs) {
    return say(
      line('Noa', 'Oil in the reservoir, flint to the wick, crank to set her turning. In that order, mind — and up the stair door in the workshop.'),
      line('Wren', 'Oil, flint, crank. Got it.'),
    );
  }
  return {
    lines: [line('Noa', f.askedFlint
      ? 'My spectacles, love. In the shallows by the pier, glinting away. Fetch them and the flint striker is yours.'
      : 'Still squinting at the world, me. What do you need, Wren?')],
    choices: noaChoices(state),
  };
}

function noaChoices(state) {
  const f = state.flags;
  const choices = [];
  if (!f.askedLantern) {
    choices.push({
      text: 'What happened to the beacon?',
      apply: (s) => {
        s.flags.askedLantern = true;
        return say(
          line('Noa', 'Storm took her two nights back — drank the reservoir dry and drowned the wick. Bram meant to mend her, then the fever mended him instead.'),
          line('Noa', 'She wants three things: lamp oil in her belly, a flame at her wick, and her lens wound round so the beam sweeps. The notice board says it plain, if you want it in writing.'),
          line('Wren', 'Oil, flame, and winding. And the Petrel\'s due tonight with the mail.'),
          line('Noa', 'Due and waiting out past the fog, poor souls. No light, no harbour.'),
        );
      },
    });
  }
  if (!f.askedFlint && !state.flags.noaHasSpecs) {
    choices.push({
      text: 'Can I borrow your flint striker?',
      apply: (s) => {
        s.flags.askedFlint = true;
        return say(
          line('Noa', 'You can have it — the moment I can see to hand it over. My spectacles went overboard this morning, right by the pier. I can see them glinting and not a thing more.'),
          line('Wren', 'Brass frames? In the shallows?'),
          line('Noa', 'Brass as a church bell. Fetch them up without getting your boots wet and the striker\'s yours, fair trade.'),
          line('Wren', 'Something magnetic on a string would do it…'),
          line('Noa', 'Bram keeps a horseshoe magnet on his workbench, if the workshop lets you in.'),
        );
      },
    });
  }
  if (!f.complimentedBoat) {
    choices.push({
      text: 'The ferry\'s looking shipshape.',
      apply: (s) => {
        s.flags.complimentedBoat = true;
        return say(
          line('Noa', 'Shipshape! She leaks like a colander and complains like a kettle, but she\'s mine. Thirty years I\'ve rowed this crossing.'),
          line('Wren', 'She\'s lucky to have you.'),
          line('Noa', 'Flatterer. Go on, light that beacon and I\'ll row you anywhere for free. Once.'),
        );
      },
    });
  }
  choices.push({
    text: 'I\'d best get to it.',
    apply: () => say(line('Noa', 'That\'s the spirit. Mind the fog, love.')),
  });
  return choices;
}

function giveSpecs(state) {
  take(state, 'specs');
  state.flags.noaHasSpecs = true;
  give(state, 'flint');
  return {
    sound: 'pickup',
    lines: [
      line('Noa', 'My spectacles! Oh, the world has edges again. Wren, you wonderful, magnet-fishing marvel.'),
      line('Wren', 'Fair trade, you said.'),
      line('Noa', 'Fair trade it is. One flint striker — steel, stone, and thirty years of sparks. Oil first, then the wick, then wind her lens round.'),
      line('', 'You have the flint striker.'),
    ],
  };
}

// The heart of the game: Wren has walked to a hotspot and clicked it,
// possibly holding a selected inventory object.
export function interact(state, hotspotId, item) {
  const f = state.flags;

  // --- using a held object on the world -------------------------------------
  // Exits ignore whatever Wren is holding: a door is a door.
  if (item && !['dockDoor', 'beaconDoor', 'hatch'].includes(hotspotId)) {
    if (hotspotId === 'door' && item === 'key' && !f.doorUnlocked) {
      f.doorUnlocked = true;
      return { sound: 'unlock', lines: [
        line('', 'The brass key turns with a deep, satisfied clunk.'),
        line('Wren', 'Bram, your hiding place is an open secret and we both know it.'),
      ] };
    }
    if (hotspotId === 'door' && item === 'key' && f.doorUnlocked) {
      return { sound: 'door', goto: 'workshop', lines: [line('', 'Key in hand, Wren slips into the workshop, out of the fog.')] };
    }
    if (hotspotId === 'noa' && item === 'specs') return giveSpecs(state);
    if (hotspotId === 'shallows' && item === 'magnetRope' && !f.specsTaken) {
      f.specsTaken = true;
      give(state, 'specs');
      return { sound: 'splash', lines: [
        line('', 'The magnet sinks, sways in the current… and clicks onto something brass.'),
        line('Wren', 'Got you! One pair of spectacles, slightly haunted by harbour water.'),
        line('', 'You have Noa\'s spectacles.'),
      ] };
    }
    if (hotspotId === 'shallows' && item === 'magnet' && !f.specsTaken) {
      return { sound: 'no', lines: [line('Wren', 'I can\'t reach the shallows with a bare magnet, and I\'m not swimming in November. It needs a rope.')] };
    }
    if (hotspotId === 'barrel' && item === 'can') {
      take(state, 'can'); give(state, 'fullcan'); state.selected = 'fullcan';
      return { sound: 'pour', lines: [
        line('', 'The tap squeaks, then lamp oil glugs into the can, amber and slow.'),
        line('Wren', 'Full to the brim. Careful now, Wren. No sloshing the beacon\'s supper.'),
      ] };
    }
    if (hotspotId === 'barrel' && item === 'fullcan') {
      return say(line('Wren', 'It\'s already full. Any fuller and it\'s a fountain.'));
    }
    if (hotspotId === 'reservoir' && item === 'fullcan' && !f.reservoirFilled) {
      f.reservoirFilled = true;
      take(state, 'fullcan'); give(state, 'can');
      return { sound: 'pour', lines: [
        line('', 'Oil threads into the reservoir. The sight glass climbs, amber over brass.'),
        line('Wren', 'There. A full belly. Now she wants a flame.'),
      ] };
    }
    if (hotspotId === 'reservoir' && item === 'can' && !f.reservoirFilled) {
      return { sound: 'no', lines: [line('Wren', 'An empty can pours only optimism. The barrel in the workshop has the real thing.')] };
    }
    if (hotspotId === 'wick' && item === 'flint') {
      if (f.lit) return say(line('Wren', 'She\'s already burning brighter than the moon.'));
      if (!f.reservoirFilled) {
        return { sound: 'strike', lines: [
          line('', 'Sparks shower the wick. It smoulders, thinks it over, and goes out.'),
          line('Wren', 'No oil, no flame. Reservoir first — Noa said so, and Noa is always right. Eventually.'),
        ] };
      }
      if (!f.crankFitted) {
        return { sound: 'strike', lines: [
          line('', 'The wick catches — then gutters in the sea wind. A still lens would glare one ship blind and guide none.'),
          line('Wren', 'It needs winding as it lights, so the beam sweeps. Fit the crank first.'),
        ] };
      }
      f.lit = true;
      state.finishedAt = Date.now();
      return { sound: 'flame', lines: [
        line('', 'Steel kisses flint. Sparks. A breath. The great wick blooms into flame —'),
        line('Wren', 'YES. Burn, you beautiful old lighthouse. Burn!'),
        line('', 'The lens turns, the beam sweeps the fog, and out on the roads a horn answers: the Petrel is coming home.'),
      ] };
    }
    if (hotspotId === 'socket' && item === 'crank' && !f.crankFitted) {
      f.crankFitted = true;
      take(state, 'crank');
      return { sound: 'clink', lines: [
        line('', 'The crank handle seats into its socket with a machined sigh.'),
        line('Wren', 'Ready to wind. Oil, then flame, and she\'ll sweep the whole harbour.'),
      ] };
    }
    if (hotspotId === 'wick' && item === 'fullcan') {
      return { sound: 'no', lines: [line('Wren', 'Oil goes in the reservoir tank, not over the wick. Bram has a whole lecture about that.')] };
    }
    if (hotspotId === 'gull' && (item === 'specs' || item === 'key')) {
      return say(line('Wren', 'The gull does not want it. The gull wants chips, and I have none. We are at an impasse.'));
    }
    return { sound: 'no', lines: [line('Wren', `The ${ITEMS[item].name.toLowerCase()} won't help there. Think, Wren.`)] };
  }

  // --- plain clicking: look, take, talk, go ---------------------------------
  switch (hotspotId) {
    case 'mat':
      if (!f.keyTaken) {
        f.keyTaken = true; give(state, 'key');
        return { sound: 'pickup', lines: [
          line('', 'Under the mat: a brass key, exactly where every burglar in Gullhaven would look first.'),
          line('Wren', 'Bram\'s spare. He calls it his "secret". The whole harbour calls it "the mat key".'),
          line('', 'You have the brass key.'),
        ] };
      }
      return say(line('Wren', 'Just the mat now. It says WELCOME in letters worn down to WELCO.'));
    case 'door':
      if (!f.doorUnlocked) {
        return { sound: 'no', lines: [
          line('', 'Locked. Through the glass: shelves of lamp glass, a warm stove, and everything you need.'),
          line('Wren', 'Bram keeps a spare somewhere obvious. He is a creature of habit and doormats.'),
        ] };
      }
      return { sound: 'door', goto: 'workshop', lines: [line('', 'Into the workshop, out of the fog.')] };
    case 'board':
      f.readBoard = true;
      return say(
        line('Notice', 'BY ORDER OF THE HARBOURMASTER: the great beacon is DARK. Keeper Bram is abed. The mail boat PETREL is due tonight and will wait beyond the fog until she sees a light.'),
        line('Notice', 'To relight: fill the reservoir with lamp oil, strike the wick with flint, and wind the lens so the beam sweeps the roads. — P.S. Noa has lost her spectacles AGAIN.'),
        line('Wren', 'Oil, flame, winding. And Noa\'s spectacles. It\'s practically a shopping list.'),
      );
    case 'crates':
      if (!f.canTaken) {
        f.canTaken = true; give(state, 'can');
        return { sound: 'pickup', lines: [
          line('', 'On the top crate: an empty oil can, and beside it a cat, asleep in the exact shape of a comma.'),
          line('Wren', 'Excuse me, comma. I need the can. …Thank you for your understanding.'),
          line('', 'You have the empty oil can.'),
        ] };
      }
      if (!f.catPetted) {
        f.catPetted = true;
        return say(
          line('', 'You stroke the cat. It opens one eye, judges your entire life, and sleeps again.'),
          line('Wren', 'Fair. I\'d judge me too.'),
        );
      }
      return say(line('Wren', 'The cat has unionised. No more strokes without treats.'));
    case 'ropePost':
      if (!f.ropeTaken) {
        f.ropeTaken = true; give(state, 'rope');
        return { sound: 'pickup', lines: [
          line('', 'A coil of good harbour rope hangs on the lantern post.'),
          line('Wren', 'Rope. The answer to half of all harbour problems. The other half is tea.'),
          line('', 'You have the rope coil.'),
        ] };
      }
      return say(line('Wren', 'The lantern post hums faintly in the wind. Or that\'s the fog. Fog hums, probably.'));
    case 'noa':
      return talkToNoa(state);
    case 'shallows':
      if (!f.specsTaken) {
        return say(
          line('', 'In the shallows below the pier, round brass frames glint in the lamplight. Noa\'s spectacles, just out of arm\'s reach.'),
          line('Wren', 'Too deep to grab, too shallow to swim. I need something magnetic… on a string.'),
        );
      }
      return say(line('Wren', 'Just crabs now, conducting crab business.'));
    case 'beaconView':
      return say(line('Wren', f.lit
        ? 'Look at her go. Every moth in Gullhaven is writing home about tonight.'
        : 'The great beacon, dark as a held breath. Somewhere past that fog, the Petrel is waiting for me.'));
    case 'stove':
      return say(
        line('', 'The stove ticks with warmth. Bram\'s kettle is on, because Bram\'s kettle is always on.'),
        line('Wren', 'Tea when the beacon\'s lit. That\'s the rule. I just made it, but it\'s the rule.'),
      );
    case 'window':
      return say(line('Wren', 'Rain on the glass, fog on the water, and the whole town holding its breath for one light. No pressure, Wren.'));
    case 'bench':
      if (!f.magnetTaken) {
        f.magnetTaken = true; give(state, 'magnet');
        return { sound: 'pickup', lines: [
          line('', 'Among the screwdrivers and a half-mended lantern: a horseshoe magnet, red as a post box.'),
          line('Wren', 'Strong, cheerful, and exactly spectacles-shaped in its ambitions.'),
          line('', 'You have the horseshoe magnet.'),
        ] };
      }
      return say(line('Wren', 'Bram\'s bench: three screwdrivers, one hammer, and forty years of lamp soot in the grain.'));
    case 'shelves':
      return say(line('Wren', 'Spare lamp glass in every colour. Bram says a lighthouse should dress for the occasion.'));
    case 'chart':
      return say(
        line('', 'The chart of Gullhaven Roads: rocks like bad teeth, a channel like a ribbon, and a red dot where the Petrel waits.'),
        line('Wren', 'Hold on, Petrel. The light\'s coming.'),
      );
    case 'barrel':
      if (has(state, 'can')) {
        return say(line('Wren', 'Lamp oil, finest no. 3. I should use the empty can on the tap.'));
      }
      if (has(state, 'fullcan')) return say(line('Wren', 'The can\'s full already. One beacon\'s worth, exactly.'));
      return say(line('Wren', 'A whole barrel of lamp oil and nothing to carry it in. There was a can on the crates outside…'));
    case 'toolbox':
      if (!f.crankTaken) {
        f.crankTaken = true; give(state, 'crank');
        return { sound: 'pickup', lines: [
          line('', 'In the red toolbox, oiled and ready: the beacon\'s winding crank handle.'),
          line('Wren', 'You wind the lens so the beam sweeps instead of staring. Clever old lighthouse.'),
          line('', 'You have the crank handle.'),
        ] };
      }
      return say(line('Wren', 'Wrenches, pliers, and a sandwich of unknown age. Bram, we need to talk.'));
    case 'dockDoor':
      return { sound: 'door', goto: 'dock', lines: [line('', 'Back out to the dock and the fog.')] };
    case 'beaconDoor':
      return { sound: 'door', goto: 'beacon', lines: [
        line('', 'Up the iron stair, round and round, past a hundred years of keepers\' initials.'),
      ] };
    case 'hatch':
      return { sound: 'door', goto: 'workshop', lines: [line('', 'Down the hatch to the workshop warmth.')] };
    case 'reservoir':
      return say(line('Wren', f.reservoirFilled
        ? 'The sight glass glows amber. Full belly, ready heart.'
        : 'The reservoir is dry as a sermon. It wants lamp oil — a canful, from the workshop barrel.'));
    case 'wick':
      if (f.lit) return say(line('Wren', 'Burning steady and bright. The moths approve. The moths always approve.'));
      return say(line('Wren', f.reservoirFilled
        ? 'Oil below, wick above, wind all around. Strike it with flint and she\'ll bloom.'
        : 'A cold, dry wick in a glass house. Oil first, then a flame — in that order, or not at all.'));
    case 'socket':
      if (!f.crankFitted) return say(line('Wren', 'An empty socket where the winding crank should sit. The handle lives in Bram\'s red toolbox.'));
      if (!f.lit) return say(line('Wren', 'Crank fitted and ready. Light her first, then wind — or she\'ll glare at one ship and miss the rest.'));
      return { sound: 'crank', lines: [line('Wren', 'Round she goes, sweeping the fog like a broom made of morning.')] };
    case 'gull':
      if (!f.gullFed) {
        f.gullFed = true;
        return { sound: 'gull', lines: [
          line('', 'The gull regards you the way harbourmasters regard weather.'),
          line('Wren', 'No chips. I know. It\'s a disgrace. Take it up with the fog.'),
        ] };
      }
      return { sound: 'gull', lines: [line('Wren', 'Still no chips. Our negotiations continue.')] };
    case 'petrel':
      return say(line('Wren', f.lit
        ? 'There she comes, sail up, horn singing, mail and all. Welcome home, Petrel.'
        : 'The Petrel waits beyond the fog, lantern lit, going nowhere until I give her a light to steer by.'));
    default:
      return say(line('Wren', 'Hmm.'));
  }
}

// The current objective, shown in the corner and updated as the chain moves.
export function currentObjective(state) {
  const f = state.flags;
  if (f.lit) return 'The beacon burns — the Petrel is coming home';
  if (!f.readBoard && !f.metNoa) return 'Relight the great beacon before the mail boat arrives';
  if (!f.doorUnlocked) return 'Get into the lantern workshop';
  if (!has(state, 'flint') && !f.noaHasSpecs) return 'Fetch Noa\'s spectacles from the shallows';
  if (!has(state, 'fullcan') && !f.reservoirFilled) return 'Fill the oil can at the workshop barrel';
  if (!f.crankTaken && !f.crankFitted) return 'Take the crank handle from the toolbox';
  if (!f.reservoirFilled) return 'Pour the oil into the beacon reservoir';
  if (!f.crankFitted) return 'Fit the crank handle to its socket';
  return 'Strike the wick with Noa\'s flint';
}

// A nudge that always points at the next real step, in story terms.
export function contextualHint(state) {
  const f = state.flags;
  if (f.lit) return 'You did it. Talk to Noa, watch the Petrel come in, then rest.';
  if (!f.keyTaken) return 'Bram hides his spare key somewhere obvious. Check the doormat by the workshop door.';
  if (!f.doorUnlocked) return 'Select the brass key in your satchel, then click the workshop door.';
  if (!f.ropeTaken) return 'Take the rope coil from the lantern post on the dock.';
  if (!f.canTaken) return 'Take the empty oil can from the crates on the dock (mind the cat).';
  if (!f.magnetTaken) return 'The horseshoe magnet is on Bram\'s workbench in the workshop.';
  if (!has(state, 'magnetRope') && !f.specsTaken) return 'Select the magnet, then click the rope in your satchel to tie them together.';
  if (!f.specsTaken) return 'Use the magnet on a rope on the glinting shallows by the pier edge.';
  if (!f.noaHasSpecs) return 'Give the spectacles to Noa in her boat — she promised you her flint striker.';
  if (!has(state, 'fullcan') && !f.reservoirFilled) return 'Use the empty oil can on the lamp oil barrel in the workshop.';
  if (!f.crankTaken && !f.crankFitted) return 'The crank handle is in the red toolbox in the workshop.';
  if (state.scene !== 'beacon') return 'Go up the stair door in the workshop, marked TO THE BEACON.';
  if (!f.reservoirFilled) return 'Use the full oil can on the reservoir tank beside the great lantern.';
  if (!f.crankFitted) return 'Use the crank handle on the empty socket beside the lantern.';
  return 'Select the flint striker, then click the great lantern\'s wick. Light her up, Wren.';
}
