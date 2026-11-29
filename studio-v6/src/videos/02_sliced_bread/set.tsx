// Set for "The Greatest Thing Since Sliced Bread": reuses 1930s downtown street (with BAKERY + JEWELER),
// workshop corner, and corner shop interior + custom hero BreadSlicer, SlicedLoaf, Fire & Ash props.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, Set, Extras, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {shotAt} from '../../engine/core/clock';
import {BreadSlicer, SlicedLoaf, WorkshopFire, CharredAsh, SoldBoard, DisplayTable} from './props';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '02_sliced_bread/voice.wav',
  bed: '02_sliced_bread/bed.wav',
};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f, st, tod}) => {
  const s = shotAt(f);
  const name = s.name;
  const inFire = name === 'fire';
  const inAsh = name === 'ash';
  const upgraded = name === 'turn' || name === 'reject' || name === 'bench' || name === 'line' || name === 'karma' || name === 'ending';

  return (<>
    <Set m={d} f={f} />
    <Town tod={tod} />
    <StreetClock hours={st.clock} />
    <Extras m={d} f={f} x={st.extra} />
    {st.cars.map((c, i) => <Car key={i} c={c} />)}

    {/* Hero Bread Slicer on Otto's workshop bench (x=12.0, z=-0.95, bench top y=0.915 — front & center!) */}
    {!inAsh && <BreadSlicer p={[12.0, 0.915, -0.95]} f={f} upgraded={upgraded} running={!inFire} sc={1.15} />}
    {inFire && <WorkshopFire p={[12.0, 0.95, -0.88]} f={f} />}
    {inAsh && <CharredAsh p={[12.0, 0.915, -0.92]} />}

    {/* Three "SOLD" boards popping up along downtown storefronts during [stores] */}
    <SoldBoard p={[-4.2, 0, 5.4]} visible={name === 'stores' && s.lf >= 30} />
    <SoldBoard p={[-1.4, 0, 5.4]} visible={name === 'stores' && s.lf >= 65} />
    <SoldBoard p={[1.4, 0, 5.4]} visible={name === 'stores' && s.lf >= 100} />

    {/* Wooden bakery display table with hero sliced & wax-wrapped loaves raised to y=0.73 m */}
    {(name === 'bench' || name === 'line' || name === 'karma' || name === 'ending') && (
      <group>
        <DisplayTable p={[-2.0, 0, 5.6]} />
        <BreadSlicer p={[-2.25, 0.73, 5.58]} f={f} upgraded={true} running={true} sc={0.78} />
        <SlicedLoaf p={[-1.65, 0.73, 5.62]} sc={1.1} sliced={true} wrapped={true} ry={0.22} />
      </group>
    )}
    {name === 'hook' && (
      <group>
        <DisplayTable p={[-2.0, 0, 5.65]} />
        <SlicedLoaf p={[-2.0, 0.73, 5.68]} sc={1.15} sliced={true} wrapped={false} ry={0.15} />
      </group>
    )}
  </>);
};

export const SetAfter: React.FC<P> = () => null;
