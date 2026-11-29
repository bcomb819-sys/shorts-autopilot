// Light story for "The Greatest Thing Since Sliced Bread":
// Bright 1930s daylight -> moody workshop -> warm fire/ash -> rich golden sunset triumph!
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
import {shotAt} from '../../engine/core/clock';

export const TOD: [number, Tod][] = [
  [0, 'day'],
  [R.mock1 ?? 12, 'workshop'],
  [R.reject ?? 39, 'day'],
  [R.line ?? 45, 'golden'],
];

export const INTERIOR = {
  shots: ['mock1', 'mock2', 'fire', 'ash', 'rebuild', 'turn'],
  centre: [11.8, 0.2] as [number, number],
  pool: [11.4, 1.0, -0.5] as [number, number, number],
  lamp: [11.7, 2.34, -0.4] as [number, number, number],
  lampPt: [11.7, 2.25, -0.4] as [number, number, number],
  cool: [12.8, 2.1, -0.8] as [number, number, number],
  warm: [11.4, 2.5, -0.2] as [number, number, number],
};

/** night mood 0..1: kicks in during factory fire & ash shots for dramatic contrast */
export const MOOD = (f: number) => {
  const n = shotAt(f).name;
  return n === 'fire' ? 0.65 : n === 'ash' ? 0.85 : 0;
};
