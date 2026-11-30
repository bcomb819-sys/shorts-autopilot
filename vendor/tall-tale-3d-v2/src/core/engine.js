// Tall Tale 3D v2 Renderer: Razor-sharp clarity (zero bokeh mush, zero white-head bloom halo),
// rich atmospheric haze, PCF soft shadows, PMREM reflections, and expressive camera rig helpers.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { lerp, eo, wave } from './lib.js';

export const W = 1080, H = 1920;
const Q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
export const RES = +(Q.get('res') || 1), AA = +(Q.get('aa') ?? 4), SHADOW = +(Q.get('shadow') || 2048);

const GRADE = {
  uniforms: {
    tDiffuse: { value: null },
    uVig: { value: 0.14 },
    uGrain: { value: 0.004 },
    uTime: { value: 0 },
    uWarm: { value: 0.025 },
    uSat: { value: 1.16 },
    uContrast: { value: 1.04 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uVig, uGrain, uTime, uWarm, uSat, uContrast;
    varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime * 7.13) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = vUv - 0.5; d.x *= 0.5625;
      c.rgb = (c.rgb - 0.5) * uContrast + 0.5;
      c.rgb *= 1.0 - uVig * smoothstep(0.32, 0.88, length(d) * 1.4);
      c.rgb += (h(vUv * 1000.0) - 0.5) * uGrain;
      c.r += uWarm * 0.45;
      c.b -= uWarm * 0.45;
      float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      c.rgb = clamp(mix(vec3(l), c.rgb, uSat), 0.0, 1.0);
      gl_FragColor = c;
    }
  `,
};

export function makeEngine(canvas, { w = W, h = H, samples = 4 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h, false);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples });
  renderer.userData = { shadowSize: SHADOW };

  const composer = new EffectComposer(renderer, rt);
  composer.setSize(w, h);
  const rp = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
  composer.addPass(rp);

  // High bloom threshold (0.98) keeps crisp white character heads sharp while letting bright lights/lamps/sparks glow.
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.18, 0.45, 0.98);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GRADE);
  composer.addPass(grade);

  return {
    renderer,
    envMap,
    composer,
    render(scene, camera, look = {}) {
      rp.scene = scene;
      rp.camera = camera;
      bloom.strength = look.bloom ?? 0.16;
      bloom.threshold = look.bloomThreshold ?? 0.98;
      bloom.radius = look.bloomRadius ?? 0.42;
      renderer.toneMappingExposure = look.exposure ?? 1.04;
      grade.uniforms.uVig.value = look.vignette ?? 0.13;
      grade.uniforms.uGrain.value = look.grain ?? 0.004;
      grade.uniforms.uSat.value = look.sat ?? 1.16;
      grade.uniforms.uWarm.value = look.warm ?? 0.025;
      grade.uniforms.uContrast.value = look.contrast ?? 1.04;
      grade.uniforms.uTime.value = look.t ?? 0;
      composer.render();
    },
  };
}

export function lightRig(
  scene,
  {
    key = '#FFF0D6',
    keyI = 3.1,
    keyPos = [4.5, 7.5, 5.5],
    rimCol = '#B8DAFF',
    rimI = 1.6,
    sky = '#FFF6EA',
    ground = '#7C5D46',
    hemiI = 0.95,
    shadowBox = 8,
    target = [0, 1, 0],
  } = {},
) {
  const g = new THREE.Group();
  scene.add(g);
  const k = new THREE.DirectionalLight(key, keyI);
  k.position.set(...keyPos);
  k.target.position.set(...target);
  k.castShadow = true;
  k.shadow.mapSize.set(SHADOW, SHADOW);
  k.shadow.bias = -0.00035;
  k.shadow.normalBias = 0.018;
  k.shadow.radius = 4;
  Object.assign(k.shadow.camera, { left: -shadowBox, right: shadowBox, top: shadowBox, bottom: -shadowBox, near: 0.5, far: 45 });
  k.shadow.camera.updateProjectionMatrix();
  g.add(k, k.target);
  const r = new THREE.DirectionalLight(rimCol, rimI);
  r.position.set(-5, 5, -6);
  g.add(r);
  g.add(new THREE.HemisphereLight(sky, ground, hemiI));
  return { key: k, rim: r, group: g };
}

export function camera(fov = 38) {
  return new THREE.PerspectiveCamera(fov, W / H, 0.05, 800);
}

/** Cinematic camera helper: eased path + handheld organic drift + Dutch tilt + optional impact shake. */
export function frameShot(cam, { from, to, at, at2, k = 0, fov = 38, tilt = 0, sway = 0.025, shake = 0, t = 0, people = [] }) {
  if (cam.fov !== fov) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
  const e = eo(k);
  const p = from.clone().lerp(to, e);
  const tgt = (at2 ? at.clone().lerp(at2, e) : at.clone());

  // Subtle living handheld float + optional impact tremor
  p.x += wave(t, 1.4, 1) * sway + (shake > 0 ? Math.sin(t * 58) * shake : 0);
  p.y += wave(t, 1.1, 4) * sway * 0.7 + (shake > 0 ? Math.cos(t * 67) * shake * 0.8 : 0);
  tgt.x += wave(t, 0.9, 9) * sway * 0.45;

  cam.position.copy(p);
  cam.lookAt(tgt);
  if (tilt) {
    cam.rotateZ((tilt * Math.PI) / 180);
  }
  people.forEach((person) => person.face(cam));
}
