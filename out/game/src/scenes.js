// The three painted scenes of "The Lighthouse Keeper's Hurdle".
// Every scene draws a 600x620 design space: base() paints what both panels share, and each
// difference paints one of its two versions (a for the left panel, b for the right). The
// game shows the two panels side by side and hides which version is which.
const TAU = Math.PI * 2;

// Deterministic pseudo-random so a repaint is identical every time.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function stars(ctx, n, seed, y1, y2) {
  const r = rng(seed);
  ctx.fillStyle = 'rgba(255,244,214,0.9)';
  for (let i = 0; i < n; i++) {
    const x = r() * 600;
    const y = y1 + r() * (y2 - y1);
    const s = 0.6 + r() * 1.5;
    ctx.globalAlpha = 0.35 + r() * 0.65;
    ctx.beginPath();
    ctx.arc(x, y, s, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function bird(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x - s, y);
  ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.8, x, y);
  ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.8, x + s, y);
  ctx.strokeStyle = 'rgba(20,24,40,0.85)';
  ctx.lineWidth = Math.max(1.4, s * 0.16);
  ctx.lineCap = 'round';
  ctx.stroke();
}

// ---------------------------------------------------------------- harbor at dusk
function harborBase(ctx) {
  const sky = grad(ctx, 0, 0, 0, 400, [
    [0, '#070b1c'],
    [0.45, '#241b3f'],
    [0.75, '#7a3b52'],
    [1, '#e0814f'],
  ]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 400);

  stars(ctx, 70, 11, 0, 190);

  // moon
  ctx.save();
  ctx.shadowColor = 'rgba(255,236,190,0.85)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#fdf1cf';
  ctx.beginPath();
  ctx.arc(470, 86, 24, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(214,196,170,0.55)';
  for (const [dx, dy, r] of [[-6, -4, 5], [7, 6, 4], [-3, 9, 3]]) {
    ctx.beginPath();
    ctx.arc(470 + dx, 86 + dy, r, 0, TAU);
    ctx.fill();
  }

  // far sea
  ctx.fillStyle = grad(ctx, 0, 380, 0, 620, [
    [0, '#2b4a63'],
    [0.35, '#1b3350'],
    [1, '#0a1626'],
  ]);
  ctx.fillRect(0, 380, 600, 240);

  // moon path on the water
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#ffe9bd';
  for (let i = 0; i < 26; i++) {
    const w = 10 + i * 3.4;
    ctx.globalAlpha = 0.5 - i * 0.017;
    ctx.fillRect(470 - w / 2, 392 + i * 7.4, w, 2.4);
  }
  ctx.restore();

  // far cliffs
  ctx.fillStyle = '#141a2b';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.lineTo(0, 330);
  ctx.quadraticCurveTo(70, 300, 130, 352);
  ctx.quadraticCurveTo(170, 386, 150, 420);
  ctx.lineTo(0, 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0d1220';
  ctx.beginPath();
  ctx.moveTo(600, 400);
  ctx.lineTo(600, 318);
  ctx.quadraticCurveTo(540, 296, 486, 340);
  ctx.quadraticCurveTo(452, 372, 470, 420);
  ctx.lineTo(600, 430);
  ctx.closePath();
  ctx.fill();

  // distant headland
  ctx.fillStyle = '#1d2438';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.lineTo(0, 372);
  ctx.quadraticCurveTo(120, 340, 240, 386);
  ctx.lineTo(240, 400);
  ctx.closePath();
  ctx.fill();

  // sea shimmer
  ctx.strokeStyle = 'rgba(190,220,255,0.16)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 16; i++) {
    const y = 402 + i * 11;
    const x = 20 + ((i * 97) % 120);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 46 + (i % 5) * 16, y);
    ctx.stroke();
  }

  // lighthouse rock and tower
  ctx.fillStyle = '#2a2f42';
  ctx.beginPath();
  ctx.moveTo(430, 620);
  ctx.lineTo(430, 520);
  ctx.quadraticCurveTo(470, 486, 520, 520);
  ctx.lineTo(540, 620);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e8e6df';
  ctx.beginPath();
  ctx.moveTo(468, 520);
  ctx.lineTo(500, 520);
  ctx.lineTo(492, 404);
  ctx.lineTo(476, 404);
  ctx.closePath();
  ctx.fill();
  // stripes
  ctx.fillStyle = 'rgba(196,66,60,0.9)';
  ctx.fillRect(470.5, 436, 21, 16);
  ctx.fillRect(469.5, 476, 23, 16);
  // gallery and lamp room
  ctx.fillStyle = '#2b2f3d';
  ctx.fillRect(464, 396, 40, 8);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(470, 372, 28, 24);
  ctx.fillStyle = '#2b2f3d';
  ctx.fillRect(466, 366, 36, 7);
  ctx.fillRect(468, 360, 32, 7);

  // cottage left of the tower
  ctx.fillStyle = '#3a2f3f';
  ctx.fillRect(150, 470, 92, 58);
  ctx.fillStyle = '#241d2b';
  ctx.beginPath();
  ctx.moveTo(140, 472);
  ctx.lineTo(196, 430);
  ctx.lineTo(252, 472);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6c46a';
  ctx.fillRect(176, 492, 14, 18);
  ctx.fillRect(214, 492, 14, 18);

  // dock and a mooring post
  ctx.fillStyle = '#4a3a33';
  for (let i = 0; i < 9; i++) ctx.fillRect(30, 566 + (i % 3) * 4, 74, 9);
  ctx.fillStyle = '#2c2320';
  ctx.fillRect(92, 540, 10, 44);

  // fog band near the bottom
  const fog = grad(ctx, 0, 540, 0, 620, [
    [0, 'rgba(220,225,235,0)'],
    [1, 'rgba(220,225,235,0.22)'],
  ]);
  ctx.fillStyle = fog;
  ctx.fillRect(0, 520, 600, 100);
}

function drawHarbor(ctx, v) {
  harborBase(ctx);

  // difference 1: the beam points right in the right panel, left in the left
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#ffe6a8';
  if (v === 0) {
    ctx.beginPath();
    ctx.moveTo(484, 382);
    ctx.lineTo(484, 340);
    ctx.lineTo(4, 300);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(484, 382);
    ctx.lineTo(484, 340);
    ctx.lineTo(596, 300);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // difference 2: the lighthouse flag
  ctx.fillStyle = v === 0 ? '#d8463c' : '#3f7fd8';
  ctx.beginPath();
  ctx.moveTo(492, 368);
  ctx.lineTo(516, 374);
  ctx.lineTo(492, 382);
  ctx.closePath();
  ctx.fill();

  // difference 3: a boat near the left jetty
  if (v === 0) {
    ctx.fillStyle = '#7a4a33';
    ctx.beginPath();
    ctx.moveTo(70, 470);
    ctx.lineTo(128, 470);
    ctx.lineTo(118, 492);
    ctx.lineTo(80, 492);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c98a5b';
    ctx.fillRect(86, 452, 22, 18);
  }

  // difference 4: the cottage window
  ctx.fillStyle = v === 0 ? '#ffd27a' : '#3a3340';
  ctx.fillRect(214, 492, 14, 18);

  // difference 5: a gull over the water
  if (v === 0) bird(ctx, 300, 300, 11);

  // difference 6: the cloud above the moon
  ctx.fillStyle = v === 0 ? 'rgba(240,190,170,0.5)' : 'rgba(240,190,170,0.28)';
  ctx.beginPath();
  if (v === 0) {
    ctx.ellipse(180, 150, 54, 16, 0, 0, TAU);
    ctx.ellipse(214, 142, 34, 14, 0, 0, TAU);
  } else {
    ctx.ellipse(180, 150, 34, 12, 0, 0, TAU);
  }
  ctx.fill();

  // difference 7: the dock lantern
  ctx.fillStyle = '#2b2f3d';
  ctx.fillRect(58, 512, 8, 26);
  ctx.fillStyle = v === 0 ? '#ffd27a' : '#4a4450';
  ctx.fillRect(52, 500, 20, 14);

  // difference 8: the second boat's sail
  if (v === 0) {
    ctx.fillStyle = '#e9e2d0';
    ctx.beginPath();
    ctx.moveTo(352, 486);
    ctx.lineTo(352, 452);
    ctx.lineTo(392, 486);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a4a33';
    ctx.beginPath();
    ctx.moveTo(344, 492);
    ctx.lineTo(404, 492);
    ctx.lineTo(394, 508);
    ctx.lineTo(354, 508);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#c9d6e8';
    ctx.beginPath();
    ctx.moveTo(352, 486);
    ctx.lineTo(352, 452);
    ctx.lineTo(392, 486);
    ctx.closePath();
    ctx.fill();
  }
}

export const harbor = {
  name: 'Harbor at Dusk',
  tagline: 'A lantern-lit harbor, one beam turned.',
  draw: drawHarbor,
  diffs: [
    { id: 'beam', box: [458, 330, 90, 130] },
    { id: 'flag', box: [486, 360, 40, 30] },
    { id: 'boat-left', box: [60, 440, 80, 70] },
    { id: 'window', box: [206, 484, 34, 32] },
    { id: 'gull', box: [268, 268, 80, 72] },
    { id: 'cloud', box: [140, 128, 110, 40] },
    { id: 'lantern', box: [44, 492, 40, 40] },
    { id: 'sail', box: [336, 444, 74, 74] },
  ],
};

// ---------------------------------------------------------- glasshouse at night
function glassBase(ctx) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 620, [
    [0, '#081311'],
    [0.55, '#10251f'],
    [1, '#0a1713'],
  ]);
  ctx.fillRect(0, 0, 600, 620);

  // dome ribs
  ctx.strokeStyle = 'rgba(150,220,200,0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(300, 620, 270, 300, 0, Math.PI, TAU);
  ctx.stroke();
  for (const dx of [-180, -90, 0, 90, 180]) {
    ctx.beginPath();
    ctx.moveTo(300 + dx, 620);
    ctx.lineTo(300 + dx * 0.42, 60);
    ctx.stroke();
  }
  // glass tint
  ctx.fillStyle = 'rgba(140,220,210,0.05)';
  ctx.fillRect(0, 0, 600, 620);

  // moonlight shaft from the dome
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#dff3ff';
  ctx.beginPath();
  ctx.moveTo(120, 0);
  ctx.lineTo(260, 0);
  ctx.lineTo(430, 470);
  ctx.lineTo(180, 470);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // floor
  ctx.fillStyle = '#1b2a26';
  ctx.fillRect(0, 520, 600, 100);
  ctx.strokeStyle = 'rgba(120,180,160,0.16)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 600; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 520);
    ctx.lineTo(x - 30, 620);
    ctx.stroke();
  }
  for (let y = 540; y < 620; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(600, y);
    ctx.stroke();
  }

  // bench
  ctx.fillStyle = '#4a3a2e';
  ctx.fillRect(210, 470, 190, 16);
  ctx.fillRect(222, 486, 14, 44);
  ctx.fillRect(374, 486, 14, 44);

  // long planter boxes with plants
  for (const [x, w] of [[30, 150], [330, 240]]) {
    ctx.fillStyle = '#5a3b2c';
    roundRect(ctx, x, 500, w, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#2c1f18';
    roundRect(ctx, x + 6, 506, w - 12, 16, 4);
    ctx.fill();
  }

  // hanging lanterns from the ribs
  for (const [x, y] of [[140, 150], [420, 170]]) {
    ctx.strokeStyle = 'rgba(200,230,220,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, y - 18);
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(x, y + 10, 12, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,220,150,0.35)';
    ctx.beginPath();
    ctx.arc(x, y + 10, 24, 0, TAU);
    ctx.fill();
  }

  // fog near the floor
  const fog = grad(ctx, 0, 470, 0, 620, [
    [0, 'rgba(190,230,220,0)'],
    [1, 'rgba(190,230,220,0.16)'],
  ]);
  ctx.fillStyle = fog;
  ctx.fillRect(0, 460, 600, 160);
}

function drawGlasshouse(ctx, v) {
  glassBase(ctx);

  // difference 1: the cat on the bench
  if (v === 0) {
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath();
    ctx.ellipse(286, 452, 26, 15, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(286, 436, 13, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(276, 430);
    ctx.lineTo(272, 418);
    ctx.lineTo(284, 426);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(296, 430);
    ctx.lineTo(300, 416);
    ctx.lineTo(308, 428);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.fillRect(281, 434, 4, 5);
    ctx.fillRect(291, 434, 4, 5);
  }

  // difference 2: the flower pot on the left planter
  ctx.fillStyle = v === 0 ? '#c9503f' : '#e0b53a';
  roundRect(ctx, 74, 470, 34, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#2f7d4f';
  for (let i = 0; i < 5; i++) {
    const a = -TAU / 2 + (i - 2) * 0.5;
    ctx.beginPath();
    ctx.ellipse(74 + 17 + Math.cos(a) * 12, 466 + Math.sin(a) * 8, 12, 6, a, 0, TAU);
    ctx.fill();
  }

  // difference 3: the watering can by the right planter
  if (v === 0) {
    ctx.fillStyle = '#8a97a6';
    roundRect(ctx, 430, 462, 34, 30, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(464, 472, 12, -Math.PI / 2, 0);
    ctx.fill();
    ctx.fillStyle = '#6f7c8a';
    ctx.fillRect(436, 458, 18, 6);
  }

  // difference 4: the butterfly on the bench
  if (v === 0) {
    ctx.save();
    ctx.translate(330, 448);
    ctx.fillStyle = '#f0c24a';
    ctx.beginPath();
    ctx.ellipse(-8, 0, 11, 7, -0.4, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8, 0, 11, 7, 0.4, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // difference 5: the hanging lantern glow
  ctx.save();
  if (v === 0) ctx.shadowColor = 'rgba(255,210,120,0.95)';
  else ctx.shadowColor = 'rgba(255,210,120,0.25)';
  ctx.shadowBlur = v === 0 ? 34 : 8;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(420, 180, 13, 0, TAU);
  ctx.fill();
  ctx.restore();

  // difference 6: the tall plant's leaves
  ctx.fillStyle = '#2f7d4f';
  if (v === 0) {
    for (let i = 0; i < 6; i++) {
      const a = -TAU / 2 - 1.2 + i * 0.42;
      ctx.beginPath();
      ctx.ellipse(520 + Math.cos(a) * 18, 470 + Math.sin(a) * 26, 16, 7, a, 0, TAU);
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const a = -TAU / 2 - 0.9 + i * 0.8;
      ctx.beginPath();
      ctx.ellipse(520 + Math.cos(a) * 18, 470 + Math.sin(a) * 26, 16, 7, a, 0, TAU);
      ctx.fill();
    }
  }

  // difference 7: the bench cushion
  ctx.fillStyle = v === 0 ? '#e8dcc0' : '#3f7f86';
  roundRect(ctx, 222, 452, 166, 22, 8);
  ctx.fill();

  // difference 8: the reflection streak on the glass floor
  ctx.save();
  ctx.globalAlpha = v === 0 ? 0.2 : 0.09;
  ctx.fillStyle = '#cdefff';
  ctx.beginPath();
  if (v === 0) {
    ctx.moveTo(120, 520);
    ctx.lineTo(190, 520);
    ctx.lineTo(260, 620);
    ctx.lineTo(140, 620);
    ctx.closePath();
  } else {
    ctx.moveTo(150, 520);
    ctx.lineTo(176, 520);
    ctx.lineTo(210, 620);
    ctx.lineTo(170, 620);
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
}

export const glasshouse = {
  name: 'The Glasshouse',
  tagline: 'A night inside the glass, one thing gone.',
  draw: drawGlasshouse,
  diffs: [
    { id: 'cat', box: [250, 412, 80, 60] },
    { id: 'flower', box: [60, 460, 60, 60] },
    { id: 'watering', box: [420, 450, 70, 60] },
    { id: 'butterfly', box: [310, 430, 50, 40] },
    { id: 'lantern', box: [396, 160, 60, 60] },
    { id: 'leaves', box: [494, 430, 60, 70] },
    { id: 'cushion', box: [212, 444, 190, 40] },
    { id: 'reflection', box: [110, 510, 170, 110] },
  ],
};


// ------------------------------------------------------------------ night market
function marketBase(ctx) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 620, [
    [0, '#0d0820'],
    [0.6, '#1d1136'],
    [1, '#2a1740'],
  ]);
  ctx.fillRect(0, 0, 600, 620);

  stars(ctx, 46, 77, 0, 210);

  // cobbled street
  ctx.fillStyle = grad(ctx, 0, 470, 0, 620, [
    [0, '#3a2b4d'],
    [1, '#241a33'],
  ]);
  ctx.fillRect(0, 470, 600, 150);
  ctx.strokeStyle = 'rgba(20,12,30,0.5)';
  ctx.lineWidth = 2;
  for (let y = 492; y < 620; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(600, y);
    ctx.stroke();
  }
  let row = 0;
  for (let y = 486; y < 620; y += 26, row++) {
    const off = row % 2 ? 22 : 0;
    for (let x = off; x < 620; x += 46) {
      roundRect(ctx, x, y, 40, 18, 7);
      ctx.stroke();
    }
  }

  // fog over the street
  const fog = grad(ctx, 0, 430, 0, 620, [
    [0, 'rgba(220,200,255,0)'],
    [1, 'rgba(220,200,255,0.2)'],
  ]);
  ctx.fillStyle = fog;
  ctx.fillRect(0, 420, 600, 200);

  // string of lights across the top
  ctx.strokeStyle = 'rgba(30,18,48,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.quadraticCurveTo(300, 120, 600, 26);
  ctx.stroke();
  let lx = 0;
  let i = 0;
  while (lx < 600) {
    const t = lx / 600;
    const y = 30 + Math.sin(t * Math.PI) * 46;
    ctx.fillStyle = i % 3 === 0 ? '#ffd98a' : '#9fd8ff';
    ctx.beginPath();
    ctx.arc(lx, y + 10, 5.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,220,150,0.25)';
    ctx.beginPath();
    ctx.arc(lx, y + 10, 14, 0, TAU);
    ctx.fill();
    lx += 42;
    i++;
  }

  // left stall with a red awning
  ctx.fillStyle = '#241a30';
  ctx.fillRect(30, 300, 170, 190);
  ctx.fillStyle = '#7a2f3a';
  ctx.beginPath();
  ctx.moveTo(20, 306);
  ctx.lineTo(190, 306);
  ctx.lineTo(160, 258);
  ctx.lineTo(50, 258);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d232c';
  for (let k = 0; k < 6; k++) ctx.fillRect(40 + k * 26, 264, 12, 84);

  // right stall with a blue awning
  ctx.fillStyle = '#241a30';
  ctx.fillRect(400, 320, 170, 170);
  ctx.fillStyle = '#2f4a7a';
  ctx.beginPath();
  ctx.moveTo(390, 326);
  ctx.lineTo(590, 326);
  ctx.lineTo(556, 272);
  ctx.lineTo(424, 272);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#243b60';
  for (let k = 0; k < 6; k++) ctx.fillRect(410 + k * 26, 282, 12, 74);

  // food cart in the middle
  ctx.fillStyle = '#4a3a2e';
  ctx.fillRect(248, 400, 120, 70);
  ctx.fillStyle = '#6b4b33';
  ctx.fillRect(258, 410, 100, 46);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(250, 466, 116, 12);
  // steam
  ctx.strokeStyle = 'rgba(230,235,245,0.35)';
  ctx.lineWidth = 3;
  for (const x of [286, 320, 354]) {
    ctx.beginPath();
    ctx.moveTo(x, 396);
    ctx.lineTo(x - 8, 372);
    ctx.quadraticCurveTo(x + 6, 356, x, 336);
    ctx.stroke();
  }

  // hanging lanterns from the string
  for (const [x, y] of [[120, 96], [300, 132], [486, 92]]) {
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(x, y + 26, 14, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,215,140,0.3)';
    ctx.beginPath();
    ctx.arc(x, y + 26, 30, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,220,240,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, y + 8);
    ctx.stroke();
  }

  // barrel and a crate
  ctx.fillStyle = '#6b4b33';
  ctx.beginPath();
  ctx.arc(96, 470, 30, Math.PI, TAU);
  ctx.fill();
  ctx.fillRect(66, 468, 60, 14);
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(500, 486, 74, 40);
}

function drawMarket(ctx, v) {
  marketBase(ctx);

  // difference 1: the cook behind the cart
  if (v === 0) {
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.arc(316, 366, 20, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#3f6b4a';
    ctx.beginPath();
    ctx.moveTo(292, 352);
    ctx.quadraticCurveTo(316, 318, 340, 352);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(310, 362, 3, 0, TAU);
    ctx.arc(322, 362, 3, 0, TAU);
    ctx.fill();
  }

  // difference 2: the price sign on the right stall
  ctx.fillStyle = '#f2e9d8';
  roundRect(ctx, 520, 352, 44, 34, 5);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(v === 0 ? '2' : '5', 542, 370);

  // difference 3: a balloon on the left stall
  if (v === 0) {
    ctx.fillStyle = '#d8463c';
    ctx.beginPath();
    ctx.arc(120, 236, 20, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(230,230,240,0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(120, 256);
    ctx.lineTo(116, 286);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#3fb6a8';
    ctx.beginPath();
    ctx.arc(120, 236, 20, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(230,230,240,0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(120, 256);
    ctx.lineTo(124, 286);
    ctx.stroke();
  }

  // difference 4: the hanging lantern over the cart
  ctx.save();
  if (v === 0) ctx.shadowColor = 'rgba(255,205,110,0.95)';
  else ctx.shadowColor = 'rgba(255,205,110,0.2)';
  ctx.shadowBlur = v === 0 ? 30 : 6;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(300, 246, 15, 0, TAU);
  ctx.fill();
  ctx.restore();

  // difference 5: steam rising from the cart
  if (v === 1) {
    ctx.strokeStyle = 'rgba(230,235,245,0.3)';
    ctx.lineWidth = 3;
    for (const x of [286, 320, 354]) {
      ctx.beginPath();
      ctx.moveTo(x, 396);
      ctx.lineTo(x + 8, 374);
      ctx.quadraticCurveTo(x - 6, 358, x + 2, 340);
      ctx.stroke();
    }
  }

  // difference 6: the awning stripe colour on the right stall
  ctx.fillStyle = v === 0 ? '#243b60' : '#7a5a2a';
  for (let k = 0; k < 6; k++) ctx.fillRect(410 + k * 26, 282, 12, 74);

  // difference 7: the cat on the barrel
  if (v === 0) {
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath();
    ctx.ellipse(96, 436, 24, 13, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(96, 422, 12, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(87, 416);
    ctx.lineTo(84, 404);
    ctx.lineTo(94, 412);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(104, 416);
    ctx.lineTo(108, 402);
    ctx.lineTo(114, 414);
    ctx.closePath();
    ctx.fill();
  }

  // difference 8: one bulb missing from the string
  if (v === 1) {
    const t = 0.62;
    const y = 30 + Math.sin(t * Math.PI) * 46;
    const x = 252;
    // paint the mount back to the night colour
    ctx.fillStyle = 'rgba(29,17,54,0.9)';
    ctx.beginPath();
    ctx.arc(x, y + 10, 7, 0, TAU);
    ctx.fill();
  }
}

export const market = {
  name: 'Night Market',
  tagline: 'Aisle lights up, one price changed.',
  draw: drawMarket,
  diffs: [
    { id: 'cook', box: [286, 336, 70, 70] },
    { id: 'price', box: [510, 344, 66, 54] },
    { id: 'balloon', box: [92, 208, 60, 86] },
    { id: 'lantern', box: [276, 222, 56, 60] },
    { id: 'steam', box: [270, 330, 100, 80] },
    { id: 'awning', box: [404, 272, 196, 100] },
    { id: 'cat', box: [60, 404, 76, 76] },
    { id: 'bulb', box: [236, 64, 44, 40] },
  ],
};

export const SCENES = [harbor, glasshouse, market];
