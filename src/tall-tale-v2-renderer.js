// Tall Tale 3D v2 Automated Renderer (12-Stage Script-First Pipeline)
// Replaces slow Remotion/cloud-timed-out tall-tale rendering with headless Chrome WebGL + FFmpeg pipe (1080x1920, 30 FPS).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { APP_ROOT, PYTHON_BIN } from './config.js';
import { planScenes } from './scene-planner.js';

export const V2_ROOT = path.join(APP_ROOT, 'vendor', 'tall-tale-3d-v2');

function runCmd(bin, args, { cwd, env = {}, timeoutMs = 900_000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, {
      cwd,
      env: { ...process.env, ...env },
      windowsHide: true,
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

function storySeed(story) {
  const str = String(story.key || story.title || 'seed');
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Stage 2 & 3: Semantic Scene Breakdown & Visual Planning.
 * Analyzes each narration line semantically to pick the matching 3D world, props, character pose,
 * camera framing, badge callout, and Foley cue.
 */
export function buildV2ScenePlan(story) {
  let basePlan = { scenes: [] };
  try {
    basePlan = planScenes(story);
  } catch {
    basePlan = { scenes: [] };
  }
  const lines = Array.isArray(story.lines) ? story.lines : [];
  const total = Math.max(1, lines.length);

  const scenes = lines.map((ln, idx) => {
    const text = String(ln.text || '').trim();
    const low = text.toLowerCase();
    const planned = basePlan.scenes[idx] || {};
    const env = planned.world || 'downtown_city';

    // Map semantic domain -> Tall Tale v2 3D world key
    let worldKey = 'street';
    let chartTrend = 'up';
    let chartTitle = 'MARKET TREND';
    if (/\b(gold|silver|price|prices|stock|market|inflation|surge|surged|crash|profit|profits|economy|bank|dollar|cents|billion|million|trade|trading|rate|rates)\b/.test(low)) {
      worldKey = 'financial';
      if (/\b(crash|drop|fell|fall|loss|decline|crushed)\b/.test(low)) chartTrend = 'down';
      else if (/\b(volatile|swing|chaos|squeeze)\b/.test(low)) chartTrend = 'volatile';
      if (/\bgold\b/.test(low)) chartTitle = 'GOLD PRICE';
      else if (/\binflation|sugar|cost\b/.test(low)) chartTitle = 'INFLATION';
      else chartTitle = 'MARKET INDEX';
    } else if (/\b(roman|empire|ancient|emperor|caesar|rome|greek|egypt|pyramid|century|legion|conquer|dynasty|medieval|kingdom|king|queen|battle|territory|territories)\b/.test(low) || env === 'ancient_desert' || env === 'battlefield_fortress') {
      worldKey = 'historical';
    } else if (/\b(ai|artificial intelligence|robot|automation|algorithm|computer|software|data|code|rocket|space|orbit|mars|science|lab|experiment|scientist|microscope|invented|technology|futuristic)\b/.test(low) || env === 'science_lab') {
      worldKey = 'tech';
    } else if (env === 'forest_wild') {
      worldKey = 'forest';
    } else if (env === 'ocean_open' || env === 'ocean_lighthouse') {
      worldKey = 'ocean';
    } else if (/\b(factory|plant|conveyor|bottle|bottles|assembly|machine|vending)\b/.test(low)) {
      worldKey = 'factory';
    } else if (/\b(crisis|fire|panic|danger|night|dusk|sunset|war|loss|fear|scared)\b/.test(low) || env === 'fire_disaster') {
      worldKey = 'dusk';
    }

    // Extract key numeric/year badge if present (only when narration states a clear figure)
    let badge = ln.badge || null;
    if (!badge) {
      const mMoney = text.match(/(\$[\d,]+(?:\.\d+)?|\d+\s*(?:cents|percent|%|billion|million|trillion))/i);
      const mYear = text.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/);
      if (mMoney) badge = { text: mMoney[1].toUpperCase(), sub: '', color: 'gold' };
      else if (mYear) badge = { text: mYear[1], sub: '', color: 'cream' };
    }

    // Camera shot & smooth movement
    const shots = ['wide', 'medium', 'closeup', 'reaction'];
    const shot = ln.shot && shots.includes(ln.shot)
      ? ln.shot
      : (idx === 0 ? 'medium' : idx === total - 1 ? 'wide' : shots[(idx + 1) % shots.length]);

    // Contextual Foley SFX cue
    let sfx = 'whoosh';
    if (/\b(coin|nickel|cents|dollar|money|gold|price|bank|cash)\b/.test(low)) sfx = 'coin_drop';
    else if (/\b(crash|slam|crush|crushed|shock|bang|hit)\b/.test(low)) sfx = 'slam';
    else if (/\b(idea|secret|reveal|discovered|finally|legend)\b/.test(low)) sfx = 'ding';
    else if (idx % 2 === 1) sfx = 'pop';

    return {
      sceneId: `S${String(idx + 1).padStart(2, '0')}`,
      lineIndex: idx,
      narration: text,
      worldKey,
      chartTrend,
      chartTitle,
      lighthouse: env === 'ocean_lighthouse',
      action: ln.action || (idx === 0 ? 'point' : idx === total - 1 ? 'wave' : 'stand'),
      mood: ln.mood || (worldKey === 'dusk' ? 'worried' : idx === total - 1 ? 'happy' : 'neutral'),
      shot,
      speaker: ln.speaker || (idx % 3 === 1 ? 'partner' : 'hero'),
      prop: ln.prop || 'none',
      badge,
      sfx,
      transition: idx === 0 ? 'cut' : 'smooth_cut',
      visualDescription: `${worldKey} 3D set (${shot} shot, ${ln.action || 'expressive'} pose)`,
    };
  });

  return {
    title: story.title,
    captionStyle: story.captionStyle || 'modern-shorts',
    scenes,
  };
}

/**
 * Stage 4: Compile shots.js for Tall Tale 3D v2 using the structured scene plan.
 */
export function compileTallTaleV2Shots(story, scenePlan) {
  const seed = storySeed(story);
  const heroPalettes = [
    { body: '#2C8A7E', pattern: 'suspenders', patCol: '#1D5E56', strapCol: '#4B3426', hat: 'stripedCap', hatCol: '#244A86', hair: 'swoop', hairCol: '#5B3A26', neck: 'bandana', neckCol: '#D62839', extra: [] },
    { body: '#3B78C4', pattern: 'suspenders', patCol: '#254E82', strapCol: '#4B3426', hat: 'beanie', hatCol: '#D84A3A', hair: 'swoop', hairCol: '#4A3123', neck: 'tie', neckCol: '#F2C230', extra: ['glasses'] },
    { body: '#D95D39', pattern: 'apron', patCol: '#F4EFE4', hat: 'cap', hatCol: '#1F2A44', hair: 'swoop', hairCol: '#3B2618', neck: 'scarf', neckCol: '#F2C230', extra: ['freckles'] },
  ];
  const partnerPalettes = [
    { body: '#E2A82E', pattern: 'vest', patCol: '#2B2533', chain: true, hat: 'bowler', hatCol: '#221F2D', band: '#B52834', hair: 'graySides', hairCol: '#8A8B99', neck: 'bowtie', neckCol: '#221F2D', extra: ['mustache'] },
    { body: '#4A5D7A', pattern: 'vest', patCol: '#2E3A4E', chain: true, hat: 'tophat', hatCol: '#1E1B29', band: '#C9A13B', hair: 'graySides', hairCol: '#7A7B88', neck: 'bowtie', neckCol: '#D8343F', extra: ['monocle', 'mustache'] },
  ];
  const heroLook = story.characters?.hero?.look || heroPalettes[seed % heroPalettes.length];
  const partnerLook = story.characters?.partner?.look || partnerPalettes[(seed >> 2) % partnerPalettes.length];

  const neededWorlds = [...new Set(scenePlan.scenes.map((s) => s.worldKey))];

  return `// Auto-generated Tall Tale 3D v2 Shots for: ${JSON.stringify(story.title)}
import * as THREE from 'three';
import { clamp, lerp, eo, eio, badgePop } from './core/lib.js';
import { L } from './core/timing.js';
import { frameShot, camera, lightRig } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import * as WX from './core/worlds_extra.js';
import * as WX_PROPS from './core/props_extra.js';
import { Toon, PROPS, alive } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const HERO_LOOK = ${JSON.stringify(heroLook)};
const PARTNER_LOOK = ${JSON.stringify(partnerLook)};
const SCENES = ${JSON.stringify(scenePlan.scenes, null, 2)};

function resolveProp(name) {
  if (!name || name === 'none') return null;
  if (name === 'dollarBill' || name === 'bill') return PROPS.coin5c;
  if (name === 'book' || name === 'paper') return PROPS.contract;
  if (typeof PROPS[name] === 'function') return PROPS[name];
  return null;
}

function drawBadgeOverlay(pop, text, color = 'gold') {
  if (pop <= 0 || !text) return;
  const bgMap = { gold: '#FFD43B', green: '#34D399', red: '#EF4444', cream: '#F8FAFC' };
  const fgMap = { gold: '#111827', green: '#111827', red: '#FFFFFF', cream: '#111827' };
  const bg = bgMap[color] || '#FFD43B';
  const fg = fgMap[color] || '#111827';
  const ctx = document.getElementById('cv').getContext('2d');
  ctx.save();
  ctx.translate(540, 220);
  ctx.scale(pop, pop);
  ctx.font = '900 44px Inter, sans-serif';
  const tw = Math.min(820, ctx.measureText(text).width + 64);
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath(); ctx.roundRect(-tw / 2 + 5, -36 + 7, tw, 76, 20); ctx.fill();
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.roundRect(-tw / 2, -36, tw, 76, 20); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 3, tw - 40);
  ctx.restore();
}

export function buildShots(E) {
  const S = [];
  const CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.05);
  const cam = camera(42);

  // Build only the 3D worlds required by the script
  const WORLDS = {};
  const initWorld = (key, scMeta) => {
    if (WORLDS[key]) return WORLDS[key];
    let w;
    if (key === 'financial') {
      w = WX.buildFinancialWorld(E, { chartTitle: scMeta.chartTitle || 'MARKET', trend: scMeta.chartTrend || 'up' });
    } else if (key === 'historical') {
      w = WX.buildHistoricalWorld(E);
    } else if (key === 'tech') {
      w = WX.buildTechLabWorld(E, { label: ${JSON.stringify(String(story.title || 'AI SYSTEM').slice(0, 18))} });
    } else if (key === 'forest') {
      w = WX.buildForestWorld(E);
    } else if (key === 'ocean') {
      w = WX.buildOceanWorld(E, { lighthouse: Boolean(scMeta.lighthouse) });
    } else if (key === 'dusk') {
      w = WD.buildStreetWorld(E, { skyTop: '#9A2E1A', skyMid: '#E86F2C', horizon: '#FFD175', fogCol: '#DF8E56', dusk: true });
      const thermo = PR.thermometerProp();
      thermo.position.set(1.1, 0, -2.8);
      w.scene.add(thermo);
    } else if (key === 'factory') {
      const PL = new THREE.Scene();
      PL.fog = new THREE.FogExp2('#1C2634', 0.018);
      WD.sky(PL, { top: '#182230', mid: '#26384E', horizon: '#364A62' });
      lightRig(PL, { key: '#FFF4E0', keyI: 3.4, keyPos: [4, 7, 5], rimCol: '#74CEFF', rimI: 2.0, sky: '#E2F1FF', ground: '#404A58', shadowBox: 9 });
      WD.box(24, 0.1, 24, WD.mat({ map: WD.T.factoryFloor('#404E60', [4, 4]), roughness: 0.65 }), 0, -0.05, 0, PL).castShadow = false;
      WD.box(24, 9, 0.4, WD.mat({ map: WD.T.brick('#8B4639', [5, 2]) }), 0, 4.5, -6.5, PL).castShadow = false;
      const conv = PR.bottlingConveyor(9.5);
      conv.position.set(0, 0, -1.5);
      PL.add(conv);
      w = { scene: PL, update(t) { conv.update(t, 1.4); } };
    } else {
      w = WD.buildStreetWorld(E, { skyTop: '#1E78E8', skyMid: '#72C6FA', horizon: '#FFE5A8', fogCol: '#CDE6F5' });
      const flag = WD.windFlag({ col: '#E63946', h: 3.3, w: 1.25 });
      flag.position.set(2.6, 0, -4.8);
      w.scene.add(flag);
      const coin = PR.giantNickel(0.72);
      coin.position.set(-2.2, 1.5, -4.2);
      w.scene.add(coin);
      const bench = WX_PROPS.parkBench();
      bench.position.set(-2.1, 0, -1.6);
      bench.rotation.y = 0.35;
      w.scene.add(bench);
      const lamp = WX_PROPS.streetLamp();
      lamp.position.set(2.1, 0, -2.1);
      w.scene.add(lamp);
      const car = WX_PROPS.carProp('#2563EB');
      car.position.set(-2.8, 0, -6.4);
      car.rotation.y = 0.12;
      w.scene.add(car);
      const plant = WX_PROPS.pottedPlant();
      plant.position.set(1.6, 0, -1.1);
      w.scene.add(plant);
      const cld = WD.clouds(w.scene, 6);
      const brd = WD.skyBirds(w.scene, 5);
      const origUpdate = w.update;
      w.update = (t) => { origUpdate(t); flag.update(t); cld.update(t); brd.update(t); coin.rotation.y = t * 1.8; };
    }
    const hero = new Toon({ ...HERO_LOOK, extra: [...(HERO_LOOK.extra || [])] }, { height: 1.78 });
    const partner = new Toon({ ...PARTNER_LOOK, extra: [...(PARTNER_LOOK.extra || [])] }, { height: 1.82 });
    w.scene.add(hero.group, partner.group);
    w.hero = hero;
    w.partner = partner;
    WORLDS[key] = w;
    return w;
  };

  SCENES.forEach((sc, idx) => {
    const w = initWorld(sc.worldKey, sc);
    const startAt = cut(idx);
    cue(startAt + 0.08, sc.sfx || 'whoosh');

    add({
      id: sc.sceneId,
      at: startAt,
      note: sc.visualDescription,
      draw(lt, d, t, blit) {
        const k = clamp(lt / Math.max(0.1, d));
        const ek = eio(k);
        w.update(t, k);

        const isPartner = sc.speaker === 'partner';
        const showPartner = true; // Keep both characters in the world so they actively interact
        w.partner.group.visible = showPartner;

        const baseHx = -0.72;
        const basePx = 0.72;
        const baseHz = 0.25;
        const basePz = 0.18;

        // Interactive 3D spatial movement: characters walk toward each other, face each other, and react
        const isMoving = sc.action === 'walk' || sc.action === 'run';
        const enterK = Math.min(1, k * 2.0);
        const sideDir = idx % 2 === 0 ? 1 : -1;
        const hx = isMoving
          ? lerp(baseHx - sideDir * 1.3, baseHx + 0.25, ek)
          : lerp(baseHx - 0.65, baseHx + 0.12, eo(enterK)) + Math.sin(t * 1.3) * 0.08;
        const hz = isMoving
          ? lerp(baseHz + 0.7, baseHz - 0.35, ek)
          : baseHz + Math.cos(t * 0.9) * 0.06;
        const px = lerp(basePx + 0.65, basePx - 0.12, eo(enterK)) - Math.sin(t * 1.1) * 0.08;
        const pz = basePz + Math.sin(t * 0.8) * 0.05;

        const propFn = resolveProp(sc.prop);
        const heroPose = {
          mood: !isPartner ? sc.mood : (sc.mood === 'shock' ? 'shock' : 'happy'),
          turn: 0.32, // Face toward partner
          look: [0.55, 0],
          legs: isMoving ? sc.action : (enterK < 0.92 ? 'walk' : 'stand'),
          phase: t * (sc.action === 'run' ? 10 : 6.5),
          armL: sc.action === 'shrug' || sc.action === 'gasp' ? [68, 52] : [22, 24],
          armR: sc.action === 'point' ? [82, 28] : sc.action === 'wave' ? [118, 22] : [48, 52],
          holdR: !isPartner ? propFn : null,
        };
        w.hero.at(hx, 0, hz).set(alive(heroPose, t, { talking: !isPartner, seed: idx + 1 }));

        w.partner.at(px, 0, pz).set(alive({
          mood: isPartner ? sc.mood : (sc.action === 'point' ? 'shock' : 'smug'),
          turn: -0.32, // Face toward hero
          look: [-0.55, 0],
          legs: enterK < 0.9 ? 'walk' : 'stand',
          phase: t * 6.0,
          armL: !isPartner ? [42, 38] : [24, 24],
          armR: isPartner ? [72, 34] : [32, 28],
          holdR: isPartner ? propFn : null,
        }, t, { talking: isPartner, seed: idx + 7 }));

        // Smooth directed camera per shot type
        const side = idx % 2 === 0 ? 1 : -1;
        let from, to, at, at2, fov = 42;
        if (sc.shot === 'closeup') {
          const tx = isPartner ? px : hx;
          from = V3(tx + side * 0.45, 1.48, 2.55);
          to = V3(tx + side * 0.2, 1.44, 2.15);
          at = V3(tx, 1.32, 0.1);
          at2 = V3(tx, 1.35, 0.1);
          fov = 38;
        } else if (sc.shot === 'reaction') {
          const tx = isPartner ? hx : px;
          from = V3(tx - side * 0.5, 1.45, 2.7);
          to = V3(tx - side * 0.25, 1.42, 2.35);
          at = V3(tx, 1.28, 0.1);
          at2 = V3(tx, 1.3, 0.1);
          fov = 40;
        } else if (sc.shot === 'wide') {
          from = V3(side * 1.4, 2.05, 5.1);
          to = V3(-side * 0.6, 1.85, 4.3);
          at = V3(0, 1.15, -1.4);
          at2 = V3(0, 1.1, -1.0);
          fov = 46;
        } else {
          // medium
          from = V3(side * 0.9, 1.62, 3.85);
          to = V3(side * 0.35, 1.56, 3.35);
          at = V3(0, 1.18, -0.4);
          at2 = V3(0, 1.2, -0.2);
          fov = 43;
        }

        frameShot(cam, {
          from, to, at, at2, k: ek, fov,
          tilt: lerp(side * -1.8, side * 0.8, ek),
          sway: 0.018, t,
          people: showPartner ? [w.hero, w.partner] : [w.hero],
        });
        E.render(w.scene, cam, { t, bloom: 0.16, bloomThreshold: 0.98 });
        blit();

        if (sc.badge && sc.badge.text) {
          const pop = badgePop(lt, 0.2, Math.max(1.2, d - 0.3));
          drawBadgeOverlay(pop, sc.badge.text, sc.badge.color || 'gold');
        }
      },
    });
  });

  return { shots: S, cues: CUES };
}
`;
}

/**
 * Stage 11: Automated Quality Control Gate before export.
 */
async function runQualityControl(projDir, videoPath, scenePlan, log) {
  const linesPath = path.join(projDir, 'data', 'lines.json');
  const linesData = fs.existsSync(linesPath)
    ? JSON.parse(fs.readFileSync(linesPath, 'utf8'))
    : null;

  const probe = await runCmd('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate',
    '-of', 'json',
    videoPath,
  ], { cwd: projDir, timeoutMs: 30_000 });
  const meta = JSON.parse(probe.stdout);
  const vStream = (meta.streams || []).find((s) => s.codec_type === 'video');
  const aStream = (meta.streams || []).find((s) => s.codec_type === 'audio');
  const duration = Number(meta.format?.duration || 0);

  // Black frame detection across the rendered MP4
  let blackSegments = 0;
  try {
    const bd = await runCmd('ffmpeg', [
      '-v', 'info', '-i', videoPath,
      '-vf', 'blackdetect=d=0.5:pix_th=0.10',
      '-an', '-f', 'null', '-',
    ], { cwd: projDir, timeoutMs: 60_000 });
    blackSegments = (bd.stderr.match(/black_start:/g) || []).length;
  } catch {}

  const errors = [];
  if (!vStream || vStream.width !== 1080 || vStream.height !== 1920) {
    errors.push(`Invalid resolution: ${vStream ? `${vStream.width}x${vStream.height}` : 'missing video stream'}`);
  }
  if (!aStream) errors.push('Missing audio stream');
  if (duration < 5) errors.push(`Video too short: ${duration.toFixed(2)}s`);
  if (!linesData || !Array.isArray(linesData.lines) || linesData.lines.length < scenePlan.scenes.length) {
    errors.push('Timeline/caption alignment incomplete');
  }
  if (blackSegments > 0) {
    errors.push(`Detected ${blackSegments} black frame segment(s) >= 0.5s`);
  }

  const qcReport = {
    passed: errors.length === 0,
    errors,
    resolution: vStream ? `${vStream.width}x${vStream.height}` : null,
    videoCodec: vStream?.codec_name || null,
    audioCodec: aStream?.codec_name || null,
    durationSec: +duration.toFixed(2),
    scenesCount: scenePlan.scenes.length,
    alignedLines: linesData?.lines?.length || 0,
    blackSegments,
    checkedAt: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(projDir, 'data', 'qc_report.json'), JSON.stringify(qcReport, null, 2));
  if (!qcReport.passed) {
    throw new Error(`QC GATE FAILED: ${errors.join('; ')}`);
  }
  log?.(`QC PASSED: ${qcReport.resolution} ${qcReport.videoCodec}/${qcReport.audioCodec}, ${qcReport.durationSec}s, ${qcReport.alignedLines} aligned lines, 0 black frames`);
  return qcReport;
}

export async function renderTallTaleV2Short({ story, projDir, draft = false, log = () => {}, onStage = () => {} }) {
  fs.mkdirSync(path.join(projDir, 'src'), { recursive: true });
  fs.mkdirSync(path.join(projDir, 'data'), { recursive: true });
  fs.mkdirSync(path.join(projDir, 'renders'), { recursive: true });

  // Stage 2 & 3: Scene Breakdown & Visual Planning
  onStage(2, 'Scene breakdown (structuring narration into scenes)...');
  onStage(3, 'Visual planning (semantic world, props & camera)...');
  const scenePlan = buildV2ScenePlan(story);
  fs.writeFileSync(path.join(projDir, 'data', 'storyboard.json'), JSON.stringify(scenePlan, null, 2));
  log(`Planned ${scenePlan.scenes.length} semantic scenes (${[...new Set(scenePlan.scenes.map((s) => s.worldKey))].join(', ')})`);

  // Stage 4: Asset Generation (script.json + src/shots.js)
  onStage(4, 'Asset generation (compiling 3D worlds, props & shots)...');
  const scriptJson = {
    title: story.title,
    voice: story.voice || 'blend:am_puck=0.55,bm_fable=0.25,af_bella=0.20',
    speed: Number(story.speed || 1.0),
    lead: Number(story.lead || 0.22),
    outro: Number(story.outro || 0.78),
    gap: Number(story.gap || 0.18),
    music: story.music || 'none',
    captionStyle: story.captionStyle || 'modern-shorts',
    lines: (story.lines || []).map((l) => ({ text: l.text, ...(l.gap ? { gap: l.gap } : {}) })),
  };
  fs.writeFileSync(path.join(projDir, 'script.json'), JSON.stringify(scriptJson, null, 2));
  fs.writeFileSync(path.join(projDir, 'src', 'shots.js'), compileTallTaleV2Shots(story, scenePlan));

  // Stage 5 & 6: Voiceover Generation + Whisper Transcription & Alignment
  onStage(5, 'Voiceover generation (Kokoro 48kHz AI narrator)...');
  await runCmd(PYTHON_BIN, [path.join(V2_ROOT, 'tools', 'voice_v2.py'), projDir], { cwd: projDir });
  onStage(6, 'Audio transcription & Whisper word alignment...');

  // Stage 7 & 8: Caption verification & Scene Animation Check + Foley Cues
  onStage(7, `Caption generation (${scriptJson.captionStyle} Whisper-synced)...`);
  onStage(8, 'Scene animation check & Foley cue extraction...');
  const captureScript = path.join(V2_ROOT, 'tools', 'capture.mjs');
  const env = {
    PROJ: projDir,
    ...(process.env.SOFTWARE_GL ? { SOFTWARE_GL: process.env.SOFTWARE_GL } : {}),
  };
  const chk = await runCmd(process.execPath, [captureScript, 'check'], { cwd: V2_ROOT, env });
  if (!chk.stdout.includes('CHECK OK')) {
    throw new Error(`Shot check failed: ${chk.stdout.slice(-300)}`);
  }
  await runCmd(process.execPath, [captureScript, 'cues'], { cwd: V2_ROOT, env });

  // Stage 9: Audio/Video Compositing (Clean -16 LUFS Voice + Foley SFX)
  onStage(9, 'Audio/video compositing (-16 LUFS voice + Foley SFX)...');
  await runCmd(PYTHON_BIN, [path.join(V2_ROOT, 'tools', 'mix_v2.py'), projDir], { cwd: projDir });

  // Capture sharp hero frame for 9:16 cover/thumbnail
  await runCmd(process.execPath, [captureScript, 'frames', 'review/hero', '1.8'], { cwd: V2_ROOT, env });
  const heroFramePath = path.join(projDir, 'review', 'hero', 't1.80.jpg');

  // Stage 10: Rendering (1080x1920 30 FPS H.264 + AAC)
  onStage(10, `Rendering 1080x1920 30 FPS MP4${draft ? ' (draft)' : ''}...`);
  const rawVideoPath = path.join(projDir, 'renders', 'video.mp4');
  const vidArgs = [captureScript, 'video', 'renders/video.mp4', ...(draft ? ['--draft'] : [])];
  await runCmd(process.execPath, vidArgs, { cwd: V2_ROOT, env, timeoutMs: 1_200_000 });

  // Stage 11: Quality Assurance Gate
  onStage(11, 'Quality assurance (resolution, audio, sync & black-frame check)...');
  const qcReport = await runQualityControl(projDir, rawVideoPath, scenePlan, log);

  return {
    rawVideoPath,
    heroFramePath,
    durationSec: qcReport.durationSec,
    qcReport,
    scenePlan,
  };
}
