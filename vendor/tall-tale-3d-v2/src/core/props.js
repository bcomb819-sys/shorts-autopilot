// Tall Tale 3D v2 Animated Hero Props: Detailed 1920s Steam Locomotive + Coca-Cola Delivery Car,
// LatheGeometry contoured Coca-Cola bottles with script label, rails, conveyor belt, thermometer & 5c coin.
import * as THREE from 'three';
import { T, mat, box, cyl, canvasTex } from './world.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Shiny steel streetcar/railroad tracks running along Z axis with beveled ties & plates. */
export function streetRails(len = 65, xCenter = 0) {
  const g = new THREE.Group();
  g.position.x = xCenter;
  const steel = new THREE.MeshStandardMaterial({ color: '#A5ADB7', roughness: 0.2, metalness: 0.86 });
  const tieM = mat({ color: '#5A3D28', map: T.planks('#5A3D28', [1, 1]) });
  const boltM = mat({ color: '#33343E', metalness: 0.65, roughness: 0.35 });

  [-0.72, 0.72].forEach((rx) => box(0.08, 0.09, len, steel, rx, 0.06, -15, g));

  const nTies = Math.floor(len / 0.72);
  const ties = new THREE.InstancedMesh(new THREE.BoxGeometry(2.1, 0.07, 0.22), tieM, nTies);
  const plates = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.02, 0.24), boltM, nTies * 2);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < nTies; i++) {
    const z = 14 - i * 0.72;
    m4.makeTranslation(0, 0.02, z);
    ties.setMatrixAt(i, m4);
    m4.makeTranslation(-0.72, 0.058, z);
    plates.setMatrixAt(i * 2, m4);
    m4.makeTranslation(0.72, 0.058, z);
    plates.setMatrixAt(i * 2 + 1, m4);
  }
  ties.receiveShadow = plates.receiveShadow = true;
  g.add(ties, plates);
  return g;
}

let smokeTexCache = null;
function smokeTex() {
  if (smokeTexCache) return smokeTexCache;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 6, 64, 64, 62);
  gr.addColorStop(0, 'rgba(235,235,242,0.95)');
  gr.addColorStop(0.65, 'rgba(175,175,190,0.58)');
  gr.addColorStop(1, 'rgba(155,155,170,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  smokeTexCache = new THREE.CanvasTexture(c);
  return smokeTexCache;
}

/** Genuine 1920s Steam Locomotive + Crimson Coca-Cola Freight Car facing +Z. */
export function colaTrain() {
  const g = new THREE.Group();
  const black = mat({ color: '#222129', roughness: 0.42, metalness: 0.38 });
  const charcoal = mat({ color: '#383842', roughness: 0.45, metalness: 0.35 });
  const crimson = mat({ color: '#C81E2B', roughness: 0.38 });
  const brass = new THREE.MeshStandardMaterial({ color: '#E6B73E', metalness: 0.8, roughness: 0.22 });
  const cream = mat({ color: '#F5EFE2', roughness: 0.55 });

  const cokeBannerTex = canvasTex('v2_coke_train_sign', 512, 160, (c) => {
    c.fillStyle = '#C81E2B'; c.fillRect(0, 0, 512, 160);
    c.strokeStyle = '#FFD43B'; c.lineWidth = 7; c.strokeRect(8, 8, 496, 144);
    c.fillStyle = '#FFFFFF'; c.font = 'italic 700 72px Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Coca-Cola', 256, 62);
    c.fillStyle = '#FFD43B'; c.font = '900 34px Inter';
    c.fillText('DELIVERY  ·  5¢', 256, 122);
  });

  // ---- Locomotive (front at +Z) ----
  const loco = new THREE.Group();
  g.add(loco);
  // Heavy chassis frame & red cowcatcher
  box(1.5, 0.26, 4.4, black, 0, 0.58, 0.1, loco);
  const cow = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.95, 4), crimson);
  cow.rotation.set(Math.PI / 2, Math.PI / 4, 0);
  cow.scale.set(1, 1, 0.55);
  cow.position.set(0, 0.46, 2.68);
  loco.add(cow);

  // Cylindrical steam boiler running along Z + brass bands + front smokebox plate
  const boiler = cyl(0.62, 0.62, 3.2, black, 0, 1.46, 0.65, loco, 28);
  boiler.rotation.x = Math.PI / 2;
  [-0.25, 0.65, 1.55].forEach((z) => {
    const band = cyl(0.64, 0.64, 0.08, brass, 0, 1.46, z, loco, 28);
    band.rotation.x = Math.PI / 2;
  });
  const frontDoor = cyl(0.56, 0.56, 0.14, charcoal, 0, 1.46, 2.28, loco, 28);
  frontDoor.rotation.x = Math.PI / 2;
  // Number plate & red Coca-Cola crest on front nose
  const noseBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 20), crimson);
  noseBadge.rotation.x = Math.PI / 2;
  noseBadge.position.set(0, 1.44, 2.37);
  loco.add(noseBadge);

  // Flared tall smokestack + brass steam dome + brass bell
  cyl(0.22, 0.30, 0.88, black, 0, 2.38, 1.78, loco, 18);
  cyl(0.35, 0.22, 0.24, black, 0, 2.86, 1.78, loco, 18);
  cyl(0.24, 0.26, 0.38, brass, 0, 2.24, 0.65, loco, 16);
  cyl(0.14, 0.16, 0.26, brass, 0, 2.2, 1.2, loco, 14);

  // Glowing brass headlamp with lens & subtle light cone
  const lampCase = cyl(0.20, 0.20, 0.28, brass, 0, 2.22, 2.32, loco, 24);
  lampCase.rotation.x = Math.PI / 2;
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 24, 18),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.45, 0.72) }),
  );
  bulb.position.set(0, 2.22, 2.43);
  loco.add(bulb);
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(1.05, 4.2, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: '#FFF0A8', transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }),
  );
  cone.rotation.x = -Math.PI / 2;
  cone.position.set(0, 1.72, 4.55);
  loco.add(cone);

  // Engineer Cab (crimson + warm glowing arched windows + pitched overhang roof)
  box(1.75, 1.88, 1.55, crimson, 0, 1.72, -1.35, loco);
  box(2.02, 0.14, 1.9, black, 0, 2.7, -1.35, loco);
  const winGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.04, 0.62) });
  [-0.89, 0.89].forEach((x) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.64), winGlow);
    w.position.set(x, 2.02, -1.35);
    w.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2;
    loco.add(w);
  });

  // Side cylinders + connecting drive wheels (crimson centers + brass rims)
  const wheels = [];
  [[1.8, 0.34], [0.95, 0.52], [-0.1, 0.52], [-1.35, 0.52]].forEach(([z, r]) => {
    [-0.75, 0.75].forEach((x) => {
      const w = cyl(r, r, 0.13, crimson, x, r + 0.16, z, loco, 24);
      w.rotation.z = Math.PI / 2;
      const hub = cyl(r * 0.32, r * 0.32, 0.15, brass, x, r + 0.16, z, loco, 14);
      hub.rotation.z = Math.PI / 2;
      wheels.push(w);
    });
  });

  // ---- Coupled Crimson Coca-Cola Delivery Car behind locomotive ----
  const car = new THREE.Group();
  car.position.z = -5.4;
  g.add(car);
  box(1.92, 2.15, 5.2, crimson, 0, 1.76, 0, car);
  box(2.1, 0.2, 5.45, cream, 0, 2.92, 0, car);
  box(1.6, 0.28, 5.0, black, 0, 0.6, 0, car);
  const signM = mat({ map: cokeBannerTex, roughness: 0.45 });
  [-0.98, 0.98].forEach((x) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.15), signM);
    p.position.set(x, 1.8, 0);
    p.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2;
    car.add(p);
  });
  [-1.9, -1.2, 1.2, 1.9].forEach((z) => [-0.75, 0.75].forEach((x) => {
    const w = cyl(0.36, 0.36, 0.12, black, x, 0.48, z, car, 18);
    w.rotation.z = Math.PI / 2;
    wheels.push(w);
  }));

  // Billowing steam plume from front chimney
  const puffs = [];
  for (let i = 0; i < 14; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: '#E8E9F0' }));
    g.add(s);
    puffs.push(s);
  }
  g.update = (t, speed = 5.0) => {
    wheels.forEach((w) => { w.rotation.x = t * speed * 2.2; });
    puffs.forEach((p, i) => {
      const k = (t * 1.35 + i / puffs.length) % 1;
      p.position.set((rnd(i) - 0.5) * k * 0.9, 3.05 + k * 2.4, 1.75 - k * 3.8);
      const sc = 0.45 + k * 2.1;
      p.scale.set(sc, sc, 1);
      p.material.opacity = (1 - k) * 0.85;
    });
  };
  g.update(0);
  return g;
}

/** Contoured 3D Coca-Cola glass bottle (LatheGeometry hourglass waist + crown cap + cursive red label). */
function createContourBottleProto() {
  const g = new THREE.Group();
  // Classic pinched-waist contour profile (x = radius, y = height)
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.088, 0.0),
    new THREE.Vector2(0.094, 0.045),
    new THREE.Vector2(0.080, 0.115), // lower curve
    new THREE.Vector2(0.072, 0.175), // iconic pinched waist
    new THREE.Vector2(0.096, 0.255), // classic belly bulge
    new THREE.Vector2(0.088, 0.320), // shoulder curve
    new THREE.Vector2(0.044, 0.415), // tapered neck
    new THREE.Vector2(0.036, 0.470),
    new THREE.Vector2(0.043, 0.486), // lip rim
    new THREE.Vector2(0.032, 0.490),
  ];
  const glassM = new THREE.MeshStandardMaterial({
    color: '#2A7A58', roughness: 0.14, metalness: 0.18,
  });
  const bottleMesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), glassM);
  bottleMesh.castShadow = true;
  g.add(bottleMesh);

  // Wrapped crimson label with crisp cursive "Coca-Cola" script around the belly
  const labelTex = canvasTex('v2_coke_label', 512, 128, (c) => {
    c.fillStyle = '#D61E2B'; c.fillRect(0, 0, 512, 128);
    c.fillStyle = '#FFFFFF'; c.fillRect(0, 6, 512, 6); c.fillRect(0, 116, 512, 6);
    c.font = 'italic 700 54px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Coca-Cola', 135, 66);
    c.fillText('Coca-Cola', 392, 66);
  });
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0985, 0.095, 0.078, 28, 1, true),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.35 }),
  );
  band.position.y = 0.255;
  g.add(band);

  // Gold ridged crown bottlecap
  const cap = cyl(0.044, 0.046, 0.026, new THREE.MeshStandardMaterial({ color: '#F2C038', metalness: 0.78, roughness: 0.2 }), 0, 0.502, 0, g, 18);
  cap.castShadow = false;
  return g;
}

/** Giant brass & glass thermometer prop on pedestal (call .set(0..1) for smooth mercury climb). */
export function thermometerProp() {
  const g = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: '#D6A438', metalness: 0.72, roughness: 0.25 });
  box(0.95, 2.7, 0.14, mat({ color: '#F5EFE2', map: T.planks('#E8DEC8', [0.5, 1]) }), 0, 1.45, 0, g);
  box(1.06, 2.82, 0.1, brass, 0, 1.45, -0.04, g);
  cyl(0.24, 0.24, 0.2, new THREE.MeshStandardMaterial({ color: '#D62839', emissive: '#8A101B', emissiveIntensity: 0.4, roughness: 0.3 }), 0, 0.32, 0.08, g, 18);
  cyl(0.11, 0.11, 2.05, new THREE.MeshStandardMaterial({ color: '#EAF4FA', transparent: true, opacity: 0.45, roughness: 0.1 }), 0, 1.42, 0.08, g, 14);
  const mercMat = new THREE.MeshStandardMaterial({ color: '#E22536', emissive: '#FF3A44', emissiveIntensity: 0.55, roughness: 0.25 });
  const merc = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.0, 14), mercMat);
  g.add(merc);

  const tickM = mat({ color: '#1F1C33' });
  for (let i = 0; i < 8; i++) box(0.24, 0.035, 0.04, tickM, -0.22, 0.65 + i * 0.24, 0.08, g);

  g.set = (level = 0.5) => {
    const h = 0.2 + Math.max(0, Math.min(1, level)) * 1.75;
    merc.scale.y = h;
    merc.position.set(0, 0.42 + h / 2, 0.08);
    mercMat.emissiveIntensity = 0.35 + level * 1.1;
  };
  g.set(0.2);
  return g;
}

export function yearCalendar(yearText = '1899', label = 'SIGNED FOR $1') {
  const tex = canvasTex('v2_cal_' + yearText + label, 512, 512, (c) => {
    c.fillStyle = '#F7F1E1'; c.fillRect(0, 0, 512, 512);
    c.fillStyle = '#B52834'; c.fillRect(0, 0, 512, 130);
    c.strokeStyle = '#1F1C33'; c.lineWidth = 14; c.strokeRect(7, 7, 498, 498);
    c.fillStyle = '#FFFFFF'; c.font = '900 44px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(label, 256, 68);
    c.fillStyle = '#1F1C33'; c.font = '900 148px Inter';
    c.fillText(yearText, 256, 330);
  });
  const g = new THREE.Group();
  box(1.5, 1.5, 0.14, [mat({ color: '#D4CAB4' }), mat({ color: '#D4CAB4' }), mat({ color: '#B52834' }), mat({ color: '#D4CAB4' }), mat({ map: tex }), mat({ color: '#D4CAB4' })], 0, 0.75, 0, g);
  return g;
}

/** Animated Conveyor Belt carrying realistic contoured Coca-Cola glass bottles (.update(t)). */
export function bottlingConveyor(len = 8.0) {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: '#4E5866', metalness: 0.65, roughness: 0.35 });
  const rubber = mat({ color: '#262830', roughness: 0.85 });
  box(len, 0.78, 0.86, steel, 0, 0.39, 0, g);
  box(len + 0.1, 0.08, 0.76, rubber, 0, 0.81, 0, g);
  for (let x = -len / 2 + 0.6; x <= len / 2 - 0.6; x += 2.0) box(0.14, 0.75, 0.82, steel, x, 0.37, 0, g);

  const proto = createContourBottleProto();
  const bottles = [];
  for (let i = 0; i < 12; i++) {
    const b = proto.clone();
    b.scale.setScalar(1.05);
    b.userData = { idx: i };
    g.add(b);
    bottles.push(b);
  }
  g.update = (t, speed = 1.65) => {
    bottles.forEach((b) => {
      const x = (((b.userData.idx / bottles.length) * len + t * speed) % len) - len / 2;
      b.position.set(x, 0.85, Math.sin(b.userData.idx * 2.1) * 0.12);
      b.rotation.y = (b.userData.idx * 0.7 + t * 0.4);
    });
  };
  g.update(0);
  return g;
}

export function giantNickel(radius = 0.82) {
  const g = new THREE.Group();
  const coinTex = canvasTex('v2_nickel5c', 512, 512, (c) => {
    const gr = c.createRadialGradient(190, 170, 20, 256, 256, 256);
    gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.55, '#D4DAE3'); gr.addColorStop(1, '#8C94A0');
    c.fillStyle = gr; c.beginPath(); c.arc(256, 256, 252, 0, 7); c.fill();
    c.strokeStyle = '#58606E'; c.lineWidth = 18; c.beginPath(); c.arc(256, 256, 232, 0, 7); c.stroke();
    c.fillStyle = '#2A2F3A'; c.font = '900 185px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('5¢', 256, 266);
  });
  const rim = new THREE.MeshStandardMaterial({ color: '#C0C8D2', metalness: 0.82, roughness: 0.22 });
  const face = new THREE.MeshStandardMaterial({ map: coinTex, metalness: 0.72, roughness: 0.28 });
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.16, 36), [rim, face, face]);
  disk.rotation.x = Math.PI / 2;
  disk.castShadow = true;
  g.add(disk);
  return g;
}
