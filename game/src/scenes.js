// scenes.js — the three painted places of Twin Lanterns.
// Each painter draws one 596 x 520 picture. It receives the set of
// difference ids that are "switched on" for the right-hand panel; the left
// panel always gets an empty set. Everything is procedural canvas paint:
// gradients, seeded speckle and hand-placed shapes, no image files.

function seededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function skyGradient(ctx, stops, height) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, colour] of stops) gradient.addColorStop(at, colour);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 596, height);
}

function disc(ctx, x, y, radius, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function blob(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function box(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}

function roundedBox(ctx, x, y, w, h, radius, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

function polygon(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function strokeLine(ctx, x1, y1, x2, y2, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function glowDisc(ctx, x, y, radius, colour) {
  const gradient = ctx.createRadialGradient(x, y, 2, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function cloudPuff(ctx, x, y, scale, colour) {
  blob(ctx, x, y, 46 * scale, 15 * scale, colour);
  blob(ctx, x - 30 * scale, y + 5 * scale, 30 * scale, 11 * scale, colour);
  blob(ctx, x + 34 * scale, y + 6 * scale, 34 * scale, 12 * scale, colour);
  blob(ctx, x + 4 * scale, y - 10 * scale, 28 * scale, 13 * scale, colour);
}

function gullMark(ctx, x, y, size, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.quadraticCurveTo(x - size * 0.4, y - size * 0.7, x, y);
  ctx.quadraticCurveTo(x + size * 0.4, y - size * 0.7, x + size, y);
  ctx.stroke();
}

function paperLantern(ctx, x, y, radius, bodyColour, ribColour, lit) {
  if (lit) glowDisc(ctx, x, y, radius * 2.6, 'rgba(255,190,90,0.5)');
  blob(ctx, x, y, radius, radius * 0.86, bodyColour);
  ctx.strokeStyle = ribColour;
  ctx.lineWidth = 1.6;
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, radius * Math.abs(f)), radius * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  box(ctx, x - radius * 0.34, y - radius * 0.98, radius * 0.68, 5, '#5a3a22');
  box(ctx, x - radius * 0.34, y + radius * 0.86, radius * 0.68, 5, '#5a3a22');
  strokeLine(ctx, x, y + radius * 0.92, x, y + radius * 1.35, '#e8b34b', 2);
  disc(ctx, x, y + radius * 1.42, 3, '#e8b34b');
}

function starSpeckle(ctx, seed, count, maxY, colour) {
  const random = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = random() * 596;
    const y = random() * maxY;
    const r = 0.8 + random() * 1.7;
    ctx.globalAlpha = 0.35 + random() * 0.65;
    disc(ctx, x, y, r, colour);
  }
  ctx.globalAlpha = 1;
}

function waveStrokes(ctx, seed, top, colour) {
  const random = seededRandom(seed);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = 8 + random() * 560;
    const y = top + random() * 150;
    const len = 14 + random() * 34;
    ctx.globalAlpha = 0.16 + random() * 0.3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 3, x + len, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------------ harbor

function paintHarbor(ctx, changed, t) {
  skyGradient(ctx, [[0, '#7fb2d9'], [0.45, '#c9d9e8'], [0.78, '#f7cf9a'], [1, '#f9b978']], 330);
  glowDisc(ctx, 468, 128, 120, 'rgba(255,196,96,0.75)');
  disc(ctx, 468, 128, 34, '#ffd97a');
  disc(ctx, 468, 128, 27, '#ffe9a8');
  cloudPuff(ctx, 150, 66, 1.05, 'rgba(255,244,226,0.92)');
  cloudPuff(ctx, 330, 44, 0.8, 'rgba(255,240,220,0.85)');
  cloudPuff(ctx, 540, 190, 0.7, 'rgba(255,236,214,0.8)');
  cloudPuff(ctx, 60, 168, 0.62, 'rgba(255,240,224,0.75)');

  // The gull flock; one bird is a difference.
  const gulls = [[392, 66, 13], [424, 52, 11], [452, 84, 14], [486, 60, 10], [512, 92, 12], [362, 96, 10]];
  for (const [x, y, s] of gulls) {
    if (changed.has('bird') && x === 452) continue;
    gullMark(ctx, x, y + Math.sin(t * 1.4 + x) * 2, s, '#33506b');
  }

  // Far headlands.
  polygon(ctx, [[0, 292], [120, 238], [250, 272], [340, 300], [0, 330]], '#7d97a8');
  polygon(ctx, [[596, 282], [500, 240], [410, 276], [360, 304], [596, 330]], '#6d8a9c');
  polygon(ctx, [[0, 316], [180, 282], [330, 308], [596, 300], [596, 340], [0, 340]], '#5d7d8f');

  // Lighthouse on its rocks; the lamp is a difference.
  polygon(ctx, [[28, 356], [66, 316], [128, 318], [162, 356], [150, 384], [40, 384]], '#5b5f6e');
  polygon(ctx, [[52, 350], [84, 326], [118, 330], [132, 354]], '#74798c');
  for (let i = 0; i < 5; i++) {
    const y = 168 + i * 32;
    const w = 30 - i * 1.6;
    polygon(ctx, [[92 - w, y + 32], [92 - w + 3, y], [92 + w - 3, y], [92 + w, y + 32]],
      i % 2 === 0 ? '#f4ead8' : '#c94f43');
  }
  box(ctx, 62, 146, 60, 10, '#37404f');
  const lampLit = !changed.has('lamp');
  if (lampLit) glowDisc(ctx, 92, 128, 62, 'rgba(255,206,100,0.85)');
  roundedBox(ctx, 74, 108, 36, 40, 5, '#37404f');
  roundedBox(ctx, 79, 113, 26, 30, 4, lampLit ? '#ffd35e' : '#4a5566');
  if (lampLit) disc(ctx, 92, 128, 8, '#fff3c4');
  polygon(ctx, [[66, 110], [92, 88], [118, 110]], '#8c3a34');
  disc(ctx, 92, 86, 4, '#37404f');
  roundedBox(ctx, 84, 286, 16, 30, 7, '#4a3a30');

  // Harbour cottages; one window and the flag are differences.
  const cottage = (x, y, w, h, wall, roof) => {
    box(ctx, x, y, w, h, wall);
    polygon(ctx, [[x - 8, y], [x + w / 2, y - 34], [x + w + 8, y]], roof);
    box(ctx, x + w / 2 - 4, y - 44, 9, 18, '#8a7a6a');
  };
  cottage(330, 252, 96, 74, '#f2dfc2', '#a8553f');
  cottage(438, 238, 104, 88, '#e8d3ae', '#7d5a43');
  cottage(520, 262, 70, 62, '#f6e7cc', '#a8553f');
  const windowPane = (x, y, lit) => {
    roundedBox(ctx, x, y, 18, 22, 3, '#5a4632');
    roundedBox(ctx, x + 2, y + 2, 14, 18, 2, lit ? '#ffca55' : '#46586a');
    strokeLine(ctx, x + 9, y + 2, x + 9, y + 20, '#5a4632', 2);
  };
  windowPane(344, 272, true);
  windowPane(383, 241, !changed.has('window'));
  windowPane(452, 262, true);
  windowPane(496, 262, true);
  windowPane(540, 282, false);
  roundedBox(ctx, 462, 292, 20, 34, 8, '#6b4a33');
  strokeLine(ctx, 508, 238, 508, 178, '#5a4632', 4);
  polygon(ctx, [[508, 178], [540, 187], [508, 198]], changed.has('flag') ? '#2e8f86' : '#d94f43');

  // Water.
  skyGradientWater(ctx);
  waveStrokes(ctx, 41, 344, '#dff2f2');
  for (let i = 0; i < 9; i++) {
    const y = 344 + i * 17;
    ctx.globalAlpha = 0.28 - i * 0.02;
    blob(ctx, 468 + Math.sin(t * 2 + i) * 5, y, 30 - i * 1.6, 3.2, '#ffd97a');
  }
  ctx.globalAlpha = 1;

  // The middle sailboat; its sail stripe is a difference.
  boatHull(ctx, 214, 392, 132, '#7a4a30', '#a8553f');
  strokeLine(ctx, 278, 394, 278, 268, '#5a3d28', 5);
  polygon(ctx, [[284, 276], [284, 384], [338, 384]], '#f7efdc');
  polygon(ctx, [[272, 286], [272, 384], [226, 384]], '#efe0c4');
  if (!changed.has('sail')) polygon(ctx, [[284, 310], [284, 350], [320, 350], [308, 310]], '#c94f43');
  else polygon(ctx, [[284, 310], [284, 350], [320, 350], [308, 310]], '#7fb2a8');
  disc(ctx, 278, 262, 5, '#c94f43');
  blob(ctx, 278, 404, 74, 7, 'rgba(30,70,90,0.35)');

  // Two smaller boats.
  boatHull(ctx, 398, 356, 92, '#4f6d7a', '#33506b');
  strokeLine(ctx, 442, 358, 442, 292, '#5a3d28', 4);
  polygon(ctx, [[447, 300], [447, 352], [482, 352]], '#e9dcc0');
  polygon(ctx, [[437, 308], [437, 352], [408, 352]], '#dcc9a4');
  boatHull(ctx, 66, 412, 84, '#8c5a3a', '#6b4230');
  strokeLine(ctx, 104, 414, 104, 360, '#5a3d28', 4);
  polygon(ctx, [[109, 366], [109, 408], [138, 408]], '#f2e4c8');

  // The leaping fish is a difference.
  if (!changed.has('fish')) {
    ctx.save();
    ctx.translate(470, 428);
    ctx.rotate(-0.5);
    blob(ctx, 0, 0, 24, 9, '#9fd4d8');
    polygon(ctx, [[20, 0], [36, -11], [36, 11]], '#6fb3ba');
    disc(ctx, -14, -2, 3, '#23404f');
    ctx.restore();
    ctx.strokeStyle = 'rgba(230,250,250,0.85)';
    ctx.lineWidth = 2.4;
    for (const [x, y, r] of [[446, 452, 16], [492, 456, 22], [470, 464, 30]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Dock planks, crates and barrels; one barrel is a difference.
  polygon(ctx, [[0, 452], [238, 436], [268, 520], [0, 520]], '#8a6844');
  for (let i = 0; i < 7; i++) strokeLine(ctx, 6, 462 + i * 10, 246 - i * 2, 448 + i * 11, '#6f5133', 2.4);
  for (let i = 0; i < 6; i++) strokeLine(ctx, 30 + i * 38, 450, 22 + i * 40, 520, '#75562f', 2);
  crateBox(ctx, 178, 404, 44);
  crateBox(ctx, 188, 368, 36);
  barrelShape(ctx, 66, 446);
  if (!changed.has('barrel')) barrelShape(ctx, 118, 438);
  barrelShape(ctx, 150, 452);
  // Lantern post and rope coil on the dock.
  strokeLine(ctx, 236, 448, 236, 372, '#4a3a30', 5);
  strokeLine(ctx, 236, 372, 262, 372, '#4a3a30', 5);
  paperLantern(ctx, 262, 394, 15, '#f2a541', '#b96a28', true);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  for (const r of [16, 11, 6]) {
    ctx.beginPath();
    ctx.ellipse(206, 482, r, r * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Bunting from the lighthouse rock to the dock post.
  buntingString(ctx, 150, 340, 236, 376, 26);
}

function skyGradientWater(ctx) {
  const gradient = ctx.createLinearGradient(0, 326, 0, 520);
  gradient.addColorStop(0, '#5f97ad');
  gradient.addColorStop(0.5, '#3f7d99');
  gradient.addColorStop(1, '#2c637f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 326, 596, 194);
}

function boatHull(ctx, x, y, w, hull, trim) {
  polygon(ctx, [[x, y], [x + w, y], [x + w - 18, y + 26], [x + 18, y + 26]], hull);
  box(ctx, x - 3, y - 6, w + 6, 8, trim);
  for (const f of [0.28, 0.5, 0.72]) disc(ctx, x + w * f, y + 11, 4.5, '#f2dfc2');
}

function crateBox(ctx, x, y, size) {
  box(ctx, x, y, size, size, '#a87c4c');
  ctx.strokeStyle = '#7a5730';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
  strokeLine(ctx, x + 3, y + 3, x + size - 3, y + size - 3, '#7a5730', 3);
  strokeLine(ctx, x + size - 3, y + 3, x + 3, y + size - 3, '#7a5730', 3);
}

function barrelShape(ctx, x, y) {
  blob(ctx, x, y + 22, 19, 24, '#8a5f38');
  box(ctx, x - 17, y, 34, 46, '#96683e');
  blob(ctx, x, y + 1, 17, 6, '#b08250');
  ctx.strokeStyle = '#5f4023';
  ctx.lineWidth = 3;
  for (const dy of [10, 24, 38]) {
    ctx.beginPath();
    ctx.ellipse(x, y + dy, 18, 5, 0, 0, Math.PI);
    ctx.stroke();
  }
}

function buntingString(ctx, x1, y1, x2, y2, sag) {
  const colours = ['#d94f43', '#f2a541', '#2e8f86', '#f7efdc', '#7a5fa8'];
  ctx.strokeStyle = 'rgba(70,50,35,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 1; i < 8; i++) {
    const f = i / 8;
    const x = (1 - f) * (1 - f) * x1 + 2 * (1 - f) * f * ((x1 + x2) / 2) + f * f * x2;
    const y = (1 - f) * (1 - f) * y1 + 2 * (1 - f) * f * (Math.max(y1, y2) + sag) + f * f * y2;
    polygon(ctx, [[x - 7, y], [x + 7, y], [x, y + 15]], colours[i % colours.length]);
  }
}

// ------------------------------------------------------------------ market

function awningStripes(ctx, x, y, w, h, colourA, colourB, flipped) {
  const stripeW = w / 8;
  for (let i = 0; i < 8; i++) {
    const first = flipped ? colourB : colourA;
    const second = flipped ? colourA : colourB;
    polygon(ctx, [
      [x + i * stripeW, y], [x + (i + 1) * stripeW, y],
      [x + (i + 1) * stripeW - 6, y + h], [x + i * stripeW - 6, y + h],
    ], i % 2 === 0 ? first : second);
    blob(ctx, x + i * stripeW + stripeW / 2 - 6, y + h, stripeW / 2, 6, i % 2 === 0 ? first : second);
  }
}

function spiceJar(ctx, x, y, body, lid) {
  roundedBox(ctx, x - 13, y - 30, 26, 32, 6, body);
  roundedBox(ctx, x - 9, y - 38, 18, 10, 4, lid);
  blob(ctx, x - 4, y - 18, 4, 9, 'rgba(255,255,255,0.35)');
}

function steamCurl(ctx, x, y, scale, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3.4 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - 9 * scale, y - 12 * scale, x + 9 * scale, y - 20 * scale, x, y - 34 * scale);
  ctx.stroke();
}

function paintMarket(ctx, changed, t) {
  skyGradient(ctx, [[0, '#1d2440'], [0.55, '#33355e'], [1, '#5a4066']], 520);
  starSpeckle(ctx, 97, 90, 210, '#ffeec9');
  // Moon; one crater shadow is a difference.
  glowDisc(ctx, 516, 66, 74, 'rgba(255,238,190,0.55)');
  disc(ctx, 516, 66, 30, '#f7e7bb');
  disc(ctx, 506, 56, 7, '#e3cd96');
  if (!changed.has('moon')) disc(ctx, 528, 78, 5.5, '#e3cd96');
  disc(ctx, 522, 50, 4, '#ecd9a8');

  // Rooftop silhouettes behind the stalls.
  polygon(ctx, [[0, 238], [0, 170], [70, 138], [150, 170], [150, 238]], '#272b4a');
  polygon(ctx, [[140, 238], [140, 186], [240, 150], [340, 186], [340, 238]], '#2d3054');
  polygon(ctx, [[330, 238], [330, 176], [450, 140], [596, 182], [596, 238]], '#272b4a');
  for (const [x, y] of [[52, 196], [104, 210], [212, 196], [286, 210], [402, 196], [548, 206]]) {
    roundedBox(ctx, x, y, 16, 20, 3, '#ffca55');
    box(ctx, x + 7, y, 2, 20, '#8a6a30');
  }

  // Two lantern strings. One lantern and one bulb are differences.
  lanternString(ctx, -10, 58, 300, 96, 5, changed, t);
  lanternString(ctx, 300, 84, 606, 60, 5, changed, t);
  bulbString(ctx, 40, 150, 560, 138, changed);

  // Left stall; its awning stripes are a difference.
  box(ctx, 34, 268, 10, 190, '#5a3d28');
  box(ctx, 196, 268, 10, 190, '#5a3d28');
  awningStripes(ctx, 22, 206, 196, 44, '#c94f43', '#f7efdc', changed.has('awning'));
  box(ctx, 26, 386, 188, 16, '#7a4a30');
  box(ctx, 34, 402, 172, 58, '#5f3a26');
  for (let i = 0; i < 5; i++) box(ctx, 44 + i * 34, 410, 24, 42, i % 2 ? '#6b4530' : '#55331f');
  // Fruit crates; oranges becoming plums is a difference.
  crateBox(ctx, 56, 398, 52);
  crateBox(ctx, 122, 398, 52);
  const fruitColour = changed.has('fruit') ? '#6d4a9e' : '#f28c28';
  for (const [x, y] of [[72, 402], [94, 398], [82, 384], [106, 386], [64, 386]]) {
    disc(ctx, x, y, 12, fruitColour);
    disc(ctx, x - 4, y - 4, 3.4, 'rgba(255,255,255,0.5)');
  }
  for (const [x, y] of [[138, 402], [160, 398], [148, 384], [128, 388]]) {
    disc(ctx, x, y, 12, '#b8d94e');
    disc(ctx, x - 4, y - 4, 3.4, 'rgba(255,255,255,0.5)');
  }
  paperLantern(ctx, 62, 306, 17, '#f2a541', '#b96a28', true);
  paperLantern(ctx, 180, 306, 17, '#e86a92', '#a83a5e', true);

  // Middle spice stall; one jar is a difference.
  box(ctx, 238, 286, 10, 172, '#5a3d28');
  box(ctx, 356, 286, 10, 172, '#5a3d28');
  awningStripes(ctx, 226, 232, 152, 38, '#2e8f86', '#f7efdc', false);
  box(ctx, 230, 386, 144, 16, '#7a4a30');
  box(ctx, 238, 402, 128, 58, '#5f3a26');
  const jars = [
    [252, '#c94f43'], [282, '#f2a541'], [312, '#7a5fa8'], [342, '#2e8f86'],
  ];
  for (const [x, colour] of jars) {
    if (changed.has('jars') && x === 252) continue;
    spiceJar(ctx, x, 386, colour, '#e8d9b0');
  }
  // Hanging dried peppers and garlic.
  for (let i = 0; i < 5; i++) {
    const x = 252 + i * 24;
    strokeLine(ctx, x, 282, x, 306, '#8a7a5a', 2);
    polygon(ctx, [[x - 5, 306], [x + 5, 306], [x, 326]], i % 2 ? '#e8e0cc' : '#c94f43');
  }

  // Right tea stall; the sign's steam curl is a difference.
  box(ctx, 404, 278, 10, 180, '#5a3d28');
  box(ctx, 552, 278, 10, 180, '#5a3d28');
  awningStripes(ctx, 392, 220, 182, 42, '#7a5fa8', '#f7efdc', false);
  roundedBox(ctx, 418, 196, 68, 72, 8, '#f7efdc');
  ctx.strokeStyle = '#8c5a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(418, 196, 68, 72, 8);
  ctx.stroke();
  // Teacup glyph on the sign.
  polygon(ctx, [[434, 238], [470, 238], [464, 256], [440, 256]], '#2e8f86');
  ctx.strokeStyle = '#2e8f86';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(474, 246, 7, -1.2, 1.2);
  ctx.stroke();
  if (!changed.has('sign')) steamCurl(ctx, 452, 234, 0.85, '#8a7a9e');
  box(ctx, 398, 386, 168, 16, '#7a4a30');
  box(ctx, 406, 402, 152, 58, '#5f3a26');
  // Dumpling steamer; its steam curl is a difference.
  for (let i = 0; i < 3; i++) {
    blob(ctx, 382, 438 - i * 16, 40, 11, i % 2 ? '#c9a86a' : '#b8935a');
    box(ctx, 344, 430 - i * 16, 76, 12, i % 2 ? '#c9a86a' : '#b8935a');
  }
  blob(ctx, 382, 392, 42, 12, '#d9ba7d');
  for (const dx of [-22, 0, 22]) blob(ctx, 382 + dx, 388, 13, 8, '#f7efdc');
  if (!changed.has('steam')) {
    steamCurl(ctx, 368, 378, 1.05, 'rgba(240,240,255,0.9)');
    steamCurl(ctx, 396, 378, 0.85, 'rgba(240,240,255,0.75)');
  }
  // Teapots on the counter.
  for (const [x, colour] of [[452, '#c94f43'], [500, '#2e8f86']]) {
    blob(ctx, x, 372, 20, 15, colour);
    polygon(ctx, [[x + 16, 366], [x + 30, 356], [x + 18, 376]], colour);
    disc(ctx, x, 356, 5, '#5a3d28');
  }

  // Stall back-shelves: bottles, bowls and hanging baskets fill the shade
  // so the eye has somewhere to wander (and somewhere to be wrong).
  for (const shelfX of [420]) {
    box(ctx, shelfX, 330, 150, 7, '#4a3428');
    for (let i = 0; i < 6; i++) {
      const bx = shelfX + 14 + i * 24;
      const bottleColours = ['#7fb069', '#c94f43', '#f2a541', '#5a8ae8', '#e86a92', '#2e8f86'];
      roundedBox(ctx, bx - 7, 302, 14, 28, 4, bottleColours[(i + shelfX) % bottleColours.length]);
      box(ctx, bx - 3, 294, 6, 9, '#e8d9b0');
    }
  }
  for (const basketX of [118]) {
    strokeLine(ctx, basketX, 268, basketX, 292, '#8a7a5a', 2.4);
    polygon(ctx, [[basketX - 20, 292], [basketX + 20, 292], [basketX + 13, 316], [basketX - 13, 316]], '#a87c4c');
    for (const dx of [-11, 0, 11]) disc(ctx, basketX + dx, 290, 8, basketX === 118 ? '#e8574a' : '#f2d35e');
  }

  // The market cat on a crate; its tail tip is a difference.
  crateBox(ctx, 492, 414, 58);
  blob(ctx, 522, 398, 24, 20, '#6a7292');
  disc(ctx, 522, 372, 17, '#6a7292');
  polygon(ctx, [[508, 362], [512, 344], [522, 358]], '#6a7292');
  polygon(ctx, [[536, 362], [532, 344], [522, 358]], '#6a7292');
  blob(ctx, 522, 404, 13, 12, '#c9cede');
  disc(ctx, 515, 372, 3.2, '#ffd35e');
  disc(ctx, 529, 372, 3.2, '#ffd35e');
  ctx.strokeStyle = '#6a7292';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(544, 406);
  ctx.quadraticCurveTo(570, 398, 564, 366);
  ctx.stroke();
  if (!changed.has('cat')) disc(ctx, 564, 362, 7, '#f7efdc');

  // Cobblestone ground with warm light pools.
  box(ctx, 0, 458, 596, 62, '#33304e');
  const random = seededRandom(1234);
  for (let i = 0; i < 70; i++) {
    const x = random() * 596;
    const y = 464 + random() * 50;
    blob(ctx, x, y, 12 + random() * 16, 4 + random() * 3, 'rgba(140,140,180,0.22)');
  }
  glowDisc(ctx, 120, 470, 130, 'rgba(255,170,80,0.22)');
  glowDisc(ctx, 470, 470, 140, 'rgba(255,170,80,0.2)');
}

function lanternString(ctx, x1, y1, x2, y2, count, changed, t) {
  const colours = [
    ['#e86a92', '#a83a5e'], ['#f2a541', '#b96a28'], ['#e8574a', '#a83a30'],
    ['#7fb069', '#4a7a3a'], ['#f2d35e', '#b89a28'],
  ];
  ctx.strokeStyle = 'rgba(20,18,36,0.9)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 44, x2, y2);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const f = (i + 0.5) / count;
    const x = (1 - f) * (1 - f) * x1 + 2 * (1 - f) * f * ((x1 + x2) / 2) + f * f * x2;
    const y = (1 - f) * (1 - f) * y1 + 2 * (1 - f) * f * (Math.max(y1, y2) + 44) + f * f * y2;
    const sway = Math.sin(t * 1.3 + i * 1.7 + x1) * 2;
    strokeLine(ctx, x, y, x + sway, y + 12, 'rgba(20,18,36,0.9)', 2);
    let [body, rib] = colours[i % colours.length];
    // The second lantern of the first string sits near (176, 122).
    if (changed.has('lantern') && x1 < 0 && i === 2) { body = '#8a6ae8'; rib = '#5a3aa8'; }
    paperLantern(ctx, x + sway, y + 30, 19, body, rib, true);
  }
}

function bulbString(ctx, x1, y1, x2, y2, changed) {
  ctx.strokeStyle = 'rgba(20,18,36,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 36, x2, y2);
  ctx.stroke();
  const colours = ['#ffd35e', '#ff9a7a', '#9ae8c9', '#ffb3d9', '#a8c9ff'];
  for (let i = 0; i < 13; i++) {
    const f = (i + 0.5) / 13;
    const x = (1 - f) * (1 - f) * x1 + 2 * (1 - f) * f * ((x1 + x2) / 2) + f * f * x2;
    const y = (1 - f) * (1 - f) * y1 + 2 * (1 - f) * f * (Math.max(y1, y2) + 36) + f * f * y2;
    const isDarkBulb = changed.has('bulb') && i === 7;
    if (!isDarkBulb) glowDisc(ctx, x, y + 10, 17, 'rgba(255,214,120,0.55)');
    disc(ctx, x, y + 10, 5.5, isDarkBulb ? '#4a4a5e' : colours[i % colours.length]);
  }
}

// ------------------------------------------------------------- observatory

function pineTree(ctx, x, y, scale, colour) {
  box(ctx, x - 4 * scale, y - 26 * scale, 8 * scale, 28 * scale, '#4a3428');
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * scale;
    const top = y - (96 - i * 26) * scale;
    polygon(ctx, [[x - w, top + 44 * scale], [x, top], [x + w, top + 44 * scale]], colour);
  }
}

function paintObservatory(ctx, changed, t) {
  skyGradient(ctx, [[0, '#101736'], [0.5, '#232c56'], [0.82, '#3d3a6e'], [1, '#574a7d']], 520);
  starSpeckle(ctx, 2027, 150, 330, '#eef2ff');
  // Milky-way band.
  const random = seededRandom(555);
  for (let i = 0; i < 90; i++) {
    const f = random();
    const x = 40 + f * 500 + (random() - 0.5) * 46;
    const y = 210 - f * 170 + (random() - 0.5) * 40;
    ctx.globalAlpha = 0.1 + random() * 0.3;
    disc(ctx, x, y, 1 + random() * 2.2, '#cfd9ff');
  }
  ctx.globalAlpha = 1;

  // Comet; its tail length is a difference.
  const tailLength = changed.has('comet') ? 44 : 86;
  const cometGradient = ctx.createLinearGradient(118, 78, 118 - tailLength, 78 - tailLength * 0.45);
  cometGradient.addColorStop(0, 'rgba(190,240,255,0.95)');
  cometGradient.addColorStop(1, 'rgba(190,240,255,0)');
  ctx.fillStyle = cometGradient;
  ctx.beginPath();
  ctx.moveTo(118, 69);
  ctx.lineTo(118 - tailLength, 78 - tailLength * 0.45 - 8);
  ctx.lineTo(118 - tailLength, 78 - tailLength * 0.45 + 10);
  ctx.lineTo(118, 88);
  ctx.closePath();
  ctx.fill();
  glowDisc(ctx, 118, 78, 34, 'rgba(190,240,255,0.8)');
  disc(ctx, 118, 78, 9, '#eafcff');

  // Ringed planet; the ring is a difference.
  glowDisc(ctx, 462, 92, 56, 'rgba(255,205,150,0.45)');
  disc(ctx, 462, 92, 24, '#e8b07d');
  blob(ctx, 462, 84, 24, 7, '#d99a63');
  blob(ctx, 462, 100, 22, 6, '#f0c294');
  if (!changed.has('planet')) {
    ctx.strokeStyle = '#f2d9ae';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(462, 96, 42, 12, -0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(242,217,174,0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(462, 96, 50, 15, -0.32, 0, Math.PI * 2);
    ctx.stroke();
  }
  disc(ctx, 528, 150, 8, '#c9d4e8');
  disc(ctx, 76, 190, 6, '#a8b8d8');

  // One bright four-point star is a difference.
  if (!changed.has('star')) {
    glowDisc(ctx, 318, 142, 30, 'rgba(255,244,200,0.8)');
    polygon(ctx, [[318, 118], [324, 136], [342, 142], [324, 148], [318, 166], [312, 148], [294, 142], [312, 136]], '#fff3c4');
    disc(ctx, 318, 142, 5, '#ffffff');
  }
  // A small constellation that stays put.
  const constellation = [[240, 96], [272, 76], [300, 92], [330, 70]];
  ctx.strokeStyle = 'rgba(200,215,255,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(constellation[0][0], constellation[0][1]);
  for (const [x, y] of constellation.slice(1)) ctx.lineTo(x, y);
  ctx.stroke();
  for (const [x, y] of constellation) disc(ctx, x, y, 3.4, '#eef2ff');

  // Hills and pine silhouettes.
  polygon(ctx, [[0, 360], [140, 306], [320, 344], [470, 312], [596, 352], [596, 520], [0, 520]], '#26304e');
  polygon(ctx, [[0, 420], [180, 378], [400, 408], [596, 386], [596, 520], [0, 520]], '#1d2742');
  pineTree(ctx, 36, 402, 0.95, '#16203a');
  pineTree(ctx, 566, 396, 1.05, '#16203a');
  pineTree(ctx, 500, 372, 0.7, '#1a2745');
  pineTree(ctx, 330, 386, 0.62, '#1a2745');

  // Observatory: stone tower, copper dome, pennant, lit window.
  box(ctx, 118, 330, 156, 128, '#8d8aa8');
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 4; col++) {
      box(ctx, 122 + col * 39 + (row % 2) * 18, 336 + row * 25, 34, 20, row % 2 ? '#7f7c9c' : '#9996b4');
    }
  }
  ctx.fillStyle = '#4fae9d';
  ctx.beginPath();
  ctx.arc(196, 332, 84, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,90,80,0.65)';
  ctx.lineWidth = 3;
  for (const f of [-0.66, -0.33, 0, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(196, 332, Math.max(3, 84 * Math.abs(f)), 84, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  box(ctx, 104, 326, 184, 12, '#3d8a7d');
  // Dome slit with the telescope nose peeking out.
  polygon(ctx, [[228, 332], [240, 262], [262, 268], [256, 332]], '#2c3550');
  strokeLine(ctx, 196, 248, 196, 142, '#d9d4c4', 4);
  polygon(ctx, [[196, 144], [232, 156], [196, 170]], changed.has('flag') ? '#e86a92' : '#f2a541');
  disc(ctx, 196, 140, 5, '#ffd35e');
  const windowLit = !changed.has('window');
  if (windowLit) glowDisc(ctx, 182, 386, 44, 'rgba(255,205,100,0.7)');
  roundedBox(ctx, 168, 368, 28, 36, 12, '#4a4258');
  roundedBox(ctx, 172, 372, 20, 28, 9, windowLit ? '#ffca55' : '#333c52');
  strokeLine(ctx, 182, 372, 182, 400, '#4a4258', 3);
  roundedBox(ctx, 214, 398, 34, 60, 14, '#5a4632');
  disc(ctx, 240, 430, 3.4, '#ffd35e');
  paperLantern(ctx, 112, 428, 14, '#f2a541', '#b96a28', true);
  paperLantern(ctx, 288, 428, 14, '#e86a92', '#a83a5e', true);

  // Terrace telescope; its tilt direction is a difference.
  blob(ctx, 408, 330, 96, 20, '#2c3757');
  const tilt = changed.has('scope') ? 1 : -1;
  ctx.save();
  ctx.translate(408, 268);
  ctx.rotate(tilt * 0.62);
  roundedBox(ctx, -58, -13, 116, 26, 12, '#c9a86a');
  roundedBox(ctx, 40, -16, 26, 32, 8, '#8a6a3a');
  roundedBox(ctx, -72, -9, 18, 18, 6, '#5a4632');
  disc(ctx, 60, 0, 9, '#bfe8ff');
  ctx.restore();
  strokeLine(ctx, 408, 282, 378, 338, '#6b5a44', 7);
  strokeLine(ctx, 408, 282, 438, 338, '#6b5a44', 7);
  strokeLine(ctx, 408, 282, 408, 340, '#6b5a44', 7);
  disc(ctx, 408, 280, 11, '#8a6a3a');

  // Owl on a branch; one closed eye is a difference.
  strokeLine(ctx, 470, 348, 580, 330, '#4a3428', 9);
  blob(ctx, 516, 318, 21, 26, '#7a5a44');
  disc(ctx, 516, 294, 18, '#8a6a50');
  polygon(ctx, [[502, 282], [506, 266], [514, 280]], '#7a5a44');
  polygon(ctx, [[530, 282], [526, 266], [518, 280]], '#7a5a44');
  disc(ctx, 509, 294, 7.5, '#f7efdc');
  disc(ctx, 523, 294, 7.5, '#f7efdc');
  disc(ctx, 509, 294, 3.6, '#26203a');
  if (changed.has('owl')) strokeLine(ctx, 517, 294, 529, 294, '#26203a', 3.4);
  else disc(ctx, 523, 294, 3.6, '#26203a');
  polygon(ctx, [[512, 302], [520, 302], [516, 309]], '#f2a541');
  blob(ctx, 516, 326, 12, 14, '#c9b294');

  // Apple tree; one golden apple is a difference.
  strokeLine(ctx, 84, 470, 84, 402, '#4a3428', 11);
  strokeLine(ctx, 84, 424, 52, 392, '#4a3428', 7);
  strokeLine(ctx, 84, 418, 118, 390, '#4a3428', 7);
  for (const [x, y, r] of [[84, 368, 48], [48, 392, 34], [122, 390, 36], [84, 402, 40]]) {
    disc(ctx, x, y, r, '#2c4a3e');
  }
  for (const [x, y, r] of [[70, 352, 30], [108, 372, 26]]) disc(ctx, x, y, r, '#35604c');
  const apples = [[58, 376], [96, 356], [122, 396], [70, 414], [104, 420]];
  for (const [x, y] of apples) {
    disc(ctx, x, y, 7, '#e8574a');
    disc(ctx, x - 2, y - 2, 2.2, 'rgba(255,255,255,0.6)');
  }
  if (!changed.has('fruit')) {
    glowDisc(ctx, 84, 402, 26, 'rgba(255,205,90,0.65)');
    disc(ctx, 84, 402, 8.5, '#ffd35e');
    disc(ctx, 81, 399, 2.6, '#fff3c4');
  }

  // Garden: stone path, bench with a book, flowers, fireflies.
  for (let i = 0; i < 6; i++) {
    blob(ctx, 250 + i * 8, 466 + i * 9, 26 - i, 7, 'rgba(170,175,205,0.5)');
  }
  box(ctx, 258, 448, 84, 9, '#6b4a33');
  box(ctx, 258, 426, 84, 8, '#7a563c');
  for (const x of [264, 330]) box(ctx, x, 434, 7, 30, '#4a3428');
  const bookColour = changed.has('book') ? '#2e8f86' : '#c94f43';
  ctx.save();
  ctx.translate(300, 442);
  ctx.rotate(-0.08);
  roundedBox(ctx, -17, -7, 34, 13, 3, bookColour);
  box(ctx, -2, -7, 4, 13, '#f7efdc');
  ctx.restore();

  const flowerAt = (x, y, colour, tall) => {
    strokeLine(ctx, x, y + tall, x, y, '#3a6b4c', 3.4);
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      disc(ctx, x + Math.cos(angle) * 8, y + Math.sin(angle) * 8, 6.5, colour);
    }
    disc(ctx, x, y, 5, '#ffd35e');
  };
  flowerAt(452, 462, changed.has('flower') ? '#5a8ae8' : '#e86a92', 44);
  flowerAt(414, 486, '#b89ae8', 30);
  flowerAt(492, 490, '#f2a541', 32);
  flowerAt(178, 492, '#e86a92', 28);
  flowerAt(362, 494, '#f7efdc', 26);
  const grassRandom = seededRandom(88);
  ctx.strokeStyle = '#35604c';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 60; i++) {
    const x = grassRandom() * 596;
    const y = 452 + grassRandom() * 62;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 3, y - 10, x + 7, y - 14);
    ctx.stroke();
  }
  const fireflies = [[548, 452], [380, 420], [160, 448], [512, 486], [330, 462]];
  for (const [x, y] of fireflies) {
    const isDim = changed.has('firefly') && x === 548;
    const bob = Math.sin(t * 2 + x) * 4;
    if (!isDim) glowDisc(ctx, x, y + bob, 20, 'rgba(255,240,150,0.85)');
    disc(ctx, x, y + bob, 3.6, isDim ? '#5a6248' : '#fff3a8');
  }
}

// ------------------------------------------------------------------- entry

export function paintScene(ctx, levelId, changedIds, t) {
  if (levelId === 'market') paintMarket(ctx, changedIds, t);
  else if (levelId === 'observatory') paintObservatory(ctx, changedIds, t);
  else paintHarbor(ctx, changedIds, t);
}
