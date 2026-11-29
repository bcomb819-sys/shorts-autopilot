// Story-Matched 3D Toon World Library for Studio-V6 (RicksClips3000 look: flat lookToon materials,
// warm dark #241726 ink outlines, calibrated V6 shadows/AO/bloom/sunset lighting).
// Every world keeps z = 5.8..7.2 (x = -4.5..+4.5, y = 0) completely clear & flat for characters and camera!
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon, type Tod} from '../../look/look';
import type {V3} from '../../core/clock';

export type WorldKind =
  | 'ocean_open'
  | 'ocean_lighthouse'
  | 'forest_wild'
  | 'fire_disaster'
  | 'ancient_desert'
  | 'bridge_engineering'
  | 'battlefield_fortress'
  | 'science_lab'
  | 'prison_courtyard'
  | 'interior_cabin'
  | 'downtown_city';

const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 20);
const cone = new THREE.ConeGeometry(0.5, 1, 18);
const sph = new THREE.SphereGeometry(0.5, 16, 12);
const plane = new THREE.PlaneGeometry(1, 1);

function useWorldMats(tod: Tod) {
  return useMemo(() => ({
    ink: new THREE.MeshBasicMaterial({color: '#241726', side: THREE.BackSide}),
    sky: new THREE.MeshBasicMaterial({color: tod === 'golden' ? '#e88b5a' : '#6ea8dc', fog: false}),
    ocean: lookToon({color: tod === 'golden' ? '#2c5878' : '#26698e'}),
    foam: lookToon({color: '#e8f1f5'}),
    rock: lookToon({color: '#5a5f6b'}),
    rockD: lookToon({color: '#3f434e'}),
    wood: lookToon({color: '#9c6639'}),
    woodD: lookToon({color: '#6b4222'}),
    white: lookToon({color: '#f4ecd8'}),
    red: lookToon({color: '#c8432a'}),
    teal: lookToon({color: '#2f6f73'}),
    steel: lookToon({color: '#7c8b99'}),
    steelD: lookToon({color: '#434d59'}),
    gold: lookToon({color: '#e9b64a'}),
    sand: lookToon({color: '#dfb274'}),
    sandD: lookToon({color: '#c48f50'}),
    stone: lookToon({color: '#d8c5a3'}),
    stoneD: lookToon({color: '#a89678'}),
    grass: lookToon({color: '#5c8c4a'}),
    olive: lookToon({color: '#556b45'}),
    oliveD: lookToon({color: '#3b4d30'}),
    concrete: lookToon({color: '#9aa0a6'}),
    concreteD: lookToon({color: '#6e757c'}),
    iron: lookToon({color: '#2c2933'}),
    tile: lookToon({color: '#dce6e4'}),
    board: lookToon({color: '#27493f'}),
    glow: new THREE.MeshBasicMaterial({color: '#ffe078'}),
    glass: lookToon({color: '#8fd3e8', transparent: true, opacity: 0.72}),
  }), [tod]);
}

const B: React.FC<{p: V3; s: V3; r?: V3; m: THREE.Material; ink?: THREE.Material; sh?: boolean}> = ({p, s, r = [0, 0, 0], m, ink, sh = true}) => (
  <group position={p} rotation={r}>
    <mesh geometry={box} material={m} scale={s} castShadow={sh} receiveShadow />
    {ink && <mesh geometry={box} material={ink} scale={[s[0] + 0.03, s[1] + 0.03, s[2] + 0.03]} />}
  </group>
);

const C: React.FC<{p: V3; s: V3; r?: V3; m: THREE.Material; sh?: boolean}> = ({p, s, r = [0, 0, 0], m, sh = true}) => (
  <mesh geometry={cyl} material={m} position={p} rotation={r} scale={s} castShadow={sh} receiveShadow />
);

// 1. OCEAN & LIGHTHOUSE WORLD (Flannan Isles, Mary Celeste, Shackleton, Bloop, Hans Island)
const OceanLighthouseWorld: React.FC<{tod: Tod; f: number}> = ({tod, f}) => {
  const m = useWorldMats(tod);
  const beamRot = f * 0.045;
  const waveY = Math.sin(f * 0.06) * 0.06;
  return (
    <group>
      {/* Sky dome backdrop behind scene */}
      <mesh geometry={plane} material={m.sky} position={[0, 14, -26]} scale={[120, 48, 1]} />
      {/* Vast ocean plane + stone coastal landing pier where characters stand (y=0, z=4..9) */}
      <mesh geometry={plane} material={m.ocean} position={[0, -0.35 + waveY, -4]} rotation={[-Math.PI / 2, 0, 0]} scale={[120, 70, 1]} receiveShadow />
      <B p={[0, -0.25, 6.6]} s={[18, 0.5, 5.2]} m={m.rock} />
      <B p={[0, -0.02, 6.6]} s={[16, 0.06, 4.4]} m={m.wood} sh={false} />
      {/* Wooden pier posts along water edge */}
      {[-6, -3.5, 3.5, 6].map((x) => <C key={x} p={[x, 0.45, 4.35]} s={[0.26, 1.1, 0.26]} m={m.woodD} />)}
      {/* Rocky island cliff & tall red-and-white striped Lighthouse tower */}
      <C p={[-1.6, 0.6, 0.4]} s={[6.2, 2.2, 5.2]} m={m.rockD} />
      <C p={[-1.6, 2.6, 0.4]} s={[2.5, 2.0, 2.5]} m={m.white} />
      <C p={[-1.6, 4.5, 0.4]} s={[2.25, 1.8, 2.25]} m={m.red} />
      <C p={[-1.6, 6.2, 0.4]} s={[2.0, 1.7, 2.0]} m={m.white} />
      <C p={[-1.6, 7.8, 0.4]} s={[1.8, 1.5, 1.8]} m={m.red} />
      {/* Lighthouse gallery deck + glowing glass lantern room + rotating light beam */}
      <C p={[-1.6, 8.7, 0.4]} s={[2.3, 0.25, 2.3]} m={m.iron} />
      <C p={[-1.6, 9.45, 0.4]} s={[1.45, 1.25, 1.45]} m={m.glow} sh={false} />
      <mesh geometry={cone} material={m.red} position={[-1.6, 10.55, 0.4]} scale={[1.7, 1.0, 1.7]} castShadow />
      <group position={[-1.6, 9.45, 0.4]} rotation={[0, beamRot, 0]}>
        <mesh geometry={cone} material={m.glow} position={[4.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.4, 8.5, 1.4]} />
      </group>
      {/* Keeper's stone cottage beside lighthouse + wooden boat on right */}
      <B p={[2.8, 1.1, 1.2]} s={[3.8, 2.2, 2.8]} m={m.white} ink={m.ink} />
      <mesh geometry={cone} material={m.rockD} position={[2.8, 2.8, 1.2]} rotation={[0, Math.PI / 4, 0]} scale={[3.4, 1.3, 3.4]} castShadow />
      <B p={[2.8, 1.15, 2.62]} s={[0.85, 0.85, 0.08]} m={m.glow} sh={false} />
      {/* Wooden crates & battered boat hull on dock */}
      <B p={[-4.5, 0.35, 5.1]} s={[0.7, 0.7, 0.7]} m={m.woodD} ink={m.ink} />
      <B p={[4.4, 0.32, 4.9]} s={[1.8, 0.55, 0.85]} r={[0, -0.22, 0]} m={m.wood} ink={m.ink} />
    </group>
  );
};

// 2. ANCIENT DESERT & RUINS WORLD (Antikythera, Derinkuyu, Roman Concrete, Tutankhamun, Eratosthenes)
const AncientDesertWorld: React.FC<{tod: Tod}> = ({tod}) => {
  const m = useWorldMats(tod);
  return (
    <group>
      <mesh geometry={plane} material={m.sky} position={[0, 14, -26]} scale={[120, 48, 1]} />
      <mesh geometry={plane} material={m.sand} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[120, 80, 1]} receiveShadow />
      {/* Flagstone temple terrace where characters stand */}
      <B p={[0, -0.02, 6.6]} s={[16, 0.06, 4.8]} m={m.stone} sh={false} />
      {/* Ancient limestone colonnade & pediment */}
      <B p={[0, 0.3, 1.6]} s={[11, 0.6, 3.6]} m={m.stoneD} />
      {[-4.2, -2.1, 0, 2.1, 4.2].map((x) => (
        <group key={x}>
          <C p={[x, 2.7, 2.4]} s={[0.65, 4.2, 0.65]} m={m.stone} />
          <B p={[x, 4.9, 2.4]} s={[0.9, 0.3, 0.9]} m={m.stoneD} />
        </group>
      ))}
      <B p={[0, 5.4, 2.4]} s={[10.4, 0.8, 1.2]} m={m.stone} ink={m.ink} />
      {/* Distant desert dunes & golden obelisk */}
      <mesh geometry={sph} material={m.sandD} position={[-12, -1.5, -10]} scale={[22, 7, 14]} />
      <mesh geometry={sph} material={m.sandD} position={[14, -1.8, -12]} scale={[24, 8, 14]} />
      <B p={[6.8, 3.2, -2.5]} s={[1.1, 6.4, 1.1]} m={m.stoneD} />
      <mesh geometry={cone} material={m.gold} position={[6.8, 6.9, -2.5]} rotation={[0, Math.PI / 4, 0]} scale={[1.4, 1.1, 1.4]} />
      {/* (No baked-in relic: relics/pyramids appear only when the script segment names them — see EventProp) */}
    </group>
  );
};

// 3. BRIDGE & ENGINEERING WORLD (Tacoma Narrows, Brooklyn Bridge, Eiffel Tower, Taipei 101, Chicago)
const BridgeEngineeringWorld: React.FC<{tod: Tod; f: number}> = ({tod, f}) => {
  const m = useWorldMats(tod);
  const sway = Math.sin(f * 0.05) * 0.08;
  return (
    <group>
      <mesh geometry={plane} material={m.sky} position={[0, 14, -26]} scale={[120, 48, 1]} />
      <mesh geometry={plane} material={m.ocean} position={[0, -0.4, -5]} rotation={[-Math.PI / 2, 0, 0]} scale={[120, 60, 1]} receiveShadow />
      {/* Concrete embankment promenade where characters stand */}
      <B p={[0, -0.25, 6.8]} s={[22, 0.5, 5.4]} m={m.concrete} />
      <B p={[0, 0.5, 4.25]} s={[22, 0.14, 0.14]} m={m.iron} />
      {[-8, -5, -2, 1, 4, 7].map((x) => <B key={x} p={[x, 0.25, 4.25]} s={[0.1, 0.55, 0.1]} m={m.iron} />)}
      {/* Iconic suspension bridge towers & deck spanning background */}
      <group position={[0, 0, -2.5]} rotation={[0, 0, sway * 0.15]}>
        <B p={[0, 2.2, 0]} s={[28, 0.45, 2.4]} m={m.steelD} ink={m.ink} />
        {[-5.2, 5.2].map((x) => (
          <group key={x}>
            <B p={[x - 0.7, 5.5, 0]} s={[0.55, 11, 0.65]} m={m.red} ink={m.ink} />
            <B p={[x + 0.7, 5.5, 0]} s={[0.55, 11, 0.65]} m={m.red} ink={m.ink} />
            <B p={[x, 4.4, 0]} s={[1.8, 0.45, 0.5]} m={m.red} />
            <B p={[x, 7.6, 0]} s={[1.8, 0.45, 0.5]} m={m.red} />
            <B p={[x, 10.4, 0]} s={[2.1, 0.55, 0.6]} m={m.red} />
          </group>
        ))}
        {/* Golden steel pendulum / engineering centerpiece */}
        <mesh geometry={sph} material={m.gold} position={[0, 4.8, 0.5]} scale={1.55} castShadow />
      </group>
    </group>
  );
};

// 4. BATTLEFIELD & FORTRESS WORLD (Anglo-Zanzibar, Ghost Army, Colditz Castle, Greek Fire, Mincemeat)
const BattlefieldFortressWorld: React.FC<{tod: Tod}> = ({tod}) => {
  const m = useWorldMats(tod);
  return (
    <group>
      <mesh geometry={plane} material={m.sky} position={[0, 14, -26]} scale={[120, 48, 1]} />
      <mesh geometry={plane} material={m.grass} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[120, 80, 1]} receiveShadow />
      {/* Dirt parade ground where characters stand */}
      <B p={[0, -0.02, 6.6]} s={[16, 0.06, 4.8]} m={m.sandD} sh={false} />
      {/* Stone fortress wall with crenellations & guard tower */}
      <B p={[-1.5, 2.2, 0.8]} s={[14, 4.4, 1.8]} m={m.stoneD} ink={m.ink} />
      {[-7, -5, -3, -1, 1, 3, 5].map((x) => <B key={x} p={[x, 4.75, 1.2]} s={[0.9, 0.7, 0.6]} m={m.stone} />)}
      <C p={[-6.5, 3.6, 0.8]} s={[2.8, 7.2, 2.8]} m={m.stone} />
      {/* Olive military command tent + decoy tank silhouette */}
      <mesh geometry={cone} material={m.olive} position={[4.2, 1.6, 2.8]} rotation={[0, Math.PI / 4, 0]} scale={[3.4, 2.6, 3.4]} castShadow />
      <B p={[-3.4, 0.65, 3.5]} s={[2.2, 0.8, 1.2]} m={m.oliveD} ink={m.ink} />
      <B p={[-3.4, 1.25, 3.5]} s={[1.0, 0.55, 0.9]} m={m.olive} ink={m.ink} />
      <C p={[-2.1, 1.28, 3.5]} s={[0.16, 1.8, 0.16]} r={[0, 0, Math.PI / 2]} m={m.oliveD} />
    </group>
  );
};

// 5. SCIENCE LAB WORLD (Penicillin, Marie Curie, Barry Marshall, John Snow, Post-it, Babbage, Seatbelt)
const ScienceLabWorld: React.FC<{tod: Tod}> = ({tod}) => {
  const m = useWorldMats(tod);
  return (
    <group>
      <mesh geometry={plane} material={m.tile} position={[0, 0, 5]} rotation={[-Math.PI / 2, 0, 0]} scale={[26, 20, 1]} receiveShadow />
      {/* Back lab wall with chalkboard + shelves + glowing laboratory glassware */}
      <B p={[0, 3.2, 2.8]} s={[20, 6.4, 0.3]} m={m.white} />
      <B p={[0, 3.3, 3.0]} s={[6.2, 2.5, 0.12]} m={m.board} ink={m.ink} />
      <B p={[0, 0.55, 3.7]} s={[7.8, 1.1, 1.1]} m={m.wood} ink={m.ink} />
      <B p={[0, 1.13, 3.7]} s={[8.0, 0.08, 1.2]} m={m.steelD} />
      {/* Colorful glowing lab flasks & brass microscope */}
      <C p={[-2.2, 1.48, 3.7]} s={[0.35, 0.62, 0.35]} m={m.glass} />
      <C p={[-1.4, 1.42, 3.7]} s={[0.32, 0.5, 0.32]} m={m.teal} />
      <C p={[1.6, 1.5, 3.7]} s={[0.38, 0.65, 0.38]} m={m.glow} sh={false} />
      <B p={[2.5, 1.45, 3.7]} s={[0.25, 0.65, 0.25]} m={m.gold} ink={m.ink} />
    </group>
  );
};

// 6. PRISON COURTYARD WORLD (Alcatraz Escape, Richard Lee McNair)
const PrisonCourtyardWorld: React.FC<{tod: Tod}> = ({tod}) => {
  const m = useWorldMats(tod);
  return (
    <group>
      <mesh geometry={plane} material={m.sky} position={[0, 14, -26]} scale={[120, 48, 1]} />
      <mesh geometry={plane} material={m.concrete} position={[0, 0, 4]} rotation={[-Math.PI / 2, 0, 0]} scale={[40, 30, 1]} receiveShadow />
      {/* High concrete prison wall + barred cell window + watchtower */}
      <B p={[0, 3.2, 2.0]} s={[20, 6.4, 1.2]} m={m.concreteD} ink={m.ink} />
      <B p={[-1.5, 2.2, 2.65]} s={[3.2, 2.2, 0.14]} m={m.iron} />
      {[-2.6, -2.0, -1.4, -0.8, -0.2].map((x) => <C key={x} p={[x, 2.2, 2.75]} s={[0.09, 2.2, 0.09]} m={m.steel} />)}
      <B p={[6.2, 5.2, 1.4]} s={[2.4, 10.4, 2.4]} m={m.concrete} ink={m.ink} />
      <B p={[6.2, 9.2, 1.4]} s={[2.8, 1.4, 2.8]} m={m.glow} sh={false} />
    </group>
  );
};

export type StoryPropKind =
  | 'none'
  | 'lantern'
  | 'table_set'
  | 'map_table'
  | 'lab_flask'
  | 'blueprint'
  | 'crate_pile'
  | 'radio_desk'
  | 'relic_pedestal';

// Script-driven interactive hero props placed directly in the scene when the script calls for them!
export const StoryProp: React.FC<{kind: StoryPropKind; p: V3; f: number; tod: Tod}> = ({kind, p, f, tod}) => {
  const m = useWorldMats(tod);
  if (!kind || kind === 'none') return null;
  const bob = Math.sin(f * 0.12) * 0.03;
  if (kind === 'lantern') {
    return (
      <group position={p}>
        <B p={[0, 0.36, 0]} s={[0.45, 0.72, 0.45]} m={m.woodD} ink={m.ink} />
        <C p={[0, 0.88, 0]} s={[0.24, 0.34, 0.24]} m={m.glow} sh={false} />
        <B p={[0, 1.08, 0]} s={[0.28, 0.06, 0.28]} m={m.iron} />
        <pointLight color="#ffd86b" intensity={3.2 + Math.sin(f * 0.3) * 0.4} distance={5} position={[0, 0.95, 0.15]} />
      </group>
    );
  }
  if (kind === 'table_set') {
    return (
      <group position={p}>
        <B p={[0, 0.68, 0]} s={[1.25, 0.07, 0.68]} m={m.wood} ink={m.ink} />
        {[[-0.52, -0.24], [0.52, -0.24], [-0.52, 0.24], [0.52, 0.24]].map(([x, z], i) => (
          <B key={i} p={[x, 0.34, z]} s={[0.08, 0.68, 0.08]} m={m.woodD} />
        ))}
        {/* Set plates & mug */}
        <C p={[-0.32, 0.74, 0]} s={[0.26, 0.03, 0.26]} m={m.white} />
        <C p={[0.32, 0.74, 0]} s={[0.26, 0.03, 0.26]} m={m.white} />
        <C p={[0, 0.82, -0.1]} s={[0.16, 0.2, 0.16]} m={m.red} />
      </group>
    );
  }
  if (kind === 'map_table' || kind === 'blueprint') {
    return (
      <group position={p}>
        <B p={[0, 0.72, 0]} s={[1.35, 0.07, 0.75]} m={m.wood} ink={m.ink} />
        {[[-0.56, -0.28], [0.56, -0.28], [-0.56, 0.28], [0.56, 0.28]].map(([x, z], i) => (
          <B key={i} p={[x, 0.36, z]} s={[0.08, 0.72, 0.08]} m={m.woodD} />
        ))}
        <B p={[0, 0.77, 0]} s={[1.05, 0.02, 0.56]} m={kind === 'blueprint' ? m.teal : m.white} ink={m.ink} />
      </group>
    );
  }
  if (kind === 'lab_flask') {
    return (
      <group position={p}>
        <B p={[0, 0.68, 0]} s={[1.15, 0.08, 0.58]} m={m.steelD} ink={m.ink} />
        <B p={[-0.48, 0.34, 0]} s={[0.08, 0.68, 0.48]} m={m.steel} />
        <B p={[0.48, 0.34, 0]} s={[0.08, 0.68, 0.48]} m={m.steel} />
        <C p={[-0.22, 0.92 + bob * 0.4, 0]} s={[0.22, 0.36, 0.22]} m={m.glass} />
        <C p={[0.18, 0.96, 0]} s={[0.24, 0.44, 0.24]} m={m.glow} sh={false} />
      </group>
    );
  }
  if (kind === 'radio_desk') {
    return (
      <group position={p}>
        <B p={[0, 0.45, 0]} s={[1.1, 0.9, 0.6]} m={m.oliveD} ink={m.ink} />
        <B p={[0, 1.06, 0]} s={[0.75, 0.36, 0.42]} m={m.steelD} ink={m.ink} />
        <C p={[0.3, 1.55, 0]} s={[0.04, 0.85, 0.04]} m={m.steel} />
        <C p={[-0.18, 1.08, 0.22]} s={[0.1, 0.04, 0.1]} r={[Math.PI / 2, 0, 0]} m={m.glow} sh={false} />
      </group>
    );
  }
  if (kind === 'relic_pedestal') {
    return (
      <group position={p}>
        <B p={[0, 0.52, 0]} s={[0.75, 1.04, 0.75]} m={m.stoneD} ink={m.ink} />
        <mesh geometry={sph} material={m.gold} position={[0, 1.24 + bob, 0]} scale={0.42} castShadow />
      </group>
    );
  }
  // crate_pile
  return (
    <group position={p}>
      <B p={[-0.25, 0.32, 0]} s={[0.64, 0.64, 0.64]} m={m.wood} ink={m.ink} />
      <B p={[0.32, 0.26, 0.12]} s={[0.52, 0.52, 0.52]} r={[0, 0.35, 0]} m={m.woodD} ink={m.ink} />
      <B p={[0.05, 0.82, 0.02]} s={[0.48, 0.48, 0.48]} r={[0, -0.25, 0]} m={m.wood} ink={m.ink} />
    </group>
  );
};

// 7. OPEN OCEAN DISCOVERY WORLD (bodies/wreckage in ocean, ships, sea mysteries)
const OceanOpenWorld: React.FC<{tod: Tod; f: number}> = ({tod, f}) => {
  const m = useWorldMats(tod);
  const wave = Math.sin(f * 0.08) * 0.1;
  return (
    <group>
      <mesh geometry={plane} material={m.sky} position={[0, 14, -26]} scale={[120, 48, 1]} />
      <mesh geometry={plane} material={m.ocean} position={[0, -0.18 + wave, -2]} rotation={[-Math.PI / 2, 0, 0]} scale={[120, 90, 1]} receiveShadow />
      {/* Rolling stylized ocean wave ridges */}
      {[-12, -6, -1.5, 2.5].map((z, i) => (
        <B key={z} p={[Math.sin(f * 0.04 + i) * 0.8, -0.05 + Math.sin(f * 0.09 + i) * 0.08, z]} s={[45, 0.22, 1.4]} m={i % 2 ? m.ocean : m.teal} sh={false} />
      ))}
      {/* Narrow grey-blue ship deck where characters stand (z=5.5..7.9) — water stays visible right behind them.
          Lifeboats, bodies, buoys, ships are NOT baked in: they appear only when the script segment names them (EventProp). */}
      <B p={[0, -0.12, 6.7]} s={[14, 0.24, 2.4]} m={m.steel} ink={m.ink} />
      <B p={[0, 0.26, 5.52]} s={[14, 0.07, 0.07]} m={m.white} />
      {[-5, -2.5, 0, 2.5, 5].map((x) => <B key={x} p={[x, 0.12, 5.52]} s={[0.07, 0.3, 0.07]} m={m.white} />)}
      {/* Foam lines on the near water so the ocean reads instantly */}
      {[4.6, 3.2, 1.6].map((z, i) => (
        <B key={z} p={[Math.sin(f * 0.05 + i) * 0.6, -0.1 + Math.sin(f * 0.1 + i) * 0.05, z]} s={[30, 0.04, 0.12]} m={m.foam} sh={false} />
      ))}
    </group>
  );
};

// 8. DANGEROUS FOREST / WILDERNESS WORLD (dense pine trees, mossy trail, boulders, fog/dusk)
const ForestWildWorld: React.FC<{tod: Tod; f: number}> = ({tod, f}) => {
  const m = useWorldMats(tod);
  const sway = Math.sin(f * 0.04) * 0.025;
  const trees: [number, number, number][] = [
    [-7.5, 2.0, 1.25], [-5.2, 0.5, 1.45], [-2.8, -1.2, 1.35], [-0.4, 1.6, 1.15],
    [2.2, -0.8, 1.5], [4.8, 1.4, 1.3], [7.4, 0.2, 1.4], [-4.0, -4.5, 1.6], [1.2, -5.0, 1.65], [5.8, -4.2, 1.5],
  ];
  return (
    <group>
      <mesh geometry={plane} material={m.sky} position={[0, 14, -26]} scale={[120, 48, 1]} />
      <mesh geometry={plane} material={m.oliveD} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[120, 80, 1]} receiveShadow />
      {/* Winding dirt forest trail where characters walk/run (y=0.01, z=5.2..7.8) */}
      <B p={[0, -0.01, 6.5]} s={[20, 0.04, 3.2]} m={m.sandD} sh={false} />
      {/* Layered 3D pine trees */}
      {trees.map(([x, z, sc], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, i * 0.7, sway * (i % 2 ? 1 : -1)]} scale={sc}>
          <C p={[0, 1.2, 0]} s={[0.42, 2.4, 0.42]} m={m.woodD} />
          <mesh geometry={cone} material={i % 2 ? m.grass : m.olive} position={[0, 3.0, 0]} scale={[2.3, 2.6, 2.3]} castShadow />
          <mesh geometry={cone} material={m.grass} position={[0, 4.5, 0]} scale={[1.7, 2.2, 1.7]} castShadow />
          <mesh geometry={cone} material={m.olive} position={[0, 5.7, 0]} scale={[1.1, 1.6, 1.1]} castShadow />
        </group>
      ))}
      {/* Mossy boulders & fallen log along trail edge */}
      <mesh geometry={sph} material={m.rock} position={[-4.8, 0.45, 4.2]} scale={[1.4, 0.9, 1.1]} castShadow />
      <C p={[3.8, 0.26, 4.3]} s={[0.45, 2.2, 0.45]} r={[0, 0.3, Math.PI / 2]} m={m.woodD} />
    </group>
  );
};

// 9. BUILDING FIRE / DISASTER WORLD (visible building + roaring animated 3D flames & smoke)
const FireDisasterWorld: React.FC<{tod: Tod; f: number; wood?: boolean}> = ({tod, f, wood = false}) => {
  const m = useWorldMats(tod);
  const flameO = useMemo(() => new THREE.MeshBasicMaterial({color: '#ff6a1a'}), []);
  const flameY = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffd23f'}), []);
  const flameR = useMemo(() => new THREE.MeshBasicMaterial({color: '#d93025'}), []);
  const smokeM = useMemo(() => lookToon({color: '#4a4550'}), []);
  const flick = 0.85 + 0.22 * Math.sin(f * 0.45);
  // Building is LOW (3.4 m) and close so the fire is inside a normal full-shot frame of the characters.
  return (
    <group>
      <mesh geometry={plane} material={m.rockD} position={[0, 14, -26]} scale={[120, 48, 1]} />
      <mesh geometry={plane} material={wood ? m.oliveD : m.concreteD} position={[0, 0, 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[60, 40, 1]} receiveShadow />
      <B p={[0, -0.01, 6.6]} s={[18, 0.04, 4.4]} m={wood ? m.sandD : m.concrete} sh={false} />
      {/* Burning building (wooden cabin variant when the script says so) */}
      <B p={[0, 1.7, 2.6]} s={[7.5, 3.4, 2.6]} m={wood ? m.wood : m.red} ink={m.ink} />
      {wood && <mesh geometry={cone} material={m.woodD} position={[0, 4.1, 2.6]} rotation={[0, Math.PI / 4, 0]} scale={[7.2, 1.6, 4.2]} castShadow />}
      <pointLight color="#ff7a22" intensity={7 * flick} distance={14} position={[0, 2.2, 4.6]} />
      {/* Flames bursting OUT of the door & windows at character height + roaring on the roof */}
      {[-2.4, 0, 2.4].map((x, i) => {
        const h = (1.5 + (i % 2) * 0.5) * (0.85 + 0.25 * Math.sin(f * 0.5 + i * 1.7));
        return (
          <group key={x} position={[x, 1.2, 3.95]}>
            <B p={[0, 0.4, -0.05]} s={[1.2, 1.4, 0.06]} m={m.iron} sh={false} />
            <mesh geometry={cone} material={i % 2 ? flameR : flameO} position={[0, h * 0.5, 0.15]} scale={[1.1, h, 0.9]} />
            <mesh geometry={cone} material={flameY} position={[0, h * 0.33, 0.35]} scale={[0.6, h * 0.62, 0.5]} />
          </group>
        );
      })}
      {[-3.0, -1.5, 0, 1.5, 3.0].map((x, i) => {
        const h = (1.8 + (i % 2) * 0.8) * (0.85 + 0.25 * Math.sin(f * 0.42 + i * 1.3));
        return (
          <group key={i} position={[x, wood ? 4.2 : 3.4, 2.8]}>
            <mesh geometry={cone} material={i % 2 ? flameR : flameO} position={[0, h * 0.5, 0]} scale={[1.4, h, 1.4]} />
            <mesh geometry={cone} material={flameY} position={[0, h * 0.35, 0.3]} scale={[0.8, h * 0.65, 0.8]} />
          </group>
        );
      })}
      {/* Rising smoke column */}
      {[0, 1, 2, 3].map((i) => {
        const t = ((f * 0.012 + i * 0.25) % 1);
        return <mesh key={i} geometry={sph} material={smokeM} position={[0.6 + Math.sin(t * 6 + i) * 0.5, 5.5 + t * 6, 2.4]} scale={1.6 + t * 2.4} />;
      })}
    </group>
  );
};

// 10. STORY-THEMED INDOOR ROOM (replaces recycled wood pegboard workshop — adapts palette per story!)
const InteriorCabinWorld: React.FC<{tod: Tod; accent?: string}> = ({tod, accent = '#2f6f73'}) => {
  const m = useWorldMats(tod);
  const wallMat = useMemo(() => lookToon({color: accent}), [accent]);
  return (
    <group>
      <mesh geometry={plane} material={m.wood} position={[0, 0, 5]} rotation={[-Math.PI / 2, 0, 0]} scale={[20, 16, 1]} receiveShadow />
      {/* Clean story-colored room walls, door, and window looking out */}
      <B p={[0, 2.8, 2.6]} s={[16, 5.6, 0.25]} m={wallMat} />
      <B p={[0, 0.55, 2.75]} s={[16, 1.1, 0.1]} m={m.woodD} />
      {/* Doorway on left & framed window on right */}
      <B p={[-3.4, 1.45, 2.78]} s={[1.45, 2.8, 0.14]} m={m.wood} ink={m.ink} />
      <C p={[-2.9, 1.35, 2.9]} s={[0.12, 0.12, 0.12]} m={m.gold} />
      <B p={[2.8, 2.35, 2.78]} s={[2.4, 1.7, 0.12]} m={m.glass} ink={m.ink} />
      <pointLight color="#ffe2b0" intensity={2.6} distance={10} position={[0, 3.2, 5.2]} />
    </group>
  );
};

export const ThematicWorld: React.FC<{world: WorldKind; tod: Tod; f: number; accent?: string; variant?: string}> = ({world, tod, f, accent, variant}) => {
  if (world === 'ocean_open') return <OceanOpenWorld tod={tod} f={f} />;
  if (world === 'ocean_lighthouse') return <OceanLighthouseWorld tod={tod} f={f} />;
  if (world === 'forest_wild') return <ForestWildWorld tod={tod} f={f} />;
  if (world === 'fire_disaster') return <FireDisasterWorld tod={tod} f={f} wood={variant === 'wood'} />;
  if (world === 'ancient_desert') return <AncientDesertWorld tod={tod} />;
  if (world === 'bridge_engineering') return <BridgeEngineeringWorld tod={tod} f={f} />;
  if (world === 'battlefield_fortress') return <BattlefieldFortressWorld tod={tod} />;
  if (world === 'science_lab') return <ScienceLabWorld tod={tod} />;
  if (world === 'prison_courtyard') return <PrisonCourtyardWorld tod={tod} />;
  if (world === 'interior_cabin') return <InteriorCabinWorld tod={tod} accent={accent} />;
  return null;
};

// ======================================================================================================
// SCRIPT EVENT PROPS — every concrete thing named in a script segment that is not part of the environment
// (bodies, lifeboat, door, wall, searchlight, carved stones, fallen log, smoke, pyramid, ...).
// The planner (src/scene-planner.js) emits one entry per named thing; nothing here is ever shown unless
// the CURRENT beat's script names it. `k` = 0..1 progress through the beat (doors open, searchlights sweep).
// ======================================================================================================
export type EventPropKind =
  | 'bodies' | 'lifeboat' | 'buoy' | 'ship' | 'wreckage' | 'door' | 'wall' | 'searchlight' | 'cell_bars'
  | 'carved_stones' | 'fallen_log' | 'smoke' | 'flames' | 'pyramid' | 'relic' | 'lantern' | 'logbook'
  | 'table' | 'crate' | 'coat' | 'street_lamp' | 'map' | 'flask' | 'blueprint' | 'radio' | 'rocks' | 'guard_tower';

export const EventProp: React.FC<{kind: EventPropKind; p: V3; f: number; k: number; tod: Tod; water?: boolean; ry?: number}> = ({kind, p, f, k, tod, water = false, ry = 0}) => {
  const m = useWorldMats(tod);
  const fire = useMemo(() => ({
    o: new THREE.MeshBasicMaterial({color: '#ff6a1a'}),
    y: new THREE.MeshBasicMaterial({color: '#ffd23f'}),
    beam: new THREE.MeshBasicMaterial({color: '#fff3b0', transparent: true, opacity: 0.35, depthWrite: false}),
    smoke: lookToon({color: '#4a4550'}),
    vest: lookToon({color: '#f07a2a'}),
    cloth: lookToon({color: '#3d4a63'}),
    skin: lookToon({color: '#f1ece2'}),
    sheet: lookToon({color: '#e9e4d8'}),
    coat: lookToon({color: '#7a3b2e'}),
  }), []);
  const bob = Math.sin(f * 0.09 + p[0]) * 0.06;
  // map legacy prop kinds onto the existing StoryProp library
  const legacy: Partial<Record<EventPropKind, StoryPropKind>> = {lantern: 'lantern', table: 'table_set', map: 'map_table', logbook: 'map_table', flask: 'lab_flask', blueprint: 'blueprint', crate: 'crate_pile', radio: 'radio_desk', relic: 'relic_pedestal'};
  if (legacy[kind]) {
    return (
      <group>
        <StoryProp kind={legacy[kind]!} p={p} f={f} tod={tod} />
        {kind === 'logbook' && (
          <group position={[p[0], p[1] + 0.8, p[2]]}>
            <B p={[-0.17, 0, 0]} s={[0.32, 0.03, 0.44]} r={[0, 0, 0.08]} m={m.white} ink={m.ink} />
            <B p={[0.17, 0, 0]} s={[0.32, 0.03, 0.44]} r={[0, 0, -0.08]} m={m.white} ink={m.ink} />
            <B p={[0, -0.03, 0]} s={[0.7, 0.02, 0.48]} m={m.woodD} />
          </group>
        )}
      </group>
    );
  }
  if (kind === 'bodies') {
    // Three face-down figures in orange life vests (toon, non-graphic). In water they bob; on land they lie under sheets.
    return (
      <group position={p} rotation={[0, ry, 0]}>
        {[[-1.1, 0.0, 0.3], [0.2, 0.35, -0.5], [1.3, -0.2, 0.4]].map(([x, z, r], i) => (
          <group key={i} position={[x, water ? -0.12 + Math.sin(f * 0.08 + i * 2) * 0.05 : 0.1, z]} rotation={[0, r, water ? Math.sin(f * 0.06 + i) * 0.06 : 0]}>
            {water ? (
              <>
                <B p={[0, 0.05, 0]} s={[1.05, 0.22, 0.42]} m={fire.cloth} ink={m.ink} />
                <B p={[-0.1, 0.17, 0]} s={[0.5, 0.12, 0.46]} m={fire.vest} ink={m.ink} />
                <mesh geometry={sph} material={fire.skin} position={[0.66, 0.1, 0]} scale={[0.34, 0.28, 0.34]} castShadow />
              </>
            ) : (
              <B p={[0, 0.12, 0]} s={[1.5, 0.24, 0.55]} m={fire.sheet} ink={m.ink} />
            )}
          </group>
        ))}
      </group>
    );
  }
  if (kind === 'lifeboat' || kind === 'wreckage') {
    const broken = kind === 'wreckage';
    return (
      <group position={[p[0], p[1] + bob, p[2]]} rotation={[0.05 * Math.sin(f * 0.07), ry + 0.15, (broken ? 0.25 : 0) + 0.07 * Math.cos(f * 0.06)]}>
        <B p={[0, 0.12, 0]} s={[2.4, 0.42, 1.0]} m={m.white} ink={m.ink} />
        <B p={[0, 0.36, 0]} s={[2.5, 0.08, 1.08]} m={m.red} />
        <B p={[0, 0.1, 0]} s={[2.1, 0.3, 0.75]} m={m.woodD} />
        {broken && <B p={[1.6, -0.02, 0.5]} s={[1.0, 0.12, 0.3]} r={[0, 0.6, 0.1]} m={m.woodD} ink={m.ink} />}
        {broken && <B p={[-1.7, -0.04, -0.6]} s={[0.8, 0.1, 0.25]} r={[0, -0.4, 0]} m={m.wood} ink={m.ink} />}
      </group>
    );
  }
  if (kind === 'buoy') {
    return (
      <group position={[p[0], p[1] + bob, p[2]]}>
        <C p={[0, 0.35, 0]} s={[0.6, 0.9, 0.6]} m={m.red} />
        <C p={[0, 0.65, 0]} s={[0.62, 0.18, 0.62]} m={m.white} />
        <C p={[0, 1.0, 0]} s={[0.22, 0.3, 0.22]} m={m.glow} sh={false} />
      </group>
    );
  }
  if (kind === 'ship') {
    return (
      <group position={[p[0], p[1] + bob * 0.5, p[2]]} rotation={[0, ry, 0.02 * Math.sin(f * 0.05)]}>
        <B p={[0, 0.6, 0]} s={[7.5, 1.4, 1.9]} m={m.iron} ink={m.ink} />
        <B p={[0, 1.36, 0]} s={[7.6, 0.14, 2.0]} m={m.red} />
        <B p={[-1.2, 2.0, 0]} s={[2.6, 1.2, 1.4]} m={m.white} ink={m.ink} />
        <C p={[1.6, 3.2, 0]} s={[0.12, 3.6, 0.12]} m={m.woodD} />
        <B p={[1.6, 3.6, 0.1]} s={[1.8, 2.2, 0.04]} m={m.white} />
      </group>
    );
  }
  if (kind === 'door') {
    // Free-standing doorway with a door that swings open over the beat (k)
    const open = Math.min(1, Math.max(0, (k - 0.35) / 0.35)) * 1.45;
    return (
      <group position={p} rotation={[0, ry, 0]}>
        <B p={[-0.68, 1.25, 0]} s={[0.16, 2.5, 0.25]} m={m.woodD} ink={m.ink} />
        <B p={[0.68, 1.25, 0]} s={[0.16, 2.5, 0.25]} m={m.woodD} ink={m.ink} />
        <B p={[0, 2.55, 0]} s={[1.52, 0.18, 0.25]} m={m.woodD} ink={m.ink} />
        <B p={[0, 1.2, -0.06]} s={[1.2, 2.4, 0.04]} m={m.iron} sh={false} />
        <group position={[-0.6, 0, 0.02]} rotation={[0, -open, 0]}>
          <B p={[0.6, 1.2, 0]} s={[1.18, 2.36, 0.09]} m={m.wood} ink={m.ink} />
          <C p={[1.05, 1.15, 0.08]} s={[0.1, 0.1, 0.1]} m={m.gold} />
        </group>
      </group>
    );
  }
  if (kind === 'wall') {
    return (
      <group position={p} rotation={[0, ry, 0]}>
        <B p={[0, 1.1, 0]} s={[5.0, 2.2, 0.45]} m={m.concreteD} ink={m.ink} />
        <B p={[0, 2.25, 0]} s={[5.1, 0.1, 0.55]} m={m.concrete} />
      </group>
    );
  }
  if (kind === 'guard_tower') {
    return (
      <group position={p}>
        <B p={[0, 2.5, 0]} s={[1.2, 5.0, 1.2]} m={m.concrete} ink={m.ink} />
        <B p={[0, 5.4, 0]} s={[1.8, 0.9, 1.8]} m={m.concreteD} ink={m.ink} />
        <mesh geometry={cone} material={m.iron} position={[0, 6.2, 0]} rotation={[0, Math.PI / 4, 0]} scale={[2.4, 0.8, 2.4]} />
      </group>
    );
  }
  if (kind === 'searchlight') {
    // Tower-mounted lamp sweeping a light cone across the ground
    const sweep = Math.sin(k * Math.PI * 2 + f * 0.01) * 0.75;
    return (
      <group position={p}>
        <B p={[0, 2.3, 0]} s={[0.9, 4.6, 0.9]} m={m.concrete} ink={m.ink} />
        <B p={[0, 4.75, 0]} s={[1.3, 0.5, 1.3]} m={m.iron} />
        <C p={[0, 5.1, 0.3]} s={[0.4, 0.3, 0.4]} m={m.glow} sh={false} />
        <group position={[0, 5.1, 0.3]} rotation={[0, sweep, 0]}>
          <group rotation={[-0.95, 0, 0]}>
            <mesh geometry={cone} material={fire.beam} position={[0, -3.4, 0]} scale={[2.6, 6.8, 2.6]} />
          </group>
        </group>
      </group>
    );
  }
  if (kind === 'cell_bars') {
    return (
      <group position={p} rotation={[0, ry, 0]}>
        <B p={[0, 2.3, 0]} s={[2.2, 0.14, 0.14]} m={m.iron} />
        <B p={[0, 0.05, 0]} s={[2.2, 0.1, 0.14]} m={m.iron} />
        {[-0.9, -0.54, -0.18, 0.18, 0.54, 0.9].map((x) => <C key={x} p={[x, 1.18, 0]} s={[0.07, 2.25, 0.07]} m={m.steel} />)}
      </group>
    );
  }
  if (kind === 'carved_stones' || kind === 'rocks') {
    const carved = kind === 'carved_stones';
    return (
      <group position={p}>
        {[[-0.9, 1.3, 0.55], [0.1, 1.7, 0.7], [1.0, 1.1, 0.5]].map(([x, h, w], i) => (
          <group key={i} position={[x, 0, (i % 2) * -0.3]} rotation={[0, i * 0.3 - 0.3, (i - 1) * 0.05]}>
            {carved
              ? <B p={[0, h / 2, 0]} s={[w, h, 0.32]} m={m.rock} ink={m.ink} />
              : <mesh geometry={sph} material={m.rock} position={[0, h * 0.3, 0]} scale={[w * 1.6, h * 0.6, w * 1.3]} castShadow />}
            {carved && [0.25, 0.5, 0.75].map((t) => <B key={t} p={[0, h * t, 0.17]} s={[w * 0.55, 0.06, 0.02]} m={m.gold} sh={false} />)}
          </group>
        ))}
      </group>
    );
  }
  if (kind === 'fallen_log') {
    return (
      <group position={p} rotation={[0, ry, 0]}>
        <C p={[0, 0.22, 0]} s={[0.44, 2.6, 0.44]} r={[0, 0, Math.PI / 2]} m={m.woodD} />
        <C p={[0, 0.42, 0]} s={[0.3, 1.6, 0.12]} r={[0, 0, Math.PI / 2]} m={m.grass} sh={false} />
      </group>
    );
  }
  if (kind === 'smoke') {
    return (
      <group position={p}>
        {[0, 1, 2, 3, 4].map((i) => {
          const t = ((f * 0.014 + i * 0.2) % 1);
          return <mesh key={i} geometry={sph} material={fire.smoke} position={[Math.sin(t * 5 + i) * 0.4, 0.6 + t * 5, 0]} scale={0.6 + t * 1.8} />;
        })}
      </group>
    );
  }
  if (kind === 'flames') {
    return (
      <group position={p}>
        {[-0.5, 0, 0.5].map((x, i) => {
          const h = (0.9 + (i % 2) * 0.4) * (0.85 + 0.25 * Math.sin(f * 0.5 + i * 1.9));
          return (
            <group key={x} position={[x, 0, 0]}>
              <mesh geometry={cone} material={fire.o} position={[0, h * 0.5, 0]} scale={[0.6, h, 0.6]} />
              <mesh geometry={cone} material={fire.y} position={[0, h * 0.33, 0.12]} scale={[0.32, h * 0.6, 0.32]} />
            </group>
          );
        })}
        <pointLight color="#ff7a22" intensity={3.5} distance={6} position={[0, 0.8, 0.6]} />
      </group>
    );
  }
  if (kind === 'pyramid') {
    return (
      <group position={p}>
        <mesh geometry={cone} material={m.stone} position={[0, 2.0, 0]} rotation={[0, Math.PI / 4, 0]} scale={[7.0, 4.8, 7.0]} castShadow />
        <mesh geometry={sph} material={m.sand} position={[-2.2, -0.2, 1.6]} scale={[4.5, 1.6, 2.5]} />
        <B p={[0, 0.9, 2.3]} s={[0.9, 1.3, 0.1]} m={m.iron} sh={false} />
      </group>
    );
  }
  if (kind === 'coat') {
    return (
      <group position={p}>
        <StoryProp kind="crate_pile" p={[0, 0, 0]} f={f} tod={tod} />
        <B p={[0.05, 1.08, 0.05]} s={[0.55, 0.08, 0.5]} r={[0, 0.3, 0.1]} m={fire.coat} ink={m.ink} />
        <B p={[0.3, 0.8, 0.28]} s={[0.12, 0.5, 0.3]} r={[0, 0.3, 0]} m={fire.coat} />
      </group>
    );
  }
  if (kind === 'street_lamp') {
    return (
      <group position={p}>
        <C p={[0, 1.6, 0]} s={[0.12, 3.2, 0.12]} m={m.iron} />
        <C p={[0, 3.3, 0]} s={[0.36, 0.36, 0.36]} m={m.glow} sh={false} />
        <pointLight color="#ffd86b" intensity={2.2} distance={5} position={[0, 3.2, 0.3]} />
      </group>
    );
  }
  return null;
};
