// Tall Tale 3D v2 Frame Driver: pure function of time `t`, crisp compositing, subtle watermark, and clean pop captions.
import { W, H, setCtx, ctx, clamp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { makeEngine, RES, AA } from './core/engine.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
const GL = document.getElementById('gl');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.letterSpacing = '0px';

  const S = OP._shots;
  let i = S.length - 1;
  while (i > 0 && S[i].at > t) i--;
  const sh = S[i];
  const end = i < S.length - 1 ? S[i + 1].at : T.dur;
  const d = end - sh.at;
  const lt = t - sh.at;
  const blit = () => ctx.drawImage(GL, 0, 0, W, H);

  ctx.save();
  sh.draw(lt, d, t, blit);
  ctx.restore();

  ctx.globalAlpha = 1;
  ctx.letterSpacing = '0px';

  const wm = OP.script?.watermark;
  if (wm) {
    ctx.save();
    ctx.font = '800 28px Inter';
    ctx.letterSpacing = '1px';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fillText(wm, 542, 1517);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.fillText(wm, 540, 1515);
    ctx.restore();
  }

  const fade = Math.min(clamp(t / 0.22), clamp((T.dur - t) / 0.35));
  if (fade < 1) {
    ctx.fillStyle = '#000';
    ctx.globalAlpha = 1 - fade;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  drawCaption(t);
}

(async () => {
  try {
    await document.fonts.load('900 94px Inter');
    await document.fonts.load('800 94px Inter');
    await document.fonts.load('700 60px Caladea');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);

    GL.width = Math.round(W * RES);
    GL.height = Math.round(H * RES);
    const E = makeEngine(GL, { w: GL.width, h: GL.height, samples: AA });
    const { shots, cues } = buildShots(E);
    shots.sort((a, b) => a.at - b.at);

    OP._shots = shots;
    OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.94) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, idx) => ({
      id: s.id,
      at: +s.at.toFixed(3),
      end: +(idx < shots.length - 1 ? shots[idx + 1].at : T.dur).toFixed(3),
      note: s.note || '',
    }));
    OP.captions = () => captionList().map((c) => ({
      s: +c.s.toFixed(3),
      e: +c.e.toFixed(3),
      text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' '),
    }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
  } catch (e) {
    OP.bootError = String(e && (e.stack || e));
    console.error(e);
  }
})();
