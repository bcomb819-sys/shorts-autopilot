// Custom toon hero props for "The Greatest Thing Since Sliced Bread" (flat toon materials + warm dark ink outlines).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import type {V3} from '../../engine/core/clock';

const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 18);
const cone = new THREE.ConeGeometry(0.5, 1, 12);

export function useBreadMats() {
  return useMemo(() => ({
    ink: new THREE.MeshBasicMaterial({color: '#241726', side: THREE.BackSide}),
    teal: lookToon({color: '#2f6f73'}),
    tealD: lookToon({color: '#204d50'}),
    steel: lookToon({color: '#dce4ea'}),
    blade: lookToon({color: '#f4f8fb'}),
    brass: lookToon({color: '#e9b64a'}),
    wood: lookToon({color: '#a86f3e'}),
    crust: lookToon({color: '#df8e2e'}),
    crumb: lookToon({color: '#fbf1d6'}),
    wax: lookToon({color: '#fffdf7', transparent: true, opacity: 0.92}),
    red: lookToon({color: '#c8432a'}),
    flameO: new THREE.MeshBasicMaterial({color: '#ff6a1a'}),
    flameY: new THREE.MeshBasicMaterial({color: '#ffd23f'}),
    flameR: new THREE.MeshBasicMaterial({color: '#d93025'}),
    ash: lookToon({color: '#3a353c'}),
    paper: lookToon({color: '#e8dfc6'}),
  }), []);
}

const InkBox: React.FC<{p: V3; s: V3; r?: V3; m: THREE.Material; ink: THREE.Material; pad?: number}> = ({p, s, r = [0, 0, 0], m, ink, pad = 0.018}) => (
  <group position={p} rotation={r}>
    <mesh geometry={box} material={m} scale={s} castShadow receiveShadow />
    <mesh geometry={box} material={ink} scale={[s[0] + pad, s[1] + pad, s[2] + pad]} />
  </group>
);

export const SlicedLoaf: React.FC<{p: V3; sc?: number; wrapped?: boolean; sliced?: boolean; ry?: number}> = ({p, sc = 1, wrapped = false, sliced = true, ry = 0}) => {
  const m = useBreadMats();
  return (
    <group position={p} rotation={[0, ry, 0]} scale={sc}>
      {/* Golden loaf body */}
      <InkBox p={[0, 0.075, 0]} s={[0.34, 0.14, 0.16]} m={m.crust} ink={m.ink} pad={0.014} />
      <mesh geometry={cyl} material={m.crust} position={[0, 0.145, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.16, 0.34, 0.11]} castShadow />
      {/* Visible cream slice cuts */}
      {sliced && [-0.12, -0.072, -0.024, 0.024, 0.072, 0.12].map((x, i) => (
        <mesh key={i} geometry={box} material={m.crumb} position={[x, 0.095, 0]} scale={[0.008, 0.16, 0.166]} />
      ))}
      {/* Wax-paper sealed wrapper with vintage red band */}
      {wrapped && (
        <group>
          <mesh geometry={box} material={m.wax} position={[0, 0.09, 0]} scale={[0.365, 0.185, 0.185]} />
          <mesh geometry={box} material={m.red} position={[0, 0.09, 0]} scale={[0.12, 0.19, 0.19]} />
          <mesh geometry={box} material={m.brass} position={[0, 0.09, 0]} scale={[0.04, 0.194, 0.194]} />
        </group>
      )}
    </group>
  );
};

export const BreadSlicer: React.FC<{p: V3; f: number; upgraded?: boolean; running?: boolean; ry?: number; sc?: number}> = ({p, f, upgraded = false, running = true, ry = 0, sc = 1}) => {
  const m = useBreadMats();
  const spin = running ? f * 0.45 : 0;
  const slide = running ? Math.sin(f * 0.08) * 0.06 : 0;
  return (
    <group position={p} rotation={[0, ry, 0]} scale={sc}>
      {/* Cast-iron base & frame */}
      <InkBox p={[0, 0.05, 0]} s={[0.78, 0.1, 0.42]} m={m.teal} ink={m.ink} />
      <InkBox p={[-0.24, 0.25, 0]} s={[0.08, 0.34, 0.36]} m={m.tealD} ink={m.ink} />
      <InkBox p={[0.24, 0.25, 0]} s={[0.08, 0.34, 0.36]} m={m.tealD} ink={m.ink} />
      <InkBox p={[0, 0.42, 0]} s={[0.58, 0.06, 0.38]} m={m.steel} ink={m.ink} />
      {/* Spinning slicer blades row */}
      {[-0.15, -0.09, -0.03, 0.03, 0.09, 0.15].map((x, i) => (
        <mesh key={i} geometry={cyl} material={m.blade} position={[x, 0.24, 0]} rotation={[spin + i * 0.4, 0, Math.PI / 2]} scale={[0.22, 0.012, 0.22]} castShadow />
      ))}
      {/* Brass flywheel crank on side */}
      <mesh geometry={cyl} material={m.brass} position={[0.31, 0.22, 0]} rotation={[spin, 0, Math.PI / 2]} scale={[0.22, 0.035, 0.22]} castShadow />
      {/* Loaf moving through slicer */}
      <SlicedLoaf p={[slide, 0.1, 0.04]} sc={0.85} sliced={true} wrapped={upgraded} />
      {/* Upgraded wax-paper wrapper roll */}
      {upgraded && (
        <group position={[0, 0.56, -0.08]}>
          <mesh geometry={cyl} material={m.wax} rotation={[0, 0, Math.PI / 2]} scale={[0.13, 0.46, 0.13]} castShadow />
          <mesh geometry={box} material={m.wax} position={[0, -0.14, 0.08]} rotation={[0.35, 0, 0]} scale={[0.42, 0.26, 0.012]} />
          <InkBox p={[-0.25, -0.06, 0]} s={[0.04, 0.16, 0.06]} m={m.brass} ink={m.ink} pad={0.008} />
          <InkBox p={[0.25, -0.06, 0]} s={[0.04, 0.16, 0.06]} m={m.brass} ink={m.ink} pad={0.008} />
        </group>
      )}
    </group>
  );
};

export const WorkshopFire: React.FC<{p: V3; f: number}> = ({p, f}) => {
  const m = useBreadMats();
  const flick = 0.88 + 0.18 * Math.sin(f * 0.55);
  return (
    <group position={p}>
      <pointLight color="#ff7a22" intensity={4.5 * flick} distance={6.5} position={[0, 0.65, 0.2]} />
      {[
        [-0.22, 0.22, 0.05, 0.34, 0.65, m.flameR, 0.1],
        [0.0, 0.32, 0.0, 0.44, 0.92, m.flameO, 0.0],
        [0.22, 0.24, -0.04, 0.32, 0.68, m.flameR, -0.12],
        [-0.08, 0.26, 0.08, 0.24, 0.56, m.flameY, 0.08],
        [0.12, 0.24, 0.06, 0.22, 0.52, m.flameY, -0.07],
      ].map(([x, y, z, w, h, mat, rz], i) => {
        const scY = (h as number) * (0.85 + 0.25 * Math.sin(f * 0.48 + i * 1.4));
        return <mesh key={i} geometry={cone} material={mat as THREE.Material} position={[x as number, y as number, z as number]} rotation={[0, i, rz as number]} scale={[w as number, scY, w as number]} />;
      })}
    </group>
  );
};

export const CharredAsh: React.FC<{p: V3}> = ({p}) => {
  const m = useBreadMats();
  return (
    <group position={p}>
      <mesh geometry={cyl} material={m.ash} position={[0, 0.04, 0]} scale={[0.72, 0.08, 0.42]} receiveShadow />
      <InkBox p={[-0.12, 0.09, 0.05]} s={[0.26, 0.02, 0.2]} r={[0.08, 0.3, -0.05]} m={m.paper} ink={m.ink} pad={0.008} />
      <InkBox p={[0.16, 0.08, -0.04]} s={[0.22, 0.02, 0.18]} r={[-0.06, -0.45, 0.08]} m={m.ash} ink={m.ink} pad={0.008} />
    </group>
  );
};

export const DisplayTable: React.FC<{p: V3}> = ({p}) => {
  const m = useBreadMats();
  return (
    <group position={p}>
      {/* Wooden bakery sidewalk display stand (top y = 0.72 m) */}
      <InkBox p={[0, 0.7, 0]} s={[1.15, 0.06, 0.52]} m={m.wood} ink={m.ink} pad={0.012} />
      {[[-0.48, -0.2], [0.48, -0.2], [-0.48, 0.2], [0.48, 0.2]].map(([x, z], i) => (
        <InkBox key={i} p={[x, 0.34, z]} s={[0.07, 0.68, 0.07]} m={m.wood} ink={m.ink} pad={0.01} />
      ))}
      <InkBox p={[0, 0.56, 0.24]} s={[1.05, 0.16, 0.03]} m={m.red} ink={m.ink} pad={0.01} />
    </group>
  );
};

export const SoldBoard: React.FC<{p: V3; visible: boolean}> = ({p, visible}) => {
  const m = useBreadMats();
  if (!visible) return null;
  return (
    <group position={p}>
      <InkBox p={[0, 0.55, 0]} s={[0.06, 1.1, 0.06]} m={m.wood} ink={m.ink} pad={0.01} />
      <InkBox p={[0, 1.05, 0.03]} s={[0.72, 0.34, 0.06]} m={m.red} ink={m.ink} pad={0.014} />
      <mesh geometry={box} material={m.crumb} position={[0, 1.05, 0.065]} scale={[0.56, 0.14, 0.01]} />
    </group>
  );
};
