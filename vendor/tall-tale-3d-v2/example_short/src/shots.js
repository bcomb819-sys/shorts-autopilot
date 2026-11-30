// Tall Tale 3D v2 Showcase Short: "Why Coca-Cola Cost Five Cents for 70 Years"
// Upgraded 1920s Steam Locomotive + Coca-Cola Freight Car, LatheGeometry Contoured Bottles,
// Unclipped Centered Hand Props, Clean Verbatim Subtitles, and 3-Act Visual Storytelling.
import * as THREE from 'three';
import { clamp, lerp, eo, badgePop, springPop } from './core/lib.js';
import { L } from './core/timing.js';
import { frameShot, lightRig, camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS, alive } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

const LOOKS = {
  clerk: {
    body: '#2C8A7E', pattern: 'suspenders', patCol: '#1D5E56', strapCol: '#4B3426',
    hat: 'stripedCap', hatCol: '#244A86', hair: 'swoop', hairCol: '#5B3A26',
    neck: 'bandana', neckCol: '#D62839', extra: [],
  },
  boss: {
    body: '#E2A82E', pattern: 'vest', patCol: '#2B2533', chain: true,
    hat: 'bowler', hatCol: '#221F2D', band: '#B52834', hair: 'graySides', hairCol: '#8A8B99',
    neck: 'bowtie', neckCol: '#221F2D', extra: ['mustache'],
  },
};

const mkToon = (k, opts) => new Toon({ ...LOOKS[k], extra: [...(LOOKS[k].extra || [])] }, opts);

export function buildShots(E) {
  const S = [];
  const CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(42);

  // ============== SET 1: HISTORIC COBBLESTONE STREET + STEAM LOCOMOTIVE ==============
  const ST = WD.buildStreetWorld(E, { skyTop: '#2374DE', skyMid: '#7AC4F5', horizon: '#FCE4B4', fogCol: '#C9DFEE' });
  ST.scene.add(PR.streetRails(65, 0));
  const train = PR.colaTrain();
  ST.scene.add(train);
  const nickel = PR.giantNickel(0.76);
  nickel.position.set(0.95, 1.48, -3.4);
  ST.scene.add(nickel);
  const flag = WD.windFlag({ col: '#2E6FE4', h: 3.1, w: 1.15 });
  flag.position.set(2.8, 0, -5.0);
  ST.scene.add(flag);

  const stClerk = mkToon('clerk', { height: 1.76 });
  const stBoss = mkToon('boss', { height: 1.82 });
  ST.scene.add(stClerk.group, stBoss.group);

  // ============== SET 2: BOTTLING PLANT WITH CONTOURED COKE BOTTLES ==============
  const PL = new THREE.Scene();
  PL.fog = new THREE.FogExp2('#1C2634', 0.018);
  WD.sky(PL, { top: '#182230', mid: '#26384E', horizon: '#364A62' });
  lightRig(PL, { key: '#FFF4E0', keyI: 3.4, keyPos: [4, 7, 5], rimCol: '#74CEFF', rimI: 2.0, sky: '#E2F1FF', ground: '#404A58', shadowBox: 9 });
  const plFloor = WD.box(24, 0.1, 24, WD.mat({ map: WD.T.factoryFloor('#404E60', [4, 4]), roughness: 0.65 }), 0, -0.05, 0, PL);
  plFloor.castShadow = false;
  const plWall = WD.box(24, 9, 0.4, WD.mat({ map: WD.T.brick('#8B4639', [5, 2]) }), 0, 4.5, -6.5, PL);
  plWall.castShadow = false;
  for (let x = -3; x <= 3; x += 3) {
    WD.cyl(0.4, 0.6, 0.34, WD.mat({ color: '#2E5A44', roughness: 0.4 }), x, 4.3, -2.5, PL, 12);
    const glw = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.2, 0.7) }));
    glw.position.set(x, 4.08, -2.5);
    PL.add(glw);
  }
  const conveyor = PR.bottlingConveyor(9.5);
  conveyor.position.set(0, 0, -0.8);
  conveyor.rotation.y = -0.25;
  PL.add(conveyor);
  const plNickel = PR.giantNickel(0.9);
  plNickel.position.set(-0.95, 2.35, -4.0);
  PL.add(plNickel);
  const plClerk = mkToon('clerk', { height: 1.76 });
  plClerk.at(0.45, 0, -1.7);
  PL.add(plClerk.group);

  // ============== SET 3: 1953 INFLATION HEAT STREET + VENDING ==============
  const HT = WD.buildStreetWorld(E, { skyTop: '#B5381E', skyMid: '#EB7832', horizon: '#FFD175', fogCol: '#E5945A', dusk: true });
  HT.scene.add(PR.streetRails(65, 0));
  const thermo = PR.thermometerProp();
  thermo.position.set(0.82, 0, -2.6);
  thermo.rotation.y = -0.22;
  HT.scene.add(thermo);
  const cal1953 = PR.yearCalendar('1953', 'SUGAR SURGE');
  cal1953.position.set(-0.85, 0.3, -3.5);
  cal1953.rotation.y = 0.2;
  HT.scene.add(cal1953);
  const htFlag = WD.windFlag({ col: '#D62839', h: 2.8, w: 1.1 });
  htFlag.position.set(-2.5, 0, -4.8);
  HT.scene.add(htFlag);

  const vend = new THREE.Group();
  WD.box(1.25, 2.2, 0.9, WD.mat({ color: '#C92030', roughness: 0.35 }), 0, 1.1, 0, vend);
  WD.box(1.05, 0.8, 0.08, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.12, 0.92) }), 0, 1.55, 0.46, vend);
  const slot = WD.box(0.24, 0.32, 0.08, new THREE.MeshStandardMaterial({ color: '#D6DAE3', metalness: 0.78, roughness: 0.25 }), 0.32, 0.95, 0.46, vend);
  slot.castShadow = false;
  vend.position.set(-1.05, 0, -1.85);
  vend.rotation.y = 0.36;
  HT.scene.add(vend);

  const htBoss = mkToon('boss', { height: 1.82 });
  const htClerk = mkToon('clerk', { height: 1.76 });
  HT.scene.add(htBoss.group, htClerk.group);

  // ============== ACT 1: HOOK (Lines 0–2) ==============

  // S01 (L0): Kneeling clerk beside rails holding contoured Coke bottle & 5c coin as Coca-Cola steam train chugs closer!
  add({
    id: 'S01',
    at: 0,
    note: 'ACT 1 HOOK: Kneeling clerk with contoured Coke bottle & 5c coin; steam locomotive approaching',
    draw(lt, d, t, blit) {
      const k = clamp(lt / d);
      ST.update(t);
      train.update(t, 5.2);
      train.position.set(0, 0.04, lerp(-25, -9.5, eo(k)));
      nickel.rotation.y = t * 2.2;
      nickel.position.set(1.25, 1.58, -4.4);
      flag.update(t);
      stBoss.group.visible = false;

      stClerk.at(-0.82, 0, 0.35).set(alive({
        mood: 'smug',
        turn: 0.2,
        look: [0.5, -0.1],
        legs: 'kneel',
        lean: 5,
        armL: [24, 34],
        armR: [64, 34],
        holdL: PROPS.coin5c,
        holdR: PROPS.cokeBottle,
      }, t, { talking: true, seed: 1 }));

      frameShot(cam, {
        from: V3(-1.82, 1.18, 3.65),
        to: V3(-1.42, 1.32, 2.85),
        at: V3(-0.30, 0.96, -2.5),
        at2: V3(-0.46, 1.08, -1.2),
        k, fov: 43, tilt: lerp(-4.5, -1.5, k), sway: 0.022, t,
        people: [stClerk],
      });
      E.render(ST.scene, cam, { t, bloom: 0.18, bloomThreshold: 0.98 });
      blit();
    },
  });
  cue(0.15, 'bell');
  cue(0.8, 'whoosh');

  // S02 (L1): Swooping crane sweep over street showing full steam engine + "Coca-Cola DELIVERY 5c" freight car + spinning nickel!
  {
    const st = cut(1);
    add({
      id: 'S02',
      at: st,
      note: 'ACT 1 HOOK: Crane sweep over steam locomotive & Coca-Cola delivery car',
      draw(lt, d, t, blit) {
        const k = clamp(lt / d);
        ST.update(t);
        train.update(t, 5.6);
        train.position.set(0, 0.04, lerp(-9.5, -3.5, k));
        nickel.rotation.y = t * 3.0;
        nickel.position.set(1.1, 1.55 + Math.sin(t * 3.5) * 0.1, -3.2);
        flag.update(t);
        stClerk.at(-1.12, 0, 0.25).set(alive({ mood: 'proud', turn: 0.25, look: [0.4, -0.1], armR: [105, 24], holdR: PROPS.cokeBottle }, t, { talking: true, seed: 2 }));

        frameShot(cam, {
          from: V3(2.45, 3.85, 3.85),
          to: V3(1.55, 2.15, 2.55),
          at: V3(0.05, 1.45, -3.8),
          at2: V3(0.25, 1.5, -4.2),
          k, fov: 45, tilt: lerp(3.5, 0, k), sway: 0.02, t,
          people: [stClerk],
        });
        E.render(ST.scene, cam, { t, bloom: 0.18, bloomThreshold: 0.98 });
        blit();
      },
    });
    cue(st + 0.15, 'coin_drop', { dur: 0.7 });
  }

  // S03 (L2): Hook question — Diagonal portrait two-shot banter (Boss & Clerk facing each other)
  {
    const st = cut(2);
    add({
      id: 'S03',
      at: st,
      note: 'ACT 1 HOOK END: Expressive two-shot questioning how 5c survived',
      draw(lt, d, t, blit) {
        const k = clamp(lt / d);
        ST.update(t);
        train.update(t, 4.0);
        train.position.set(0, 0.04, -15);
        flag.update(t);
        stBoss.group.visible = true;

        stClerk.at(-0.46, 0, 0.35).set(alive({
          mood: 'sly', turn: 0.26, look: [0.85, 0], legs: 'cross',
          armL: [18, 22], armR: [54, 48 + Math.sin(t * 7) * 14], holdR: PROPS.coin5c,
        }, t, { talking: true, seed: 3 }));

        stBoss.at(0.48, 0, -0.35).set(alive({
          mood: 'shock', turn: -0.26, look: [-0.85, 0], lean: -5,
          armL: [52, 32 + Math.cos(t * 8) * 16], armR: [34, 18], holdR: PROPS.cane,
        }, t, { talking: false, seed: 4 }));

        frameShot(cam, {
          from: V3(0.45, 1.38, 4.35),
          to: V3(-0.15, 1.46, 3.75),
          at: V3(0.0, 1.15, -0.05),
          k, fov: 44, tilt: -1.8, sway: 0.022, t,
          people: [stClerk, stBoss],
        });
        E.render(ST.scene, cam, { t, bloom: 0.16, bloomThreshold: 0.98 });
        blit();
      },
    });
    cue(st + 0.05, 'whoosh');
  }

  // ============== ACT 2: STORY BODY (Lines 3–9) ==============

  // S04 (L3-L4): 1899 $1 Contract — Both props held INWARD toward center (paper 100% visible & unclipped!)
  {
    const st = cut(3);
    const dur4 = cut(5) - st;
    add({
      id: 'S04',
      at: st,
      note: 'ACT 2 BODY: 1899 lawyers buy bottling rights for $1 forever (inward unclipped contract)',
      draw(lt, d, t, blit) {
        const k = clamp(lt / dur4);
        ST.update(t);
        train.position.set(0, 0.04, -17);
        flag.update(t);
        stBoss.group.visible = true;

        // Clerk on left holds $1 DEAL inward with right arm toward Boss/center
        stClerk.at(-0.46, 0, 0.35).set(alive({
          mood: 'laugh', turn: 0.25, look: [0.75, 0],
          armL: [18, 16], armR: [66, 32],
          holdR: PROPS.contract('$1 DEAL'),
        }, t, { talking: true, seed: 6 }));

        // Boss on right holds cashFan inward with left arm toward Clerk/center
        stBoss.at(0.50, 0, -0.45).set(alive({
          mood: 'smug', turn: -0.25, look: [-0.75, 0.1],
          armL: [62, 32], armR: [30, 18],
          holdL: PROPS.cashFan, holdR: PROPS.cane,
        }, t, { talking: false, seed: 5 }));

        frameShot(cam, {
          from: V3(-0.45, 1.48, 4.35),
          to: V3(0.2, 1.42, 3.65),
          at: V3(0.0, 1.18, -0.05),
          k, fov: 44, tilt: lerp(1.8, -1.5, k), sway: 0.02, t,
          people: [stClerk, stBoss],
        });
        E.render(ST.scene, cam, { t, bloom: 0.16, bloomThreshold: 0.98 });
        blit();

        if (t >= L(4) - 0.1) {
          badgePop('1899  ·  $1 CONTRACT', 540, 290, {
            bg: '#2E6A44', fg: '#FFD43B', border: '#09090E', rot: -0.04,
            sc: springPop(t - L(4), 14, 6), alpha: clamp((t - L(4) + 0.1) * 6),
          });
        }
      },
    });
    cue(L(4) - 0.02, 'cash_register');
  }

  // S05 (L5): BOTTLING PLANT! Contoured Coke bottles rushing smoothly down conveyor belt!
  {
    const st = cut(5);
    add({
      id: 'S05',
      at: st,
      note: 'ACT 2 BODY: Contoured Coca-Cola glass bottles rushing along plant conveyor belt',
      draw(lt, d, t, blit) {
        const k = clamp(lt / d);
        conveyor.update(t, 2.2);
        plNickel.rotation.y = t * 2.6;
        plClerk.set(alive({
          mood: 'happy', turn: -0.2, look: [-0.45, 0.3], legs: 'stand', lean: -5,
          armL: [52 + Math.sin(t * 10) * 18, 40], armR: [75, 25 + Math.cos(t * 10) * 18],
          holdL: PROPS.wrench, holdR: PROPS.cokeBottle,
        }, t, { talking: true, seed: 7 }));

        frameShot(cam, {
          from: V3(2.25, 2.25, 3.1),
          to: V3(-0.55, 1.98, 3.35),
          at: V3(0.15, 1.05, -1.2),
          k, fov: 44, tilt: lerp(-2.2, 1.4, k), sway: 0.02, t,
          people: [plClerk],
        });
        E.render(PL, cam, { t, bloom: 0.20, bloomThreshold: 0.98 });
        blit();
      },
    });
    cue(st + 0.06, 'whoosh');
  }

  // S06 (L6): Vending machine close-up locking in single nickel!
  {
    const st = cut(6);
    add({
      id: 'S06',
      at: st,
      note: 'ACT 2 BODY: Vending machine accepting single 5c nickel coin',
      draw(lt, d, t, blit) {
        const k = clamp(lt / d);
        HT.update(t);
        htFlag.update(t);
        thermo.set(0.25);
        htBoss.group.visible = false;
        htClerk.group.visible = true;

        htClerk.at(0.18, 0, -0.35).set(alive({
          mood: 'proud', turn: -0.24, look: [-0.65, 0.1], legs: 'lean', lean: -6,
          armL: [72, 34], armR: [28, 22], holdL: PROPS.coin5c,
        }, t, { talking: true, seed: 61 }));

        frameShot(cam, {
          from: V3(1.15, 1.48, 2.95),
          to: V3(0.35, 1.42, 2.45),
          at: V3(-0.22, 1.2, -1.0),
          k, fov: 43, tilt: lerp(1.5, -1.5, k), sway: 0.02, t,
          people: [htClerk],
        });
        E.render(HT.scene, cam, { t, bloom: 0.2, bloomThreshold: 0.96, warm: 0.03 });
        blit();
      },
    });
    cue(st + 0.08, 'pop');
  }

  // S07 (L7-L8): 1953 Inflation — Sweating Boss next to surging brass thermometer + begging for 7c coin!
  {
    const st = cut(7);
    const dur7 = cut(9) - st;
    add({
      id: 'S07',
      at: st,
      note: 'ACT 2 BODY: 1953 sugar inflation surges thermometer; sweating Boss asks for 7c coin',
      draw(lt, d, t, blit) {
        const k = clamp(lt / dur7);
        HT.update(t);
        htFlag.update(t);
        thermo.set(lerp(0.28, 0.98, eo(k)));
        htClerk.group.visible = false;
        htBoss.group.visible = true;

        htBoss.at(-0.22, 0, -0.35).set(alive({
          mood: 'worried', sweat: 1.0, turn: 0.2, look: [0.65, -0.15], lean: -5,
          armL: [24, 18], armR: [128, 44 + Math.sin(t * 11) * 12],
          holdL: PROPS.cane, holdR: PROPS.handkerchief,
        }, t, { talking: true, energy: 1.25, seed: 8 }));

        frameShot(cam, {
          from: V3(-0.15, 1.48, 3.85),
          to: V3(0.25, 1.58, 3.15),
          at: V3(0.22, 1.3, -1.6),
          k, fov: 44, tilt: lerp(2.5, -1.5, k), sway: 0.024, t,
          people: [htBoss],
        });
        E.render(HT.scene, cam, { t, bloom: 0.22, bloomThreshold: 0.96, warm: 0.06, sat: 1.2 });
        blit();

        if (t >= L(8) - 0.1) {
          badgePop('1953  ·  7¢ REQUESTED', 540, 290, {
            bg: '#B52834', fg: '#FFD43B', border: '#09090E', rot: 0.03,
            sc: springPop(t - L(8), 15, 6.5), alpha: clamp((t - L(8) + 0.1) * 6),
          });
        }
      },
    });
    cue(st + 0.06, 'slam');
    cue(L(8) + 0.05, 'pop');
  }

  // S08 (L9): 10c = Double Price Shock! Two-shot reaction by vending machine
  {
    const st = cut(9);
    add({
      id: 'S08',
      at: st,
      note: 'ACT 2 CLIMAX: Jumping to 10c doubles the price; both executives shocked',
      draw(lt, d, t, blit) {
        const k = clamp(lt / d);
        HT.update(t);
        htFlag.update(t);
        thermo.set(0.98);
        htClerk.group.visible = true;
        htBoss.group.visible = true;

        const slamHit = lt < 0.35;
        htClerk.at(0.1, 0, -0.45).set(alive({
          mood: 'shock', sweat: 1, turn: -0.22, look: [-0.65, 0.1], legs: 'lean', lean: -7,
          armL: [85 + (slamHit ? 22 : Math.sin(t * 14) * 12), 30], armR: [30, 20],
          holdL: PROPS.coin5c,
        }, t, { talking: true, energy: 1.25, seed: 9 }));

        htBoss.at(0.56, 0, -1.15).set(alive({
          mood: 'angry', turn: -0.25, look: [-0.75, 0],
          armL: [62, 42], armR: [25, 18], holdR: PROPS.cane,
        }, t, { talking: false, seed: 10 }));

        frameShot(cam, {
          from: V3(0.85, 1.48, 3.55),
          to: V3(0.25, 1.42, 2.95),
          at: V3(0.05, 1.2, -1.0),
          k, fov: 45, tilt: slamHit ? 4.2 : -2.0,
          shake: slamHit ? 0.04 : 0, sway: 0.022, t,
          people: [htClerk, htBoss],
        });
        E.render(HT.scene, cam, { t, bloom: 0.22, bloomThreshold: 0.96, warm: 0.05 });
        blit();

        badgePop('10¢ = 2X PRICE!', 540, 290, {
          bg: '#1F1C33', fg: '#FF5A5F', border: '#FFD43B', rot: -0.04,
          sc: springPop(lt, 16, 6), alpha: 1,
        });
      },
    });
    cue(st + 0.04, 'thud');
  }

  // ============== ACT 3: CONCLUSION (Lines 10–11) ==============

  // S09 (L10-L11): Sweeping Golden Finale — Steaming Coca-Cola locomotive rolls past cheering duo & gleaming 5c nickel!
  {
    const st = cut(10);
    add({
      id: 'S09',
      at: st,
      note: 'ACT 3 CONCLUSION: Golden sunset pull-back past cheering duo, Coca-Cola train & legend badge',
      draw(lt, d, t, blit) {
        const k = clamp(lt / d);
        ST.update(t);
        train.update(t, 4.8);
        train.position.set(0, 0.04, lerp(-12.5, -5.2, eo(k)));
        nickel.rotation.y = t * 3.8;
        nickel.position.set(0, 2.45, -2.3);
        flag.update(t);
        stBoss.group.visible = true;

        stClerk.at(-0.52, 0, 0.35).set(alive({
          mood: 'laugh', turn: 0.2, look: [0.3, -0.15],
          legs: k > 0.38 && k < 0.65 ? 'jump' : 'stand',
          armL: [115, 24], armR: [95, 30], holdR: PROPS.cokeBottle,
        }, t, { talking: true, energy: 1.2, seed: 11 }));

        stBoss.at(0.55, 0, 0.25).set(alive({
          mood: 'happy', turn: -0.2, look: [-0.3, -0.1],
          armL: [35, 18], armR: [120, 22], holdL: PROPS.cane, holdR: PROPS.coin5c,
        }, t, { talking: false, energy: 1.15, seed: 12 }));

        frameShot(cam, {
          from: V3(0.05, 1.38, 3.25),
          to: V3(0.35, 2.25, 5.25),
          at: V3(0.0, 1.35, -0.8),
          at2: V3(0.0, 1.48, -1.9),
          k, fov: 44, tilt: lerp(-2.2, 0, k), sway: 0.02, t,
          people: [stClerk, stBoss],
        });
        E.render(ST.scene, cam, { t, bloom: 0.2, bloomThreshold: 0.98, warm: 0.04 });
        blit();

        if (t >= L(11) - 0.1) {
          badgePop('1886–1959  ·  5¢ LEGEND', 540, 290, {
            bg: '#0E1A2B', fg: '#FFD43B', border: '#FFD43B',
            sc: springPop(t - L(11), 13, 6.5), alpha: clamp((t - L(11) + 0.1) * 5),
          });
        }
      },
    });
    cue(st + 0.1, 'ding');
  }

  return { shots: S, cues: CUES };
}
