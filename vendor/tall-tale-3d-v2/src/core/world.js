// Tall Tale 3D v2 Worlds: Tactile painted textures, atmospheric haze, pebble ballast,
// striated terrain/cliffs, telegraph wires, moving clouds, circling birds, and fluttering flags.
import * as THREE from 'three';
import { lightRig } from './engine.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TEX = {};

export function canvasTex(key, w, h, draw, rep = [1, 1]) {
  let t = TEX[key];
  if (!t) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    TEX[key] = t;
  }
  const u = t.clone();
  u.repeat.set(rep[0], rep[1]);
  u.needsUpdate = true;
  return u;
}

export const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
export const mat = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0, ...o });
export const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  b.castShadow = b.receiveShadow = true;
  if (parent) parent.add(b);
  return b;
};
export const cyl = (r1, r2, h, m, x, y, z, parent, seg = 14) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m);
  c.position.set(x, y, z);
  c.castShadow = c.receiveShadow = true;
  if (parent) parent.add(c);
  return c;
};

export const T = {
  planks: (col = '#9B623B', rep = [1, 1]) => canvasTex('v2_planks_' + col, 512, 512, (g, w, h) => {
    const n = 8, ph = h / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = shade(col, 0.84 + rnd(i * 3) * 0.28); g.fillRect(0, i * ph, w, ph);
      g.strokeStyle = shade(col, 0.65); g.globalAlpha = 0.38; g.lineWidth = 2.5;
      for (let k = 0; k < 5; k++) {
        const y = i * ph + 8 + rnd(i * 7 + k) * (ph - 16);
        g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 6, w * 0.65, y - 6, w, y + 2); g.stroke();
      }
      g.globalAlpha = 1; g.fillStyle = shade(col, 0.42); g.fillRect(0, i * ph, w, 4);
      const jx = rnd(i * 11) * w; g.fillRect(jx, i * ph, 4, ph);
    }
  }, rep),

  cobble: (col = '#8C847B', rep = [1, 1]) => canvasTex('v2_cob_' + col, 512, 512, (g, w, h) => {
    g.fillStyle = shade(col, 0.58); g.fillRect(0, 0, w, h);
    const cols = ['#A79E93', '#8E867B', '#B8ADA1', '#7A7268', '#9D8E7F'];
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 8; c++) {
        const x = (c + (r % 2) * 0.5) * (w / 8) - 8;
        const y = r * (h / 10) + 4;
        g.fillStyle = cols[Math.floor(rnd(r * 19 + c) * cols.length)];
        g.beginPath(); g.roundRect(x, y, w / 8 - 8, h / 10 - 8, 12); g.fill();
      }
    }
  }, rep),

  pebbles: (col = '#A78B73', rep = [1, 1]) => canvasTex('v2_peb_' + col, 512, 512, (g, w, h) => {
    g.fillStyle = shade(col, 0.72); g.fillRect(0, 0, w, h);
    const stones = ['#CBB8A3', '#8F7A68', '#D7C4AE', '#6C5E52', '#B59B82', '#9D6D54'];
    for (let i = 0; i < 620; i++) {
      const x = rnd(i * 1.9) * w, y = rnd(i * 3.1) * h;
      const rx = 5 + rnd(i * 5.7) * 11, ry = 4 + rnd(i * 7.3) * 8;
      g.fillStyle = stones[Math.floor(rnd(i * 11.1) * stones.length)];
      g.beginPath(); g.ellipse(x, y, rx, ry, rnd(i * 13) * Math.PI, 0, 7); g.fill();
      g.strokeStyle = 'rgba(20,16,12,0.28)'; g.lineWidth = 1.5; g.stroke();
    }
  }, rep),

  brick: (col = '#B4553E', rep = [1, 1]) => canvasTex('v2_brick_' + col, 512, 512, (g, w, h) => {
    g.fillStyle = shade(col, 0.58); g.fillRect(0, 0, w, h);
    const bh = 32, bw = 85;
    for (let r = 0; r < h / bh; r++) {
      for (let c = -1; c < w / bw + 1; c++) {
        const x = c * bw + (r % 2) * (bw / 2);
        g.fillStyle = shade(col, 0.84 + rnd(r * 31 + c) * 0.32);
        g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6);
      }
    }
  }, rep),

  strata: (col = '#D46238', rep = [1, 1]) => canvasTex('v2_strata_' + col, 512, 512, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      g.fillStyle = shade(col, 0.72 + rnd(y * 1.7) * 0.45);
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x * 0.02 + y) * 6);
      g.lineTo(w, y + 16); g.lineTo(0, y + 16); g.closePath(); g.fill();
    }
  }, rep),

  wallpaper: (col = '#22475C', motif = '#33647F', rep = [1, 1]) => canvasTex('v2_wp_' + col + motif, 256, 256, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    g.fillStyle = motif;
    for (let x = 0; x < w; x += 64) {
      g.fillRect(x, 0, 12, h);
      for (let y = 32; y < h; y += 64) {
        g.beginPath(); g.arc(x + 32, y, 7, 0, 7); g.fill();
      }
    }
  }, rep),

  factoryFloor: (col = '#3C4652', rep = [1, 1]) => canvasTex('v2_fac_' + col, 512, 512, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    g.strokeStyle = shade(col, 0.7); g.lineWidth = 4;
    for (let i = 0; i <= 512; i += 128) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    // Hazard border stripes subtle accent
    g.fillStyle = 'rgba(245,197,66,0.16)';
    for (let i = -512; i < 1024; i += 48) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 24, 0); g.lineTo(i - 20, 44); g.lineTo(i - 44, 44); g.fill();
    }
  }, rep),
};

export function sky(scene, { top = '#2C7BE5', mid = '#7DC4F7', horizon = '#FDE7B7', r = 420 } = {}) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { top: { value: new THREE.Color(top) }, mid: { value: new THREE.Color(mid) }, hor: { value: new THREE.Color(horizon) } },
    vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 top, mid, hor; varying vec3 v;
      void main(){
        float h = clamp(normalize(v).y, 0.0, 1.0);
        vec3 col = h < 0.25 ? mix(hor, mid, h / 0.25) : mix(mid, top, (h - 0.25) / 0.75);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), m);
  scene.add(mesh);
  return mesh;
}

/** Instanced river-stone pebble scatter & bolts along paths/tracks for tactile close-ups. */
export function pebbleScatter(scene, { count = 240, xRange = [-4, 4], zRange = [-25, 10], y = 0.02 } = {}) {
  const geo = new THREE.DodecahedronGeometry(0.06, 0);
  const m = mat({ roughness: 0.75 });
  const inst = new THREE.InstancedMesh(geo, m, count);
  const dummy = new THREE.Object3D();
  const palette = [new THREE.Color('#B8A592'), new THREE.Color('#8E7A69'), new THREE.Color('#C99A74'), new THREE.Color('#6D625A')];
  for (let i = 0; i < count; i++) {
    dummy.position.set(
      xRange[0] + rnd(i * 1.3) * (xRange[1] - xRange[0]),
      y,
      zRange[0] + rnd(i * 2.7) * (zRange[1] - zRange[0]),
    );
    dummy.scale.set(0.7 + rnd(i * 4.1) * 1.4, 0.4 + rnd(i * 5.2) * 0.5, 0.7 + rnd(i * 6.3) * 1.4);
    dummy.rotation.y = rnd(i * 7.9) * Math.PI * 2;
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
    inst.setColorAt(i, palette[i % palette.length]);
  }
  inst.castShadow = inst.receiveShadow = true;
  scene.add(inst);
  return inst;
}

/** Telegraph poles + hanging catenary wires + distant depth lines (classic tall-tale framing). */
export function wireLine(scene, { x = -3.8, zStart = 12, zEnd = -42, step = 9 } = {}) {
  const g = new THREE.Group();
  const wood = mat({ color: '#6E492D', map: T.planks('#6E492D', [0.4, 2]) });
  const wireM = new THREE.LineBasicMaterial({ color: '#262434' });
  const poles = [];
  for (let z = zStart; z >= zEnd; z -= step) {
    cyl(0.08, 0.11, 5.2, wood, x, 2.6, z, g, 8);
    box(1.1, 0.09, 0.09, wood, x, 4.7, z, g);
    poles.push(z);
  }
  [-0.45, 0.45].forEach((dx) => {
    for (let i = 0; i < poles.length - 1; i++) {
      const z0 = poles[i], z1 = poles[i + 1], pts = [];
      for (let s = 0; s <= 10; s++) {
        const k = s / 10;
        pts.push(new THREE.Vector3(x + dx, 4.7 - Math.sin(k * Math.PI) * 0.48, z0 + (z1 - z0) * k));
      }
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireM));
    }
  });
  scene.add(g);
  return g;
}

/** Fluttering animated cloth flag in wind (call .update(t) per frame). */
export function windFlag({ col = '#2C6FE0', h = 2.6, w = 1.05 } = {}) {
  const g = new THREE.Group();
  cyl(0.04, 0.05, h, mat({ color: '#7D5736' }), 0, h / 2, 0, g, 8);
  const geo = new THREE.PlaneGeometry(w, 0.62, 10, 2);
  geo.translate(w / 2, 0, 0);
  const baseZ = new Float32Array(geo.attributes.position.array.length);
  baseZ.set(geo.attributes.position.array);
  const cloth = new THREE.Mesh(geo, mat({ color: col, side: THREE.DoubleSide, roughness: 0.7 }));
  cloth.position.set(0.02, h - 0.34, 0);
  cloth.castShadow = true;
  g.add(cloth);
  g.update = (t) => {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = baseZ[i * 3];
      const waveAmp = (x / w) * 0.12;
      pos.setZ(i, Math.sin(t * 7.5 - x * 6.0) * waveAmp);
      pos.setY(i, baseZ[i * 3 + 1] + Math.cos(t * 5.2 - x * 4.5) * waveAmp * 0.3);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
  g.update(0);
  return g;
}

/** Silhouetted soaring birds orbiting high in the sky (.update(t)). */
export function skyBirds(scene, count = 4) {
  const g = new THREE.Group();
  const wingM = new THREE.MeshBasicMaterial({ color: '#1F1C33', side: THREE.DoubleSide });
  const birds = [];
  for (let i = 0; i < count; i++) {
    const b = new THREE.Group();
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.14), wingM); l.position.x = -0.22;
    const r = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.14), wingM); r.position.x = 0.22;
    b.add(l, r);
    b.userData = { baseX: -12 + i * 7, baseY: 10 + (i % 3) * 2.5, baseZ: -28 - i * 8, l, r, phase: i * 1.9 };
    g.add(b);
    birds.push(b);
  }
  g.update = (t) => {
    birds.forEach((b) => {
      const d = b.userData;
      b.position.set(d.baseX + Math.sin(t * 0.35 + d.phase) * 7, d.baseY + Math.cos(t * 0.5 + d.phase) * 0.8, d.baseZ + Math.cos(t * 0.28 + d.phase) * 5);
      const flap = Math.sin(t * 7.5 + d.phase) * 0.48;
      d.l.rotation.z = flap;
      d.r.rotation.z = -flap;
    });
  };
  scene.add(g);
  return g;
}

/** Drifting puffy 3D cloud cluster (.update(t)). */
export function clouds(scene, count = 8, y = 16) {
  const g = new THREE.Group();
  const m = mat({ color: '#FFFFFF', roughness: 0.95 });
  const list = [];
  for (let i = 0; i < count; i++) {
    const c = new THREE.Group();
    [[-1.2, 0, 0, 1.0], [0, 0.45, 0, 1.35], [1.3, 0.05, 0.1, 0.95]].forEach(([dx, dy, dz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), m);
      puff.position.set(dx, dy, dz); puff.scale.y = 0.65; c.add(puff);
    });
    const bx = -45 + i * 13, bz = -35 - (i % 3) * 18;
    c.position.set(bx, y + (i % 3) * 2.2, bz);
    c.userData = { bx, speed: 0.35 + (i % 4) * 0.12 };
    g.add(c);
    list.push(c);
  }
  g.update = (t) => {
    list.forEach((c) => { c.position.x = ((c.userData.bx + t * c.userData.speed + 55) % 110) - 55; });
  };
  scene.add(g);
  return g;
}

/** Detailed Painted Street Facade Texture (molded trim, glowing windows, awning, gold lettering). */
export function shopFacade(name, { wall = '#B4553E', kind = 'brick', trim = '#F4EFE4', sign = '#1F3A32', signText = '#F5C542', awning = '#D62839', w = 5.4, h = 7.4 } = {}) {
  const px = 110, cw = Math.round(w * px), ch = Math.round(h * px);
  return canvasTex('v2_fac_' + name + wall + awning, cw, ch, (g) => {
    const base = kind === 'brick' ? T.brick(wall).image : T.planks(wall).image;
    for (let y = 0; y < ch; y += 512) for (let x = 0; x < cw; x += 512) g.drawImage(base, x, y);
    g.fillStyle = trim; g.fillRect(0, 0, cw, 44);
    g.fillStyle = shade(trim, 0.72); g.fillRect(0, 44, cw, 12);
    // Warm lit upper story windows
    for (let i = 0; i < 3; i++) {
      const x = (i + 0.25) * (cw / 3), y = ch * 0.14, wd = cw * 0.18, ht = ch * 0.22;
      g.fillStyle = trim; g.fillRect(x - 10, y - 10, wd + 20, ht + 20);
      const wg = g.createLinearGradient(x, y, x, y + ht);
      wg.addColorStop(0, '#FFE39E'); wg.addColorStop(1, '#C97B36');
      g.fillStyle = wg; g.fillRect(x, y, wd, ht);
      g.fillStyle = trim; g.fillRect(x + wd / 2 - 4, y, 8, ht); g.fillRect(x, y + ht / 2 - 4, wd, 8);
    }
    // Signboard
    const sy = ch * 0.45, sh = ch * 0.11;
    g.fillStyle = sign; g.fillRect(cw * 0.06, sy, cw * 0.88, sh);
    g.strokeStyle = signText; g.lineWidth = 6; g.strokeRect(cw * 0.06 + 8, sy + 8, cw * 0.88 - 16, sh - 16);
    g.fillStyle = signText; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = sh * 0.56; g.font = `700 ${fs}px Caladea, Georgia, serif`;
    while (g.measureText(name).width > cw * 0.76 && fs > 14) { fs -= 2; g.font = `700 ${fs}px Caladea, Georgia, serif`; }
    g.fillText(name, cw / 2, sy + sh / 2 + 2);
    // Ground floor shopfront + awning
    const by = sy + sh + 16, bh = ch - by;
    g.fillStyle = shade(trim, 0.92); g.fillRect(0, by, cw, bh);
    const wg = g.createLinearGradient(cw * 0.1, by, cw * 0.7, by + bh);
    wg.addColorStop(0, '#FFF1BE'); wg.addColorStop(1, '#D88D48');
    g.fillStyle = '#3C271B'; g.fillRect(cw * 0.08, by + 16, cw * 0.56, bh * 0.74);
    g.fillStyle = wg; g.fillRect(cw * 0.10, by + 24, cw * 0.52, bh * 0.68);
    g.fillStyle = '#4B2D1E'; g.fillRect(cw * 0.7, by + 16, cw * 0.22, bh - 16);
    g.fillStyle = '#F5C542'; g.beginPath(); g.arc(cw * 0.88, by + bh * 0.58, 7, 0, 7); g.fill();
    if (awning) {
      const ay = by - 2;
      for (let x = 0, i = 0; x < cw; x += 42, i++) {
        g.fillStyle = i % 2 ? '#F4EFE4' : awning;
        g.fillRect(x, ay, 42, 48);
        g.beginPath(); g.arc(x + 21, ay + 48, 21, 0, Math.PI); g.fill();
      }
    }
  });
}

/** Build a deep atmospheric historic street with cobblestone road, rails, sidewalks, lamps, wires & birds. */
export function buildStreetWorld(E, { skyTop = '#2D7FE0', skyMid = '#87C8F5', horizon = '#FDE7B7', fogCol = '#D8E8F2', dusk = false } = {}) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(fogCol, 0.015);
  sky(scene, { top: skyTop, mid: skyMid, horizon });
  const sun = lightRig(scene, {
    key: dusk ? '#FFB570' : '#FFE8C8',
    keyI: dusk ? 3.5 : 3.1,
    keyPos: [6, 9, 7],
    rimCol: dusk ? '#7A9BFF' : '#B8DAFF',
    sky: dusk ? '#FFE2C2' : '#FFF6EA',
    ground: '#7C5D46',
    shadowBox: 12,
  });

  // Cobblestone boulevard + raised plank sidewalks
  const road = box(9.2, 0.1, 80, mat({ map: T.cobble('#857D74', [3, 22]), roughness: 0.78 }), 0, -0.05, -18, scene);
  road.castShadow = false;
  [-5.8, 5.8].forEach((sx) => {
    const walk = box(2.6, 0.22, 80, mat({ map: T.planks('#A6754F', [2, 24]), roughness: 0.85 }), sx, 0.04, -18, scene);
    walk.castShadow = false;
  });

  // Layered storefront buildings on both sides
  const leftShops = [
    ['PHARMACY', '#B5553E', 'brick', '#D62839'],
    ['SODA FOUNTAIN', '#2C5F78', 'planks', '#F5C542'],
    ['BOTTLING CO.', '#9E4A3A', 'brick', '#2E5A44'],
    ['EMPORIUM', '#C98A4B', 'brick', '#B5372E'],
  ];
  const rightShops = [
    ['FIRST BANK', '#465264', 'brick', '#1F3A32'],
    ['DAILY TIMES', '#B87A48', 'brick', '#D62839'],
    ['DINER 5¢', '#3B6F52', 'planks', '#D62839'],
    ['GRAND HOTEL', '#8B3E3E', 'brick', '#F5C542'],
  ];
  leftShops.forEach(([name, wall, kind, awning], i) => {
    const z = 4 - i * 9.5;
    const fac = mat({ map: shopFacade(name, { wall, kind, awning }) });
    const side = mat({ color: shade(wall, 0.85), map: T.brick(wall, [2, 2]) });
    // Box face order: [+X, -X, +Y, -Y, +Z, -Z] -> left row faces +X (index 0)
    box(5.2, 7.6, 5.8, [fac, side, side, side, side, side], -6.4, 3.8, z, scene);
  });
  rightShops.forEach(([name, wall, kind, awning], i) => {
    const z = 4 - i * 9.5;
    const fac = mat({ map: shopFacade(name, { wall, kind, awning }) });
    const side = mat({ color: shade(wall, 0.85), map: T.brick(wall, [2, 2]) });
    // Right row faces -X (index 1)
    box(5.2, 7.6, 5.8, [side, fac, side, side, side, side], 6.4, 3.8, z, scene);
  });

  // Warm glowing vintage streetlamps along both sidewalks
  for (let z = 6; z >= -28; z -= 8.5) {
    [-4.6, 4.6].forEach((lx) => {
      cyl(0.055, 0.085, 3.3, mat({ color: '#22222C', metalness: 0.45, roughness: 0.4 }), lx, 1.65, z, scene, 10);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.15, 0.55) }), // >1.0 HDR triggers crisp bulb bloom glow
      );
      bulb.position.set(lx, 3.4, z);
      scene.add(bulb);
    });
  }

  wireLine(scene, { x: -4.4, zStart: 12, zEnd: -44, step: 11 });
  pebbleScatter(scene, { count: 220, xRange: [-2.6, 2.6], zRange: [-30, 10], y: 0.015 });
  const cl = clouds(scene, 7, 17);
  const bd = skyBirds(scene, 4);
  return { scene, sun, update: (t) => { cl.update(t); bd.update(t); } };
}
