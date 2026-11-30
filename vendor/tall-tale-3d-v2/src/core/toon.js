// Tall Tale 3D v2 Toon Characters: 680x1024 spacious canvas (zero prop/paper clipping),
// fitted striped cap (no gap/clip), contour Coke bottle hand prop, chibi proportions, 3/4 turn & living motion.
import * as THREE from 'three';

export const INK = '#1A182B';
const LW = 10;
const R2D = Math.PI / 180;
const CW = 680, CH = 1024, CX = 340;

export function shadeOf(hex, k = 0.78) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + ((1 << 24) + (f(r) << 16) + (f(gg) << 8) + f(b)).toString(16).slice(1);
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));

export function alive(base = {}, t = 0, { talking = false, energy = 1.0, seed = 0 } = {}) {
  const s = seed * 2.37;
  const blinkPhase = (t + seed * 1.13) % 3.15;
  const blink = blinkPhase < 0.11 ? Math.sin((blinkPhase / 0.11) * Math.PI) : 0;
  const breath = Math.sin(t * 3.1 + s);
  const talk = talking
    ? clamp01(0.22 + 0.78 * Math.abs(Math.sin(t * 13.5 + s)) * (0.55 + 0.45 * Math.cos(t * 5.8)))
    : (base.talk ?? 0);
  return {
    ...base,
    blink: base.blink ?? blink,
    talk,
    bob: (base.bob ?? 0) + breath * 5.5 * energy,
    squash: (base.squash ?? 0) + breath * 0.022 * energy,
    headTilt: (base.headTilt ?? 0) + Math.sin(t * 1.7 + s) * 2.5 * energy,
  };
}

export function drawToon(g, look = {}, st = {}) {
  const L = {
    body: '#2C8A7E',
    head: '#F4F4F7',
    hat: 'none',
    hair: 'none',
    hairCol: '#5B3A26',
    neck: 'none',
    pattern: 'suspenders',
    extra: [],
    chain: false,
    ...look,
  };
  const S = {
    mood: 'neutral',
    look: [0, 0],
    turn: 0,
    headTilt: 0,
    blink: 0,
    talk: 0,
    armL: [14, 14],
    armR: [14, 14],
    legs: 'stand',
    phase: 0,
    lean: 0,
    bob: 0,
    squash: 0,
    ...st,
  };

  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (S.flip) {
    g.translate(CW, 0);
    g.scale(-1, 1);
  }
  g.translate(CX, 984);
  g.rotate((S.lean || 0) * R2D);
  g.translate(-CX, -984);

  const sit = S.legs === 'sit';
  const kneel = S.legs === 'kneel';
  const jump = S.legs === 'jump';
  const cross = S.legs === 'cross';
  const by = (sit ? 185 : 0) + (kneel ? 175 : 0) + (L.kid ? 175 : 0) + (S.bob || 0) + (jump ? -55 : 0);
  const bx = CX + (S.turn || 0) * 6;
  const top = 365 + by, bot = 626 + by * 0.98, bw = 96;
  const hipY = bot - 26;
  const footY = 984;

  // ---- legs ----
  g.strokeStyle = INK;
  g.lineWidth = 14;
  const leg = (sx, side) => {
    let kx, ky, fx, fy;
    if (sit) {
      kx = sx + side * 34; ky = hipY + 48; fx = sx + side * 38; fy = footY;
      g.beginPath(); g.moveTo(sx, hipY); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.ellipse(fx + side * 12, fy - 4, 21, 10, 0, 0, Math.PI * 2); g.fill();
      return;
    }
    if (kneel) {
      if (side < 0) {
        kx = sx - 58; ky = hipY + 128; fx = sx - 96; fy = footY - 12;
      } else {
        kx = sx + 68; ky = hipY + 26; fx = sx + 56; fy = footY;
      }
      g.beginPath(); g.moveTo(sx, hipY); g.quadraticCurveTo(kx, ky, fx, fy); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.ellipse(fx + side * 10, fy - 4, 20, 10, 0, 0, Math.PI * 2); g.fill();
      return;
    }
    if (cross) {
      if (side < 0) {
        kx = sx - 12; ky = hipY + 185; fx = sx + 14; fy = footY;
      } else {
        kx = sx + 22; ky = hipY + 170; fx = sx - 18; fy = footY - 4;
      }
      g.beginPath(); g.moveTo(sx, hipY); g.quadraticCurveTo(kx, ky, fx, fy); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.ellipse(fx + side * 8, fy - 4, 19, 9, 0, 0, Math.PI * 2); g.fill();
      return;
    }
    if (S.legs === 'walk' || S.legs === 'run') {
      const amp = S.legs === 'run' ? 1.05 : 0.6;
      const a = Math.sin(S.phase + (side > 0 ? Math.PI : 0)) * amp;
      const lift = Math.max(0, -Math.cos(S.phase + (side > 0 ? Math.PI : 0))) * (S.legs === 'run' ? 75 : 38);
      kx = sx + a * 26 + side * 8; ky = hipY + 190 - lift * 0.6;
      fx = sx + a * 42 + side * 10; fy = footY - lift;
    } else if (jump) {
      kx = sx + side * 44; ky = hipY + 150; fx = sx + side * 20; fy = footY - 62;
    } else {
      const shift = (S.turn || 0) * 14;
      kx = sx + side * 12 + shift; ky = hipY + 175;
      fx = sx + side * 15 + shift * 0.8; fy = footY;
    }
    g.beginPath(); g.moveTo(sx, hipY); g.quadraticCurveTo(kx, ky, fx, fy); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.ellipse(fx + side * 11, fy - 4, 21, 10, 0, 0, Math.PI * 2); g.fill();
  };
  leg(bx - 42, -1);
  leg(bx + 42, 1);

  // ---- body ----
  const body = new Path2D();
  body.moveTo(bx - 62, top + 12);
  body.bezierCurveTo(bx - 88, top + 46, bx - bw - 8, bot - 115, bx - bw, bot - 48);
  body.bezierCurveTo(bx - bw + 6, bot + 10, bx + bw - 6, bot + 10, bx + bw, bot - 48);
  body.bezierCurveTo(bx + bw + 8, bot - 115, bx + 88, top + 46, bx + 62, top + 12);
  body.bezierCurveTo(bx + 32, top - 8, bx - 32, top - 8, bx - 62, top + 12);
  body.closePath();
  g.fillStyle = L.body;
  g.fill(body);

  g.save();
  g.clip(body);
  drawPattern(g, L, bx, top, bot);
  g.fillStyle = L.shade || shadeOf(L.body, 0.78);
  g.globalAlpha = 0.85;
  g.beginPath();
  g.ellipse(bx + bw + 34, (top + bot) / 2 + 18, 72, 240, 0, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 0.24;
  g.fillStyle = '#FFFFFF';
  g.beginPath();
  g.ellipse(bx - 52, top + 84, 18, 56, 0.2, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
  g.restore();

  g.strokeStyle = INK;
  g.lineWidth = LW;
  g.stroke(body);
  drawNeckwear(g, L, bx, top);

  // ---- arms ----
  const hands = {};
  const arm = (side, [a, e], hold) => {
    const sx = bx + side * 70, sy = top + 46;
    const u = 112, lo = 108;
    const a1 = a * R2D, a2 = (a + e) * R2D;
    const ex = sx + side * Math.sin(a1) * u, ey = sy + Math.cos(a1) * u;
    const hx = ex + side * Math.sin(a2) * lo, hy = ey + Math.cos(a2) * lo;
    g.strokeStyle = INK;
    g.lineWidth = 13.5;
    g.beginPath();
    g.moveTo(sx, sy);
    g.quadraticCurveTo(ex, ey, hx, hy);
    g.stroke();
    if (hold) {
      g.save();
      hold(g, hx, hy, side * (a + e) * R2D, side);
      g.restore();
    }
    g.fillStyle = INK;
    g.beginPath();
    g.ellipse(hx, hy, 14, 16, 0, 0, Math.PI * 2);
    g.fill();
    hands[side < 0 ? 'L' : 'R'] = [hx, hy];
  };
  arm(-1, S.armL, S.holdL);
  arm(1, S.armR, S.holdR);

  // ---- head ----
  const hx = CX + (S.turn || 0) * 8;
  const hy = 196 + by * 0.99;
  const r = 152;
  const sq = 1 + (S.squash || 0);

  g.save();
  g.translate(hx, hy + r * 0.65);
  g.rotate((S.headTilt || 0) * R2D);
  g.scale(1 - (S.squash || 0) * 0.28, sq);
  g.translate(-hx, -(hy + r * 0.65));

  if (L.hat === 'bun') {
    g.fillStyle = L.hatCol || '#6B4A3A';
    g.beginPath(); g.arc(hx + 14, hy - r - 6, 48, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK; g.lineWidth = LW; g.stroke();
  }

  const head = new Path2D();
  head.ellipse(hx, hy, r, r * 0.96, 0, 0, Math.PI * 2);
  g.fillStyle = L.head;
  g.fill(head);
  g.save();
  g.clip(head);
  g.fillStyle = shadeOf(L.head, 0.89);
  g.beginPath();
  g.arc(hx + 56, hy + 46, r, 0, Math.PI * 2);
  g.rect(hx - 420, hy - 420, 840, 840);
  g.fill('evenodd');
  drawHair(g, L, hx, hy, r);
  g.restore();

  g.strokeStyle = INK;
  g.lineWidth = LW + 1;
  g.stroke(head);

  const faceShift = (S.turn || 0) * 28;
  drawFace(g, L, S, hx + faceShift, hy);
  drawHat(g, L, hx, hy, r, S.turn || 0);
  g.restore();
  g.restore();
  return hands;
}

function drawHair(g, L, hx, hy, r) {
  if (!L.hair || L.hair === 'none') return;
  g.fillStyle = L.hairCol || '#5B3A26';
  g.strokeStyle = INK;
  g.lineWidth = 6;
  if (L.hair === 'swoop') {
    g.beginPath();
    g.moveTo(hx - r - 8, hy - 12);
    g.quadraticCurveTo(hx - r * 0.6, hy - r - 20, hx + r * 0.35, hy - r + 24);
    g.quadraticCurveTo(hx - 20, hy - 72, hx - r * 0.72, hy - 22);
    g.quadraticCurveTo(hx - r + 10, hy + 18, hx - r - 10, hy + 6);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (L.hair === 'graySides') {
    [-1, 1].forEach((s) => {
      g.fillStyle = L.hairCol || '#757582';
      g.beginPath();
      g.ellipse(hx + s * (r - 8), hy - 20, 26, 48, s * 0.2, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    });
  } else if (L.hair === 'parted') {
    g.beginPath();
    g.arc(hx, hy - r * 0.32, r * 0.98, Math.PI * 1.05, Math.PI * 1.95);
    g.quadraticCurveTo(hx + 20, hy - 96, hx - r + 8, hy - 34);
    g.closePath();
    g.fill();
    g.stroke();
  }
}

function drawPattern(g, L, bx, top, bot) {
  const pc = L.patCol || shadeOf(L.body, 0.72);
  if (L.pattern === 'suspenders') {
    g.fillStyle = pc;
    g.fillRect(bx - 120, bot - 92, 240, 110);
    g.fillStyle = L.strapCol || '#433831';
    g.fillRect(bx - 56, top - 10, 18, bot - top - 64);
    g.fillRect(bx + 38, top - 10, 18, bot - top - 64);
    g.fillStyle = '#F2C24B';
    [[-47, bot - 88], [47, bot - 88]].forEach(([dx, dy]) => {
      g.beginPath(); g.roundRect(bx + dx - 11, dy - 10, 22, 20, 4); g.fill();
      g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    });
    g.strokeStyle = shadeOf(L.body, 0.65); g.lineWidth = 3.5;
    g.strokeRect(bx + 26, top + 115, 42, 46);
  } else if (L.pattern === 'vest') {
    g.fillStyle = pc;
    g.beginPath();
    g.moveTo(bx - 140, top - 10); g.lineTo(bx - 10, top + 115); g.lineTo(bx - 10, bot + 20); g.lineTo(bx - 140, bot + 20);
    g.fill();
    g.beginPath();
    g.moveTo(bx + 140, top - 10); g.lineTo(bx + 10, top + 115); g.lineTo(bx + 10, bot + 20); g.lineTo(bx + 140, bot + 20);
    g.fill();
    g.fillStyle = '#F5C542';
    [140, 184, 228].forEach((dy) => { g.beginPath(); g.arc(bx + 26, top + dy, 6.5, 0, 7); g.fill(); });
    if (L.chain) {
      g.strokeStyle = '#F5C542'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(bx + 18, top + 184); g.quadraticCurveTo(bx - 24, top + 236, bx - 64, top + 195); g.stroke();
    }
  } else if (L.pattern === 'suit') {
    g.fillStyle = '#FFFFFF';
    g.beginPath(); g.moveTo(bx - 30, top); g.lineTo(bx, top + 125); g.lineTo(bx + 30, top); g.closePath(); g.fill();
    g.fillStyle = pc;
    g.fillRect(bx - 120, bot - 85, 240, 100);
    g.fillStyle = '#D8343F';
    g.fillRect(bx + 34, top + 92, 24, 14);
  } else if (L.pattern === 'check') {
    g.strokeStyle = pc; g.globalAlpha = 0.52; g.lineWidth = 6;
    for (let x = bx - 120; x < bx + 120; x += 34) { g.beginPath(); g.moveTo(x, top - 20); g.lineTo(x, bot + 20); g.stroke(); }
    for (let y = top; y < bot + 20; y += 34) { g.beginPath(); g.moveTo(bx - 130, y); g.lineTo(bx + 130, y); g.stroke(); }
    g.globalAlpha = 1;
  } else if (L.pattern === 'stripes') {
    g.fillStyle = pc;
    for (let x = bx - 130; x < bx + 130; x += 34) g.fillRect(x, top - 20, 14, bot - top + 40);
  } else if (L.pattern === 'apron') {
    g.fillStyle = L.patCol || '#F4EFE4';
    g.beginPath(); g.roundRect(bx - 72, top + 88, 144, bot - top, 18); g.fill();
  }
}

function drawNeckwear(g, L, bx, top) {
  const c = L.neckCol || '#D8343F';
  g.strokeStyle = INK;
  g.lineWidth = 6;
  if (L.neck === 'bandana') {
    g.fillStyle = c;
    g.beginPath(); g.moveTo(bx - 64, top + 8); g.quadraticCurveTo(bx, top + 36, bx + 64, top + 8);
    g.lineTo(bx + 18, top + 76); g.lineTo(bx, top + 58); g.lineTo(bx - 16, top + 72); g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF';
    [[-22, 24], [18, 26], [0, 42]].forEach(([dx, dy]) => { g.beginPath(); g.arc(bx + dx, top + dy, 4, 0, 7); g.fill(); });
  } else if (L.neck === 'bowtie') {
    const y = top + 24, bt = new Path2D();
    bt.moveTo(bx, y); bt.bezierCurveTo(bx - 30, y - 28, bx - 60, y - 24, bx - 58, y);
    bt.bezierCurveTo(bx - 60, y + 24, bx - 30, y + 28, bx, y);
    bt.bezierCurveTo(bx + 30, y - 28, bx + 60, y - 24, bx + 58, y);
    bt.bezierCurveTo(bx + 60, y + 24, bx + 30, y + 28, bx, y);
    g.fillStyle = c; g.fill(bt); g.stroke(bt);
    g.fillStyle = shadeOf(c, 0.78); g.beginPath(); g.roundRect(bx - 12, y - 12, 24, 24, 6); g.fill(); g.stroke();
  } else if (L.neck === 'tie') {
    g.fillStyle = c;
    g.beginPath(); g.moveTo(bx - 14, top + 10); g.lineTo(bx + 14, top + 10); g.lineTo(bx + 20, top + 132);
    g.lineTo(bx, top + 162); g.lineTo(bx - 20, top + 132); g.closePath(); g.fill(); g.stroke();
  }
}

function eye(g, x, y, S, side, L) {
  const [lx, ly] = S.look;
  const m = S.mood;
  const bl = S.blink || 0;
  g.fillStyle = INK;
  g.strokeStyle = INK;
  if (m === 'happy' || m === 'laugh' || m === 'bliss') {
    g.lineWidth = 10;
    g.beginPath(); g.arc(x, y + 10, 21, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    return;
  }
  if (m === 'shock') {
    g.fillStyle = '#FFFFFF'; g.lineWidth = 6.5;
    g.beginPath(); g.ellipse(x, y, 27, 32, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(x + lx * 8, y + ly * 8, 7.5, 0, 7); g.fill();
    return;
  }
  if (bl > 0.6) {
    g.lineWidth = 8.5;
    g.beginPath(); g.moveTo(x - 16, y + 4); g.quadraticCurveTo(x, y + 11, x + 16, y + 4); g.stroke();
    return;
  }
  const px = x + lx * 9, py = y + ly * 8;
  g.beginPath(); g.ellipse(px, py, 13.5, 17.5 * (1 - bl * 0.6), 0, 0, 7); g.fill();
  if (m === 'smug' || m === 'tired' || m === 'sly' || m === 'proud') {
    g.fillStyle = L.head;
    g.fillRect(x - 25, y - 28, 50, 26 + (m === 'tired' ? 6 : 0));
    g.lineWidth = 7.5;
    g.beginPath(); g.moveTo(x - 21, y - 2 + (m === 'tired' ? 6 : 0)); g.lineTo(x + 21, y - 2 + (m === 'tired' ? 6 : 0)); g.stroke();
  }
  if (m === 'sad' || m === 'worried') {
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(px - 3, py - 5, 4, 0, 7); g.fill();
  }
}

function drawFace(g, L, S, hx, hy) {
  const m = S.mood, ex = 48, ey = hy + 6;
  const brow = {
    neutral: [4, 0], smug: [-8, 10], happy: [8, 0], bliss: [10, 0], laugh: [11, 0],
    shock: [25, 0], worried: [10, -16], angry: [-11, 22], sad: [8, -18], sly: [-6, 12], proud: [7, 4], tired: [-2, 0],
  }[m] || [4, 0];
  g.strokeStyle = INK;
  g.lineWidth = 12.5;
  [-1, 1].forEach((s) => {
    let lift = brow[0], tilt = brow[1] * s;
    if ((m === 'smug' || m === 'sly') && s > 0) { lift = 17; tilt = -5; }
    const y = ey - 45 - lift;
    g.beginPath();
    g.moveTo(hx + s * (ex - 26), y + tilt * 0.5);
    g.quadraticCurveTo(hx + s * ex, y - 8, hx + s * (ex + 26), y - tilt * 0.5);
    g.stroke();
  });

  eye(g, hx - ex, ey, S, -1, L);
  eye(g, hx + ex, ey, S, 1, L);

  if (L.extra.includes('glasses')) {
    g.strokeStyle = INK; g.lineWidth = 5;
    [-1, 1].forEach((s) => { g.beginPath(); g.arc(hx + s * ex, ey, 31, 0, 7); g.stroke(); });
    g.beginPath(); g.moveTo(hx - 17, ey - 4); g.lineTo(hx + 17, ey - 4); g.stroke();
  }
  if (L.extra.includes('monocle')) {
    g.strokeStyle = '#D1A132'; g.lineWidth = 5.5;
    g.beginPath(); g.arc(hx + ex, ey, 31, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(hx + ex + 24, ey + 24); g.quadraticCurveTo(hx + ex + 42, ey + 90, hx + ex + 12, ey + 142); g.stroke();
  }
  if (L.extra.includes('blush') || m === 'laugh' || m === 'proud') {
    g.fillStyle = 'rgba(240,120,130,0.34)';
    [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(hx + s * 80, ey + 42, 23, 12, 0, 0, 7); g.fill(); });
  }

  const my = ey + 64, t = S.talk || 0;
  g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 8.5;
  const openMouth = (w, h) => {
    g.beginPath(); g.ellipse(hx, my + h * 0.25, w, Math.max(4, h), 0, 0, 7);
    g.fillStyle = '#381726'; g.fill(); g.stroke();
    if (h > 11) {
      g.save(); g.clip();
      g.fillStyle = '#E5697A'; g.beginPath(); g.ellipse(hx, my + h * 1.05, w * 0.72, h * 0.58, 0, 0, 7); g.fill();
      g.fillStyle = '#FFFFFF'; g.fillRect(hx - w, my - h * 0.8, w * 2, h * 0.42);
      g.restore(); g.stroke();
    }
  };
  if (m === 'shock') openMouth(18, 22 + t * 6);
  else if (m === 'laugh') openMouth(34, 30);
  else if (t > 0.06) openMouth(16 + t * 10, 6 + t * 18);
  else if (m === 'happy' || m === 'proud' || m === 'bliss') {
    g.beginPath(); g.moveTo(hx - 28, my); g.quadraticCurveTo(hx, my + 26, hx + 28, my); g.stroke();
  } else if (m === 'smug' || m === 'sly') {
    g.beginPath(); g.moveTo(hx - 22, my + 6); g.quadraticCurveTo(hx + 6, my + 18, hx + 26, my - 5); g.stroke();
  } else if (m === 'worried') {
    g.beginPath(); g.moveTo(hx - 26, my + 8); g.bezierCurveTo(hx - 12, my - 5, hx + 10, my + 14, hx + 26, my + 2); g.stroke();
  } else if (m === 'angry') {
    g.fillStyle = '#FFFFFF';
    g.beginPath(); g.roundRect(hx - 28, my - 4, 56, 20, 8); g.fill(); g.stroke();
    g.lineWidth = 4; for (let dx = -14; dx <= 14; dx += 14) { g.beginPath(); g.moveTo(hx + dx, my - 4); g.lineTo(hx + dx, my + 16); g.stroke(); }
  } else if (m === 'sad') {
    g.beginPath(); g.moveTo(hx - 24, my + 12); g.quadraticCurveTo(hx, my - 5, hx + 24, my + 12); g.stroke();
  } else {
    g.beginPath(); g.moveTo(hx - 20, my + 2); g.quadraticCurveTo(hx, my + 14, hx + 20, my + 2); g.stroke();
  }

  if (L.extra.includes('mustache')) {
    g.fillStyle = L.mustacheCol || '#3A2A22'; g.strokeStyle = INK; g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(hx, my - 18); g.bezierCurveTo(hx - 20, my - 34, hx - 62, my - 22, hx - 66, my - 2);
    g.bezierCurveTo(hx - 44, my - 8, hx - 20, my - 4, hx, my - 10);
    g.bezierCurveTo(hx + 20, my - 4, hx + 44, my - 8, hx + 66, my - 2);
    g.bezierCurveTo(hx + 62, my - 22, hx + 20, my - 34, hx, my - 18);
    g.fill(); g.stroke();
  }
  if (S.sweat || m === 'worried') {
    const k = S.sweat ?? 1;
    g.globalAlpha = Math.min(1, k);
    g.fillStyle = '#8FD3F4'; g.strokeStyle = INK; g.lineWidth = 4.5;
    const sx = hx + 112, sy = hy - 72;
    g.beginPath(); g.moveTo(sx, sy - 26); g.quadraticCurveTo(sx + 18, sy, sx, sy + 12); g.quadraticCurveTo(sx - 18, sy, sx, sy - 26);
    g.fill(); g.stroke(); g.globalAlpha = 1;
  }
}

function drawHat(g, L, hx, hy, r, turn) {
  const c = L.hatCol || '#304D78', top = hy - r * 0.94;
  g.strokeStyle = INK; g.lineWidth = LW; g.fillStyle = c;
  const band = (y, w, col) => {
    g.fillStyle = col; g.fillRect(hx - w, y - 12, w * 2, 24); g.strokeRect(hx - w, y - 12, w * 2, 24);
  };
  if (L.hat === 'cap' || L.hat === 'stripedCap') {
    // Fitted snug dome sitting cleanly across the browline (no gap/displaced edge)
    const crown = new Path2D();
    crown.moveTo(hx - r * 0.94, top + 46);
    crown.bezierCurveTo(hx - r * 0.92, top - 34, hx + r * 0.92, top - 34, hx + r * 0.94, top + 46);
    crown.quadraticCurveTo(hx, top + 28, hx - r * 0.94, top + 46);
    crown.closePath();
    g.fillStyle = c;
    g.fill(crown);
    if (L.hat === 'stripedCap') {
      g.save(); g.clip(crown);
      g.fillStyle = '#F7F4EC';
      for (let i = -5; i <= 5; i++) {
        g.beginPath();
        g.moveTo(hx + i * 26 - 6, top + 60);
        g.quadraticCurveTo(hx + i * 22, top + 5, hx + i * 16, top - 42);
        g.lineTo(hx + i * 16 + 11, top - 42);
        g.quadraticCurveTo(hx + i * 22 + 12, top + 5, hx + i * 26 + 7, top + 60);
        g.closePath();
        g.fill();
      }
      g.restore();
    }
    g.strokeStyle = INK; g.lineWidth = LW; g.stroke(crown);
    // Clean curved front peak anchored across the browline in direction of face turn
    const dir = turn >= 0 ? 1 : -1;
    const vx = hx + dir * 24;
    g.fillStyle = shadeOf(c, 0.72);
    g.beginPath();
    g.moveTo(hx - r * 0.94, top + 44);
    g.quadraticCurveTo(vx, top + 18, hx + r * 0.94, top + 44);
    g.quadraticCurveTo(vx + dir * 28, top + 72, hx - r * 0.75 + dir * 18, top + 56);
    g.closePath();
    g.fill(); g.stroke();
  } else if (L.hat === 'bowler') {
    g.beginPath(); g.ellipse(hx, top + 28, r * 1.06, 22, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(hx, top + 16, r * 0.68, 82, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    band(top + 6, r * 0.66, L.band || shadeOf(c, 0.6));
  } else if (L.hat === 'tophat') {
    g.beginPath(); g.ellipse(hx, top + 24, r * 1.04, 20, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(hx - r * 0.62, top - 142, r * 1.24, 166, 8); g.fill(); g.stroke();
    band(top - 4, r * 0.62, L.band || '#D9A738');
  } else if (L.hat === 'boater') {
    g.beginPath(); g.ellipse(hx, top + 30, r * 1.28, 24, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(hx - r * 0.66, top - 46, r * 1.32, 76, [14, 14, 4, 4]); g.fill(); g.stroke();
    band(top + 8, r * 0.66, L.band || '#B5372E');
  } else if (L.hat === 'fedora') {
    g.beginPath(); g.ellipse(hx, top + 30, r * 1.18, 22, -0.04, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(hx - r * 0.68, top - 52, r * 1.36, 82, [28, 28, 6, 6]); g.fill(); g.stroke();
    band(top + 10, r * 0.68, L.band || '#1F1C33');
  }
}

export const PROPS = {
  cane: (g, x, y) => {
    g.save(); g.translate(x, y);
    g.strokeStyle = INK; g.lineWidth = 10;
    g.beginPath(); g.moveTo(0, -12); g.lineTo(-44, 310); g.stroke();
    g.strokeStyle = '#9A6332'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, -12); g.lineTo(-44, 310); g.stroke();
    g.fillStyle = '#F5C542'; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.arc(0, -16, 17, 0, 7); g.fill(); g.stroke();
    g.restore();
  },
  cokeBottle: (g, x, y) => {
    // Classic contoured glass Coke bottle silhouette with waist pinch + red script label + crown cap
    g.save(); g.translate(x + 4, y - 42); g.rotate(-0.16);
    const p = new Path2D();
    p.moveTo(-10, -68); p.lineTo(10, -68);
    p.bezierCurveTo(11, -46, 20, -28, 24, -10);
    p.bezierCurveTo(26, 4, 18, 18, 19, 32);
    p.bezierCurveTo(20, 46, 22, 54, 18, 60);
    p.lineTo(-18, 60);
    p.bezierCurveTo(-22, 54, -20, 46, -19, 32);
    p.bezierCurveTo(-18, 18, -26, 4, -24, -10);
    p.bezierCurveTo(-20, -28, -11, -46, -10, -68);
    p.closePath();
    g.fillStyle = '#266C52'; g.fill(p);
    g.save(); g.clip(p);
    // Dark cola interior & glass specular streak
    g.fillStyle = '#2B1610'; g.fillRect(-30, -24, 60, 88);
    g.fillStyle = '#D62030'; g.fillRect(-26, -14, 52, 26);
    g.fillStyle = '#FFFFFF'; g.font = 'italic 700 12px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Coca-Cola', 0, -1);
    g.fillStyle = 'rgba(255,255,255,0.34)'; g.fillRect(-13, -64, 5, 118);
    g.restore();
    g.strokeStyle = INK; g.lineWidth = 5.5; g.stroke(p);
    // Crown bottlecap
    g.fillStyle = '#E5B83B'; g.fillRect(-12, -76, 24, 9); g.strokeRect(-12, -76, 24, 9);
    g.restore();
  },
  coin5c: (g, x, y) => {
    g.save(); g.translate(x, y - 30);
    g.fillStyle = '#E5E8EE'; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.arc(0, 0, 42, 0, 7); g.fill(); g.stroke();
    g.fillStyle = INK; g.font = '900 38px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('5¢', 0, 2);
    g.restore();
  },
  contract: (title = '$1 DEAL') => (g, x, y) => {
    // Centered neatly above hand inside 680px canvas so it NEVER clips at border
    g.save(); g.translate(x - 10, y - 62); g.rotate(-0.14);
    g.fillStyle = '#FBF6E8'; g.strokeStyle = INK; g.lineWidth = 5.5;
    g.beginPath(); g.roundRect(-62, -78, 124, 156, 6); g.fill(); g.stroke();
    g.fillStyle = '#B52834'; g.font = '900 28px Inter'; g.textAlign = 'center';
    g.fillText(title, 0, -40);
    g.fillStyle = '#8B8376'; for (let i = 0; i < 4; i++) g.fillRect(-44, -12 + i * 20, 88, 6);
    g.restore();
  },
  handkerchief: (g, x, y) => {
    g.save(); g.translate(x - 10, y - 16); g.rotate(-0.3);
    g.fillStyle = '#D62839'; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-42, -32); g.quadraticCurveTo(-18, -56, 12, -36); g.lineTo(28, -10); g.closePath();
    g.fill(); g.stroke();
    g.restore();
  },
  cashFan: (g, x, y) => {
    [-0.35, -0.1, 0.16].forEach((rot) => {
      g.save(); g.translate(x + 6, y - 34); g.rotate(rot);
      g.fillStyle = '#88CA82'; g.strokeStyle = INK; g.lineWidth = 4.5;
      g.beginPath(); g.roundRect(-14, -54, 88, 46, 5); g.fill(); g.stroke();
      g.fillStyle = '#3B7A43'; g.beginPath(); g.arc(30, -31, 9, 0, 7); g.fill();
      g.restore();
    });
  },
  wrench: (g, x, y) => {
    g.save(); g.translate(x + 10, y - 38); g.rotate(-0.65);
    g.fillStyle = '#9AA3AE'; g.strokeStyle = INK; g.lineWidth = 5.5;
    g.beginPath(); g.roundRect(-10, -70, 20, 130, 6); g.fill(); g.stroke();
    g.beginPath(); g.arc(0, -76, 22, 0.6, Math.PI * 2 - 0.6); g.fill(); g.stroke();
    g.restore();
  },
};

let shadowTex = null;
function blobTex() {
  if (shadowTex) return shadowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(20,16,32,0.72)');
  gr.addColorStop(0.6, 'rgba(20,16,32,0.22)');
  gr.addColorStop(1, 'rgba(20,16,32,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  shadowTex = new THREE.CanvasTexture(c);
  return shadowTex;
}

export class Toon {
  constructor(look = {}, { height = 1.75, res = 2, castShadow = true } = {}) {
    this.look = look; this.res = res;
    this.canvas = document.createElement('canvas');
    this.canvas.width = CW * res;
    this.canvas.height = CH * res;
    this.g = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.generateMipmaps = false;
    this.tex.minFilter = THREE.LinearFilter;
    this.tex.magFilter = THREE.LinearFilter;
    this.tex.wrapS = this.tex.wrapT = THREE.ClampToEdgeWrapping;

    const H = height / 0.94, Wd = H * (CW / CH);
    const geo = new THREE.PlaneGeometry(Wd, H);
    geo.translate(0, H / 2 - H * (40 / CH), 0);
    this.mat = new THREE.MeshBasicMaterial({
      map: this.tex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, toneMapped: false,
    });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.castShadow = castShadow;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.45,
    });
    this.blob = new THREE.Mesh(
      new THREE.PlaneGeometry(H * 0.44, H * 0.17),
      new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.55 }),
    );
    this.blob.rotation.x = -Math.PI / 2;
    this.blob.position.y = 0.012;
    this.group = new THREE.Group();
    this.pivot = new THREE.Group();
    this.pivot.add(this.mesh);
    this.group.add(this.pivot, this.blob);
    this.key = '';
    this.H = H;
    this.set({});
  }
  set(st = {}) {
    const key = JSON.stringify(st, (k, v) => (
      typeof v === 'function' ? (v.name || String(v).length)
        : typeof v === 'number' ? Math.round(v * 100) / 100 : v
    ));
    if (key === this.key) return this;
    this.key = key; this.st = st;
    const g = this.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.scale(this.res, this.res);
    this.hands = drawToon(g, this.look, st);
    this.tex.needsUpdate = true;
    return this;
  }
  face(cam) {
    const p = new THREE.Vector3();
    this.group.getWorldPosition(p);
    this.pivot.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) - this.group.rotation.y;
    return this;
  }
  at(x, y, z) { this.group.position.set(x, y, z); return this; }
}
