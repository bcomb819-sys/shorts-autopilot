// Story-Matched 3D Toon World Library for Studio-V6 (RicksClips3000 look: flat lookToon materials,
// warm dark #241726 ink outlines, calibrated V6 shadows/AO/bloom/sunset lighting).
// Every world keeps z = 5.8..7.2 (x = -4.5..+4.5, y = 0) completely clear & flat for characters and camera!
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon, type Tod} from '../../look/look';
import type {V3} from '../../core/clock';

export type WorldKind =
  | 'ocean_lighthouse'
  | 'ancient_desert'
  | 'bridge_engineering'
  | 'battlefield_fortress'
  | 'science_lab'
  | 'prison_courtyard'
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
      {/* Relic stone pedestal in center background */}
      <B p={[-1.8, 0.65, 4.5]} s={[0.85, 1.3, 0.85]} m={m.stoneD} ink={m.ink} />
      <mesh geometry={sph} material={m.gold} position={[-1.8, 1.55, 4.5]} scale={0.48} castShadow />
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

export const ThematicWorld: React.FC<{world: WorldKind; tod: Tod; f: number}> = ({world, tod, f}) => {
  if (world === 'ocean_lighthouse') return <OceanLighthouseWorld tod={tod} f={f} />;
  if (world === 'ancient_desert') return <AncientDesertWorld tod={tod} />;
  if (world === 'bridge_engineering') return <BridgeEngineeringWorld tod={tod} f={f} />;
  if (world === 'battlefield_fortress') return <BattlefieldFortressWorld tod={tod} />;
  if (world === 'science_lab') return <ScienceLabWorld tod={tod} />;
  if (world === 'prison_courtyard') return <PrisonCourtyardWorld tod={tod} />;
  return null;
};
