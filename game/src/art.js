// Original Thanksgiving art, drawn entirely with canvas primitives: a panicked sneaker-wearing
// turkey, a straw-hatted farmer with a net, an autumn farm, a raftered barn and a tiled kitchen.
// Everything is deterministic in state.time and the seeded phase of each object.
import { FIELD, PALETTE, PLAYER } from './config.js';
import { KIND_CORN, KIND_FENCE, KIND_FLAME, KIND_HAY, KIND_KNIFE } from './entities.js';
import { wave } from './random.js';

export function ellipse(ctx, x, y, rx, ry, fill, stroke = null, lineWidth = 2, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke !== null) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function polygon(ctx, points, fill, stroke = null, lineWidth = 2) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke !== null) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

export function rounded(ctx, x, y, width, height, radius, fill, stroke = null, lineWidth = 2) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke !== null) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** A drifting maple-style leaf: five little lobes and a stem, only paths and one fill. */
export function drawLeaf(ctx, x, y, scale, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(5, -5);
  ctx.lineTo(10, -7);
  ctx.lineTo(7, 0);
  ctx.lineTo(9, 6);
  ctx.lineTo(2, 4);
  ctx.lineTo(0, 11);
  ctx.lineTo(-2, 4);
  ctx.lineTo(-9, 6);
  ctx.lineTo(-7, 0);
  ctx.lineTo(-10, -7);
  ctx.lineTo(-5, -5);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  line(ctx, 0, 9, 1, 16, PALETTE.woodDark, 1.5);
  ctx.restore();
}

function drawCloud(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255, 246, 216, 0.68)';
  ellipse(ctx, 0, 0, 62, 24, 'rgba(255, 246, 216, 0.68)');
  ellipse(ctx, -38, 6, 34, 17, 'rgba(255, 246, 216, 0.68)');
  ellipse(ctx, 42, 4, 40, 19, 'rgba(255, 246, 216, 0.68)');
  ctx.restore();
}

function drawDistantBarn(ctx, x, y) {
  rounded(ctx, x, y - 78, 122, 78, 3, '#a64735');
  polygon(ctx, [[x - 12, y - 78], [x + 61, y - 128], [x + 134, y - 78]], '#6f3629');
  rounded(ctx, x + 42, y - 50, 40, 50, 2, '#5b2c25');
  line(ctx, x + 42, y - 50, x + 82, y, '#e6c795', 2);
  line(ctx, x + 82, y - 50, x + 42, y, '#e6c795', 2);
  polygon(ctx, [[x + 8, y - 78], [x + 18, y - 100], [x + 28, y - 78]], '#f3d9a6');
}

/** Farmyard: a low harvest sun, layered hills, a fence row and windblown leaves. */
export function drawFarmyard(ctx, state) {
  const cam = state.distance;
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  const sunX = 1030 - cam * 0.02;
  ellipse(ctx, sunX, 158, 84, 84, 'rgba(255, 245, 207, 0.25)');
  ellipse(ctx, sunX, 158, 57, 57, PALETTE.sun);
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2 + state.time * 0.05;
    line(ctx, sunX + Math.cos(angle) * 72, 158 + Math.sin(angle) * 72,
      sunX + Math.cos(angle) * 94, 158 + Math.sin(angle) * 94, 'rgba(255,245,207,0.5)', 4);
  }
  drawCloud(ctx, 220 - ((cam * 0.07) % 1500), 130, 1);
  drawCloud(ctx, 700 - ((cam * 0.05) % 1700), 210, 0.7);

  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.groundY);
  for (let x = 0; x <= FIELD.width + 40; x += 40) {
    const u = (x + cam * 0.1) / 190;
    ctx.lineTo(x, 468 + Math.sin(u) * 30 + Math.sin(u * 0.43) * 18);
  }
  ctx.lineTo(FIELD.width, FIELD.groundY);
  ctx.closePath();
  ctx.fill();

  drawDistantBarn(ctx, 886 - ((cam * 0.16) % 1600), 520);

  ctx.fillStyle = PALETTE.hillMid;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.groundY);
  for (let x = 0; x <= FIELD.width + 40; x += 30) {
    const u = (x + cam * 0.25) / 150;
    ctx.lineTo(x, 540 + Math.sin(u) * 15);
  }
  ctx.lineTo(FIELD.width, FIELD.groundY);
  ctx.closePath();
  ctx.fill();

  // Corn stalks and a split-rail fence slide past in the middle distance.
  for (let i = -1; i < 15; i += 1) {
    const x = ((i * 116 - cam * 0.42) % (FIELD.width + 232) + FIELD.width + 232) % (FIELD.width + 232) - 116;
    if (i % 3 === 0) {
      line(ctx, x, 562, x + 4, 492, PALETTE.grassDark, 5);
      polygon(ctx, [[x + 4, 492], [x - 10, 478], [x + 12, 482]], PALETTE.cornDark);
      ellipse(ctx, x + 7, 508, 5, 14, PALETTE.corn, PALETTE.cornDark, 1.5, 0.35);
    }
    rounded(ctx, x, 545, 12, 57, 2, PALETTE.wood);
    line(ctx, x - 2, 564, x + 118, 568, PALETTE.woodLight, 7);
    line(ctx, x - 2, 584, x + 118, 588, PALETTE.woodLight, 7);
  }

  ctx.fillStyle = PALETTE.earth;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, FIELD.groundY - 12, FIELD.width, 20);
  ctx.fillStyle = PALETTE.grassDark;
  ctx.fillRect(0, FIELD.groundY + 6, FIELD.width, 5);
  for (let i = 0; i < 36; i += 1) {
    const x = ((i * 79 - cam) % (FIELD.width + 80) + FIELD.width + 80) % (FIELD.width + 80) - 40;
    const y = FIELD.groundY + 22 + (i % 5) * 18;
    line(ctx, x, y, x + 6, y - 9, i % 2 ? PALETTE.earthDark : PALETTE.wood, 2);
  }
  for (let i = 0; i < 11; i += 1) {
    const x = ((i * 137 - cam * 0.55 + state.time * 26) % 1400 + 1400) % 1400 - 60;
    const y = 130 + ((i * 97 + state.time * 31) % 440);
    drawLeaf(ctx, x, y, 0.6 + wave(i, 3) * 0.5, state.time * (0.9 + wave(i, 5)) + i,
      [PALETTE.tailAmber, PALETTE.tailRust, PALETTE.straw, PALETTE.hillNear][i % 4]);
  }
}

/** Barn: warm plank walls, rafters, hay in the loft and lanterns throwing amber puddles. */
export function drawBarn(ctx, state) {
  const cam = state.distance * 0.6;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (let i = -1; i < 22; i += 1) {
    const x = ((i * 92 - cam) % (FIELD.width + 184) + FIELD.width + 184) % (FIELD.width + 184) - 92;
    ctx.fillStyle = i % 2 === 0 ? PALETTE.wood : '#854b2b';
    ctx.fillRect(x, 0, 88, FIELD.groundY + 12);
    line(ctx, x + 88, 0, x + 88, FIELD.groundY + 12, PALETTE.woodDark, 3);
    for (let nail = 0; nail < 2; nail += 1) ellipse(ctx, x + 12, 150 + nail * 300, 3, 3, PALETTE.ink);
  }
  ctx.fillStyle = 'rgba(45, 26, 20, 0.42)';
  ctx.fillRect(0, 0, FIELD.width, 112);
  for (let i = -1; i < 8; i += 1) {
    const x = ((i * 240 - state.distance * 0.35) % (FIELD.width + 480) + FIELD.width + 480) % (FIELD.width + 480) - 240;
    polygon(ctx, [[x, 0], [x + 34, 0], [x + 190, 196], [x + 150, 196]], '#4d2b1d');
    line(ctx, x + 18, 0, x + 170, 190, PALETTE.woodLight, 3);
  }
  // Open loft with stacked hay bales.
  rounded(ctx, 382, 54, 300, 128, 6, '#2a1712', PALETTE.woodLight, 6);
  for (let i = 0; i < 4; i += 1) rounded(ctx, 404 + i * 69, 118, 62, 58, 8, PALETTE.strawDark, PALETTE.straw, 3);
  for (let i = 0; i < 5; i += 1) {
    const x = ((i * 330 - state.distance * 0.2) % (FIELD.width + 660) + FIELD.width + 660) % (FIELD.width + 660) - 330;
    rounded(ctx, x, 196, 9, 84, 3, PALETTE.woodDark);
    const glow = ctx.createRadialGradient(x + 5, 284, 4, x + 5, 284, 92);
    glow.addColorStop(0, 'rgba(255, 219, 130, 0.48)');
    glow.addColorStop(1, 'rgba(255, 219, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 90, 190, 190, 190);
    rounded(ctx, x - 12, 274, 34, 38, 4, PALETTE.straw, PALETTE.ink, 2);
    ctx.fillStyle = '#ffdf8a';
    ctx.fillRect(x - 4, 282, 18, 22);
  }
  // The exit door is always a little ahead, glowing with daylight.
  const doorX = 1010 - ((state.distance * 0.08) % 260);
  const doorGlow = ctx.createRadialGradient(doorX + 52, 460, 10, doorX + 52, 460, 190);
  doorGlow.addColorStop(0, 'rgba(255, 232, 166, 0.55)');
  doorGlow.addColorStop(1, 'rgba(255, 232, 166, 0)');
  ctx.fillStyle = doorGlow;
  ctx.fillRect(doorX - 140, 270, 380, 340);
  rounded(ctx, doorX, 296, 104, FIELD.groundY - 296, 4, '#f6dc9f', PALETTE.woodDark, 6);
  line(ctx, doorX + 52, 296, doorX + 52, FIELD.groundY, PALETTE.woodDark, 4);

  ctx.fillStyle = '#74482f';
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  for (let i = -2; i < 28; i += 1) {
    const x = ((i * 72 - state.distance) % (FIELD.width + 144) + FIELD.width + 144) % (FIELD.width + 144) - 72;
    line(ctx, x, FIELD.groundY, x, FIELD.height, 'rgba(45, 26, 20, 0.35)', 2);
  }
  line(ctx, 0, FIELD.groundY + 30, FIELD.width, FIELD.groundY + 30, PALETTE.woodDark, 4);
  for (let i = 0; i < 13; i += 1) {
    const x = ((i * 151 - state.time * 16) % 1400 + 1400) % 1400 - 60;
    const y = 190 + ((i * 83 + state.time * 7) % 380);
    ellipse(ctx, x, y, 3, 3, 'rgba(255, 232, 180, 0.5)');
  }
}

/** Kitchen: checkered tiles, cupboards, window, hanging knives and the oven's hot mouth. */
export function drawKitchen(ctx, state) {
  ctx.fillStyle = '#f3dfbd';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const cam = state.distance * 0.24;
  for (let row = 0; row < 7; row += 1) {
    for (let col = -1; col < 17; col += 1) {
      if ((row + col) % 2 === 0) continue;
      const x = col * 90 - (cam % 90);
      ctx.fillStyle = '#e7c9a3';
      ctx.fillRect(x, 70 + row * 58, 90, 58);
    }
  }
  line(ctx, 0, 70, FIELD.width, 70, PALETTE.woodDark, 8);

  // Window with a lemon sky and gingham curtains.
  rounded(ctx, 872, 116, 262, 210, 6, PALETTE.woodDark);
  ctx.fillStyle = '#ffe6aa';
  ctx.fillRect(884, 128, 238, 186);
  ellipse(ctx, 1065, 180, 34, 34, 'rgba(255, 247, 207, 0.9)');
  ctx.fillStyle = PALETTE.hillFar;
  ctx.fillRect(884, 268, 238, 46);
  for (let i = 0; i < 7; i += 1) {
    ctx.fillStyle = i % 2 ? 'rgba(200, 66, 59, 0.32)' : 'rgba(255,255,255,0.25)';
    ctx.fillRect(884 + i * 34, 128, 34, 186);
  }
  line(ctx, 1003, 128, 1003, 314, PALETTE.woodDark, 8);
  line(ctx, 884, 222, 1122, 222, PALETTE.woodDark, 8);
  polygon(ctx, [[860, 108], [906, 108], [890, 318], [850, 318]], 'rgba(200, 66, 59, 0.75)');
  polygon(ctx, [[1094, 108], [1142, 108], [1154, 318], [1112, 318]], 'rgba(200, 66, 59, 0.75)');

  // The oven: round dials, glass door and a warm red glow that never quite goes out.
  rounded(ctx, 86, 340, 246, 252, 12, '#a9493c', PALETTE.ink, 5);
  rounded(ctx, 100, 354, 218, 52, 7, '#5a3029');
  for (let i = 0; i < 4; i += 1) ellipse(ctx, 128 + i * 54, 380, 15, 15, PALETTE.cream, PALETTE.ink, 3);
  for (let i = 0; i < 4; i += 1) line(ctx, 128 + i * 54, 380, 134 + i * 54, 372, PALETTE.ink, 2);
  const heat = ctx.createRadialGradient(210, 510, 8, 210, 510, 120);
  heat.addColorStop(0, 'rgba(255, 225, 122, 0.95)');
  heat.addColorStop(0.6, 'rgba(244, 134, 50, 0.55)');
  heat.addColorStop(1, 'rgba(217, 62, 48, 0.1)');
  ctx.fillStyle = heat;
  ctx.fillRect(90, 406, 238, 178);
  rounded(ctx, 116, 412, 186, 168, 8, 'rgba(63, 25, 20, 0.55)', PALETTE.cream, 5);
  ellipse(ctx, 209, 496, 78, 57, 'rgba(244, 134, 50, 0.42)');
  for (let i = 0; i < 3; i += 1) {
    const x = 172 + i * 38;
    const wobble = Math.sin(state.time * 5 + i * 2) * 6;
    polygon(ctx, [[x - 15, 558], [x - 10 + wobble, 510], [x + wobble, 532], [x + 12, 498], [x + 17, 558]],
      i === 1 ? PALETTE.flameGold : PALETTE.flameOrange);
  }
  rounded(ctx, 116, 572, 186, 14, 6, PALETTE.cream);
  for (let i = 0; i < 4; i += 1) {
    const x = 160 + i * 44 - state.time * 17 % 44;
    ellipse(ctx, x, 314 - ((state.time * 34 + i * 40) % 80), 13, 7, 'rgba(255,255,255,0.32)');
  }

  // Knife rack: a clear, unmistakable carving-knife silhouette above the running lane.
  line(ctx, 528, 148, 784, 148, PALETTE.woodDark, 12);
  for (let i = 0; i < 5; i += 1) {
    const x = 552 + i * 48;
    rounded(ctx, x - 7, 152, 14, 40, 4, PALETTE.woodDark);
    polygon(ctx, [[x - 13, 190], [x + 13, 190], [x + 3, 250 + (i % 2) * 18]], PALETTE.steel, PALETTE.steelDark, 2);
    line(ctx, x - 6, 196, x, 238, 'rgba(255,255,255,0.7)', 2);
  }

  // Counter, pumpkin pie and a mixing bowl.
  rounded(ctx, 920, 396, 360, 26, 6, PALETTE.woodLight, PALETTE.woodDark, 4);
  rounded(ctx, 936, 422, 328, 172, 4, '#e3c39a');
  for (let i = 0; i < 4; i += 1) {
    rounded(ctx, 948 + i * 80, 438, 66, 62, 4, '#f0d8b3', PALETTE.woodDark, 3);
    ellipse(ctx, 980 + i * 80, 470, 5, 5, PALETTE.woodDark);
  }
  ellipse(ctx, 1010, 386, 62, 18, PALETTE.strawDark, PALETTE.woodDark, 3);
  ellipse(ctx, 1010, 380, 58, 15, PALETTE.flameOrange);
  polygon(ctx, [[962, 378], [1058, 378], [1050, 356], [970, 356]], PALETTE.cream);
  ellipse(ctx, 1160, 382, 40, 14, PALETTE.steel, PALETTE.steelDark, 3);

  ctx.fillStyle = '#c99c78';
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  for (let row = 0; row < 4; row += 1) {
    for (let col = -1; col < 17; col += 1) {
      if ((row + col) % 2 === 0) continue;
      const x = col * 92 - ((state.distance + row * 23) % 92);
      ctx.fillStyle = '#e7c9a3';
      ctx.fillRect(x, FIELD.groundY + row * 30, 92, 30);
    }
  }
  line(ctx, 0, FIELD.groundY, FIELD.width, FIELD.groundY, PALETTE.woodDark, 6);
}

export function drawBackdrop(ctx, state) {
  if (state.stage === 0) drawFarmyard(ctx, state);
  else if (state.stage === 1) drawBarn(ctx, state);
  else drawKitchen(ctx, state);
}

/** One course object, at its screen x. Its world box and this art use the same dimensions. */
export function drawEntity(ctx, entity, x, time) {
  const y = FIELD.groundY;
  switch (entity.kind) {
    case KIND_FENCE: {
      ctx.fillStyle = PALETTE.shadow;
      ctx.fillRect(x - 3, y - 3, entity.width + 6, 9);
      for (let i = 0; i < 2; i += 1) {
        const px = x + 6 + i * 38;
        polygon(ctx, [[px, y], [px, y - 76], [px + 12, y - 82], [px + 22, y - 76], [px + 22, y]], PALETTE.woodLight, PALETTE.ink, 3);
      }
      rounded(ctx, x + 1, y - 62, entity.width - 2, 13, 3, PALETTE.wood, PALETTE.ink, 3);
      rounded(ctx, x + 1, y - 34, entity.width - 2, 13, 3, PALETTE.wood, PALETTE.ink, 3);
      ellipse(ctx, x + 14, y - 56, 3, 3, PALETTE.ink);
      ellipse(ctx, x + 45, y - 28, 3, 3, PALETTE.ink);
      break;
    }
    case KIND_HAY: {
      ellipse(ctx, x + entity.width / 2, y - 2, entity.width / 2, 10, PALETTE.shadow);
      rounded(ctx, x, y - 74, entity.width, 72, 20, PALETTE.straw, PALETTE.woodDark, 4);
      ctx.strokeStyle = PALETTE.strawDark;
      ctx.lineWidth = 3;
      for (let i = 1; i < 8; i += 1) {
        const sx = x + i * 15;
        line(ctx, sx, y - 68, sx + (i % 2 ? -6 : 5), y - 8, PALETTE.strawDark, 2);
      }
      line(ctx, x + 30, y - 73, x + 34, y - 3, PALETTE.wood, 7);
      line(ctx, x + 86, y - 73, x + 84, y - 3, PALETTE.wood, 7);
      for (let i = 0; i < 5; i += 1) {
        const sx = x + 12 + i * 25;
        line(ctx, sx, y - 72, sx + 5, y - 82 - (i % 2) * 8, PALETTE.strawDark, 2);
      }
      break;
    }
    case KIND_KNIFE: {
      const bob = Math.sin(time * 6 + entity.phase) * 7;
      const cy = y - 88 + bob;
      line(ctx, x + 16, cy - 34, x + 70, cy - 34, 'rgba(255,255,255,0.45)', 3);
      line(ctx, x + 26, cy - 48, x + 80, cy - 48, 'rgba(255,255,255,0.25)', 3);
      rounded(ctx, x + 34, cy - 22, 20, 24, 5, PALETTE.woodDark, PALETTE.ink, 3);
      polygon(ctx, [[x + 8, cy - 2], [x + 80, cy - 2], [x + 42, cy + 30]], PALETTE.steel, PALETTE.ink, 3);
      line(ctx, x + 26, cy + 2, x + 40, cy + 22, 'rgba(255,255,255,0.92)', 3);
      line(ctx, x + 52, cy + 2, x + 44, cy + 16, 'rgba(255,255,255,0.5)', 2);
      break;
    }
    case KIND_FLAME: {
      const glow = ctx.createRadialGradient(x + 56, y - 12, 4, x + 56, y - 12, 82);
      glow.addColorStop(0, 'rgba(255, 225, 122, 0.6)');
      glow.addColorStop(1, 'rgba(244, 134, 50, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 30, y - 100, entity.width + 60, 110);
      rounded(ctx, x, y - 12, entity.width, 16, 5, PALETTE.steelDark, PALETTE.ink, 3);
      for (let i = 0; i < 5; i += 1) {
        const fx = x + 12 + i * 21;
        const wob = Math.sin(time * 9 + entity.phase + i * 1.7) * 8;
        polygon(ctx, [[fx - 12, y - 9], [fx - 8 + wob, y - 32 - (i % 2) * 9], [fx + wob * 0.4, y - 24],
          [fx + 9, y - 46 - (i % 3) * 6], [fx + 13, y - 9]],
        i % 2 === 0 ? PALETTE.flameOrange : PALETTE.flameRed, PALETTE.flameGold, 1.5);
        polygon(ctx, [[fx - 5, y - 10], [fx + wob * 0.5, y - 28], [fx + 6, y - 10]], PALETTE.flameGold);
      }
      break;
    }
    case KIND_CORN: {
      const by = y - 96 + Math.sin(time * 4 + entity.phase) * 4;
      polygon(ctx, [[x + 8, by + 32], [x + 18, by + 54], [x + 26, by + 32]], PALETTE.grass);
      polygon(ctx, [[x + 32, by + 32], [x + 22, by + 54], [x + 14, by + 32]], PALETTE.grassDark);
      ellipse(ctx, x + 20, by + 20, 16, 23, PALETTE.corn, PALETTE.cornDark, 3);
      for (let row = 0; row < 4; row += 1) {
        for (let col = 0; col < 3; col += 1) {
          const off = row % 2 ? 0 : 5;
          ellipse(ctx, x + 9 + col * 10 + off, by + 5 + row * 10, 2, 2.5, 'rgba(255,255,255,0.45)');
        }
      }
      break;
    }
    default:
      break;
  }
}

/** The turkey: fanned tail, sneakers, headband and a face that is always slightly alarmed. */
export function drawTurkey(ctx, player, time, state) {
  if (player.invulnerable > 0 && Math.floor(player.invulnerable * 12) % 2 === 0) return;
  const cx = player.x + PLAYER.width / 2;
  const base = FIELD.groundY - player.air;
  const running = player.air === 0 && !player.ducking;
  const stride = Math.sin(player.runPhase);
  const duck = player.ducking;
  const hidden = player.hidden > 0;

  ellipse(ctx, cx, FIELD.groundY + 4, 52 - player.air * 0.1, 11, PALETTE.shadow);

  if (!hidden) {
    for (let i = 0; i < 5; i += 1) {
      const spread = (i - 2) * 0.28;
      const color = [PALETTE.tailRust, PALETTE.tailAmber, PALETTE.tailGold, PALETTE.tailAmber, PALETTE.tailRust][i];
      ellipse(ctx, cx - 10, base - (duck ? 44 : 62), 22, 42 - Math.abs(i - 2) * 4,
        color, PALETTE.ink, 2.5, spread);
    }
  }

  const bodyY = base - (duck ? 26 : 42);
  ellipse(ctx, cx, bodyY, duck ? 42 : 37, duck ? 25 : 38, PALETTE.turkey, PALETTE.ink, 3.5);
  ellipse(ctx, cx - 8, bodyY + 8, 22, 22, PALETTE.tailAmber);
  if (!hidden) {
    ellipse(ctx, cx + 16, bodyY - 2, 18, 22, PALETTE.turkeyDark, PALETTE.ink, 2, running ? stride * 0.25 : -0.4);
    line(ctx, cx + 6, bodyY - 8, cx + 28, bodyY + 2, PALETTE.turkeyDark, 2);
  }

  // Legs tuck up in the air, pedal on the ground, and squash while ducking under a knife.
  const legY = base - 4;
  for (let i = 0; i < 2; i += 1) {
    const swing = running ? stride * (i === 0 ? 1 : -1) * 11 : (player.air > 0 ? (i === 0 ? -12 : 8) : 3);
    const hipX = cx + (i === 0 ? -13 : 13);
    const footX = hipX + swing;
    line(ctx, hipX, base - (duck ? 22 : 32), footX, legY + (player.air > 0 ? -6 : 0), '#e59b46', 7);
    rounded(ctx, footX - 12, legY + (player.air > 0 ? -10 : 0), 25, 12, 5, PALETTE.sneaker, PALETTE.ink, 2.5);
    line(ctx, footX - 10, legY + 4 + (player.air > 0 ? -10 : 0), footX + 11, legY + 4 + (player.air > 0 ? -10 : 0), PALETTE.sneakerTrim, 3);
  }

  const headY = base - (duck ? 40 : 88) + (running ? Math.abs(stride) * 2 : 0);
  const headX = cx + (duck ? 26 : 22);
  if (hidden) {
    // Only the head and one worried eye peek over the hay.
    ellipse(ctx, headX, headY + 26, 19, 14, PALETTE.turkey, PALETTE.ink, 3);
  } else {
    ellipse(ctx, headX, headY, 21, 23, PALETTE.turkey, PALETTE.ink, 3);
    polygon(ctx, [[headX + 17, headY + 2], [headX + 39, headY + 7], [headX + 17, headY + 13]], PALETTE.beak, PALETTE.ink, 2.5);
    polygon(ctx, [[headX + 14, headY + 8], [headX + 24, headY + 24], [headX + 7, headY + 14]], PALETTE.wattle, PALETTE.ink, 2);
    ellipse(ctx, headX - 3, headY - 7, 7, 8, PALETTE.cream, PALETTE.ink, 2);
    ellipse(ctx, headX + 9, headY - 6, 6, 7, PALETTE.cream, PALETTE.ink, 2);
    const panic = state.farmer.gap < 180 ? 3 : 1.5;
    ellipse(ctx, headX - 1 + panic * 0.3, headY - 6, 2.5, 3.2, PALETTE.ink);
    ellipse(ctx, headX + 11 + panic * 0.3, headY - 5, 2.5, 3.2, PALETTE.ink);
    line(ctx, headX - 12, headY - 16, headX - 1, headY - 12, PALETTE.ink, 3);
    line(ctx, headX + 5, headY - 14, headX + 16, headY - 18, PALETTE.ink, 3);
    rounded(ctx, headX - 20, headY - 21, 42, 9, 4, PALETTE.headband, PALETTE.ink, 2);
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(headX + 4, headY - 21, 6, 9);
    if (state.farmer.gap < 220) {
      ellipse(ctx, headX - 16, headY - 2, 4, 7, '#bfe4ef', 'rgba(45,26,20,0.4)', 1, 0.5);
    }
  }
  if (running && !hidden) {
    for (let i = 0; i < 3; i += 1) {
      const lx = player.x - 18 - i * 19 - (time * 90 % 19);
      line(ctx, lx, bodyY + 8 + i * 9, lx + 11, bodyY + 8 + i * 9, 'rgba(255, 243, 217, 0.6)', 3);
    }
  }
}

/** The farmer: plaid shirt, denim overalls, straw hat, moustache and a swung net. */
export function drawFarmer(ctx, farmer, x, time, state) {
  const y = FIELD.groundY;
  const swing = Math.sin(farmer.netSwing);
  const angry = farmer.mode === 'corner' || farmer.mode === 'lunge';
  const stride = Math.sin(time * (angry ? 12 : 8));

  ellipse(ctx, x + 44, y + 4, 48, 10, PALETTE.shadow);
  line(ctx, x + 30, y - 44, x + 28 + stride * 12, y - 3, PALETTE.denimDark, 13);
  line(ctx, x + 60, y - 44, x + 62 - stride * 12, y - 3, PALETTE.denimDark, 13);
  rounded(ctx, x + 16 + stride * 12, y - 10, 28, 12, 4, PALETTE.woodDark);
  rounded(ctx, x + 50 - stride * 12, y - 10, 28, 12, 4, PALETTE.woodDark);

  rounded(ctx, x + 22, y - 116, 50, 78, 10, PALETTE.farmerShirt, PALETTE.ink, 3);
  for (let i = 0; i < 4; i += 1) {
    line(ctx, x + 26, y - 108 + i * 18, x + 68, y - 108 + i * 18, PALETTE.farmerCheck, 3);
    line(ctx, x + 34 + i * 9, y - 114, x + 34 + i * 9, y - 42, 'rgba(240,216,179,0.75)', 2);
  }
  rounded(ctx, x + 26, y - 90, 42, 54, 8, PALETTE.denim, PALETTE.ink, 3);
  line(ctx, x + 32, y - 88, x + 38, y - 112, PALETTE.denim, 8);
  line(ctx, x + 62, y - 88, x + 56, y - 112, PALETTE.denim, 8);
  ellipse(ctx, x + 38, y - 89, 3, 3, PALETTE.straw);
  ellipse(ctx, x + 56, y - 89, 3, 3, PALETTE.straw);

  // Net arm: the hoop leads the charge and visibly swings during a lunge.
  const armX = x + 72;
  const armY = y - 104;
  const hoopX = armX + 46 + swing * 16;
  const hoopY = armY - 48 - swing * 22;
  line(ctx, x + 64, y - 102, armX + 12, armY - 12, PALETTE.farmerShirt, 13);
  ellipse(ctx, armX + 13, armY - 11, 7, 7, PALETTE.skin, PALETTE.ink, 2);
  line(ctx, armX + 13, armY - 11, hoopX, hoopY + 6, PALETTE.woodDark, 6);
  ctx.save();
  ctx.translate(hoopX, hoopY);
  ctx.rotate(swing * 0.28);
  ellipse(ctx, 0, 0, 40, 30, 'rgba(255, 243, 217, 0.18)', PALETTE.steelDark, 4);
  ctx.strokeStyle = 'rgba(255, 243, 217, 0.55)';
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i += 1) {
    line(ctx, i * 13, -27, i * 13, 27, 'rgba(255, 243, 217, 0.5)', 1.5);
    line(ctx, -37, i * 10, 37, i * 10, 'rgba(255, 243, 217, 0.5)', 1.5);
  }
  ctx.restore();

  const headY = y - 142;
  ellipse(ctx, x + 47, headY, 25, 26, angry ? '#e89a72' : PALETTE.skin, PALETTE.ink, 3);
  ellipse(ctx, x + 29, headY + 9, 6, 9, angry ? '#e89a72' : PALETTE.skin, PALETTE.ink, 2);
  ellipse(ctx, x + 42, headY - 5, 4, 4, PALETTE.ink);
  ellipse(ctx, x + 55, headY - 5, 4, 4, PALETTE.ink);
  line(ctx, x + 35, headY - 15, x + 47, headY - 10, PALETTE.woodDark, 4);
  line(ctx, x + 58, headY - 11, x + 68, headY - 16, PALETTE.woodDark, 4);
  ellipse(ctx, x + 49, headY + 9, 14, 6, '#7b4529');
  polygon(ctx, [[x + 36, headY + 6], [x + 27, headY + 12], [x + 38, headY + 13]], '#7b4529');
  polygon(ctx, [[x + 62, headY + 6], [x + 71, headY + 12], [x + 60, headY + 13]], '#7b4529');
  ellipse(ctx, x + 47, headY - 22, 45, 12, PALETTE.hat, PALETTE.ink, 3);
  rounded(ctx, x + 26, headY - 47, 42, 27, 8, PALETTE.hat, PALETTE.ink, 3);
  line(ctx, x + 26, headY - 30, x + 68, headY - 30, PALETTE.hatBand, 5);

  if (angry) {
    ellipse(ctx, x + 84, headY - 34, 8, 8, PALETTE.red, PALETTE.ink, 2);
    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = PALETTE.red;
    ctx.fillText('!', x + 80, headY - 26);
  }
  if (farmer.mode === 'search') {
    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText('?', x + 78, headY - 24);
  }
}

/** A comic speech bubble with a tail; used for alerts and the ending panels. */
export function drawBubble(ctx, x, y, text, color = '#fff3d9', size = 22) {
  ctx.font = `bold ${size}px "Trebuchet MS", sans-serif`;
  const width = ctx.measureText(text).width + 28;
  const height = size + 20;
  rounded(ctx, x - width / 2, y - height, width, height, height / 2, color, PALETTE.ink, 3);
  polygon(ctx, [[x - 8, y - 4], [x + 8, y - 4], [x, y + 12]], color, PALETTE.ink, 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(text, x, y - height / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

export function drawFloaters(ctx, state) {
  for (let i = 0; i < state.floaters.length; i += 1) {
    const floater = state.floaters[i];
    if (!floater.active) continue;
    ctx.globalAlpha = Math.max(0, 1 - floater.age / 1.15);
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = PALETTE.ink;
    ctx.strokeText(floater.text, floater.x, floater.y);
    ctx.fillStyle = floater.color;
    ctx.fillText(floater.text, floater.x, floater.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/** A mouse-ready button with a soft drop shadow and a highlight while hovered. */
export function drawButton(ctx, rect, label, hovered, accent = PALETTE.straw) {
  rounded(ctx, rect.x + 4, rect.y + 6, rect.width, rect.height, 14, 'rgba(45,26,20,0.45)');
  rounded(ctx, rect.x, rect.y, rect.width, rect.height, 14, hovered ? '#fff3d9' : accent, PALETTE.ink, 4);
  ctx.font = 'bold 27px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(label, rect.x + rect.width / 2, rect.y + rect.height / 2 + 1);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
}

/** Deterministic paper confetti for the escape screen. */
export function drawConfetti(ctx, time) {
  const colors = [PALETTE.straw, PALETTE.wattle, PALETTE.green, PALETTE.cream, PALETTE.tailAmber];
  for (let i = 0; i < 46; i += 1) {
    const x = ((wave(i, 11) * 1280 + time * (14 + wave(i, 2) * 26)) % 1320) - 20;
    const y = ((wave(i, 17) * 720 + time * (36 + wave(i, 4) * 46)) % 760) - 20;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 2 + i);
    ctx.fillStyle = colors[i % colors.length];
    if (i % 3 === 0) ctx.fillRect(-6, -4, 12, 8);
    else ellipse(ctx, 0, 0, 6, 4, colors[i % colors.length]);
    ctx.restore();
  }
}
