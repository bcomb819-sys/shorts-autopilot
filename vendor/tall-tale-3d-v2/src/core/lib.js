// Tall Tale 3D v2 core math, easing, organic camera motion, and 2D helpers (1080x1920 Portrait, 30 FPS).
export const W = 1080, H = 1920, FPS = 30;
export let ctx = null;
export function setCtx(c) { ctx = c; }

export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
export const eo = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const ei = (t) => Math.pow(clamp(t), 3);
export const eio = (t) => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const eob = (t) => { const x = clamp(t), c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Smooth deterministic organic sway (ideal for living handheld drift & breathing). */
export function wave(t, speed = 1.1, seed = 0) {
  return (
    Math.sin(t * speed + seed * 3.1) * 0.6 +
    Math.sin(t * speed * 1.73 + seed * 7.7) * 0.28 +
    Math.sin(t * speed * 0.53 + seed * 1.9) * 0.12
  );
}

/** Smooth spring pop curve (0 -> 1 with lively overshoot). */
export function springPop(t, freq = 14, decay = 7) {
  const x = Math.max(0, t);
  if (x <= 0) return 0;
  return 1 - Math.exp(-decay * x) * Math.cos(freq * x);
}

export function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function badgePop(text, x, y, { bg = '#1F1C33', fg = '#FFD43B', border = '#0B0B10', sc = 1, alpha = 1, rot = 0 } = {}) {
  if (alpha <= 0.01 || sc <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(sc, sc);
  ctx.font = '900 42px Inter';
  const tw = ctx.measureText(text).width;
  const pw = Math.min(880, Math.max(200, tw + 68)), ph = 84;
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  rr(-pw / 2 + 6, -ph / 2 + 10, pw, ph, 20);
  ctx.fill();
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 7;
  rr(-pw / 2, -ph / 2, pw, ph, 20);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}
