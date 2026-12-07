// paint-actors.js — the people of Mothlight Harbor and the things they carry,
// all drawn with canvas paths: Wren in her yellow raincoat, Noa the ferryman,
// and a vector icon for every inventory object.

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSoftShadow(ctx, x, y, w) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, w);
  g.addColorStop(0, 'rgba(4,6,16,0.5)');
  g.addColorStop(1, 'rgba(4,6,16,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2); ctx.fill();
}

// Wren: yellow sou'wester coat, red scarf, satchel, bobbing walk cycle.
// (x, y) is the ground point under her boots; face is -1 or 1.
export function drawWren(ctx, x, y, face, walkPhase, t, holdingItem) {
  const walking = walkPhase !== null;
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 4 : Math.sin(t * 1.7) * 1.2;
  const swing = walking ? Math.sin(walkPhase) * 13 : 0;
  drawSoftShadow(ctx, x, y + 4, 34);
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(face, 1);
  // boots and legs
  ctx.strokeStyle = '#2c3550'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-3, -52); ctx.lineTo(-3 + swing, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -52); ctx.lineTo(4 - swing, -6); ctx.stroke();
  ctx.fillStyle = '#59331f';
  roundedRect(ctx, -12 + swing, -11, 19, 9, 4); ctx.fill();
  roundedRect(ctx, -5 - swing, -11, 19, 9, 4); ctx.fill();
  // coat body, flared hem
  const coat = ctx.createLinearGradient(0, -128, 0, -40);
  coat.addColorStop(0, '#f6c445'); coat.addColorStop(1, '#dd9426');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, -124);
  ctx.quadraticCurveTo(0, -134, 17, -124);
  ctx.lineTo(24, -44);
  ctx.quadraticCurveTo(0, -34, -24, -44);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,70,10,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  // coat shading, placket and buttons
  ctx.fillStyle = 'rgba(255,236,170,0.35)';
  ctx.beginPath(); ctx.moveTo(-14, -120); ctx.lineTo(-2, -126); ctx.lineTo(-6, -42); ctx.lineTo(-20, -46); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,70,10,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(3, -122); ctx.lineTo(5, -44); ctx.stroke();
  ctx.fillStyle = '#7a4a12';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(8, -104 + i * 20, 2.6, 0, Math.PI * 2); ctx.fill(); }
  // satchel
  ctx.fillStyle = '#7c4a26';
  roundedRect(ctx, -27, -78, 24, 26, 5); ctx.fill();
  ctx.fillStyle = '#96602f'; roundedRect(ctx, -27, -78, 24, 11, 5); ctx.fill();
  ctx.strokeStyle = '#5d3719'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(14, -122); ctx.lineTo(-16, -80); ctx.stroke();
  // arms: far arm swings, near arm holds the selected object up
  ctx.strokeStyle = '#e8a82e'; ctx.lineWidth = 10;
  const armSwing = walking ? Math.sin(walkPhase) * 9 : Math.sin(t * 1.7) * 2;
  ctx.beginPath(); ctx.moveTo(-13, -116); ctx.quadraticCurveTo(-24, -92, -19 - armSwing, -68); ctx.stroke();
  ctx.fillStyle = '#f2c39a';
  ctx.beginPath(); ctx.arc(-19 - armSwing, -66, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f0b53a';
  if (holdingItem) {
    ctx.beginPath(); ctx.moveTo(14, -116); ctx.quadraticCurveTo(30, -102, 33, -86); ctx.stroke();
    ctx.fillStyle = '#f2c39a';
    ctx.beginPath(); ctx.arc(33, -85, 5.5, 0, Math.PI * 2); ctx.fill();
    drawItemIcon(ctx, holdingItem, 36, -104, 30);
  } else {
    ctx.beginPath(); ctx.moveTo(14, -116); ctx.quadraticCurveTo(25, -92, 20 + armSwing, -68); ctx.stroke();
    ctx.fillStyle = '#f2c39a';
    ctx.beginPath(); ctx.arc(20 + armSwing, -66, 5.5, 0, Math.PI * 2); ctx.fill();
  }
  // scarf tails in the harbour wind
  ctx.fillStyle = '#c23b4e';
  const flutter = Math.sin(t * 5) * 3;
  ctx.beginPath();
  ctx.moveTo(-8, -128); ctx.quadraticCurveTo(-30, -118 + flutter, -38, -96 + flutter);
  ctx.lineTo(-26, -92); ctx.quadraticCurveTo(-20, -110, -2, -118);
  ctx.closePath(); ctx.fill();
  // head, hair, sou'wester hat
  ctx.fillStyle = '#f6c9a0';
  ctx.beginPath(); ctx.arc(2, -142, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath(); ctx.arc(-4, -140, 13, Math.PI * 0.55, Math.PI * 1.45); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-12, -122, 7, 13, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2135';
  ctx.beginPath(); ctx.arc(10, -143, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a86a4a'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(9, -136, 4.5, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(226,120,110,0.5)';
  ctx.beginPath(); ctx.ellipse(13, -137, 4, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  const hat = ctx.createLinearGradient(0, -168, 0, -148);
  hat.addColorStop(0, '#ffd65e'); hat.addColorStop(1, '#eaa92c');
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(-2, -153, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-17, -153); ctx.quadraticCurveTo(-14, -174, 1, -175);
  ctx.quadraticCurveTo(16, -174, 15, -153); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c23b4e'; ctx.fillRect(-16, -158, 31, 5);
  ctx.restore();
}

// Noa the ferryman, standing in her boat with a lantern pole.
export function drawNoa(ctx, x, y, t, hasSpectacles) {
  const bob = Math.sin(t * 1.15) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(t * 0.9) * 0.012);
  // long teal coat
  const coat = ctx.createLinearGradient(0, -128, 0, -20);
  coat.addColorStop(0, '#2e7d86'); coat.addColorStop(1, '#1c5560');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-18, -122); ctx.quadraticCurveTo(0, -132, 18, -122);
  ctx.lineTo(25, -18); ctx.quadraticCurveTo(0, -10, -25, -18);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(190,240,235,0.28)';
  ctx.beginPath(); ctx.moveTo(-15, -118); ctx.lineTo(-4, -124); ctx.lineTo(-8, -18); ctx.lineTo(-21, -20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#14414a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(2, -120); ctx.lineTo(4, -20); ctx.stroke();
  // arm resting on the lantern pole
  ctx.strokeStyle = '#27707b'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(14, -114); ctx.quadraticCurveTo(34, -100, 40, -78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -114); ctx.quadraticCurveTo(-27, -90, -22, -62 + Math.sin(t * 1.7) * 2); ctx.stroke();
  ctx.fillStyle = '#c98d64';
  ctx.beginPath(); ctx.arc(40, -77, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-22, -60 + Math.sin(t * 1.7) * 2, 5.5, 0, Math.PI * 2); ctx.fill();
  // head, grey braid, flat cap
  ctx.fillStyle = '#d99e70';
  ctx.beginPath(); ctx.arc(1, -140, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#cfd4da'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-12, -136); ctx.quadraticCurveTo(-22, -108, -17, -82); ctx.stroke();
  ctx.fillStyle = '#2b2135';
  ctx.beginPath(); ctx.arc(-7, -141, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9, -141, 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.arc(1, -133, 5, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  if (hasSpectacles) {
    ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-7, -141, 6.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, -141, 6.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, -142); ctx.lineTo(3, -142); ctx.stroke();
  }
  ctx.fillStyle = '#37506b';
  ctx.beginPath(); ctx.ellipse(0, -152, 21, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-16, -152); ctx.quadraticCurveTo(-12, -167, 2, -167);
  ctx.quadraticCurveTo(16, -167, 16, -152); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c23b4e'; ctx.fillRect(-15, -156, 31, 4);
  ctx.restore();
}

// One icon per inventory object, centred on (x, y), roughly `size` px wide.
export function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 40;
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (id === 'key') {
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-9, -4, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(15, 13); ctx.stroke();
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(9, 9); ctx.lineTo(13, 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 12); ctx.lineTo(18, 6); ctx.stroke();
    ctx.strokeStyle = '#ffe2a0'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(-9, -4, 8, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
  } else if (id === 'rope') {
    ctx.strokeStyle = '#b98d55'; ctx.lineWidth = 5;
    for (const r of [15, 10.5, 6]) { ctx.beginPath(); ctx.ellipse(0, 2, r, r * 0.78, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.strokeStyle = '#8a6538'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 2, 12.7, 10, 0, Math.PI * 0.2, Math.PI * 0.9); ctx.stroke();
    ctx.strokeStyle = '#b98d55'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(12, -6); ctx.quadraticCurveTo(20, -14, 17, -20); ctx.stroke();
  } else if (id === 'can' || id === 'fullcan') {
    const body = ctx.createLinearGradient(-14, 0, 14, 0);
    body.addColorStop(0, '#8d99a8'); body.addColorStop(0.45, '#d7dee8'); body.addColorStop(1, '#77828f');
    ctx.fillStyle = body;
    roundedRect(ctx, -13, -6, 26, 24, 4); ctx.fill();
    ctx.strokeStyle = '#4c5563'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, -6); ctx.lineTo(18, -19); ctx.lineTo(22, -16); ctx.lineTo(13, -4); ctx.closePath();
    ctx.fillStyle = '#aeb9c6'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#5d6875'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-4, -7, 9, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = id === 'fullcan' ? '#e8a33a' : '#5d6875';
    ctx.beginPath(); ctx.ellipse(0, 6, 8, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(-3, 2, 2.6, 4, -0.4, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'magnet' || id === 'magnetRope') {
    if (id === 'magnetRope') {
      ctx.strokeStyle = '#b98d55'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(3, -12, 0, -6); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -17, 7, 5, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#c23b4e';
    ctx.beginPath(); ctx.arc(0, 0, 12, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-12, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(12, 12); ctx.stroke();
    ctx.fillStyle = '#e8edf2';
    ctx.fillRect(-17.5, 9, 11, 9); ctx.fillRect(6.5, 9, 11, 9);
    ctx.strokeStyle = 'rgba(255,190,190,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 12, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();
  } else if (id === 'specs') {
    ctx.strokeStyle = '#caa14e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-10, 0, 8.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(10, 0, 8.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, -2); ctx.quadraticCurveTo(0, -6, 2, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-18, -2); ctx.lineTo(-22, -9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, -2); ctx.lineTo(22, -9); ctx.stroke();
    ctx.fillStyle = 'rgba(190,225,255,0.4)';
    ctx.beginPath(); ctx.arc(-10, 0, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10, 0, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-15, 4); ctx.lineTo(-8, -5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, 4); ctx.lineTo(12, -5); ctx.stroke();
  } else if (id === 'flint') {
    ctx.fillStyle = '#5b5f6e';
    ctx.beginPath();
    ctx.moveTo(-14, 12); ctx.lineTo(-10, -8); ctx.lineTo(2, -15); ctx.lineTo(14, -4); ctx.lineTo(10, 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7d8296';
    ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(2, -15); ctx.lineTo(5, 0); ctx.lineTo(-6, 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c8ccd8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-16, -14); ctx.quadraticCurveTo(0, -20, 16, -13); ctx.stroke();
    ctx.fillStyle = '#ffd65e';
    for (const [sx, sy] of [[-6, -18], [4, -21], [13, -16]]) {
      ctx.beginPath();
      ctx.moveTo(sx, sy - 5); ctx.lineTo(sx + 2, sy); ctx.lineTo(sx, sy + 5); ctx.lineTo(sx - 2, sy);
      ctx.closePath(); ctx.fill();
    }
  } else if (id === 'crank') {
    ctx.strokeStyle = '#8d99a8'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-16, 14); ctx.lineTo(2, -2); ctx.lineTo(2, -14); ctx.stroke();
    ctx.fillStyle = '#a86a35';
    roundedRect(ctx, -3, -20, 20, 9, 4.5); ctx.fill();
    ctx.fillStyle = '#c98a4a'; roundedRect(ctx, -3, -20, 20, 4, 2); ctx.fill();
    ctx.fillStyle = '#5d6875';
    ctx.beginPath(); ctx.arc(-16, 14, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#39424e';
    ctx.beginPath(); ctx.arc(-16, 14, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
