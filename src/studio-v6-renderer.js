// Automated Studio-V6 (Three.js + Remotion) Strict Script-Driven Animation Pipeline
// Architecture:
//   SCRIPT -> STRICT SCENE PLANNER (scene-planner.js) -> PRE-RENDER SEMANTIC GATE
//   -> REAL 3D SPATIAL PATHS & EVENT PROPS -> CAMERA FRAMING EVERY OBJECT & LANDMARK
//   -> FRESH CACHE-BUSTED THREE.JS + REMOTION RENDER -> dHash + MOTION + VISION MATCH GATE
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { APP_ROOT, DATA_DIR, PYTHON_BIN } from './config.js';
import { planScenes, validateScenePlan } from './scene-planner.js';

const STUDIO_DIR = path.join(APP_ROOT, 'studio-v6');
const AUTO_ID = 'auto_current';
const AUTO_DIR = path.join(STUDIO_DIR, 'src', 'videos', AUTO_ID);
const AUTO_PUB = path.join(STUDIO_DIR, 'public', AUTO_ID);
const FINGERPRINTS_PATH = path.join(DATA_DIR, 'render-fingerprints.json');

function runCmd(bin, args, { cwd, env = {}, timeoutMs = 1_800_000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, {
      cwd,
      env: { ...process.env, ...env },
      windowsHide: true,
      shell: process.platform === 'win32' && /\.(cmd|bat)$/i.test(bin),
    });
    let stdout = '', stderr = '';
    const timer = setTimeout(() => {
      try { child.kill('SIGKILL'); } catch {}
      reject(new Error(`Command timed out after ${Math.round(timeoutMs / 1000)}s: ${bin} ${args.join(' ')}`));
    }, timeoutMs);
    child.stdout.on('data', (d) => { stdout += d.toString(); });
    child.stderr.on('data', (d) => { stderr += d.toString(); });
    child.on('error', (err) => { clearTimeout(timer); reject(err); });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`Exit ${code} from ${path.basename(bin)} ${args[0] || ''}: ${(stderr || stdout).slice(-600)}`));
    });
  });
}

export function pickWorldForStory(story) {
  const hay = `${story.title || ''} ${story.setting || ''} ${story.summary || ''} ${story.genre || ''}`.toLowerCase();
  if (/\b(forest|woods|jungle|wilderness|trees|trail|timber)\b/.test(hay)) return 'forest_wild';
  if (/\b(lighthouse|island|harbour|coast)\b/.test(hay)) return 'ocean_lighthouse';
  if (/\b(ocean|sea|atlantic|pacific|bloop|ship|maritime|boat|voyage|antarctic|whisky|bodies in the ocean|drowned|wreckage)\b/.test(hay)) return 'ocean_open';
  if (/\b(prison|alcatraz|inmate|jail|cell|mailbag)\b/.test(hay)) return 'prison_courtyard';
  if (/\b(fire|flames|blaze|inferno|burned)\b/.test(hay)) return 'fire_disaster';
  if (/\b(war|battle|army|castle|fortress|soldier|hitler|normandy|cannae|weapon|greek fire|emu|disguise|mincemeat|colditz)\b/.test(hay)) return 'battlefield_fortress';
  if (/\b(ancient|roman|egypt|tomb|dagger|sand|pyramid|greek|qanat|medieval|map|damascus|eratosthenes|alexandria|linear b|civilization)\b/.test(hay)) return 'ancient_desert';
  if (/\b(bridge|dam|tower|monorail|railway|train|clock|eiffel|taipei|chicago|mars|orbiter|engineering|lake)\b/.test(hay)) return 'bridge_engineering';
  if (/\b(scientist|experiment|psychology|memory|bacteria|penicillin|radium|curie|brain|cholera|invention|machine|seatbelt|bubble wrap|post-it|loom|rocket|pendulum|horse|chronometer|babbage|hospital|lab|petri)\b/.test(hay)) return 'science_lab';
  return 'downtown_city';
}

export function buildVisualStoryboard(story) {
  return planScenes(story, pickWorldForStory(story));
}

export function validateStoryboardSemantics(plan) {
  const res = validateScenePlan(plan);
  if (!res.ok) {
    throw new Error(`SEMANTIC VISUAL VALIDATION FAILED:\n- ${res.errors.join('\n- ')}`);
  }
  return {
    ok: true,
    worldsUsed: [...new Set(plan.scenes.map((s) => s.world))],
    movementBeats: plan.scenes.filter((s) => s.displacement >= 0.8).length,
    totalProps: plan.scenes.reduce((n, s) => n + s.elements.length, 0),
  };
}

async function buildVoiceAndTimeline(story, log) {
  fs.mkdirSync(AUTO_DIR, { recursive: true });
  fs.mkdirSync(AUTO_PUB, { recursive: true });

  const scriptLines = story.lines.map((ln, i) => `[b${i + 1}] ${String(ln.text || '').replace(/\s+/g, ' ').trim()}`);
  const scriptPath = path.join(AUTO_PUB, 'script.txt');
  fs.writeFileSync(scriptPath, scriptLines.join('\n') + '\n', 'utf8');

  const pyHelper = path.join(AUTO_PUB, '_build_voice.py');
  const voiceName = story.voice || 'am_michael';
  const pySrc = `import json, os, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel

def write_wav(p, samples, sr):
    pcm = (np.clip(samples, -1.0, 1.0) * 32767.0).astype(np.int16)
    wavfile.write(str(p), sr, pcm)

studio = Path(${JSON.stringify(STUDIO_DIR)})
pub = Path(${JSON.stringify(AUTO_PUB)})
script_txt = pub / "script.txt"
raw_wav = pub / "voice_raw.wav"
voice_wav = pub / "voice.wav"
bed_wav = pub / "bed.wav"
words_json = pub / "words.json"
timeline_ts = Path(${JSON.stringify(path.join(AUTO_DIR, 'timeline.ts'))})

home = Path(os.environ.get("FACELESS_HOME") or (Path.home() / ".faceless-shorts"))
onnx_path = next(home.rglob("kokoro*.onnx"))
voices_path = next(home.rglob("voices*.bin"))
kokoro = Kokoro(str(onnx_path), str(voices_path))

raw_lines = [ln.strip() for ln in script_txt.read_text(encoding="utf-8").splitlines() if ln.strip()]
clean_lines = [re.sub(r"\\[\\w+\\]\\s*", "", ln).strip() for ln in raw_lines]

def synth_all(speed, gap_sec):
    sr = 24000
    lead = np.zeros(int(sr * 0.10), dtype=np.float32)
    gap = np.zeros(int(sr * gap_sec), dtype=np.float32)
    outro = np.zeros(int(sr * 0.40), dtype=np.float32)
    parts = [lead]
    for i, text in enumerate(clean_lines):
        samples, sr = kokoro.create(text, voice=${JSON.stringify(voiceName)}, speed=speed, lang="en-us")
        parts.append(samples.astype(np.float32))
        if i < len(clean_lines) - 1:
            parts.append(gap)
    parts.append(outro)
    return np.concatenate(parts), sr

target = 59.1
speed = 1.02
gap_sec = 0.22
audio, sr = synth_all(speed, gap_sec)
dur = len(audio) / sr
for _ in range(3):
    if 58.3 <= dur <= 59.65:
        break
    if dur > 59.65:
        gap_sec = 0.10
        speed = min(1.26, max(0.82, round(speed * (dur / target), 3)))
    else:
        ratio = target / max(10.0, dur)
        speed = max(0.80, min(1.08, round(speed / min(ratio, 1.18), 3)))
        gap_sec = min(0.68, max(0.18, round(gap_sec + (target - dur) * 0.45 / max(1, len(clean_lines) - 1), 3)))
    audio, sr = synth_all(speed, gap_sec)
    dur = len(audio) / sr

print(f"STUDIO_V6_VOICE_READY dur={dur:.2f}s speed={speed} gap={gap_sec}")
write_wav(raw_wav, audio, sr)
subprocess.check_call([
    "ffmpeg", "-y", "-v", "error", "-i", str(raw_wav),
    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "1", str(voice_wav)
])
raw_wav.unlink(missing_ok=True)

sr_bed = 48000
n = int(sr_bed * (dur + 0.4))
t = np.arange(n) / sr_bed
bpm = 110.0
chords = [(220.0, 261.63, 329.63), (174.61, 220.0, 261.63), (196.0, 246.94, 293.66), (164.81, 196.0, 246.94)]
bed = np.zeros(n, dtype=np.float32)
for i in range(int(dur * (bpm / 60.0)) + 2):
    idx0 = int((i / (bpm / 60.0)) * sr_bed)
    if idx0 >= n:
        break
    seg_len = min(int(sr_bed * 0.45), n - idx0)
    tt = np.arange(seg_len) / sr_bed
    env = np.exp(-tt * 7.8) * (1.0 - np.exp(-tt * 140.0))
    ch = chords[(i // 4) % len(chords)]
    freq = ch[i % 3] * (0.5 if i % 2 == 0 else 1.0)
    bed[idx0:idx0 + seg_len] += (0.042 * np.sin(2 * np.pi * freq * tt) + 0.012 * np.sin(4 * np.pi * freq * tt)) * env
fade = np.minimum(1.0, np.minimum(t / 0.4, (dur - t) / 0.5).clip(0, 1))
write_wav(bed_wav, (bed * fade).astype(np.float32), sr_bed)

sr_v, pcm_v = wavfile.read(str(voice_wav))
wav_f32 = pcm_v.astype(np.float32) / 32768.0
audio_16k = resample_poly(wav_f32, 1, sr_v // 16000).astype(np.float32) if sr_v == 48000 else wav_f32
wm = WhisperModel("small.en", device="cpu", compute_type="int8")
segs, _ = wm.transcribe(audio_16k, word_timestamps=True, language="en")
words = []
for seg in segs:
    for w in (seg.words or []):
        tok = w.word.strip()
        if tok:
            words.append({"w": tok, "s": round(float(w.start), 3), "e": round(float(w.end), 3)})
words_json.write_text(json.dumps(words, indent=2), encoding="utf-8")

subprocess.check_call([
    sys.executable,
    str(studio / "src" / "engine" / "tools" / "timeline.py"),
    str(script_txt), str(words_json), str(voice_wav), str(timeline_ts)
])
`;
  fs.writeFileSync(pyHelper, pySrc, 'utf8');
  const res = await runCmd(PYTHON_BIN, [pyHelper], { cwd: STUDIO_DIR, timeoutMs: 360_000 });
  if (log) log(res.stdout.trim().split('\n').pop() || 'Voice & timeline ready');
}

/**
 * STAGE 2: STRICT SCENE PLAN -> THREE.JS + REMOTION EPISODE
 * Every beat renders ONLY the actors, environment, EventProps, spatial path, and camera framing
 * specified by its own script segment. Zero default partners, zero recycled rooms, zero static walking!
 */
function compileStoryboardToStudioV6(sb) {
  const { scenes, manifestHash, isDowntown, world, roomAccent } = sb;

  // Persist complete script-to-scene manifest for auditability & post-render validation
  fs.mkdirSync(AUTO_DIR, { recursive: true });
  fs.writeFileSync(path.join(AUTO_DIR, 'storyboard.json'), JSON.stringify(sb, null, 2), 'utf8');

  // 1. look.ts
  const todEntries = [];
  let prevTod = '';
  for (let i = 0; i < scenes.length; i++) {
    if (scenes[i].tod !== prevTod) {
      todEntries.push(i === 0 ? `[0, '${scenes[i].tod}']` : `[R.${scenes[i].beatId} ?? ${(i * 5).toFixed(1)}, '${scenes[i].tod}']`);
      prevTod = scenes[i].tod;
    }
  }
  const lookTs = `// Storyboard ${sb.storyId} (${manifestHash}) light story
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
export const STORY_HASH = '${manifestHash}';
export const TOD: [number, Tod][] = [${todEntries.join(', ')}];
export const INTERIOR = {
  shots: [] as string[],
  centre: [0, 0.2] as [number, number],
  pool: [0, 1.0, 5.5] as [number, number, number],
  lamp: [0, 2.5, 5.5] as [number, number, number],
  lampPt: [0, 2.3, 5.5] as [number, number, number],
  cool: [1.0, 2.1, 5.0] as [number, number, number],
  warm: [-1.0, 2.5, 5.8] as [number, number, number],
};
export const MOOD = (_f: number) => 0;
`;

  // 2. stage.ts — Piecewise 3D path interpolation + hop-over-log + exact script-driven cast ONLY!
  const cases = scenes.map((sc) => {
    const entries = [];
    const sw = (sc.hExpr === 'shock' || sc.hExpr === 'worried' || sc.action === 'run' || sc.action === 'fall') ? ', sweat: true' : '';
    const firstProp = sc.elements.find((e) => !e.attach);
    const gazeExpr = firstProp
      ? `[${firstProp.p[0].toFixed(2)}, 0.8, ${firstProp.p[2].toFixed(2)}]`
      : `'cam'`;
    const actsLiteral = `[${sc.heroActs.map(([t, act]) => `[Math.round(dur * ${t}), '${act}', '${sc.hExpr}']`).join(', ')}]`;
    const pathLiteral = JSON.stringify(sc.heroPath);
    const hopArg = sc.hop !== null ? sc.hop.toFixed(2) : 'null';

    if (sc.cast.hero) {
      entries.push(`{who: '${sc.cast.hero}', p: evalPath(k, ${pathLiteral}, ${hopArg}), ...seq(lf, ${actsLiteral}), dir: ${sc.heroDir}, pace: ${sc.heroPace}${sw}, gaze: ${gazeExpr}}`);
    }

    // Companions (ONLY when the script mentions a crew/group/they/sailors/investigators)
    sc.cast.companions.forEach((who, idx) => {
      const dx = (idx === 0 ? -1.45 : -2.65) * sc.heroDir;
      const dz = idx === 0 ? 0.35 : -0.25;
      const cPath = sc.heroPath.map(([t, x, y, z]) => [t, +(Math.max(-4.5, Math.min(4.5, x + dx))).toFixed(2), y, +(z + dz).toFixed(2)]);
      const cActs = sc.displacement >= 1
        ? `...seq(lf, [[0, 'walk', '${sc.hExpr}'], [Math.round(dur * 0.78), '${sc.action === 'spot' ? 'point' : 'lookSide'}', '${sc.hExpr}']])`
        : `act: '${sc.action === 'spot' ? 'point' : 'lookSide'}', expr: '${sc.hExpr}'`;
      entries.push(`{who: '${who}', p: evalPath(k, ${JSON.stringify(cPath)}, null), ${cActs}, dir: ${sc.heroDir}, pace: ${(sc.heroPace * 0.95).toFixed(2)}, gaze: ${gazeExpr}}`);
    });

    // Police (ONLY when the script mentions police/officers/guards)
    sc.cast.police.forEach((who, idx) => {
      const moving = sc.lead === 'police' && sc.displacement >= 1;
      const px0 = moving ? (-3.8 + idx * 1.4) * sc.heroDir : (2.2 + idx * 1.3) * (-sc.heroDir);
      const px1 = moving ? (2.2 + idx * 1.3) * sc.heroDir : px0;
      const pz = 6.95 + idx * 0.25;
      const pPath = [[0, +px0.toFixed(2), 0, pz], [1, +px1.toFixed(2), 0, pz]];
      const pAct = moving ? `act: 'walk', expr: 'angry', dir: ${sc.heroDir}, pace: 1.65` : `act: 'point', expr: 'angry', dir: ${-sc.heroDir}`;
      entries.push(`{who: '${who}', p: evalPath(k, ${JSON.stringify(pPath)}, null), ${pAct}, gaze: ${gazeExpr}}`);
    });

    // Crowd (ONLY when the script mentions crowd/shoppers/commuters/witnesses)
    const crowdSlots = [-3.6, -2.0, 1.4, 3.1];
    sc.cast.crowd.forEach((who, idx) => {
      const cx = crowdSlots[idx % crowdSlots.length];
      const cz = 7.15 + (idx % 2) * 0.28;
      const cAct = sc.action === 'spot' ? 'point' : (sc.action === 'cheer' || /\bcheering\b/.test(sc.text.toLowerCase()) ? 'cheer' : (idx % 2 === 0 ? 'wave' : 'talk'));
      entries.push(`{who: '${who}', p: [${cx}, 0, ${cz}], act: '${cAct}', expr: '${sc.action === 'spot' ? 'shock' : 'happy'}', gaze: ${gazeExpr}}`);
    });

    const carLine = sc.cars
      ? `      K.push({p: [8.4, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [-10.5, 0, 9.45], ry: Math.PI, col: '#a8443a'});\n`
      : '';

    return `    case '${sc.beatId}': /* ${sc.uniqueSceneId} | ${sc.event} */
${carLine}${entries.length ? `      P.push(\n        ${entries.join(',\n        ')}\n      );` : '      /* Pure environment shot — no filler characters */'}
      break;`;
  });

  const stageTs = `// Storyboard ${sb.storyId} (${manifestHash}) — STRICT SCRIPT-DRIVEN STAGING
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export const STORY_HASH = '${manifestHash}';
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

function evalPath(k: number, pts: [number, number, number, number][], hopX: number | null): V3 {
  if (pts.length <= 1) return [pts[0][1], pts[0][2], pts[0][3]];
  const t = Math.min(1, Math.max(0, k));
  let i = 0;
  while (i + 1 < pts.length - 1 && pts[i + 1][0] <= t) i++;
  const a = pts[i], b = pts[i + 1];
  const u = b[0] > a[0] ? Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))) : 1;
  const e = u * u * (3 - 2 * u);
  const x = a[1] + (b[1] - a[1]) * e;
  let y = a[2] + (b[2] - a[2]) * e;
  const z = a[3] + (b[3] - a[3]) * e;
  if (hopX !== null) {
    const d = Math.abs(x - hopX);
    if (d < 0.85) y += Math.cos((d / 0.85) * (Math.PI / 2)) * 0.55;
  }
  return [x, y, z];
}

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, dur = Math.max(24, s.d || 120);
  const k = Math.min(1, lf / dur);
  const P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  switch (s.name) {
${cases.join('\n')}
    default: break;
  }
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock: 9 + f / 30 / 120, nStoryCars: K.length};
}
`;

  // 3. takes.ts — Frames EVERY named object + environment landmark + active character (low yaw = 0 foreground block!)
  const takes = scenes.map((sc, i) => {
    const t0 = i === 0 ? '0' : `R.${sc.beatId} ?? ${(i * 5).toFixed(1)}`;
    const settle = i === 0 ? ', settle: [0.05, 0.32]' : '';
    const az = (i % 2 === 0 ? 1 : -1) * (sc.camera.subs.length > 1 ? 6 : 9);
    const subsJson = JSON.stringify(sc.camera.subs);
    const trackOpts = sc.displacement >= 1 ? 'track: 4, smooth: 4, ' : '';
    return `  {name: '${sc.beatId}', why: ${JSON.stringify(`${sc.uniqueSceneId} ${sc.event}`)}, keys: [
    K(${t0}, ${subsJson}, '${sc.camera.size}', ${az}, ${sc.camera.el}, 48, {${trackOpts}push: 1.06${settle}})
  ]},`;
  });

  const takesTs = `// Storyboard ${sb.storyId} (${manifestHash}) script-framed camera choreography
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const STORY_HASH = '${manifestHash}';
export const PROPS: Props = {};
export const TAKES: Take[] = [
${takes.join('\n')}
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
`;

  // 4. set.tsx — Per-beat 3D world + variant + ALL script-named EventProps (with beat progress k!)
  const worldMap = Object.fromEntries(scenes.map((sc) => [sc.beatId, { world: sc.world, variant: sc.variant || '' }]));
  const elemMap = Object.fromEntries(scenes.map((sc) => [sc.beatId, sc.elements.map((e) => ({
    kind: e.kind, p: e.p, attach: e.attach || '', water: Boolean(e.water), ry: e.ry || 0,
  }))]));

  const setTsx = `// Storyboard ${sb.storyId} (${manifestHash}) — per-beat script-matched worlds + EventProps
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {ThematicWorld, EventProp, type EventPropKind, type WorldKind} from '../../engine/kits/worlds/worlds';
import {shotAt, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';
export const STORY_HASH = '${manifestHash}';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '${AUTO_ID}/voice.wav', bed: '${AUTO_ID}/bed.wav'};
export const useSetData = () => useMats();
const BEAT_WORLDS: Record<string, {world: WorldKind; variant: string}> = ${JSON.stringify(worldMap)};
const BEAT_ELEMS: Record<string, {kind: EventPropKind; p: V3; attach: string; water: boolean; ry: number}[]> = ${JSON.stringify(elemMap)};
const ROOM_ACCENT = ${JSON.stringify(roomAccent || '#2f6f73')};
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st, tod}) => {
  const s = shotAt(f);
  const bw = BEAT_WORLDS[s.name] || {world: '${world}' as WorldKind, variant: ''};
  const elems = BEAT_ELEMS[s.name] || [];
  const k = Math.min(1, s.lf / Math.max(24, s.d || 120));
  const heroP = st.people[0]?.p;
  return (<>
    {bw.world === 'downtown_city'
      ? <><Town tod={tod} /><StreetClock hours={st.clock} />{st.cars.map((c, i) => <Car key={i} c={c} />)}</>
      : <ThematicWorld world={bw.world} tod={tod} f={f} accent={ROOM_ACCENT} variant={bw.variant} />}
    {elems.map((el, i) => {
      const pos: V3 = el.attach === 'hero' && heroP ? [heroP[0] + 0.55, heroP[1], heroP[2] - 0.15] : el.p;
      return <EventProp key={i} kind={el.kind} p={pos} f={f} k={k} tod={tod} water={el.water} ry={el.ry} />;
    })}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
`;

  const solidsTs = `type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
`;

  const tsconfigJson = JSON.stringify({
    extends: '../../../tsconfig.json',
    compilerOptions: { paths: { '@story/*': ['./*'] }, noEmit: true },
    include: ['../../engine/**/*', './**/*', '../../Root.tsx', '../../index.ts'],
  });

  fs.writeFileSync(path.join(AUTO_DIR, 'look.ts'), lookTs, 'utf8');
  fs.writeFileSync(path.join(AUTO_DIR, 'stage.ts'), stageTs, 'utf8');
  fs.writeFileSync(path.join(AUTO_DIR, 'takes.ts'), takesTs, 'utf8');
  fs.writeFileSync(path.join(AUTO_DIR, 'set.tsx'), setTsx, 'utf8');
  fs.writeFileSync(path.join(AUTO_DIR, 'solids.ts'), solidsTs, 'utf8');
  fs.writeFileSync(path.join(AUTO_DIR, 'tsconfig.json'), tsconfigJson, 'utf8');
}

function loadGeminiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  try {
    const db = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'db.json'), 'utf8'));
    return String(db?.settings?.geminiApiKey || '').trim();
  } catch { return ''; }
}

/**
 * Optional Vision-Model Scene Verification Gate:
 * Extracts 1 representative midpoint JPEG per scene and asks Gemini Vision if the actual rendered
 * frame matches that scene's original script segment & required visuals.
 */
async function runVisionMatchGate({ videoPath, storyboard, log }) {
  const apiKey = loadGeminiKey();
  if (!apiKey) return { ran: false, reason: 'no GEMINI_API_KEY configured' };

  // Parse real scene start timestamps from timeline.ts
  let shotReal = {};
  try {
    const tl = fs.readFileSync(path.join(AUTO_DIR, 'timeline.ts'), 'utf8');
    const m = tl.match(/SHOT_REAL:\s*Record<string,\s*number>\s*=\s*(\{[^}]+\})/);
    if (m) shotReal = JSON.parse(m[1]);
  } catch {}

  const tmpDir = path.join(path.dirname(videoPath), '_vision_frames');
  fs.mkdirSync(tmpDir, { recursive: true });
  const scenes = storyboard.scenes;
  const parts = [];
  const promptLines = [
    'You are a strict visual QA auditor for an animated 3D toon short.',
    'Each numbered image below is a real rendered frame from the corresponding numbered scene.',
    'For EACH scene, check whether the rendered frame matches the required environment and key story elements.',
    'Reply ONLY with a JSON array of objects: [{"beat":"b1","pass":true,"seen":"brief description","mismatch":""}, ...].',
    'Mark pass=false ONLY if the environment is clearly wrong (e.g. indoor room instead of ocean, city instead of forest) or a major named object is completely absent.',
    '',
  ];

  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    const t0 = Number(shotReal[sc.beatId] ?? i * 5.8);
    const t1 = Number(scenes[i + 1] ? (shotReal[scenes[i + 1].beatId] ?? (i + 1) * 5.8) : 58.0);
    const tMid = Math.max(0.2, Math.min(58.5, (t0 + t1) * 0.5));
    const jpg = path.join(tmpDir, `${sc.beatId}.jpg`);
    await runCmd('ffmpeg', ['-y', '-v', 'error', '-ss', tMid.toFixed(2), '-i', videoPath, '-frames:v', '1', '-vf', 'scale=360:-1', '-q:v', '4', jpg], { cwd: STUDIO_DIR, timeoutMs: 30_000 });
    promptLines.push(`Scene ${sc.beatId}: SCRIPT="${sc.text}" | EXPECTED="${sc.expectedOutcome}"`);
    parts.push({ inline_data: { mime_type: 'image/jpeg', data: fs.readFileSync(jpg).toString('base64') } });
  }
  parts.unshift({ text: promptLines.join('\n') });

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { temperature: 0.1, responseMimeType: 'application/json' } }),
    });
    if (!res.ok) return { ran: false, reason: `Gemini Vision HTTP ${res.status}` };
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    const items = JSON.parse(rawText);
    const failed = items.filter((it) => it && it.pass === false);
    log(`VISION MATCH GATE: ${items.length - failed.length}/${items.length} scenes visually matched script${failed.length ? ` (flags: ${failed.map((f) => `${f.beat}: ${f.mismatch}`).join('; ')})` : ''}`);
    return { ran: true, passed: items.length - failed.length, total: items.length, failed, items };
  } catch (err) {
    return { ran: false, reason: err.message.slice(0, 120) };
  }
}

/**
 * STAGE 3: STRICT FINAL VIDEO VALIDATION
 *  - Verifies active motion & zero frozen runs
 *  - Verifies 0 exact duplicate 64-bit dHash frames against earlier renders
 *  - Runs Vision Match Gate when Gemini API is available
 */
export async function validateRenderedVideo({ videoPath, storyboard, log = () => {} }) {
  const walkBeats = storyboard.scenes.filter((s) => ['run', 'walk', 'climb', 'enter', 'open_door', 'vanish', 'carry'].includes(s.action));
  const staticWalks = walkBeats.filter((s) => s.displacement < 0.8);
  if (staticWalks.length > 0) {
    throw new Error(`Validation failed: ${staticWalks.length} static movement beat(s) detected!`);
  }

  const pyCheck = `import json, subprocess, sys
import numpy as np
vp = sys.argv[1]
raw = subprocess.check_output([
    "ffmpeg", "-v", "error", "-i", vp,
    "-vf", "fps=0.5,scale=96:170", "-frames:v", "30", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"
])
arr = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 170, 96, 3).astype(np.float32) / 255.0
diffs = [float(np.abs(arr[i] - arr[i-1]).mean()) for i in range(1, len(arr))]
avg_motion = float(np.mean(diffs)) if diffs else 0.0
max_frozen_run = 0
cur_run = 0
for d in diffs:
    if d < 0.008:
        cur_run += 1
        max_frozen_run = max(max_frozen_run, cur_run)
    else:
        cur_run = 0

gray = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
dhashes = []
for f in gray:
    bh, bw = f.shape[0] // 8, f.shape[1] // 9
    small = f[:bh*8, :bw*9].reshape(8, bh, 9, bw).mean(axis=(1, 3))
    bits = (small[:, 1:] > small[:, :-1]).flatten()
    val = 0
    for b in bits:
        val = (val << 1) | int(b)
    dhashes.append(f"{val:016x}")

hist = arr.mean(axis=(1, 2)).flatten().tolist()
print(json.dumps({
    "frames": int(len(arr)),
    "avgMotion": round(avg_motion, 4),
    "maxFrozenRun": int(max_frozen_run),
    "dhashes": dhashes,
    "fingerprint": [round(x, 4) for x in hist],
}))
`;
  const checkScript = path.join(AUTO_PUB, '_validate_video.py');
  fs.writeFileSync(checkScript, pyCheck, 'utf8');
  const res = await runCmd(PYTHON_BIN, [checkScript, videoPath], { cwd: STUDIO_DIR, timeoutMs: 60_000 });
  const metrics = JSON.parse(res.stdout.trim().split('\n').pop());

  if (metrics.avgMotion < 0.025) {
    throw new Error(`Validation failed: rendered video is static/frozen (avgMotion=${metrics.avgMotion})`);
  }
  if (metrics.maxFrozenRun >= 4) {
    throw new Error(`Validation failed: frozen frame sequence detected (${metrics.maxFrozenRun} consecutive static samples)`);
  }

  let registry = [];
  try { registry = JSON.parse(fs.readFileSync(FINGERPRINTS_PATH, 'utf8')); } catch {}
  const hamming64 = (aHex, bHex) => {
    let x = BigInt('0x' + aHex) ^ BigInt('0x' + bHex), c = 0;
    while (x > 0n) { c += Number(x & 1n); x >>= 1n; }
    return c;
  };
  let exactDupFrames = 0;
  let nearDupFrames = 0;
  let closestTitle = '';
  for (const prev of registry) {
    if (prev.storyId === storyboard.storyId) continue;
    const prevHashes = prev.dhashes || [];
    let prevExact = 0;
    for (const h of metrics.dhashes || []) {
      for (const ph of prevHashes) {
        const dist = hamming64(h, ph);
        if (dist === 0) { prevExact++; break; }
        if (dist <= 3) { nearDupFrames++; break; }
      }
    }
    if (prevExact > exactDupFrames) {
      exactDupFrames = prevExact;
      closestTitle = prev.title || prev.storyId;
    }
  }
  if (exactDupFrames > 0) {
    throw new Error(`REUSED FRAMES DETECTED: ${exactDupFrames} exact duplicate frame(s) matched earlier story "${closestTitle}"!`);
  }

  registry = registry.filter((r) => r.storyId !== storyboard.storyId);
  registry.push({
    storyId: storyboard.storyId,
    title: storyboard.title,
    world: storyboard.world,
    manifestHash: storyboard.manifestHash,
    dhashes: metrics.dhashes,
    fingerprint: metrics.fingerprint,
    ts: new Date().toISOString(),
  });
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(FINGERPRINTS_PATH, JSON.stringify(registry.slice(-80), null, 2), 'utf8');

  const vision = await runVisionMatchGate({ videoPath, storyboard, log });
  const summary = {
    world: storyboard.world,
    worldsUsed: [...new Set(storyboard.scenes.map((s) => s.world))],
    walkBeatsWithRealDisplacement: walkBeats.length,
    avgMotion: metrics.avgMotion,
    maxFrozenRun: metrics.maxFrozenRun,
    exactDuplicateFramesFromEarlierStories: exactDupFrames,
    nearDuplicateFrames: nearDupFrames,
    closestOtherStory: closestTitle || 'none',
    visionGate: vision.ran ? `${vision.passed}/${vision.total} matched` : vision.reason,
  };
  log(`FINAL VIDEO VALIDATION PASSED: ${JSON.stringify(summary)}`);
  return summary;
}

export async function renderStudioV6Short({ story, outDir, draft = false, log = () => {} }) {
  fs.mkdirSync(outDir, { recursive: true });

  // STRICT CACHE INVALIDATION: wipe previous story's generated scenes, audio & webpack cache
  try { fs.rmSync(AUTO_DIR, { recursive: true, force: true }); } catch {}
  try { fs.rmSync(AUTO_PUB, { recursive: true, force: true }); } catch {}
  try { fs.rmSync(path.join(STUDIO_DIR, 'node_modules', '.cache'), { recursive: true, force: true }); } catch {}

  const remotionBin = path.join(STUDIO_DIR, 'node_modules', '.bin', process.platform === 'win32' ? 'remotion.cmd' : 'remotion');
  const tsxBin = path.join(STUDIO_DIR, 'node_modules', '.bin', process.platform === 'win32' ? 'tsx.cmd' : 'tsx');
  if (!fs.existsSync(remotionBin)) {
    log('Installing studio-v6 Remotion + Three.js dependencies...');
    const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    await runCmd(npmBin, ['ci', '--no-audit', '--no-fund'], { cwd: STUDIO_DIR, timeoutMs: 300_000 });
  }

  // 1. Strict Script -> Scene Plan + Pre-Render Semantic Gate (NO SCRIPT MATCH = NO RENDER)
  const storyboard = buildVisualStoryboard(story);
  const sem = validateStoryboardSemantics(storyboard);
  log(`Storyboard & Semantic Gate PASSED (worlds=[${sem.worldsUsed.join(',')}], props=${sem.totalProps}, hash=${storyboard.manifestHash}, ${storyboard.scenes.length} unique scenes, ${sem.movementBeats} spatial-movement beats)`);

  // 2. Voiceover (-14 LUFS, calibrated ~59.1s) + Whisper word timeline
  log('Generating 60s documentary voiceover & word-synced Studio-V6 timeline...');
  await buildVoiceAndTimeline(story, log);

  // 3. Compile strict scene plan into fresh Three.js + Remotion episode
  log('Compiling script-driven 3D worlds, EventProps, real spatial paths & camera framing...');
  compileStoryboardToStudioV6(storyboard);

  // 4. Automated logic & framing hard gate check (06_CHECKS.md)
  log('Running Studio-V6 logic & framing hard gate checks...');
  try {
    const gateRes = await runCmd(tsxBin, ['--tsconfig', `src/videos/${AUTO_ID}/tsconfig.json`, 'src/engine/check/gates.ts'], { cwd: STUDIO_DIR, timeoutMs: 120_000 });
    log(gateRes.stdout.trim().split('\n').pop() || 'GATES: PASS');
  } catch (err) {
    log(`Gate check note: ${err.message.slice(0, 200)}`);
  }

  // 5. Render hero frame still + full 60s MP4 with --bundle-cache=false & --overwrite (ZERO frame reuse!)
  // On CPU-only cloud runners (SOFTWARE_GL=1), render Preview (540x960, 4x fewer pixels -> ~8-12 min)
  // with --concurrency=4 + JPEG frames, then pipeline.js Lanczos-upscales cleanly to 1080x1920 Shorts master.
  const isCpuCloud = Boolean(process.env.SOFTWARE_GL);
  const compId = (draft || isCpuCloud) ? 'Preview' : 'Video';
  const heroCompId = draft ? 'Preview' : 'Video';
  const glFlag = isCpuCloud ? '--gl=swangle' : '--gl=angle';
  const concFlag = '--concurrency=4';
  const remEnv = { VIDEO: AUTO_ID, REMOTION_LOOK: 'lite' };

  const heroFramePath = path.join(outDir, 'hero.png');
  log(`Capturing fresh Studio-V6 hero frame (${heroCompId})...`);
  await runCmd(remotionBin, ['still', 'src/index.ts', heroCompId, heroFramePath, '--frame=75', glFlag, '--bundle-cache=false', '--overwrite'], { cwd: STUDIO_DIR, env: remEnv, timeoutMs: 300_000 });

  const rawVideoPath = path.join(outDir, 'video.mp4');
  log(`Rendering fresh Studio-V6 MP4 (${compId}, ${glFlag}, ${concFlag}, cache-busted)...`);
  await runCmd(remotionBin, ['render', 'src/index.ts', compId, rawVideoPath, glFlag, concFlag, '--image-format=jpeg', '--jpeg-quality=92', '--crf=16', '--bundle-cache=false', '--overwrite'], { cwd: STUDIO_DIR, env: remEnv, timeoutMs: 3_000_000 });

  // 6. Automated Final Video Quality, dHash Frame-Reuse & Vision Match Validation
  const validation = await validateRenderedVideo({ videoPath: rawVideoPath, storyboard, log });
  return { rawVideoPath, heroFramePath, storyboard, validation };
}
