// Extra 3D animated props for Tall Tale 3D v2:
// Financial charts, gold bullion, Roman columns, hologram AI screens, ships, lighthouse, campfires, maps, relics.
import * as THREE from 'three';
import { box, cyl, mat, canvasTex, shade } from './world.js';

export function animatedChart({ title = 'MARKET', trend = 'up', color = '#22D47E' } = {}) {
  const g = new THREE.Group();
  const boardMat = mat({ color: '#111827', roughness: 0.35, metalness: 0.25 });
  box(4.2, 2.8, 0.18, boardMat, 0, 1.85, 0, g);
  // Frame trim
  const trimMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.65, roughness: 0.28 });
  box(4.36, 0.12, 0.24, trimMat, 0, 3.25, 0, g);
  box(4.36, 0.12, 0.24, trimMat, 0, 0.45, 0, g);
  box(0.12, 2.92, 0.24, trimMat, -2.12, 1.85, 0, g);
  box(0.12, 2.92, 0.24, trimMat, 2.12, 1.85, 0, g);

  // Header sign
  const hdrTex = canvasTex('chart_hdr_' + title, 512, 96, (c, w, h) => {
    c.fillStyle = '#0F172A'; c.fillRect(0, 0, w, h);
    c.fillStyle = color; c.font = '900 44px Inter, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(title.slice(0, 18).toUpperCase(), w / 2, h / 2);
  });
  const hdr = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.46), new THREE.MeshBasicMaterial({ map: hdrTex }));
  hdr.position.set(0, 2.94, 0.11);
  g.add(hdr);

  // Animated 3D bars
  const bars = [];
  const count = 8;
  const heights = trend === 'down'
    ? [2.0, 1.85, 1.65, 1.4, 1.1, 0.85, 0.65, 0.45]
    : trend === 'volatile'
    ? [0.7, 1.4, 0.9, 1.75, 1.15, 1.95, 1.5, 2.1]
    : [0.45, 0.65, 0.82, 1.05, 1.32, 1.58, 1.86, 2.12];
  const barCol = trend === 'down' ? '#EF4444' : color;
  for (let i = 0; i < count; i++) {
    const m = new THREE.MeshStandardMaterial({
      color: barCol,
      emissive: barCol,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1, 0.22), m);
    const x = -1.52 + i * 0.43;
    bar.position.set(x, 0.6, 0.16);
    bar.castShadow = true;
    g.add(bar);
    bars.push({ bar, targetH: heights[i], idx: i });
  }

  g.update = (t, progress = 1) => {
    bars.forEach(({ bar, targetH, idx }) => {
      const k = Math.max(0.08, Math.min(1, progress * 1.4 - idx * 0.08));
      const pulse = 1 + Math.sin(t * 3.2 + idx * 0.7) * 0.04;
      const h = targetH * k * pulse;
      bar.scale.y = h;
      bar.position.y = 0.6 + h / 2;
    });
  };
  return g;
}

export function goldBullionStack() {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#F5B82E',
    emissive: '#593A00',
    emissiveIntensity: 0.18,
    metalness: 0.88,
    roughness: 0.18,
  });
  const rows = [
    { y: 0.16, count: 4 },
    { y: 0.46, count: 3 },
    { y: 0.76, count: 2 },
    { y: 1.06, count: 1 },
  ];
  rows.forEach((r) => {
    for (let i = 0; i < r.count; i++) {
      const x = (i - (r.count - 1) / 2) * 0.56;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 0.92), goldMat);
      bar.position.set(x, r.y, 0);
      bar.castShadow = bar.receiveShadow = true;
      g.add(bar);
    }
  });
  g.update = (t) => {
    g.rotation.y = Math.sin(t * 0.6) * 0.08;
  };
  return g;
}

export function hologramScreen({ label = 'AI SYSTEM', accent = '#38BDF8' } = {}) {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.7, roughness: 0.3 });
  cyl(0.65, 0.8, 0.25, baseMat, 0, 0.125, 0, g, 16);
  const scrTex = canvasTex('holo_' + label, 512, 384, (c, w, h) => {
    c.fillStyle = '#071324'; c.fillRect(0, 0, w, h);
    c.strokeStyle = accent; c.lineWidth = 4; c.strokeRect(12, 12, w - 24, h - 24);
    c.strokeStyle = 'rgba(56,189,248,0.28)'; c.lineWidth = 2;
    for (let y = 60; y < h; y += 44) { c.beginPath(); c.moveTo(24, y); c.lineTo(w - 24, y); c.stroke(); }
    // Nodes & connections
    const pts = [[110, 220], [210, 140], [310, 230], [410, 130]];
    c.strokeStyle = accent; c.lineWidth = 5;
    c.beginPath(); pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke();
    pts.forEach(([px, py]) => {
      c.fillStyle = '#E0F2FE'; c.beginPath(); c.arc(px, py, 14, 0, Math.PI * 2); c.fill();
    });
    c.fillStyle = accent; c.font = '900 36px Inter, sans-serif';
    c.textAlign = 'center'; c.fillText(label.slice(0, 18).toUpperCase(), w / 2, 56);
  });
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 2.2),
    new THREE.MeshBasicMaterial({ map: scrTex, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
  );
  scr.position.set(0, 1.75, 0);
  g.add(scr);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.04, 10, 32),
    new THREE.MeshBasicMaterial({ color: accent })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, 0.35, 0);
  g.add(ring);

  g.update = (t) => {
    scr.position.y = 1.75 + Math.sin(t * 2.1) * 0.08;
    ring.rotation.z = t * 1.4;
  };
  return g;
}

export function romanColumnsAndArch() {
  const g = new THREE.Group();
  const stone = mat({ color: '#E5DCCB', roughness: 0.78 });
  const darkStone = mat({ color: '#C2B49A', roughness: 0.85 });
  [-2.2, 2.2].forEach((x) => {
    box(0.85, 0.35, 0.85, darkStone, x, 0.175, 0, g);
    cyl(0.3, 0.34, 3.6, stone, x, 2.1, 0, g, 16);
    box(0.88, 0.3, 0.88, darkStone, x, 4.05, 0, g);
  });
  box(5.4, 0.55, 0.9, stone, 0, 4.45, 0, g);
  // Triangular pediment
  const ped = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.2, 4), darkStone);
  ped.rotation.y = Math.PI / 4;
  ped.scale.set(1.2, 1, 0.22);
  ped.position.set(0, 5.25, 0);
  ped.castShadow = true;
  g.add(ped);
  return g;
}

export function mapTable() {
  const g = new THREE.Group();
  const wood = mat({ color: '#6E472B', roughness: 0.72 });
  box(2.2, 0.12, 1.4, wood, 0, 0.88, 0, g);
  [[-0.95, -0.55], [0.95, -0.55], [-0.95, 0.55], [0.95, 0.55]].forEach(([x, z]) => {
    box(0.12, 0.88, 0.12, wood, x, 0.44, z, g);
  });
  const mapTex = canvasTex('map_table_tex', 512, 320, (c, w, h) => {
    c.fillStyle = '#EFE0B9'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#A8C9C3'; c.fillRect(20, 20, w - 40, h - 40);
    c.fillStyle = '#D9C28E';
    c.beginPath(); c.ellipse(160, 150, 95, 70, 0.2, 0, 7); c.fill();
    c.beginPath(); c.ellipse(350, 165, 85, 60, -0.3, 0, 7); c.fill();
    c.strokeStyle = '#B91C1C'; c.lineWidth = 5; c.setLineDash([12, 8]);
    c.beginPath(); c.moveTo(110, 155); c.quadraticCurveTo(250, 95, 385, 160); c.stroke();
  });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.15), mat({ map: mapTex, roughness: 0.9 }));
  sheet.rotation.x = -Math.PI / 2;
  sheet.position.set(0, 0.95, 0);
  g.add(sheet);
  return g;
}

export function cargoShip() {
  const g = new THREE.Group();
  const hull = mat({ color: '#2B3A4A', roughness: 0.65 });
  const red = mat({ color: '#A93226', roughness: 0.65 });
  const white = mat({ color: '#F1F5F9', roughness: 0.55 });
  box(5.6, 0.9, 1.8, hull, 0, 0.55, 0, g);
  box(5.7, 0.35, 1.84, red, 0, 0.15, 0, g);
  box(1.6, 1.35, 1.3, white, -1.3, 1.65, 0, g);
  cyl(0.18, 0.22, 1.1, mat({ color: '#E67E22' }), -1.4, 2.65, 0, g, 12);
  g.update = (t) => {
    g.position.y = Math.sin(t * 1.4) * 0.12;
    g.rotation.z = Math.sin(t * 1.1) * 0.025;
  };
  return g;
}

export function lighthouseTower() {
  const g = new THREE.Group();
  const white = mat({ color: '#F8FAFC', roughness: 0.6 });
  const red = mat({ color: '#DC2626', roughness: 0.6 });
  cyl(0.85, 1.1, 1.4, white, 0, 0.7, 0, g, 16);
  cyl(0.72, 0.85, 1.4, red, 0, 2.1, 0, g, 16);
  cyl(0.58, 0.72, 1.4, white, 0, 3.5, 0, g, 16);
  cyl(0.48, 0.58, 1.2, red, 0, 4.8, 0, g, 16);
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.44, 0.44, 0.75, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.5, 0.8) })
  );
  beacon.position.set(0, 5.75, 0);
  g.add(beacon);
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.65, 0.7, 16),
    mat({ color: '#1E293B', roughness: 0.5 })
  );
  cone.position.set(0, 6.45, 0);
  g.add(cone);
  return g;
}

export function pineTree(h = 4.2, col = '#23593E') {
  const g = new THREE.Group();
  cyl(0.16, 0.24, h * 0.35, mat({ color: '#5A3A24', roughness: 0.9 }), 0, h * 0.175, 0, g, 8);
  const fol = mat({ color: col, roughness: 0.85 });
  for (let i = 0; i < 3; i++) {
    const r = (1.35 - i * 0.3) * (h / 4.2);
    const ch = (1.85 - i * 0.25) * (h / 4.2);
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, ch, 9), fol);
    c.position.y = h * 0.34 + i * (h * 0.22);
    c.castShadow = c.receiveShadow = true;
    g.add(c);
  }
  return g;
}

export function rocketProp() {
  const g = new THREE.Group();
  const body = mat({ color: '#F1F5F9', roughness: 0.35 });
  const red = mat({ color: '#DC2626', roughness: 0.4 });
  cyl(0.45, 0.52, 2.4, body, 0, 1.6, 0, g, 16);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.0, 16), red);
  nose.position.set(0, 3.3, 0);
  nose.castShadow = true;
  g.add(nose);
  for (let i = 0; i < 3; i++) {
    const fin = box(0.12, 0.75, 0.45, red, 0, 0.75, 0, g);
    const ang = (i / 3) * Math.PI * 2;
    fin.position.set(Math.sin(ang) * 0.52, 0.75, Math.cos(ang) * 0.52);
    fin.rotation.y = ang;
  }
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.95, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 0.85, 0.2) })
  );
  flame.rotation.x = Math.PI;
  flame.position.set(0, 0.05, 0);
  g.add(flame);
  g.update = (t) => {
    flame.scale.y = 0.85 + Math.sin(t * 28) * 0.25;
  };
  return g;
}

export function streetLamp() {
  const g = new THREE.Group();
  const iron = new THREE.MeshStandardMaterial({ color: '#1F2937', metalness: 0.65, roughness: 0.35 });
  cyl(0.08, 0.14, 3.6, iron, 0, 1.8, 0, g, 10);
  box(0.55, 0.08, 0.08, iron, 0.22, 3.55, 0, g);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.4, 0.85) })
  );
  bulb.position.set(0.42, 3.4, 0);
  g.add(bulb);
  return g;
}

export function parkBench() {
  const g = new THREE.Group();
  const wood = mat({ color: '#8B5A2B', roughness: 0.78 });
  const iron = new THREE.MeshStandardMaterial({ color: '#1F2937', metalness: 0.6, roughness: 0.4 });
  box(1.75, 0.08, 0.55, wood, 0, 0.46, 0, g);
  box(1.75, 0.48, 0.08, wood, 0, 0.78, -0.24, g);
  [-0.72, 0.72].forEach((x) => {
    box(0.08, 0.46, 0.48, iron, x, 0.23, 0, g);
  });
  return g;
}

export function carProp(col = '#E63946') {
  const g = new THREE.Group();
  const body = mat({ color: col, roughness: 0.35, metalness: 0.2 });
  const glass = new THREE.MeshStandardMaterial({ color: '#93C5FD', roughness: 0.15, metalness: 0.3 });
  const wheelMat = mat({ color: '#111827', roughness: 0.85 });
  box(2.8, 0.65, 1.35, body, 0, 0.52, 0, g);
  box(1.5, 0.52, 1.18, glass, -0.1, 1.05, 0, g);
  [[-0.85, 0.68], [0.85, 0.68], [-0.85, -0.68], [0.85, -0.68]].forEach(([x, z]) => {
    const w = cyl(0.28, 0.28, 0.18, wheelMat, x, 0.28, z, g, 14);
    w.rotation.x = Math.PI / 2;
  });
  return g;
}

export function pottedPlant() {
  const g = new THREE.Group();
  cyl(0.24, 0.18, 0.42, mat({ color: '#B45309', roughness: 0.8 }), 0, 0.21, 0, g, 12);
  const leaf = mat({ color: '#16A34A', roughness: 0.7 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), leaf);
    s.position.set(Math.cos(a) * 0.16, 0.58 + (i % 2) * 0.12, Math.sin(a) * 0.16);
    s.castShadow = true;
    g.add(s);
  }
  return g;
}

export function woodenCrate() {
  const g = new THREE.Group();
  const wood = mat({ color: '#A16207', roughness: 0.85 });
  box(0.85, 0.85, 0.85, wood, 0, 0.425, 0, g);
  return g;
}
