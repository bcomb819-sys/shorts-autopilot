// Tall Tale 3D v2 Captions: Exact verbatim Whisper-synchronized subtitles matching spoken pace.
// Supports 4 professional styles: 'modern-shorts' (default), 'cinematic', 'documentary', 'editorial'.
// Uses bundled fonts (Inter-Black, Inter-ExtraBold, Caladea-Bold) with zero clipping and safe margins.
import { ctx, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1380, size: 90, maxW: 940 };
let caps = [];
let activeStyle = 'modern-shorts';

const SHORT = /^(a|an|the|to|of|in|on|at|by|and|but|or|so|is|it|he|she|we|i|his|her|my|no|up|for|was|just|five|one|two|ten)$/i;
const EMPHASIS = /^(seventy|five|cents|dollar|hundred|million|billion|trillion|inflation|double|doubled|secret|never|always|forever|zero|free|bank|gold|profit|profits|coin|coins|empire|roman|ai|surge|surged|record|crash|mystery|truth|hidden|banned|illegal|shocking|legend)$/i;

function autoChunks(ws, maxChars = 13, maxWords = 2) {
  const out = [];
  let i = 0;
  while (i < ws.length) {
    let j = i;
    let cur = ws[i];
    while (j + 1 < ws.length && (j - i + 1) < maxWords) {
      const next = ws[j + 1];
      const bare = ws[j].replace(/[^A-Za-z0-9']/g, '');
      const forceJoin = maxWords <= 2 ? (SHORT.test(bare) && !/[,.!?;:]$/.test(ws[j])) : !/[.!?;:]$/.test(ws[j]);
      if (forceJoin && (cur + ' ' + next).length <= maxChars) {
        cur += ' ' + next;
        j++;
      } else {
        break;
      }
    }
    out.push([i, j]);
    i = j + 1;
  }
  return out;
}

export function buildCaptions(script) {
  caps = [];
  activeStyle = script.captionStyle || 'modern-shorts';
  const maxChars = activeStyle === 'cinematic' ? 28 : activeStyle === 'documentary' ? 26 : activeStyle === 'editorial' ? 20 : 13;
  const maxWords = activeStyle === 'cinematic' ? 5 : activeStyle === 'documentary' ? 4 : activeStyle === 'editorial' ? 3 : 2;

  script.lines.forEach((ln, i) => {
    const ws = lineWords(i);
    if (!ws.length) return;
    const textWords = ln.text.split(/\s+/).filter(Boolean);
    const spoken = ws.length === textWords.length ? textWords : ws.map((w) => w.w);
    autoChunks(spoken, maxChars, maxWords).forEach(([a, b]) => {
      const slice = spoken.slice(a, b + 1);
      caps.push({
        line: i,
        s: ws[a].s,
        e_hint: ws[b].e,
        tokens: slice.map((txt, idx) => ({
          hi: EMPHASIS.test(txt.replace(/[^A-Za-z0-9]/g, '')) || /[\$€£%]\d|\d{3,}/.test(txt),
          txt,
          s: ws[a + idx]?.s ?? ws[a].s,
          e: ws[a + idx]?.e ?? ws[b].e,
        })),
        text: slice.join(' '),
      });
    });
  });

  caps.forEach((c, k) => {
    const next = caps[k + 1];
    const lineEnd = T.lines[c.line].end;
    if (next && next.line === c.line) {
      c.e = next.s;
    } else if (next) {
      c.e = Math.min(next.s, lineEnd + 0.16);
    } else {
      c.e = Math.min(T.dur, lineEnd + 0.25);
    }
  });
  return caps;
}

export const captionList = () => caps.map((c) => ({ ...c, words: c.tokens }));

export function captionTokens(tokens, x = 540, y = CAP.y, sc = 1, tNow = null) {
  const full = tokens.map((t) => t.txt).join(' ');
  ctx.save();

  if (activeStyle === 'cinematic') {
    const sz = 58;
    ctx.font = `700 ${sz}px Caladea, Georgia, serif`;
    const totalW = ctx.measureText(full).width;
    const fit = Math.min(1, 900 / Math.max(1, totalW));
    ctx.translate(x, 1520);
    ctx.scale(sc * fit, sc * fit);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(8,10,16,0.9)';
    ctx.strokeText(full, 0, 0);
    ctx.fillStyle = '#F8F9FA';
    ctx.fillText(full, 0, 0);
    ctx.restore();
    return;
  }

  if (activeStyle === 'documentary') {
    const sz = 54;
    ctx.font = `800 ${sz}px Inter, sans-serif`;
    const totalW = ctx.measureText(full).width;
    const fit = Math.min(1, 880 / Math.max(1, totalW));
    ctx.translate(x, 1500);
    ctx.scale(fit, fit);
    const padX = 28, padY = 18;
    ctx.fillStyle = 'rgba(10,12,20,0.78)';
    ctx.beginPath();
    ctx.roundRect(-totalW / 2 - padX, -sz / 2 - padY, totalW + padX * 2, sz + padY * 2, 14);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(full, 0, 2);
    ctx.restore();
    return;
  }

  if (activeStyle === 'editorial') {
    const sz = 70;
    ctx.font = `900 ${sz}px Inter, sans-serif`;
    const totalW = ctx.measureText(full).width;
    const fit = Math.min(1, CAP.maxW / Math.max(1, totalW));
    ctx.translate(x, 1420);
    ctx.scale(sc * fit, sc * fit);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const spaceW = ctx.measureText(' ').width;
    let curX = -totalW / 2;
    tokens.forEach((tok, idx) => {
      const wordW = ctx.measureText(tok.txt).width;
      const isSpoken = tNow !== null && tNow >= tok.s && tNow <= tok.e + 0.08;
      if (tok.hi || isSpoken) {
        ctx.fillStyle = isSpoken ? 'rgba(255,212,59,0.28)' : 'rgba(255,212,59,0.16)';
        ctx.fillRect(curX - 4, sz * 0.36, wordW + 8, 8);
      }
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#0D0E14';
      ctx.strokeText(tok.txt, curX, 0);
      ctx.fillStyle = tok.hi ? '#FFD43B' : isSpoken ? '#74E0FF' : '#FFFFFF';
      ctx.fillText(tok.txt, curX, 0);
      curX += wordW + (idx < tokens.length - 1 ? spaceW : 0);
    });
    ctx.restore();
    return;
  }

  // Default: 'modern-shorts'
  ctx.font = `900 ${CAP.size}px Inter, sans-serif`;
  ctx.letterSpacing = '0px';
  const totalW = ctx.measureText(full).width;
  const fit = Math.min(1, CAP.maxW / Math.max(1, totalW));
  ctx.translate(x, y);
  ctx.scale(sc * fit, sc * fit);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const spaceW = ctx.measureText(' ').width;
  let curX = -totalW / 2;
  tokens.forEach((tok, idx) => {
    const wordW = ctx.measureText(tok.txt).width;
    const isActive = tNow !== null && tNow >= tok.s && tNow <= tok.e + 0.05;
    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    ctx.fillText(tok.txt, curX + 4, 10);
    ctx.lineWidth = 17;
    ctx.strokeStyle = '#09090E';
    ctx.strokeText(tok.txt, curX, 0);
    ctx.fillStyle = tok.hi ? '#FFD43B' : isActive ? '#FFE87A' : '#FFFFFF';
    ctx.fillText(tok.txt, curX, 0);
    curX += wordW + (idx < tokens.length - 1 ? spaceW : 0);
  });
  ctx.restore();
}

export function drawCaption(t) {
  const c = caps.find((x) => t >= x.s && t < x.e);
  if (!c) return;
  const lt = t - c.s;
  const sc = activeStyle === 'documentary' ? 1.0 : lt < 0.085 ? lerp(0.86, 1.0, eob(seg(lt, 0, 0.085))) : 1.0;
  captionTokens(c.tokens, 540, CAP.y, sc, t);
}
