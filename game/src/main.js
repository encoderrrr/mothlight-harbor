// main.js — boots Mothlight Harbor, runs the frame loop, and turns clicks
// and keys into walking, talking, taking and using. Wren walks to whatever
// you click before she acts on it; dialogue advances a line at a time;
// satchel items are held, combined and used from the inventory strip.
// Frozen ?shot= scenes pose the game for its screenshots.

import { SoundBank } from './audio.js';
import { drawScene, drawHotspotHighlight } from './paint-scenes.js';
import { drawWren } from './paint-actors.js';
import {
  freshState, hotspotsFor, interact, combineItems, examineItem,
  contextualHint, GROUND_Y, ITEMS,
} from './story.js';
import {
  drawDialogueBar, drawInventoryStrip, drawObjectiveAndButtons, drawChoices,
  drawCursor, drawTitleCard, drawEndingCard, inventorySlotRect, buttonRects,
  choiceRects, DIALOGUE_Y, INVENTORY_Y,
} from './ui.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const sound = new SoundBank();
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

let state = freshState();
state.dialogueQueue = [];
let screen = 'title'; // title | play | ending
let mouse = { x: -100, y: -100 };
let hoverHotspot = null;
let hoverItem = null;
let tabIndex = -1;
let stepSoundAt = 0;

function fitCanvas() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
  canvas.style.left = `${Math.floor((innerWidth - W * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((innerHeight - H * scale) / 2)}px`;
  canvas.style.position = 'fixed';
}
addEventListener('resize', fitCanvas);
fitCanvas();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

function announce(text) { statusEl.textContent = text; }

// ------------------------------------------------------------- dialogue flow
function applyResult(result) {
  if (!result) return;
  if (result.sound) sound.play(result.sound);
  if (result.goto) {
    state.scene = result.goto;
    const entryX = { dock: 268, workshop: state.wren.x > 900 ? 1100 : 330, beacon: 252 };
    state.wren.x = entryX[result.goto] ?? 400;
    state.wren.targetX = null;
    state.wren.pending = null;
    tabIndex = -1;
  }
  if (result.lines && result.lines.length) {
    state.dialogueQueue.push(...result.lines);
    if (!state.dialogue) advanceDialogue();
  }
  if (result.choices) state.pendingChoices = result.choices;
  if (state.flags.lit && screen === 'play') screen = 'ending-pending';
}

function advanceDialogue() {
  if (state.dialogueQueue.length > 0) {
    state.dialogue = state.dialogueQueue.shift();
    announce(`${state.dialogue.who ? state.dialogue.who + ': ' : ''}${state.dialogue.text}`);
  } else {
    state.dialogue = null;
    if (state.pendingChoices) {
      state.choices = state.pendingChoices;
      state.pendingChoices = null;
    } else if (screen === 'ending-pending') {
      screen = 'ending';
      sound.play('win');
      setTimeout(() => sound.play('horn'), 650);
    }
  }
}

function chooseOption(index) {
  const choice = state.choices && state.choices[index];
  if (!choice) return;
  state.choices = null;
  sound.play('click');
  applyResult(choice.apply(state));
}

// ------------------------------------------------------------------ walking
function walkTo(x, pending = null) {
  state.wren.targetX = Math.max(56, Math.min(1224, x));
  state.wren.pending = pending;
  if (Math.abs(state.wren.targetX - state.wren.x) > 4) {
    state.wren.face = state.wren.targetX > state.wren.x ? 1 : -1;
  }
}

function updateWren(dt, t) {
  const wren = state.wren;
  if (wren.targetX === null || Math.abs(wren.targetX - wren.x) <= 3) {
    if (wren.targetX !== null) {
      wren.x = wren.targetX;
      wren.targetX = null;
      wren.walkPhase = null;
      if (wren.pending) {
        const { hotspotId, item, face } = wren.pending;
        wren.pending = null;
        if (face) wren.face = face;
        applyResult(interact(state, hotspotId, item));
      }
    }
    return;
  }
  const dir = Math.sign(wren.targetX - wren.x);
  wren.face = dir;
  wren.x += dir * Math.min(Math.abs(wren.targetX - wren.x), 315 * dt);
  wren.walkPhase = (wren.walkPhase ?? 0) + dt * 11;
  if (t > stepSoundAt) { sound.play('step'); stepSoundAt = t + 0.27; }
}

// -------------------------------------------------------------------- input
function hotspotAt(x, y) {
  // Later hotspots win ties, so small things on big things stay clickable.
  const spots = hotspotsFor(state);
  for (let i = spots.length - 1; i >= 0; i--) {
    const s = spots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

function itemAt(x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = inventorySlotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return state.inventory[i];
  }
  return null;
}

function beginGame() {
  screen = 'play';
  state.startedAt = Date.now();
  sound.ensureStarted();
  sound.play('gull');
  applyResult({ lines: [
    { who: '', text: 'Dusk over Gullhaven. Fog, lamplight, and one dark beacon.' },
    { who: 'Wren', text: 'Right. Bram\'s abed, the Petrel\'s due, and the beacon wants lighting. Oil, flame, and winding — how hard can it be?' },
    { who: 'Wren', text: 'Start with the notice board, or ask Noa. She knows everything and charges only in gossip.' },
  ] });
}

function restartGame() {
  state = freshState();
  state.dialogueQueue = [];
  screen = 'title';
  tabIndex = -1;
}

function onClick(x, y, button) {
  sound.ensureStarted();
  if (screen === 'title') { beginGame(); return; }
  if (screen === 'ending') { screen = 'play'; return; }
  state.clicks++;
  // conversation choices first
  if (state.choices) {
    const rects = choiceRects(state.choices.length);
    const idx = rects.findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (idx >= 0) chooseOption(idx);
    return;
  }
  // dialogue advances on any click in the scene or dialogue bar
  if (state.dialogue && y < INVENTORY_Y) { sound.play('click'); advanceDialogue(); return; }
  // top buttons
  for (const b of buttonRects()) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.id === 'hint') askHint();
      else if (b.id === 'sound') { sound.toggleMute(); }
      else if (b.id === 'restart') restartGame();
      return;
    }
  }
  // inventory strip
  if (y >= INVENTORY_Y) {
    const item = itemAt(x, y);
    if (!item) return;
    if (button === 2) { applyResult(examineItem(state, item)); return; }
    if (state.selected && state.selected !== item) {
      const combined = combineItems(state, state.selected, item);
      if (combined) { applyResult(combined); return; }
      applyResult({ sound: 'no', lines: [{ who: 'Wren', text: `The ${ITEMS[state.selected].name.toLowerCase()} and the ${ITEMS[item].name.toLowerCase()} have no business together.` }] });
      return;
    }
    state.selected = state.selected === item ? null : item;
    sound.play('click');
    return;
  }
  if (y >= DIALOGUE_Y) return;
  // the painted scene
  const spot = hotspotAt(x, y);
  if (spot) {
    walkTo(spot.standX, { hotspotId: spot.id, item: state.selected, face: spot.face });
    if (Math.abs(spot.standX - state.wren.x) <= 3) updateWren(0, performance.now() / 1000);
  } else {
    walkTo(x);
  }
}

function askHint() {
  state.hintsUsed++;
  sound.play('click');
  applyResult({ lines: [{ who: 'Wren', text: contextualHint(state) }] });
}

canvas.addEventListener('mousemove', (event) => { mouse = toGameCoords(event); });
canvas.addEventListener('mousedown', (event) => {
  mouse = toGameCoords(event);
  onClick(mouse.x, mouse.y, event.button);
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());
canvas.addEventListener('touchstart', (event) => {
  event.preventDefault();
  const touch = event.touches[0];
  mouse = toGameCoords(touch);
  onClick(mouse.x, mouse.y, 0);
}, { passive: false });

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (screen === 'title' && (key === 'enter' || key === ' ')) { sound.ensureStarted(); beginGame(); return; }
  if (screen === 'ending' && key !== 'r') { screen = 'play'; return; }
  if (key === 'm') { sound.ensureStarted(); sound.toggleMute(); return; }
  if (key === 'r') { restartGame(); return; }
  if (state.choices && /^[1-9]$/.test(key)) { chooseOption(Number(key) - 1); return; }
  if ((key === ' ' || key === 'enter') && state.dialogue) { event.preventDefault(); advanceDialogue(); return; }
  if (key === 'h') { askHint(); return; }
  if (key === 'escape') { state.selected = null; return; }
  if (/^[1-8]$/.test(key)) {
    const item = state.inventory[Number(key) - 1];
    if (item) state.selected = state.selected === item ? null : item;
    return;
  }
  if (key === 'arrowleft' || key === 'a') walkTo(state.wren.x - 190);
  else if (key === 'arrowright' || key === 'd') walkTo(state.wren.x + 190);
  else if (key === 'tab') {
    event.preventDefault();
    const spots = hotspotsFor(state);
    tabIndex = (tabIndex + 1) % spots.length;
    const s = spots[tabIndex];
    mouse = { x: s.x + s.w / 2, y: s.y + s.h / 2 };
  } else if (key === 'e' && hoverHotspot) {
    walkTo(hoverHotspot.standX, { hotspotId: hoverHotspot.id, item: state.selected, face: hoverHotspot.face });
  }
});

// ------------------------------------------------------- frozen shot scenes
function poseShot(name) {
  screen = 'play';
  state.startedAt = Date.now() - 240000;
  const f = state.flags;
  if (name === 'cover') {
    state.scene = 'dock';
    state.inventory = ['key', 'rope'];
    Object.assign(f, { keyTaken: true, ropeTaken: true, readBoard: true, metNoa: true, askedFlint: true });
    state.wren.x = 688; state.wren.face = 1;
    state.dialogue = { who: 'Noa', text: 'My spectacles went overboard by the pier — brass frames, glinting in the shallows. Fetch them and my flint striker is yours.' };
    mouse = { x: 1018, y: 516 };
  } else if (name === 'workshop') {
    state.scene = 'workshop';
    state.inventory = ['key', 'can', 'magnet'];
    Object.assign(f, { keyTaken: true, canTaken: true, ropeTaken: true, magnetTaken: true, doorUnlocked: true, readBoard: true, metNoa: true });
    state.wren.x = 742; state.wren.face = 1;
    state.selected = 'can';
    state.dialogue = { who: 'Wren', text: 'Lamp oil, finest no. 3. One canful for the beacon\'s belly — tap, don\'t squeak on me now.' };
    mouse = { x: 864, y: 400 };
  } else if (name === 'beacon') {
    state.scene = 'beacon';
    state.inventory = ['fullcan', 'flint', 'crank'];
    Object.assign(f, { keyTaken: true, canTaken: true, ropeTaken: true, magnetTaken: true, crankTaken: true, specsTaken: true, doorUnlocked: true, noaHasSpecs: true, readBoard: true });
    state.wren.x = 396; state.wren.face = 1;
    state.selected = 'fullcan';
    state.dialogue = { who: 'Wren', text: 'Oil in the reservoir, flint to the wick, crank to wind her turning. In that order. Deep breath, Wren.' };
    mouse = { x: 496, y: 430 };
  } else if (name === 'ending') {
    state.scene = 'beacon';
    state.inventory = ['key', 'can', 'flint'];
    Object.assign(f, { keyTaken: true, canTaken: true, ropeTaken: true, magnetTaken: true, crankTaken: true, specsTaken: true, doorUnlocked: true, noaHasSpecs: true, reservoirFilled: true, crankFitted: true, lit: true, catPetted: true });
    state.finishedAt = Date.now();
    state.wren.x = 856; state.wren.face = -1;
    state.dialogue = { who: 'Wren', text: 'Burn, you beautiful old lighthouse. The Petrel\'s coming home — and the moths got here first.' };
    mouse = { x: 640, y: 238 };
  }
}
if (shotName) poseShot(shotName);

// -------------------------------------------------------------------- loop
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const t = shotName ? 12.34 : now / 1000;
  if (!shotName && screen !== 'title') updateWren(dt, t);
  hoverHotspot = screen === 'play' || screen === 'ending-pending' ? hotspotAt(mouse.x, mouse.y) : null;
  if (mouse.y >= DIALOGUE_Y) hoverHotspot = null;
  hoverItem = mouse.y >= INVENTORY_Y ? itemAt(mouse.x, mouse.y) : null;
  canvas.style.cursor = 'none';

  drawScene(ctx, state, t);
  if (hoverHotspot && !state.choices) {
    drawHotspotHighlight(ctx, hoverHotspot, t);
  }
  drawWren(ctx, state.wren.x, GROUND_Y[state.scene], state.wren.face,
    state.wren.walkPhase, t, state.selected);
  if (screen === 'title') drawTitleCard(ctx, t);
  if (screen === 'ending') drawEndingCard(ctx, state, t);
  drawChoices(ctx, state, mouse);
  drawDialogueBar(ctx, state, hoverHotspot ? hoverHotspot.label : null, t);
  drawInventoryStrip(ctx, state, hoverItem, t);
  if (screen !== 'title') drawObjectiveAndButtons(ctx, state, mouse, sound.muted);
  drawCursor(ctx, mouse, Boolean(hoverHotspot || hoverItem), state.selected, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for headless play-testing: read the state, drive clicks.
window.__mothlight = {
  get state() { return state; },
  get screen() { return screen; },
  click: (x, y, button = 0) => onClick(x, y, button),
  hotspots: () => hotspotsFor(state),
  version: '1.0.0',
};
