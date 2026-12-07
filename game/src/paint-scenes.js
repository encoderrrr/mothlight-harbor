// paint-scenes.js — the three painted places of Mothlight Harbor, drawn fresh
// every frame with canvas gradients and paths: the dusk dock at Gullhaven,
// the lantern workshop, and the great beacon platform above the town.
// Animated water, fog, rain, gulls and lantern glow give each scene its life.

import { drawItemIcon, drawNoa } from './paint-actors.js';

export const SCENE_H = 548;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Deterministic pseudo-random from an integer seed, so painted details
// (window lights, stars, planks) never flicker between frames.
function hash(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function lanternGlow(ctx, x, y, r, t, warm = '255,190,90') {
  const flicker = 0.92 + Math.sin(t * 7.3 + x) * 0.05 + Math.sin(t * 13.1 + y) * 0.03;
  const g = ctx.createRadialGradient(x, y, 2, x, y, r * flicker);
  g.addColorStop(0, `rgba(${warm},0.85)`);
  g.addColorStop(0.25, `rgba(${warm},0.32)`);
  g.addColorStop(1, `rgba(${warm},0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * flicker, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.ellipse(x, y, 4.5, 7, 0, 0, Math.PI * 2); ctx.fill();
}

function hangingLantern(ctx, x, y, t, scale = 1) {
  ctx.strokeStyle = '#1d2438'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 34 * scale); ctx.lineTo(x, y - 12 * scale); ctx.stroke();
  lanternGlow(ctx, x, y, 62 * scale, t);
  ctx.fillStyle = '#232b42';
  rr(ctx, x - 11 * scale, y - 15 * scale, 22 * scale, 30 * scale, 5 * scale); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  rr(ctx, x - 7 * scale, y - 10 * scale, 14 * scale, 20 * scale, 4 * scale); ctx.fill();
  ctx.fillStyle = '#fff6da';
  ctx.beginPath(); ctx.ellipse(x, y + 1, 3.4 * scale, 6 * scale, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#161d30';
  ctx.beginPath();
  ctx.moveTo(x - 14 * scale, y - 14 * scale); ctx.lineTo(x, y - 24 * scale); ctx.lineTo(x + 14 * scale, y - 14 * scale);
  ctx.closePath(); ctx.fill();
}

function duskSky(ctx, t, top = '#232a52', mid = '#5a4a7d', low = '#e08a5a') {
  const g = ctx.createLinearGradient(0, 0, 0, 360);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(0.88, low); g.addColorStop(1, '#f2b06e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 380);
  // early stars up top
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 70; i++) {
    const x = hash(i * 3 + 1) * 1280, y = hash(i * 7 + 2) * 150;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i));
    ctx.globalAlpha = tw * (1 - y / 180);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon with halo
  lanternGlow(ctx, 1128, 82, 95, t * 0.2, '220,228,255');
  ctx.fillStyle = '#f4ecd8';
  ctx.beginPath(); ctx.arc(1128, 82, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,180,160,0.5)';
  for (const [dx, dy, r] of [[-9, -6, 6], [10, 8, 4.5], [4, -14, 3.5]]) {
    ctx.beginPath(); ctx.arc(1128 + dx, 82 + dy, r, 0, Math.PI * 2); ctx.fill();
  }
  // drifting cloud bands
  ctx.fillStyle = 'rgba(38,36,74,0.55)';
  for (let i = 0; i < 5; i++) {
    const cx = ((hash(i + 40) * 1400 + t * (4 + i * 1.6)) % 1500) - 120;
    const cy = 46 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 150 + i * 22, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 90, cy + 8, 110, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // gulls heading home
  ctx.strokeStyle = 'rgba(24,26,48,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const gx = ((t * (16 + i * 3) + i * 330) % 1450) - 80;
    const gy = 96 + i * 34 + Math.sin(t * 1.4 + i * 2) * 7;
    const flap = Math.sin(t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap); ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap);
    ctx.stroke();
  }
}

function harbourTown(ctx, t, baseY) {
  // Far shore: gabled houses with lamplit windows, church spire, masts.
  ctx.fillStyle = '#2c2c50';
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  ctx.lineTo(0, baseY - 46); ctx.lineTo(300, baseY - 66); ctx.lineTo(640, baseY - 52);
  ctx.lineTo(980, baseY - 70); ctx.lineTo(1280, baseY - 44); ctx.lineTo(1280, baseY);
  ctx.closePath(); ctx.fill();
  let seed = 11;
  for (let x = 6; x < 1260; x += 44 + hash(seed) * 30) {
    seed += 7;
    const w = 38 + hash(seed + 1) * 26;
    const h = 42 + hash(seed + 2) * 52;
    const y = baseY - 18 - hash(seed + 3) * 16;
    ctx.fillStyle = ['#35355e', '#3d3560', '#2f3a5e', '#42355c'][seed % 4];
    ctx.fillRect(x, y - h, w, h);
    ctx.fillStyle = '#232344';
    ctx.beginPath();
    ctx.moveTo(x - 4, y - h); ctx.lineTo(x + w / 2, y - h - 17 - hash(seed + 4) * 10); ctx.lineTo(x + w + 4, y - h);
    ctx.closePath(); ctx.fill();
    for (let wy = y - h + 12; wy < y - 10; wy += 17) {
      for (let wx = x + 7; wx < x + w - 8; wx += 15) {
        if (hash(seed * 31 + wx + wy) > 0.42) {
          ctx.fillStyle = hash(wx * wy) > 0.25 ? '#ffca7a' : '#ffe9b0';
          ctx.globalAlpha = 0.75 + hash(wx + wy) * 0.25;
          ctx.fillRect(wx, wy, 7, 10);
          ctx.globalAlpha = 1;
        }
      }
    }
  }
  // spire
  ctx.fillStyle = '#2a2a4e';
  ctx.fillRect(618, baseY - 128, 30, 96);
  ctx.beginPath(); ctx.moveTo(612, baseY - 128); ctx.lineTo(633, baseY - 186); ctx.lineTo(654, baseY - 128); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(628, baseY - 112, 10, 16);
  // masts with rigging
  ctx.strokeStyle = 'rgba(20,22,44,0.85)'; ctx.lineWidth = 3;
  for (const mx of [238, 486, 742, 905]) {
    ctx.beginPath(); ctx.moveTo(mx, baseY - 8); ctx.lineTo(mx, baseY - 138); ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(mx, baseY - 134); ctx.lineTo(mx - 34, baseY - 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx, baseY - 134); ctx.lineTo(mx + 34, baseY - 10); ctx.stroke();
    ctx.lineWidth = 3;
    hangingLantern(ctx, mx + 20, baseY - 96 + Math.sin(t * 1.2 + mx) * 2, t, 0.55);
  }
}

function water(ctx, t, topY, lit) {
  const g = ctx.createLinearGradient(0, topY, 0, SCENE_H);
  g.addColorStop(0, '#3d4a7d'); g.addColorStop(0.4, '#2b3862'); g.addColorStop(1, '#1a2447');
  ctx.fillStyle = g; ctx.fillRect(0, topY, 1280, SCENE_H - topY);
  // sunset + moon glitter paths
  for (let i = 0; i < 130; i++) {
    const y = topY + 6 + hash(i * 13 + 5) * (SCENE_H - topY - 14);
    const spread = 30 + (y - topY) * 0.55;
    const cx = i % 3 === 0 ? 1128 : 560;
    const x = cx + (hash(i * 17 + 9) - 0.5) * spread * 2 + Math.sin(t * 1.6 + i) * 6;
    const len = 8 + hash(i * 19) * 26 * (0.5 + (y - topY) / 220);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(230,238,255,0.5)' : 'rgba(255,178,110,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - len / 2, y); ctx.lineTo(x + len / 2, y); ctx.stroke();
  }
  if (lit) {
    const g2 = ctx.createLinearGradient(0, topY, 0, SCENE_H);
    g2.addColorStop(0, 'rgba(255,214,120,0.34)'); g2.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(600, topY); ctx.lineTo(760, topY); ctx.lineTo(900, SCENE_H); ctx.lineTo(460, SCENE_H);
    ctx.closePath(); ctx.fill();
  }
  // wavelets
  ctx.strokeStyle = 'rgba(170,200,240,0.28)'; ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const x = hash(i * 23 + 3) * 1280 + Math.sin(t * 0.9 + i * 2.1) * 9;
    const y = topY + 10 + hash(i * 29 + 4) * (SCENE_H - topY - 24);
    ctx.beginPath(); ctx.arc(x, y, 9 + hash(i) * 8, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  }
}

function fogBands(ctx, t) {
  for (let i = 0; i < 4; i++) {
    const y = 318 + i * 46;
    const x = ((t * (7 + i * 3) + i * 420) % 1700) - 260;
    const g = ctx.createRadialGradient(x, y, 10, x, y, 330);
    g.addColorStop(0, 'rgba(205,214,238,0.20)');
    g.addColorStop(1, 'rgba(205,214,238,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, 330, 30, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function rainStreaks(ctx, t, count = 70, alpha = 0.16) {
  ctx.strokeStyle = `rgba(190,210,245,${alpha})`; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const x = (hash(i * 41 + 2) * 1400 + t * 130) % 1360 - 40;
    const y = (hash(i * 43 + 6) * 600 + t * 430) % 580;
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 15);
  }
  ctx.stroke();
}

function sparkle(ctx, x, y, t, phase = 0) {
  const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + phase));
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = '#ffe9a8';
  const r = 7 + Math.sin(t * 2.2 + phase) * 2;
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- the dock
function drawDock(ctx, state, t) {
  duskSky(ctx, t);
  harbourTown(ctx, t, 356);
  // the unlit great beacon on its rock, far right — the job waiting
  ctx.fillStyle = '#26264a';
  ctx.beginPath();
  ctx.moveTo(1160, 356); ctx.lineTo(1196, 300); ctx.lineTo(1246, 300); ctx.lineTo(1280, 356);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(1204, 306); ctx.lineTo(1210, 196); ctx.lineTo(1236, 196); ctx.lineTo(1242, 306);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c23b4e';
  ctx.beginPath();
  ctx.moveTo(1207, 262); ctx.lineTo(1239, 262); ctx.lineTo(1240, 288); ctx.lineTo(1206, 288);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = state.flags.lit ? '#ffd65e' : '#39415e';
  rr(ctx, 1208, 168, 30, 30, 4); ctx.fill();
  if (state.flags.lit) lanternGlow(ctx, 1223, 183, 130, t);
  ctx.fillStyle = '#232344';
  ctx.beginPath(); ctx.moveTo(1202, 168); ctx.lineTo(1223, 146); ctx.lineTo(1244, 168); ctx.closePath(); ctx.fill();

  water(ctx, t, 352, state.flags.lit);
  fogBands(ctx, t);

  // Noa's ferry boat, bobbing at its mooring
  const boatBob = Math.sin(t * 1.15) * 3;
  ctx.save();
  ctx.translate(0, boatBob);
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(796, 448); ctx.lineTo(828, 492); ctx.lineTo(1046, 492); ctx.lineTo(1092, 440);
  ctx.quadraticCurveTo(950, 466, 796, 448);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4a2c';
  ctx.beginPath();
  ctx.moveTo(796, 448); ctx.quadraticCurveTo(950, 466, 1092, 440); ctx.lineTo(1084, 428);
  ctx.quadraticCurveTo(950, 452, 806, 436); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,18,8,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(824 + i * 8, 462 + i * 8); ctx.lineTo(1058 - i * 6, 462 + i * 8); ctx.stroke();
  }
  ctx.fillStyle = '#c23b4e'; ctx.fillRect(830, 452, 220, 7);
  // crates and a coiled rope in the boat, lantern pole
  ctx.fillStyle = '#7c5a34'; rr(ctx, 1006, 410, 46, 38, 3); ctx.fill();
  ctx.strokeStyle = '#543c20'; ctx.lineWidth = 3; rr(ctx, 1006, 410, 46, 38, 3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1006, 410); ctx.lineTo(1052, 448); ctx.moveTo(1052, 410); ctx.lineTo(1006, 448); ctx.stroke();
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(958, 452); ctx.lineTo(958, 300); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(958, 300); ctx.lineTo(930, 300); ctx.stroke();
  hangingLantern(ctx, 928, 330, t, 0.95);
  ctx.restore();
  drawNoa(ctx, 884, 452, t, state.flags.noaHasSpecs);
  // mooring rope to the pier bollard
  ctx.strokeStyle = 'rgba(90,66,38,0.9)'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(812, 452 + boatBob); ctx.quadraticCurveTo(762, 492, 716, 486); ctx.stroke();

  // the pier itself: planks in perspective, edge beams, bollards
  const pier = ctx.createLinearGradient(0, 452, 0, SCENE_H);
  pier.addColorStop(0, '#6e4f30'); pier.addColorStop(1, '#4c3520');
  ctx.fillStyle = pier;
  ctx.beginPath();
  ctx.moveTo(0, 470); ctx.lineTo(1280, 452); ctx.lineTo(1280, SCENE_H); ctx.lineTo(0, SCENE_H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(34,20,10,0.55)'; ctx.lineWidth = 2.5;
  for (let i = 0; i <= 16; i++) {
    const x = i * 82;
    ctx.beginPath(); ctx.moveTo(x, 468 - i * 1.1); ctx.lineTo(x - 26, SCENE_H); ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const y = 486 + i * 20;
    ctx.beginPath(); ctx.moveTo(0, y + 8); ctx.lineTo(1280, y - 10); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,205,140,0.13)';
  ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(1280, 452); ctx.lineTo(1280, 466); ctx.lineTo(0, 484); ctx.closePath(); ctx.fill();
  for (const bx of [716, 1168]) {
    ctx.fillStyle = '#2e3448'; rr(ctx, bx - 13, 462, 26, 34, 6); ctx.fill();
    ctx.fillStyle = '#454f6e'; rr(ctx, bx - 16, 456, 32, 12, 6); ctx.fill();
  }
  // puddles catching the sky
  for (const [px, py, pw] of [[330, 528, 74], [640, 540, 96], [1020, 532, 80]]) {
    const g = ctx.createRadialGradient(px, py, 2, px, py, pw);
    g.addColorStop(0, 'rgba(240,170,110,0.4)'); g.addColorStop(1, 'rgba(240,170,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(px, py, pw, 9, 0, 0, Math.PI * 2); ctx.fill();
  }

  drawWorkshopHut(ctx, state, t);
  drawNoticeBoard(ctx, state, t);
  drawCratesAndCan(ctx, state, t);
  drawRopePost(ctx, state, t);
  // spectacles glinting in the shallows by the pier edge
  if (!state.flags.specsTaken) {
    sparkle(ctx, 1008, 516, t, 1.2);
    sparkle(ctx, 1032, 524, t, 3.4);
    ctx.strokeStyle = 'rgba(202,161,78,0.85)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(1008, 518, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(1030, 518, 9, 0, Math.PI * 2); ctx.stroke();
  }
  rainStreaks(ctx, t, 46, 0.1);
}

function drawWorkshopHut(ctx, state, t) {
  // Keeper Bram's workshop hut, left of the pier
  ctx.fillStyle = '#3a4a63';
  ctx.fillRect(52, 252, 238, 238);
  ctx.strokeStyle = 'rgba(18,24,42,0.5)'; ctx.lineWidth = 2;
  for (let y = 278; y < 490; y += 26) { ctx.beginPath(); ctx.moveTo(52, y); ctx.lineTo(290, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,190,110,0.14)'; ctx.fillRect(52, 252, 60, 238);
  // roof with shingles and a smoking chimney
  ctx.fillStyle = '#5d3350';
  ctx.beginPath();
  ctx.moveTo(30, 258); ctx.lineTo(171, 168); ctx.lineTo(312, 258); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,14,28,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(52 + i * 22, 246 - i * 15); ctx.lineTo(290 - i * 22, 246 - i * 15);
    ctx.stroke();
  }
  ctx.fillStyle = '#6e4a3a'; ctx.fillRect(238, 168, 30, 52);
  ctx.fillStyle = 'rgba(225,230,245,0.5)';
  for (let i = 0; i < 4; i++) {
    const sy = 158 - ((t * 16 + i * 26) % 92);
    const sx = 253 + Math.sin(t * 1.3 + i * 2) * 7 + (158 - sy) * 0.24;
    ctx.globalAlpha = 0.42 * (1 - (158 - sy) / 100);
    ctx.beginPath(); ctx.arc(sx, sy, 9 + (158 - sy) * 0.16, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // round window, warm inside
  lanternGlow(ctx, 104, 322, 66, t);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(104, 322, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(104, 322, 27, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(77, 322); ctx.lineTo(131, 322); ctx.moveTo(104, 295); ctx.lineTo(104, 349); ctx.stroke();
  // sign
  ctx.fillStyle = '#6b4a2c'; rr(ctx, 150, 272, 128, 34, 5); ctx.fill();
  ctx.strokeStyle = '#43301a'; ctx.lineWidth = 2.5; rr(ctx, 150, 272, 128, 34, 5); ctx.stroke();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 13.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('LANTERN WORKSHOP', 214, 294);
  // the door (locked until Wren uses the brass key)
  const doorG = ctx.createLinearGradient(168, 0, 252, 0);
  doorG.addColorStop(0, '#7a4a26'); doorG.addColorStop(0.5, '#96602f'); doorG.addColorStop(1, '#6e4222');
  ctx.fillStyle = doorG; rr(ctx, 168, 322, 86, 168, 8); ctx.fill();
  ctx.strokeStyle = '#43301a'; ctx.lineWidth = 4; rr(ctx, 168, 322, 86, 168, 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(67,48,26,0.7)'; ctx.lineWidth = 2.5;
  for (const dx of [190, 211, 232]) { ctx.beginPath(); ctx.moveTo(dx, 328); ctx.lineTo(dx, 484); ctx.stroke(); }
  ctx.fillStyle = '#ffd98a'; rr(ctx, 186, 344, 50, 44, 5); ctx.fill();
  ctx.strokeStyle = '#43301a'; ctx.lineWidth = 3; rr(ctx, 186, 344, 50, 44, 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(211, 344); ctx.lineTo(211, 388); ctx.moveTo(186, 366); ctx.lineTo(236, 366); ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath(); ctx.arc(242, 414, 6, 0, Math.PI * 2); ctx.fill();
  if (!state.flags.doorUnlocked) {
    ctx.fillStyle = '#8d99a8'; rr(ctx, 230, 424, 24, 20, 4); ctx.fill();
    ctx.strokeStyle = '#5d6875'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(242, 424, 8, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#39424e';
    ctx.beginPath(); ctx.arc(242, 433, 3.4, 0, Math.PI * 2); ctx.fill();
    sparkle(ctx, 254, 426, t, 0.4);
  }
  hangingLantern(ctx, 150, 356, t, 0.9);
  // doormat — something glints beneath its corner
  ctx.fillStyle = '#7a3b46';
  ctx.beginPath();
  ctx.moveTo(162, 508); ctx.lineTo(262, 504); ctx.lineTo(276, 528); ctx.lineTo(150, 532);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e8c98a'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(170, 511); ctx.lineTo(256, 507); ctx.lineTo(266, 524); ctx.lineTo(160, 528);
  ctx.closePath(); ctx.stroke();
  if (!state.flags.keyTaken) sparkle(ctx, 256, 510, t, 2.1);
  // flower pots by the wall
  for (const px of [74, 116]) {
    ctx.fillStyle = '#a8552f';
    ctx.beginPath(); ctx.moveTo(px - 13, 466); ctx.lineTo(px + 13, 466); ctx.lineTo(px + 9, 492); ctx.lineTo(px - 9, 492); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3f7d4e';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.ellipse(px - 10 + i * 5, 458 - hash(px + i) * 8, 6, 9, (i - 2) * 0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#e86a8a';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(px - 8 + i * 8, 452 - hash(px * i + 3) * 7, 3.6, 0, Math.PI * 2); ctx.fill(); }
  }
}

function drawNoticeBoard(ctx, state, t) {
  ctx.fillStyle = '#4c3520';
  ctx.fillRect(392, 396, 12, 96); ctx.fillRect(478, 396, 12, 96);
  ctx.fillStyle = '#6b4a2c'; rr(ctx, 368, 286, 146, 118, 6); ctx.fill();
  ctx.strokeStyle = '#43301a'; ctx.lineWidth = 4; rr(ctx, 368, 286, 146, 118, 6); ctx.stroke();
  ctx.fillStyle = '#5d3350';
  ctx.beginPath(); ctx.moveTo(358, 290); ctx.lineTo(441, 258); ctx.lineTo(524, 290); ctx.closePath(); ctx.fill();
  const notes = [
    [382, 302, 52, 62, '#f2e4c4', -0.05], [444, 300, 54, 44, '#f7ecd2', 0.04],
    [446, 352, 50, 40, '#e8d9b8', -0.03],
  ];
  for (const [nx, ny, nw, nh, col, rot] of notes) {
    ctx.save(); ctx.translate(nx + nw / 2, ny + nh / 2); ctx.rotate(rot);
    ctx.fillStyle = col; ctx.fillRect(-nw / 2, -nh / 2, nw, nh);
    ctx.strokeStyle = 'rgba(90,70,40,0.75)'; ctx.lineWidth = 1.8;
    for (let ly = -nh / 2 + 12; ly < nh / 2 - 6; ly += 9) {
      ctx.beginPath(); ctx.moveTo(-nw / 2 + 6, ly); ctx.lineTo(nw / 2 - 6 - hash(ly * nx) * 14, ly); ctx.stroke();
    }
    ctx.fillStyle = '#c23b4e';
    ctx.beginPath(); ctx.arc(0, -nh / 2 + 5, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('HARBOUR NOTICES', 441, 281);
  sparkle(ctx, 506, 306, t, 4.2);
}

function drawCratesAndCan(ctx, state, t) {
  const crate = (x, y, w, h) => {
    ctx.fillStyle = '#7c5a34'; rr(ctx, x, y, w, h, 3); ctx.fill();
    ctx.strokeStyle = '#543c20'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 3); ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
    ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,160,0.16)'; ctx.fillRect(x, y, w, 8);
  };
  crate(552, 424, 92, 74);
  crate(640, 442, 72, 58);
  crate(574, 356, 78, 70);
  // sacks and a barrel beside them
  ctx.fillStyle = '#9a8461';
  ctx.beginPath(); ctx.ellipse(726, 472, 30, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(722, 444, 22, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6e5c3e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(706, 430); ctx.quadraticCurveTo(722, 438, 738, 430); ctx.stroke();
  if (!state.flags.canTaken) {
    drawItemIcon(ctx, 'can', 612, 330, 52);
    sparkle(ctx, 640, 312, t, 0.9);
  }
  // a cat asleep on the warm crates, tail twitching
  ctx.fillStyle = '#3a3f55';
  ctx.beginPath(); ctx.ellipse(678, 434, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(700, 428, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(692, 420); ctx.lineTo(694, 408); ctx.lineTo(700, 418);
  ctx.moveTo(702, 418); ctx.lineTo(708, 408); ctx.lineTo(710, 420);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a3f55'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(654, 438);
  ctx.quadraticCurveTo(636, 430, 640, 414 + Math.sin(t * 2.2) * 4);
  ctx.stroke();
  ctx.strokeStyle = '#20243a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(703, 429, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
}

function drawRopePost(ctx, state, t) {
  ctx.fillStyle = '#4c3520'; rr(ctx, 762, 392, 17, 104, 5); ctx.fill();
  ctx.fillStyle = '#6b4a2c'; rr(ctx, 754, 382, 33, 16, 6); ctx.fill();
  hangingLantern(ctx, 770, 356, t, 1.05);
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(770, 382); ctx.lineTo(770, 330); ctx.stroke();
  if (!state.flags.ropeTaken) {
    drawItemIcon(ctx, 'rope', 770, 436, 58);
    sparkle(ctx, 796, 414, t, 5.1);
  }
}

// ------------------------------------------------------------- the workshop
function drawWorkshop(ctx, state, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#4a3a52'); wall.addColorStop(0.62, '#5d4453'); wall.addColorStop(1, '#3c2c3a');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, 1280, SCENE_H);
  ctx.strokeStyle = 'rgba(24,16,30,0.4)'; ctx.lineWidth = 2;
  for (let x = 64; x < 1280; x += 92) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 448); ctx.stroke(); }
  // floorboards and rug
  const floor = ctx.createLinearGradient(0, 448, 0, SCENE_H);
  floor.addColorStop(0, '#7a5636'); floor.addColorStop(1, '#543c22');
  ctx.fillStyle = floor; ctx.fillRect(0, 448, 1280, SCENE_H - 448);
  ctx.strokeStyle = 'rgba(40,24,10,0.55)';
  for (let i = 0; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(i * 96, 448); ctx.lineTo(i * 96 - 34, SCENE_H); ctx.stroke(); }
  ctx.fillStyle = '#7a3b46';
  ctx.beginPath(); ctx.moveTo(420, 486); ctx.lineTo(880, 486); ctx.lineTo(930, 540); ctx.lineTo(372, 540); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e8c98a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(440, 494); ctx.lineTo(862, 494); ctx.lineTo(902, 532); ctx.lineTo(402, 532); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = '#e8c98a';
  for (let i = 0; i < 7; i++) {
    const dx = 500 + i * 52;
    ctx.beginPath(); ctx.moveTo(dx, 502); ctx.lineTo(dx + 12, 513); ctx.lineTo(dx, 524); ctx.lineTo(dx - 12, 513); ctx.closePath(); ctx.fill();
  }
  // window with rain and the harbour beyond
  const winG = ctx.createLinearGradient(0, 70, 0, 300);
  winG.addColorStop(0, '#2c3464'); winG.addColorStop(0.7, '#6a5583'); winG.addColorStop(1, '#d98a5e');
  ctx.fillStyle = winG; rr(ctx, 86, 66, 196, 238, 10); ctx.fill();
  ctx.fillStyle = '#f4ecd8';
  ctx.beginPath(); ctx.arc(232, 112, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2c50';
  ctx.beginPath(); ctx.moveTo(86, 262); ctx.lineTo(150, 236); ctx.lineTo(214, 254); ctx.lineTo(282, 240); ctx.lineTo(282, 304); ctx.lineTo(86, 304); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffca7a';
  for (let i = 0; i < 9; i++) ctx.fillRect(102 + hash(i * 7) * 160, 258 + hash(i * 11) * 30, 6, 8);
  ctx.strokeStyle = 'rgba(200,220,250,0.5)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const rx = 94 + hash(i * 13 + 2) * 180;
    const ry = 74 + ((hash(i * 17) * 230 + t * 60) % 222);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 11); ctx.stroke();
  }
  ctx.strokeStyle = '#43301a'; ctx.lineWidth = 9; rr(ctx, 86, 66, 196, 238, 10); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(184, 66); ctx.lineTo(184, 304); ctx.moveTo(86, 185); ctx.lineTo(282, 185); ctx.stroke();
  ctx.fillStyle = '#6b4a2c'; rr(ctx, 74, 300, 220, 15, 4); ctx.fill();
  // plant on the sill
  ctx.fillStyle = '#a8552f';
  ctx.beginPath(); ctx.moveTo(112, 276); ctx.lineTo(140, 276); ctx.lineTo(135, 300); ctx.lineTo(117, 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4c8a58';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.ellipse(116 + i * 4.4, 264 - hash(i * 3) * 12, 5.5, 11, (i - 2.5) * 0.45, 0, Math.PI * 2); ctx.fill();
  }
  // shelves of jars, bottles and spare lamp glass
  for (const sy of [108, 178]) {
    ctx.fillStyle = '#6b4a2c'; rr(ctx, 356, sy + 44, 330, 13, 4); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const jx = 376 + i * 46 + hash(sy + i) * 8;
      const jh = 30 + hash(sy * i + 3) * 16;
      const cols = ['#7fb5a8', '#d9a441', '#a86a8a', '#7d9fc4', '#c47d5a'];
      ctx.fillStyle = cols[(i + (sy === 108 ? 0 : 2)) % cols.length];
      ctx.globalAlpha = 0.88;
      rr(ctx, jx, sy + 44 - jh, 26, jh, 6); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(jx + 4, sy + 48 - jh, 5, jh - 10);
      ctx.fillStyle = '#43301a'; ctx.fillRect(jx + 6, sy + 38 - jh, 14, 7);
    }
  }
  // harbour chart pinned to the wall
  ctx.save(); ctx.translate(796, 166); ctx.rotate(-0.02);
  ctx.fillStyle = '#e9dcbc'; rr(ctx, -86, -72, 172, 144, 4); ctx.fill();
  ctx.strokeStyle = '#b39b6a'; ctx.lineWidth = 2.5; rr(ctx, -86, -72, 172, 144, 4); ctx.stroke();
  ctx.fillStyle = '#a8c4d4';
  ctx.beginPath(); ctx.moveTo(-86, 20); ctx.quadraticCurveTo(-30, -6, 20, 22); ctx.quadraticCurveTo(58, 40, 86, 26); ctx.lineTo(86, 72); ctx.lineTo(-86, 72); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a6a3e'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.moveTo(-64, 52); ctx.quadraticCurveTo(-10, 18, 44, 34); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#c23b4e';
  ctx.beginPath(); ctx.arc(52, 34, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4a2c'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('GULLHAVEN ROADS', 0, -50);
  ctx.restore();
  // workbench with the horseshoe magnet, tools and a half-mended lantern
  ctx.fillStyle = '#6b4a2c'; rr(ctx, 348, 356, 404, 22, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,160,0.2)'; rr(ctx, 348, 356, 404, 7, 3); ctx.fill();
  ctx.fillStyle = '#543c20';
  ctx.fillRect(368, 378, 20, 92); ctx.fillRect(712, 378, 20, 92);
  ctx.fillRect(368, 428, 364, 14);
  ctx.fillStyle = '#7c5a34'; rr(ctx, 404, 442, 120, 28, 4); ctx.fill();
  ctx.fillStyle = '#2c2118'; ctx.beginPath(); ctx.arc(464, 456, 5, 0, Math.PI * 2); ctx.fill();
  if (!state.flags.magnetTaken) {
    drawItemIcon(ctx, 'magnet', 452, 330, 56);
    sparkle(ctx, 482, 306, t, 1.7);
  }
  // tools laid out: hammer, wrench, screwdrivers
  ctx.strokeStyle = '#a86a35'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(540, 348); ctx.lineTo(576, 330); ctx.stroke();
  ctx.fillStyle = '#8d99a8'; rr(ctx, 568, 316, 26, 15, 4); ctx.fill();
  ctx.strokeStyle = '#8d99a8'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(622, 350); ctx.lineTo(650, 326); ctx.stroke();
  ctx.beginPath(); ctx.arc(654, 322, 8, 0.6, Math.PI * 1.7); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = ['#c23b4e', '#2e7d86', '#d9a441'][i]; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(384 + i * 16, 350); ctx.lineTo(392 + i * 16, 330); ctx.stroke();
  }
  // half-mended lantern on the bench, lit
  hangingLantern(ctx, 700, 322, t, 0.85);
  // stool
  ctx.fillStyle = '#7c5a34';
  ctx.beginPath(); ctx.ellipse(560, 452, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#543c20'; ctx.lineWidth = 6;
  for (const dx of [-24, 24]) { ctx.beginPath(); ctx.moveTo(560 + dx, 456); ctx.lineTo(560 + dx * 1.25, 496); ctx.stroke(); }
  // oil barrel with tap, labelled
  const barrel = ctx.createLinearGradient(806, 0, 922, 0);
  barrel.addColorStop(0, '#5d6e52'); barrel.addColorStop(0.4, '#86997a'); barrel.addColorStop(1, '#4c5c44');
  ctx.fillStyle = barrel;
  ctx.beginPath();
  ctx.moveTo(818, 322); ctx.quadraticCurveTo(806, 400, 818, 478);
  ctx.lineTo(910, 478); ctx.quadraticCurveTo(922, 400, 910, 322);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#39462f'; ctx.lineWidth = 5;
  for (const by of [348, 400, 452]) { ctx.beginPath(); ctx.moveTo(812, by); ctx.quadraticCurveTo(864, by + 10, 916, by); ctx.stroke(); }
  ctx.fillStyle = '#e9dcbc'; rr(ctx, 830, 368, 68, 40, 4); ctx.fill();
  ctx.fillStyle = '#5d4a2c'; ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('LAMP OIL', 864, 386);
  ctx.font = '12px Georgia, serif'; ctx.fillText('finest, no. 3', 864, 402);
  ctx.fillStyle = '#8d99a8'; rr(ctx, 852, 438, 24, 14, 4); ctx.fill();
  ctx.strokeStyle = '#5d6875'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(864, 452); ctx.lineTo(864, 466); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(848, 438); ctx.lineTo(880, 438); ctx.stroke();
  sparkle(ctx, 864, 470, t, 2.8);
  // toolbox with the crank handle
  ctx.fillStyle = '#a83a44'; rr(ctx, 950, 420, 128, 56, 7); ctx.fill();
  ctx.fillStyle = '#c24a54'; rr(ctx, 950, 420, 128, 18, 7); ctx.fill();
  ctx.strokeStyle = '#6e2430'; ctx.lineWidth = 4; rr(ctx, 950, 420, 128, 56, 7); ctx.stroke();
  ctx.strokeStyle = '#5d6875'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(1014, 420, 26, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#d9a441'; rr(ctx, 1002, 434, 24, 18, 4); ctx.fill();
  if (!state.flags.crankTaken) {
    drawItemIcon(ctx, 'crank', 1014, 398, 52);
    sparkle(ctx, 1046, 378, t, 0.2);
  }
  // stove with kettle, warm corner
  ctx.fillStyle = '#2e3448'; rr(ctx, 106, 384, 104, 94, 10); ctx.fill();
  lanternGlow(ctx, 158, 428, 74, t, '255,140,70');
  ctx.fillStyle = '#ff9a4e'; rr(ctx, 132, 404, 52, 48, 8); ctx.fill();
  ctx.fillStyle = '#ffd65e';
  ctx.beginPath();
  ctx.moveTo(140, 448); ctx.quadraticCurveTo(150, 416 + Math.sin(t * 9) * 4, 158, 448);
  ctx.quadraticCurveTo(166, 420 + Math.cos(t * 7) * 4, 176, 448);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#161d30'; ctx.lineWidth = 6; rr(ctx, 132, 404, 52, 48, 8); ctx.stroke();
  ctx.fillStyle = '#39424e'; rr(ctx, 98, 374, 120, 14, 5); ctx.fill();
  ctx.fillRect(146, 268, 24, 108);
  ctx.fillStyle = '#8d99a8';
  ctx.beginPath(); ctx.ellipse(186, 362, 24, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(204, 356); ctx.lineTo(222, 344); ctx.lineTo(226, 352); ctx.lineTo(208, 364); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5d6875'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(186, 352, 15, Math.PI, 0); ctx.stroke();
  if (Math.sin(t * 0.8) > 0.55) {
    ctx.fillStyle = 'rgba(240,244,255,0.55)';
    ctx.beginPath(); ctx.arc(226, 336 - (t * 22) % 26, 5 + ((t * 22) % 26) * 0.22, 0, Math.PI * 2); ctx.fill();
  }
  // door back to the dock (left) and stair door up to the beacon (right)
  drawInteriorDoor(ctx, 238, 300, 'TO DOCK', '#7a4a26');
  drawInteriorDoor(ctx, 1132, 292, 'TO BEACON', '#2e5d66');
  // hanging lantern from the beam + bunting of signal flags
  ctx.fillStyle = '#43301a'; ctx.fillRect(0, 26, 1280, 18);
  hangingLantern(ctx, 640, 96, t, 1.15);
  const flagCols = ['#c23b4e', '#f6c445', '#2e7d86', '#e8e2d2', '#7a4a8a'];
  ctx.strokeStyle = 'rgba(30,20,16,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(320, 48); ctx.quadraticCurveTo(640, 96, 960, 48); ctx.stroke();
  for (let i = 0; i < 11; i++) {
    const fx = 348 + i * 58;
    const fy = 54 + Math.sin((i / 10) * Math.PI) * 26 + Math.sin(t * 2 + i) * 1.6;
    ctx.fillStyle = flagCols[i % flagCols.length];
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 30, fy + 3); ctx.lineTo(fx + 15, fy + 26); ctx.closePath(); ctx.fill();
  }
  // warm vignette
  const v = ctx.createRadialGradient(640, 270, 260, 640, 300, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(16,8,20,0.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, SCENE_H);
}

function drawInteriorDoor(ctx, x, y, label, colour) {
  const g = ctx.createLinearGradient(x, 0, x + 96, 0);
  g.addColorStop(0, colour); g.addColorStop(0.5, colour); g.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = colour; rr(ctx, x, y, 96, 188, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,235,200,0.14)'; rr(ctx, x, y, 30, 188, 8); ctx.fill();
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 4; rr(ctx, x, y, 96, 188, 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2.5;
  rr(ctx, x + 14, y + 16, 68, 66, 5); ctx.stroke();
  rr(ctx, x + 14, y + 98, 68, 66, 5); ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(x + 82, y + 96, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9dcbc'; rr(ctx, x + 8, y - 34, 80, 24, 4); ctx.fill();
  ctx.fillStyle = '#5d4a2c'; ctx.font = 'bold 11.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + 48, y - 18);
}

// -------------------------------------------------------------- the beacon
function drawBeacon(ctx, state, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#141a3d'); sky.addColorStop(0.6, '#2c3464'); sky.addColorStop(1, '#5a4a7d');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, SCENE_H);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 160; i++) {
    const x = hash(i * 3 + 21) * 1280, y = hash(i * 7 + 22) * 330;
    ctx.globalAlpha = (0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + i * 1.3))) * (1 - y / 420);
    const s = hash(i * 11) > 0.9 ? 3 : 1.8;
    ctx.fillRect(x, y, s, s);
  }
  ctx.globalAlpha = 1;
  lanternGlow(ctx, 150, 88, 105, t * 0.2, '220,228,255');
  ctx.fillStyle = '#f4ecd8';
  ctx.beginPath(); ctx.arc(150, 88, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,180,160,0.5)';
  for (const [dx, dy, r] of [[-10, -7, 7], [12, 9, 5], [5, -16, 4]]) {
    ctx.beginPath(); ctx.arc(150 + dx, 88 + dy, r, 0, Math.PI * 2); ctx.fill();
  }
  // sea and town far below
  water(ctx, t, 372, state.flags.lit);
  ctx.fillStyle = '#232344';
  ctx.beginPath();
  ctx.moveTo(0, 396); ctx.lineTo(180, 366); ctx.lineTo(420, 388); ctx.lineTo(700, 364);
  ctx.lineTo(980, 390); ctx.lineTo(1280, 370); ctx.lineTo(1280, 430); ctx.lineTo(0, 430);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 90; i++) {
    const x = hash(i * 31 + 4) * 1280;
    const y = 380 + hash(i * 37 + 8) * 36;
    ctx.fillStyle = hash(i * 41) > 0.2 ? '#ffca7a' : '#ffe9b0';
    ctx.globalAlpha = 0.55 + hash(i * 43) * 0.45;
    ctx.fillRect(x, y, 5, 6);
  }
  ctx.globalAlpha = 1;
  // the mail boat Petrel, waiting for the light (or coming home by it)
  const boatX = state.flags.lit ? 952 + Math.sin(t * 0.4) * 8 : 1046;
  const boatY = 438 + Math.sin(t * 1.2) * 2.5;
  ctx.fillStyle = '#1c2447';
  ctx.beginPath();
  ctx.moveTo(boatX - 58, boatY); ctx.lineTo(boatX - 40, boatY + 20); ctx.lineTo(boatX + 44, boatY + 20); ctx.lineTo(boatX + 62, boatY - 4);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#141a36'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(boatX, boatY); ctx.lineTo(boatX, boatY - 58); ctx.stroke();
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(boatX + 3, boatY - 56); ctx.quadraticCurveTo(boatX + 34, boatY - 30, boatX + 4, boatY - 6);
  ctx.closePath(); ctx.fill();
  hangingLantern(ctx, boatX - 34, boatY - 22, t, 0.6);
  fogBands(ctx, t);

  // rotating beam once lit, sweeping the harbour
  if (state.flags.lit) {
    const ang = Math.sin(t * 0.45) * 0.5;
    for (const dir of [0, Math.PI]) {
      const a = ang + dir;
      const ex = 640 + Math.cos(a) * 900, ey = 238 + Math.sin(a) * 240;
      const g = ctx.createLinearGradient(640, 238, ex, ey);
      g.addColorStop(0, 'rgba(255,224,140,0.5)');
      g.addColorStop(1, 'rgba(255,224,140,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(640, 238);
      ctx.lineTo(ex, ey - 66); ctx.lineTo(ex, ey + 66);
      ctx.closePath(); ctx.fill();
    }
    lanternGlow(ctx, 640, 238, 260, t);
  }

  // platform deck and railing
  const deck = ctx.createLinearGradient(0, 462, 0, SCENE_H);
  deck.addColorStop(0, '#4c4238'); deck.addColorStop(1, '#33291f');
  ctx.fillStyle = deck; ctx.fillRect(0, 462, 1280, SCENE_H - 462);
  ctx.strokeStyle = 'rgba(16,12,8,0.6)'; ctx.lineWidth = 2.5;
  for (let i = 0; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(i * 110, 462); ctx.lineTo(i * 110 - 30, SCENE_H); ctx.stroke(); }
  ctx.strokeStyle = '#232b42'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(0, 448); ctx.lineTo(1280, 448); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 478); ctx.lineTo(1280, 478); ctx.stroke();
  for (let x = 26; x < 1280; x += 64) {
    ctx.fillStyle = '#2c3550'; ctx.fillRect(x, 444, 7, 52);
  }
  ctx.fillStyle = 'rgba(255,214,140,0.16)'; ctx.fillRect(0, 462, 1280, 6);

  drawGreatLantern(ctx, state, t);
  // stair hatch back down, left
  ctx.fillStyle = '#2e5d66'; rr(ctx, 92, 470, 118, 62, 8); ctx.fill();
  ctx.strokeStyle = '#17363c'; ctx.lineWidth = 4; rr(ctx, 92, 470, 118, 62, 8); ctx.stroke();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(151, 500, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e9dcbc'; rr(ctx, 104, 440, 94, 24, 4); ctx.fill();
  ctx.fillStyle = '#5d4a2c'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('DOWN', 151, 456);
  // gull perched on the railing, unimpressed
  const gx = 1116, gy = 448;
  ctx.fillStyle = '#e8edf2';
  ctx.beginPath(); ctx.ellipse(gx, gy - 16, 24, 14, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(gx + 20, gy - 30, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8d2de';
  ctx.beginPath(); ctx.ellipse(gx - 4, gy - 18, 17, 9, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a33a';
  ctx.beginPath(); ctx.moveTo(gx + 29, gy - 31); ctx.lineTo(gx + 44, gy - 27); ctx.lineTo(gx + 29, gy - 24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#20243a';
  ctx.beginPath(); ctx.arc(gx + 23, gy - 32, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8a33a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(gx - 4, gy - 4); ctx.lineTo(gx - 4, gy + 2); ctx.moveTo(gx + 8, gy - 4); ctx.lineTo(gx + 8, gy + 2); ctx.stroke();
  rainStreaks(ctx, t, 34, 0.08);
}

function drawGreatLantern(ctx, state, t) {
  const cx = 640;
  // stone pedestal
  const stone = ctx.createLinearGradient(520, 0, 760, 0);
  stone.addColorStop(0, '#5d6478'); stone.addColorStop(0.45, '#8a92a8'); stone.addColorStop(1, '#4c5266');
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.moveTo(540, 478); ctx.lineTo(556, 348); ctx.lineTo(724, 348); ctx.lineTo(740, 478);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(24,28,44,0.55)'; ctx.lineWidth = 2.5;
  for (const yy of [384, 418, 450]) { ctx.beginPath(); ctx.moveTo(548, yy); ctx.lineTo(732, yy); ctx.stroke(); }
  for (const xx of [596, 640, 684]) { ctx.beginPath(); ctx.moveTo(xx, 352); ctx.lineTo(xx - 4, 476); ctx.stroke(); }
  ctx.fillStyle = '#39415e'; rr(ctx, 532, 336, 216, 18, 6); ctx.fill();
  // oil reservoir tank on the pedestal's left shoulder
  const tank = ctx.createLinearGradient(448, 0, 540, 0);
  tank.addColorStop(0, '#7a5a2e'); tank.addColorStop(0.45, '#c99a4e'); tank.addColorStop(1, '#6e4f26');
  ctx.fillStyle = tank; rr(ctx, 452, 392, 88, 86, 12); ctx.fill();
  ctx.strokeStyle = '#4c3716'; ctx.lineWidth = 3.5; rr(ctx, 452, 392, 88, 86, 12); ctx.stroke();
  ctx.fillStyle = '#4c3716'; rr(ctx, 478, 376, 36, 18, 5); ctx.fill();
  // sight glass showing the oil level
  ctx.fillStyle = 'rgba(220,238,250,0.85)'; rr(ctx, 486, 410, 20, 52, 8); ctx.fill();
  if (state.flags.reservoirFilled) {
    ctx.fillStyle = '#e8a33a'; rr(ctx, 489, 420, 14, 39, 6); ctx.fill();
  }
  ctx.strokeStyle = '#4c3716'; ctx.lineWidth = 2.5; rr(ctx, 486, 410, 20, 52, 8); ctx.stroke();
  ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('OIL', 496, 406);
  if (!state.flags.reservoirFilled) sparkle(ctx, 496, 382, t, 1.1);
  // crank socket on the right shoulder (crank fitted once Wren attaches it)
  ctx.fillStyle = '#39424e';
  ctx.beginPath(); ctx.arc(786, 428, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#161d30';
  ctx.beginPath(); ctx.arc(786, 428, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8d99a8'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(786, 428, 21, 0, Math.PI * 2); ctx.stroke();
  if (state.flags.crankFitted) {
    const rot = state.flags.lit ? t * 0.9 : 0.7;
    ctx.save(); ctx.translate(786, 428); ctx.rotate(rot);
    ctx.strokeStyle = '#8d99a8'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(38, 0); ctx.lineTo(38, -22); ctx.stroke();
    ctx.fillStyle = '#a86a35'; rr(ctx, 30, -34, 34, 13, 6); ctx.fill();
    ctx.restore();
  } else {
    sparkle(ctx, 786, 428, t, 3.9);
  }
  ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('WINDING CRANK', 786, 472);
  // the glass chamber and the great wick
  const glass = ctx.createLinearGradient(cx - 92, 0, cx + 92, 0);
  glass.addColorStop(0, 'rgba(150,190,230,0.20)');
  glass.addColorStop(0.5, state.flags.lit ? 'rgba(255,220,140,0.42)' : 'rgba(190,220,250,0.30)');
  glass.addColorStop(1, 'rgba(150,190,230,0.20)');
  ctx.fillStyle = glass; rr(ctx, cx - 92, 150, 184, 188, 16); ctx.fill();
  // brass lamp body and wick
  ctx.fillStyle = '#8a6428';
  ctx.beginPath();
  ctx.moveTo(cx - 44, 336); ctx.lineTo(cx - 30, 292); ctx.lineTo(cx + 30, 292); ctx.lineTo(cx + 44, 336);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c99a4e'; rr(ctx, cx - 34, 278, 68, 18, 6); ctx.fill();
  ctx.fillStyle = '#3a2c1c'; rr(ctx, cx - 9, 250, 18, 30, 5); ctx.fill();
  if (state.flags.lit) {
    lanternGlow(ctx, cx, 238, 190, t);
    const fh = 62 + Math.sin(t * 8.2) * 6;
    const flame = ctx.createLinearGradient(0, 252, 0, 252 - fh);
    flame.addColorStop(0, '#ff9a3e'); flame.addColorStop(0.55, '#ffd65e'); flame.addColorStop(1, '#fff6da');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(cx - 21, 252);
    ctx.quadraticCurveTo(cx - 24, 252 - fh * 0.55, cx + Math.sin(t * 5.1) * 4, 252 - fh);
    ctx.quadraticCurveTo(cx + 24, 252 - fh * 0.55, cx + 21, 252);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.ellipse(cx, 240, 8, 17, 0, 0, Math.PI * 2); ctx.fill();
    // moths! drawn to the light at last
    for (let i = 0; i < 7; i++) {
      const a = t * (1.1 + i * 0.23) + i * 1.7;
      const mr = 96 + Math.sin(t * 2.3 + i * 2.4) * 26;
      const mx = cx + Math.cos(a) * mr;
      const my = 238 + Math.sin(a * 1.3) * 62;
      const flap = Math.sin(t * 26 + i * 3) * 0.7;
      ctx.fillStyle = 'rgba(240,230,205,0.95)';
      ctx.beginPath(); ctx.ellipse(mx - 5, my, 7, 3.6, -0.6 - flap, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(mx + 5, my, 7, 3.6, 0.6 + flap, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a7a5a';
      ctx.beginPath(); ctx.ellipse(mx, my, 2.4, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    sparkle(ctx, cx, 252, t, 0.6);
  }
  // chamber frame, mullions, roof and finial
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 7; rr(ctx, cx - 92, 150, 184, 188, 16); ctx.stroke();
  ctx.lineWidth = 4;
  for (const mx of [cx - 46, cx, cx + 46]) { ctx.beginPath(); ctx.moveTo(mx, 152); ctx.lineTo(mx, 336); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(cx - 92, 244); ctx.lineTo(cx + 92, 244); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx - 72, 320); ctx.lineTo(cx - 34, 176); ctx.stroke();
  ctx.fillStyle = '#c23b4e';
  ctx.beginPath();
  ctx.moveTo(cx - 116, 152); ctx.lineTo(cx, 82); ctx.lineTo(cx + 116, 152);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(80,18,30,0.6)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - 92 + i * 24, 140 - i * 15); ctx.lineTo(cx + 92 - i * 24, 140 - i * 15);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, 82); ctx.lineTo(cx, 52); ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(cx, 46, 8, 0, Math.PI * 2); ctx.fill();
  // weather vane moth
  ctx.fillStyle = '#e8dcc0';
  const vane = Math.sin(t * 0.8) * 0.3;
  ctx.save(); ctx.translate(cx, 62); ctx.rotate(vane);
  ctx.beginPath(); ctx.ellipse(-11, 0, 12, 5.5, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(11, 0, 12, 5.5, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, state, t) {
  if (state.scene === 'dock') drawDock(ctx, state, t);
  else if (state.scene === 'workshop') drawWorkshop(ctx, state, t);
  else drawBeacon(ctx, state, t);
}

// A soft golden outline + corner ticks over the hotspot under the cursor,
// so usable things answer back before you click them.
export function drawHotspotHighlight(ctx, rect, t) {
  const pulse = 0.65 + Math.sin(t * 5) * 0.25;
  ctx.save();
  ctx.strokeStyle = `rgba(255,214,120,${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -t * 26;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = `rgba(255,214,120,${0.10 + pulse * 0.05})`;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.restore();
}
