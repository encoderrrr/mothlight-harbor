// ui.js — everything Wren's player reads and clicks outside the painted
// scene: the dialogue bar with speaker names, the satchel inventory strip,
// the objective pill, hint/sound/restart buttons, conversation choices,
// the title card, the ending card, and a cursor that says what answers back.

import { ITEMS, SCENE_NAMES, currentObjective } from './story.js';
import { drawItemIcon } from './paint-actors.js';

export const DIALOGUE_Y = 548;
export const INVENTORY_Y = 630;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current ? current + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else current = trial;
  }
  if (current) lines.push(current);
  return lines;
}

export function inventorySlotRect(i) {
  return { x: 118 + i * 84, y: INVENTORY_Y + 12, w: 76, h: 66 };
}

export function buttonRects() {
  return [
    { id: 'hint', label: 'Hint', x: 1010, y: 14, w: 76, h: 36 },
    { id: 'sound', label: 'Sound', x: 1094, y: 14, w: 84, h: 36 },
    { id: 'restart', label: 'Restart', x: 1186, y: 14, w: 84, h: 36 },
  ];
}

export function choiceRects(count) {
  const rects = [];
  const w = 620, h = 40, gap = 10;
  const total = count * h + (count - 1) * gap;
  const y0 = DIALOGUE_Y - 18 - total;
  for (let i = 0; i < count; i++) {
    rects.push({ x: 640 - w / 2, y: y0 + i * (h + gap), w, h });
  }
  return rects;
}

const SPEAKER_COLOURS = {
  Wren: '#ffd65e', Noa: '#7fd4c9', Notice: '#e8c98a', '': '#b9c2dc',
};

export function drawDialogueBar(ctx, state, hoverLabel, t) {
  const g = ctx.createLinearGradient(0, DIALOGUE_Y, 0, INVENTORY_Y);
  g.addColorStop(0, '#1c2340'); g.addColorStop(1, '#141a30');
  ctx.fillStyle = g;
  ctx.fillRect(0, DIALOGUE_Y, 1280, INVENTORY_Y - DIALOGUE_Y);
  ctx.fillStyle = 'rgba(255,214,120,0.5)';
  ctx.fillRect(0, DIALOGUE_Y, 1280, 2);
  const d = state.dialogue;
  if (d) {
    const colour = SPEAKER_COLOURS[d.who] || '#e8e2d2';
    if (d.who) {
      ctx.fillStyle = colour;
      ctx.font = 'bold 19px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(d.who.toUpperCase(), 34, DIALOGUE_Y + 30);
      ctx.fillStyle = colour;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(34, DIALOGUE_Y + 38, ctx.measureText(d.who.toUpperCase()).width, 2);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = d.who ? '#f2ecd8' : '#c3cbE4';
    ctx.font = d.who ? '21px Georgia, serif' : 'italic 20px Georgia, serif';
    const lines = wrapText(ctx, d.text, 1050);
    lines.slice(0, 2).forEach((text, i) => {
      ctx.fillText(text, d.who ? 170 : 34, DIALOGUE_Y + 34 + i * 27);
    });
    // blinking "more" chevron when further lines or choices wait
    if (state.dialogueQueue.length > 0 || state.choices) {
      const bounce = Math.sin(t * 5) * 3;
      ctx.fillStyle = '#ffd65e';
      ctx.beginPath();
      ctx.moveTo(1218, DIALOGUE_Y + 52 + bounce);
      ctx.lineTo(1236, DIALOGUE_Y + 52 + bounce);
      ctx.lineTo(1227, DIALOGUE_Y + 64 + bounce);
      ctx.closePath(); ctx.fill();
    }
  } else if (hoverLabel) {
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 23px Georgia, serif';
    ctx.textAlign = 'left';
    const prefix = state.selected ? `Use ${ITEMS[state.selected].name} on: ` : '';
    ctx.fillText(prefix + hoverLabel, 34, DIALOGUE_Y + 44);
    ctx.fillStyle = 'rgba(220,228,250,0.65)';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(state.selected
      ? 'Click to use it there · click the satchel item again to put it away'
      : 'Click to walk there and look, take or talk', 34, DIALOGUE_Y + 68);
  } else {
    ctx.fillStyle = 'rgba(220,228,250,0.75)';
    ctx.font = 'italic 19px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(state.selected
      ? `${ITEMS[state.selected].name} in hand — click where to use it, or click another satchel item to combine.`
      : 'Click to walk. Click something that glints to look, take or talk. Right-click a satchel item to examine it.',
      34, DIALOGUE_Y + 46);
  }
}

export function drawInventoryStrip(ctx, state, hoverItem, t) {
  const g = ctx.createLinearGradient(0, INVENTORY_Y, 0, 720);
  g.addColorStop(0, '#232b42'); g.addColorStop(1, '#171e33');
  ctx.fillStyle = g;
  ctx.fillRect(0, INVENTORY_Y, 1280, 90);
  ctx.fillStyle = 'rgba(255,214,120,0.35)';
  ctx.fillRect(0, INVENTORY_Y, 1280, 2);
  // satchel label with a little drawn bag
  ctx.fillStyle = '#7c4a26';
  rr(ctx, 26, INVENTORY_Y + 26, 52, 44, 9); ctx.fill();
  ctx.fillStyle = '#96602f';
  rr(ctx, 26, INVENTORY_Y + 26, 52, 17, 8); ctx.fill();
  ctx.strokeStyle = '#5d3719'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(52, INVENTORY_Y + 27, 15, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(52, INVENTORY_Y + 45, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c98a';
  ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('SATCHEL', 52, INVENTORY_Y + 84);
  for (let i = 0; i < 8; i++) {
    const r = inventorySlotRect(i);
    const item = state.inventory[i];
    const isSelected = item && state.selected === item;
    const isHover = item && hoverItem === item;
    ctx.fillStyle = isSelected ? '#4a3a20' : '#1a2138';
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = isSelected ? '#ffd65e' : isHover ? '#a8b6d8' : 'rgba(140,155,195,0.4)';
    ctx.lineWidth = isSelected ? 3.5 : 2;
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
    if (item) {
      if (isSelected) {
        const glow = ctx.createRadialGradient(r.x + r.w / 2, r.y + 30, 4, r.x + r.w / 2, r.y + 30, 42);
        glow.addColorStop(0, 'rgba(255,214,120,0.4)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 30, 42, 0, Math.PI * 2); ctx.fill();
      }
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 29, 46);
      ctx.fillStyle = isSelected ? '#ffe9b8' : '#c9d2ea';
      ctx.font = 'bold 11.5px Georgia, serif'; ctx.textAlign = 'center';
      const name = { magnet: 'Magnet', magnetRope: 'Magnet+rope' }[item] || ITEMS[item].name;
      ctx.fillText(name.length > 15 ? name.replace('Horseshoe ', '').replace('Spectacles', 'Spectacles') : name,
        r.x + r.w / 2, r.y + r.h - 6);
      ctx.fillStyle = 'rgba(200,212,240,0.55)';
      ctx.font = '11px Georgia, serif'; ctx.textAlign = 'left';
      ctx.fillText(String(i + 1), r.x + 6, r.y + 15);
    } else {
      ctx.fillStyle = 'rgba(140,155,195,0.16)';
      ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + r.h / 2, 9, 0, Math.PI * 2); ctx.fill();
    }
  }
  // selected / hovered item blurb on the right
  const focus = hoverItem || state.selected;
  ctx.textAlign = 'left';
  if (focus) {
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(ITEMS[focus].name, 812, INVENTORY_Y + 32);
    ctx.fillStyle = 'rgba(220,228,250,0.8)';
    ctx.font = 'italic 15.5px Georgia, serif';
    wrapText(ctx, ITEMS[focus].blurb, 430).slice(0, 2).forEach((text, i) => {
      ctx.fillText(text, 812, INVENTORY_Y + 56 + i * 20);
    });
  } else {
    ctx.fillStyle = 'rgba(220,228,250,0.55)';
    ctx.font = 'italic 15.5px Georgia, serif';
    ctx.fillText('Things Wren picks up live here.', 812, INVENTORY_Y + 34);
    ctx.fillText('Click one to hold it, click another to combine.', 812, INVENTORY_Y + 57);
  }
}

export function drawObjectiveAndButtons(ctx, state, mouse, muted) {
  // objective pill, top-left
  const objective = currentObjective(state);
  ctx.font = 'bold 16.5px Georgia, serif';
  const w = ctx.measureText(objective).width + 96;
  ctx.fillStyle = 'rgba(16,20,38,0.78)';
  rr(ctx, 14, 14, w, 38, 19); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,120,0.55)'; ctx.lineWidth = 1.8;
  rr(ctx, 14, 14, w, 38, 19); ctx.stroke();
  // little lantern glyph
  ctx.fillStyle = '#ffd98a';
  rr(ctx, 30, 24, 13, 18, 4); ctx.fill();
  ctx.fillStyle = '#232b42';
  ctx.beginPath(); ctx.moveTo(27, 25); ctx.lineTo(36.5, 17); ctx.lineTo(46, 25); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9b8'; ctx.textAlign = 'left';
  ctx.fillText(objective, 56, 39);
  // scene name, under the pill
  ctx.fillStyle = 'rgba(240,236,220,0.85)';
  ctx.font = 'italic bold 17px Georgia, serif';
  ctx.shadowColor = 'rgba(8,10,24,0.8)'; ctx.shadowBlur = 5;
  ctx.fillText(SCENE_NAMES[state.scene], 20, 76);
  ctx.shadowBlur = 0;
  for (const b of buttonRects()) {
    const hover = mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
    ctx.fillStyle = hover ? 'rgba(58,68,102,0.95)' : 'rgba(16,20,38,0.78)';
    rr(ctx, b.x, b.y, b.w, b.h, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,120,0.55)'; ctx.lineWidth = 1.8;
    rr(ctx, b.x, b.y, b.w, b.h, 18); ctx.stroke();
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
    const label = b.id === 'sound' ? (muted ? 'Muted' : 'Sound') : b.label;
    ctx.fillText(label, b.x + b.w / 2, b.y + 23);
  }
}

export function drawChoices(ctx, state, mouse) {
  if (!state.choices) return;
  const rects = choiceRects(state.choices.length);
  state.choices.forEach((choice, i) => {
    const r = rects[i];
    const hover = mouse.x >= r.x && mouse.x <= r.x + r.w && mouse.y >= r.y && mouse.y <= r.y + r.h;
    ctx.fillStyle = hover ? 'rgba(74,58,32,0.97)' : 'rgba(20,26,48,0.94)';
    rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
    ctx.strokeStyle = hover ? '#ffd65e' : 'rgba(255,214,120,0.6)';
    ctx.lineWidth = hover ? 3 : 2;
    rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.stroke();
    ctx.fillStyle = '#ffd65e';
    ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}.`, r.x + 18, r.y + 26);
    ctx.fillStyle = '#f2ecd8';
    ctx.font = '19px Georgia, serif';
    ctx.fillText(choice.text, r.x + 48, r.y + 26);
  });
}

// A lantern-flame cursor: small and quiet over scenery, bright over
// anything that answers back, holding the selected object when there is one.
export function drawCursor(ctx, mouse, hot, selectedItem, t) {
  if (mouse.x < 0) return;
  ctx.save();
  ctx.translate(mouse.x, mouse.y);
  if (selectedItem) drawItemIcon(ctx, selectedItem, 22, 24, 34);
  const r = hot ? 13 + Math.sin(t * 6) * 1.6 : 9;
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 2.1);
  glow.addColorStop(0, hot ? 'rgba(255,220,140,0.85)' : 'rgba(255,220,140,0.4)');
  glow.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = hot ? '#ffe9b8' : 'rgba(240,236,220,0.85)';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff6da';
  ctx.beginPath(); ctx.ellipse(0, 0, 3, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawTitleCard(ctx, t) {
  ctx.fillStyle = 'rgba(10,13,30,0.55)';
  ctx.fillRect(0, 0, 1280, 548);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd65e';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.shadowColor = 'rgba(255,170,60,0.65)'; ctx.shadowBlur = 26;
  ctx.fillText('Mothlight Harbor', 640, 196);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f2ecd8';
  ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('The Lantern Keeper\'s Errand', 640, 240);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = 'rgba(230,236,250,0.92)';
  const intro = [
    'Keeper Bram is abed with a fever, the great beacon is dark,',
    'and the mail boat Petrel waits beyond the fog. Tonight, Wren,',
    'the light of Gullhaven is in your small, capable hands.',
  ];
  intro.forEach((text, i) => ctx.fillText(text, 640, 302 + i * 30));
  const pulse = 0.72 + Math.sin(t * 3.2) * 0.28;
  ctx.fillStyle = `rgba(255,233,184,${pulse})`;
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('Click to begin the errand', 640, 440);
  ctx.fillStyle = 'rgba(220,228,250,0.75)';
  ctx.font = '16.5px Georgia, serif';
  ctx.fillText('Click to walk and interact · select satchel items to use or combine · H for a hint · M for sound', 640, 478);
}

export function drawEndingCard(ctx, state, t) {
  ctx.fillStyle = 'rgba(10,13,30,0.52)';
  ctx.fillRect(0, 0, 1280, 548);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd65e';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.shadowColor = 'rgba(255,170,60,0.7)'; ctx.shadowBlur = 24;
  ctx.fillText('The Petrel Comes Home', 640, 168);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f2ecd8';
  ctx.font = 'italic 23px Georgia, serif';
  const lines = [
    'The beam sweeps the fog, the horn answers, and Gullhaven',
    'breathes again. Somewhere below, Noa is already telling',
    'the story — and in her version, Wren is ten feet tall.',
  ];
  lines.forEach((text, i) => ctx.fillText(text, 640, 222 + i * 32));
  const mins = state.startedAt && state.finishedAt
    ? Math.max(1, Math.round((state.finishedAt - state.startedAt) / 1000))
    : 0;
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = 'rgba(230,236,250,0.92)';
  const timeText = mins >= 60 ? `${Math.floor(mins / 60)} min ${mins % 60} s` : `${mins} seconds`;
  ctx.fillText(`Errand done in ${timeText} · ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'} asked · ${state.flags.catPetted ? 'cat petted' : 'cat unpetted, sadly'}`, 640, 348);
  const pulse = 0.72 + Math.sin(t * 3.2) * 0.28;
  ctx.fillStyle = `rgba(255,233,184,${pulse})`;
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText('Click to keep wandering Gullhaven · R to play again', 640, 412);
}
