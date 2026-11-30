// Frame-exact headless Chrome capture for Tall Tale 3D v2 projects (1080x1920, 30 FPS).
import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const V2_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROJ = path.resolve(process.env.PROJ || process.cwd());
const FPS = +(process.env.FPS || 30);
const CHROME = [
  process.env.CHROME,
  path.join(os.homedir(), 'AppData/Local/Google/Chrome/Application/chrome.exe'),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2), flags = new Set(args.filter((a) => a.startsWith('--')));
const [mode, ...rest] = args.filter((a) => !a.startsWith('--'));

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.otf': 'font/otf', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg',
};

function serve(port = 0) {
  return new Promise((res) => {
    const srv = http.createServer((req, r) => {
      const u = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '');
      const rel = u === '' ? 'index.html' : u;
      let f = path.join(PROJ, rel);
      if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) {
        f = path.join(V2_ROOT, rel);
      }
      if ((!f.startsWith(PROJ) && !f.startsWith(V2_ROOT)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
        r.writeHead(404); r.end(); return;
      }
      r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(f).pipe(r);
    });
    srv.listen(port, '127.0.0.1', () => res(srv));
  });
}

async function openPage(port) {
  if (!CHROME) throw new Error('Chrome not found');
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ttv2-chrome-'));
  const chrome = spawn(CHROME, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
    '--window-size=1080,1920', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader',
    ...(process.env.SOFTWARE_GL ? ['--use-angle=swiftshader'] : []),
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank',
  ], { stdio: 'ignore' });
  let dbg;
  for (let i = 0; i < 200 && !dbg; i++) {
    try { dbg = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { await sleep(100); }
  }
  if (!dbg) throw new Error('Chrome did not start');
  const r = await fetch(`http://127.0.0.1:${dbg}/json/new?${encodeURIComponent(`http://127.0.0.1:${port}/index.html?capture=1${process.env.QS || ''}`)}`, { method: 'PUT' });
  const target = await r.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pend = new Map(), logs = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) {
      const p = pend.get(m.id); pend.delete(m.id);
      m.error ? p.rej(new Error(m.error.message)) : p.res(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      logs.push('EXCEPTION ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      logs.push('ERROR ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable');
  const ev = async (expr) => {
    const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    return res.result?.value;
  };
  for (let i = 0; i < 400; i++) {
    if (await ev('Boolean(window.OP && window.OP.ready)')) break;
    const err = await ev('window.OP && window.OP.bootError');
    if (err) throw new Error(err);
    await sleep(50);
  }
  if (!await ev('Boolean(window.OP && window.OP.ready)')) throw new Error('OP did not become ready');
  const close = () => {
    try { ws.close(); } catch {}
    try { chrome.kill('SIGKILL'); } catch {}
    setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }, 300);
  };
  return { ev, logs, close };
}

const jpg = (d) => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
const FRAME = (t, q, label) => `(() => { const d = OP.frame(${t}, ${q}); ${label ? `const cv = document.getElementById('cv'), c = cv.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.fillStyle = 'rgba(0,0,0,0.8)'; c.fillRect(0, 0, 210, 74); c.fillStyle = '#FFD43B'; c.font = '900 46px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('${(+t).toFixed(2)}s', 14, 54); return cv.toDataURL('image/jpeg', ${q});` : 'return d;'} })()`;

const srv = await serve(0), port = srv.address().port;
const P = await openPage(port);
try {
  const dur = await P.ev('OP.duration()');
  if (mode === 'check') {
    console.log(`duration ${dur.toFixed(2)} s`);
    for (const s of await P.ev('OP.shots()')) console.log(`${s.id.padEnd(5)} ${s.at.toFixed(2).padStart(6)} -> ${s.end.toFixed(2).padStart(6)} (${(s.end - s.at).toFixed(2)}s) ${s.note}`);
    let bad = 0;
    for (let t = 0; t < dur; t += 0.25) {
      try { await P.ev(`OP.draw(${t})`); } catch (e) { bad++; console.log(`ERROR at ${t.toFixed(2)}: ${e.message}`); }
    }
    if (P.logs.length) console.log(P.logs.join('\n'));
    console.log(bad || P.logs.length ? 'CHECK FAILED' : 'CHECK OK');
  } else if (mode === 'cues') {
    const cues = await P.ev('OP.cues()');
    fs.mkdirSync(path.join(PROJ, 'data'), { recursive: true });
    fs.writeFileSync(path.join(PROJ, 'data/cues.json'), JSON.stringify({ duration: dur, cues }, null, 1));
    console.log(`data/cues.json: ${cues.length} cues, ${dur.toFixed(2)}s`);
  } else if (mode === 'frames') {
    const dir = path.resolve(PROJ, rest[0] || 'review/frames'); fs.mkdirSync(dir, { recursive: true });
    for (const t of (rest[1] || '0').split(',').map(Number)) {
      fs.writeFileSync(path.join(dir, `t${t.toFixed(2)}.jpg`), jpg(await P.ev(FRAME(t, 0.93))));
    }
    console.log(dir);
  } else if (mode === 'sheet') {
    const out = path.resolve(PROJ, rest[0] || 'review/all.jpg'), step = +(rest[1] || 2.0), cols = +(rest[2] || 6);
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ttv2-sheet-')); let n = 0;
    for (let t = step / 2; t < dur; t += step) fs.writeFileSync(path.join(tmp, `f${String(n++).padStart(4, '0')}.jpg`), jpg(await P.ev(FRAME(t, 0.85, true))));
    const rows = Math.ceil(n / cols); fs.mkdirSync(path.dirname(out), { recursive: true });
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(tmp, 'f%04d.jpg'), '-vf', `scale=270:480,tile=${cols}x${rows}:padding=4:color=black`, '-frames:v', '1', '-q:v', '3', out]);
    fs.rmSync(tmp, { recursive: true, force: true });
    if (r.status) throw new Error('ffmpeg sheet failed');
    console.log(`${out} (${n} frames, every ${step}s)`);
  } else if (mode === 'video') {
    const out = path.resolve(PROJ, rest[0] || 'renders/out.mp4'); fs.mkdirSync(path.dirname(out), { recursive: true });
    const mix = path.join(PROJ, 'data/mix.wav'), hasMix = fs.existsSync(mix);
    const n = Math.round(dur * FPS);
    const ff = spawn('ffmpeg', [
      '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
      ...(hasMix ? ['-i', mix] : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo']),
      '-map', '0:v', '-map', '1:a',
      '-c:v', 'libx264', '-preset', flags.has('--draft') ? 'ultrafast' : 'veryfast', '-crf', flags.has('--draft') ? '26' : '17',
      '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out,
    ], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let i = 0; i < n; i++) {
      const b = jpg(await P.ev(FRAME(i / FPS, flags.has('--draft') ? 0.82 : 0.94)));
      if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % 150 === 0) process.stdout.write(`\r${i}/${n} frames`);
    }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
    console.log(`\r${out} (${n} frames, ${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  }
} finally {
  P.close(); srv.close();
}
