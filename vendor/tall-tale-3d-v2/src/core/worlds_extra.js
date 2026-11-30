// Extra 3D Worlds for Tall Tale 3D v2:
// Financial Vault/Exchange, Historical/Roman Plaza, AI/Tech Lab, Forest Wilderness, Ocean/Coast, Interior Office.
import * as THREE from 'three';
import { lightRig } from './engine.js';
import { box, cyl, mat, T, sky, clouds, skyBirds, windFlag } from './world.js';
import {
  animatedChart,
  goldBullionStack,
  hologramScreen,
  romanColumnsAndArch,
  mapTable,
  cargoShip,
  lighthouseTower,
  pineTree,
  rocketProp,
} from './props_extra.js';

export function buildFinancialWorld(E, { chartTitle = 'GOLD & MARKETS', trend = 'up' } = {}) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#141E30', 0.014);
  sky(scene, { top: '#0F172A', mid: '#1E293B', horizon: '#334155' });
  lightRig(scene, {
    key: '#FFF3D6', keyI: 3.3, keyPos: [5, 9, 6],
    rimCol: '#FBBF24', rimI: 2.1, sky: '#E2E8F0', ground: '#1E293B', shadowBox: 11,
  });

  // Polished marble trading floor
  const floor = box(30, 0.2, 30, mat({ color: '#1E293B', roughness: 0.32, metalness: 0.15 }), 0, -0.1, 0, scene);
  floor.castShadow = false;
  const backWall = box(28, 10, 0.5, mat({ color: '#0F172A', roughness: 0.5 }), 0, 5, -7.5, scene);
  backWall.castShadow = false;

  // Marble pillars
  const pillarMat = mat({ color: '#CBD5E1', roughness: 0.45 });
  [-5.2, 5.2].forEach((x) => {
    cyl(0.45, 0.5, 8.5, pillarMat, x, 4.25, -5.2, scene, 16);
  });

  const chart = animatedChart({ title: chartTitle, trend, color: trend === 'down' ? '#EF4444' : '#22D47E' });
  chart.position.set(0, 0.4, -4.8);
  scene.add(chart);

  const gold = goldBullionStack();
  gold.position.set(2.1, 0, -2.5);
  gold.rotation.y = -0.35;
  scene.add(gold);

  return {
    scene,
    chart,
    gold,
    update(t, k = 1) {
      chart.update(t, k);
      gold.update(t);
    },
  };
}

export function buildHistoricalWorld(E) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#E2B988', 0.012);
  sky(scene, { top: '#2E67B8', mid: '#7AB8E8', horizon: '#F8D49D' });
  lightRig(scene, {
    key: '#FFE7BF', keyI: 3.6, keyPos: [6, 10, 6],
    rimCol: '#FFBD73', rimI: 1.9, sky: '#FFF2DA', ground: '#A67C52', shadowBox: 12,
  });

  const sand = box(40, 0.2, 40, mat({ map: T.pebbles('#C7A67B', [8, 8]), roughness: 0.9 }), 0, -0.1, 0, scene);
  sand.castShadow = false;

  const arch = romanColumnsAndArch();
  arch.position.set(0, 0, -5.5);
  scene.add(arch);

  const tbl = mapTable();
  tbl.position.set(-1.6, 0, -2.2);
  tbl.rotation.y = 0.25;
  scene.add(tbl);

  const banner = windFlag({ col: '#991B1B', h: 3.8, w: 1.3 });
  banner.position.set(2.9, 0, -4.2);
  scene.add(banner);

  const cld = clouds(scene, 7);
  const brd = skyBirds(scene, 4);

  return {
    scene,
    banner,
    update(t) {
      banner.update(t);
      cld.update(t);
      brd.update(t);
    },
  };
}

export function buildTechLabWorld(E, { label = 'AI WORKFLOW' } = {}) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#0B1324', 0.015);
  sky(scene, { top: '#081020', mid: '#10213D', horizon: '#1A3459' });
  lightRig(scene, {
    key: '#E0F2FE', keyI: 3.1, keyPos: [4, 8, 5],
    rimCol: '#38BDF8', rimI: 2.4, sky: '#BAE6FD', ground: '#0F172A', shadowBox: 10,
  });

  const floor = box(28, 0.2, 28, mat({ color: '#162033', roughness: 0.35, metalness: 0.2 }), 0, -0.1, 0, scene);
  floor.castShadow = false;
  const wall = box(28, 10, 0.4, mat({ color: '#0F172A', roughness: 0.5 }), 0, 5, -6.8, scene);
  wall.castShadow = false;

  const holo = hologramScreen({ label, accent: '#38BDF8' });
  holo.position.set(0, 0, -3.8);
  scene.add(holo);

  const rocket = rocketProp();
  rocket.position.set(2.3, 0.1, -3.4);
  rocket.scale.setScalar(0.65);
  scene.add(rocket);

  return {
    scene,
    holo,
    rocket,
    update(t) {
      holo.update(t);
      rocket.update(t);
    },
  };
}

export function buildForestWorld(E) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#9BBF9E', 0.016);
  sky(scene, { top: '#2472CA', mid: '#78C2EE', horizon: '#E6F2DC' });
  lightRig(scene, {
    key: '#FFF5DA', keyI: 3.4, keyPos: [6, 10, 6],
    rimCol: '#B6EB8C', rimI: 1.7, sky: '#E2F6FF', ground: '#4B5E42', shadowBox: 12,
  });

  const ground = box(40, 0.2, 40, mat({ map: T.pebbles('#5F7A52', [10, 10]), roughness: 0.92 }), 0, -0.1, 0, scene);
  ground.castShadow = false;
  const trail = box(2.4, 0.06, 36, mat({ map: T.pebbles('#8F7356', [2, 10]), roughness: 0.95 }), 0, 0.02, 0, scene);
  trail.castShadow = false;

  [
    [-3.2, -2.5, 4.6], [3.1, -3.0, 5.1], [-4.5, -6.2, 5.4], [4.2, -6.8, 4.8],
    [-2.4, -9.5, 5.8], [2.6, -10.2, 5.2], [-6.0, -4.0, 4.4], [5.8, -4.5, 4.7],
  ].forEach(([x, z, h], i) => {
    const tr = pineTree(h, i % 2 ? '#1F5238' : '#2C6A48');
    tr.position.set(x, 0, z);
    scene.add(tr);
  });

  const cld = clouds(scene, 6);
  const brd = skyBirds(scene, 5);

  return {
    scene,
    update(t) {
      cld.update(t);
      brd.update(t);
    },
  };
}

export function buildOceanWorld(E, { lighthouse = false } = {}) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#9ACCE8', 0.013);
  sky(scene, { top: '#1B68C4', mid: '#63B8EB', horizon: '#DCEFFA' });
  lightRig(scene, {
    key: '#FFF8E2', keyI: 3.5, keyPos: [6, 10, 6],
    rimCol: '#8BE2FF', rimI: 2.0, sky: '#E6F5FF', ground: '#1E5278', shadowBox: 12,
  });

  const sea = box(60, 0.4, 60, mat({ color: '#1B6E9C', roughness: 0.25, metalness: 0.1 }), 0, -0.25, -10, scene);
  sea.castShadow = false;
  // Wooden pier deck in foreground
  const deck = box(5.5, 0.35, 7.5, mat({ map: T.planks('#7D5031', [2, 3]), roughness: 0.85 }), 0, 0.1, 1.5, scene);
  deck.castShadow = false;

  const ship = cargoShip();
  ship.position.set(1.6, 0, -8.5);
  ship.rotation.y = 0.25;
  scene.add(ship);

  if (lighthouse) {
    const lh = lighthouseTower();
    lh.position.set(-3.4, 0, -7.2);
    scene.add(lh);
  }

  const cld = clouds(scene, 7);
  const brd = skyBirds(scene, 6);

  return {
    scene,
    ship,
    update(t) {
      ship.update(t);
      cld.update(t);
      brd.update(t);
    },
  };
}
