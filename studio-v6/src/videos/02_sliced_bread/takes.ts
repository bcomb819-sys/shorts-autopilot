// Camera TAKES for "The Greatest Thing Since Sliced Bread" (03_CAMERA_GRAMMAR.md):
// Continuous push-ins, pull-back reveals, subject-to-subject travel, zero wall/lamp clipping.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  slicer: [[11.4, 1.18, -1.05], [0.45, 0.35, 0.25]],
  heroLoaf: [[-2.0, 0.2, 5.7], [0.35, 0.22, 0.25]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Open on Otto on downtown sidewalk, pull back to reveal laughing bakers',
    keys: [
      K(R.hook ?? 0, 'magee', 'MS', 8, 5, 42, {push: 1.06, settle: [0.06, 0.35]}),
      K((R.hook ?? 0) + 2.4, ['rancher', 'magee', 'shopper2'], 'FS', 0, 7, 48, {move: 'pullpush', lead: 0.2, dur: 0.85, push: 1.04}),
    ],
  },
  {
    name: 'stores',
    why: 'Track Otto walking past three sold storefronts',
    keys: [
      K(R.stores ?? 5, 'magee', 'FS', 10, 6, 44, {push: 1.05}),
      K((R.stores ?? 5) + 4.2, ['magee', 'preacher'], 'FS', -8, 6, 46, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.05}),
    ],
  },
  {
    name: 'mock1',
    why: 'Inside workshop: baker mocks Otto beside the spinning slicer',
    keys: [
      K(R.mock1 ?? 12, 'rancher', 'MCU', -6, 4, 46, {push: 1.07}),
    ],
  },
  {
    name: 'mock2',
    why: 'Travel across workshop to second laughing baker',
    keys: [
      K(R.mock2 ?? 16, 'shopper2', 'MCU', 6, 4, 46, {push: 1.08}),
    ],
  },
  {
    name: 'fire',
    why: 'Factory fire: dramatic push framing roaring flames & shocked Otto together',
    keys: [
      K(R.fire ?? 20, 'magee', 'MS', 14, 6, 48, {push: 1.08, sx: 0.16}),
    ],
  },
  {
    name: 'ash',
    why: 'Morning after: slow push-in on Otto over charred blueprints',
    keys: [
      K(R.ash ?? 24, 'magee', 'MS', 12, 7, 46, {push: 1.1, sx: 0.12}),
    ],
  },
  {
    name: 'rebuild',
    why: 'Otto thinking -> eureka moment in workshop',
    keys: [
      K(R.rebuild ?? 29, 'magee', 'MCU', 4, 4, 46, {push: 1.08}),
    ],
  },
  {
    name: 'turn',
    why: 'Hero reveal of upgraded wax-paper bread slicer beside Otto',
    keys: [
      K(R.turn ?? 34, 'magee', 'MS', 16, 6, 48, {push: 1.08, sx: 0.18}),
    ],
  },
  {
    name: 'reject',
    why: 'Big bakery slams door on Otto',
    keys: [
      K(R.reject ?? 40, ['magee', 'preacher'], 'FS', -8, 6, 46, {push: 1.06}),
    ],
  },
  {
    name: 'bench',
    why: 'Frank Bench agrees to try it in Missouri',
    keys: [
      K(R.bench ?? 43, ['magee', 'goldman'], 'FS', 8, 6, 46, {push: 1.06}),
      K((R.bench ?? 43) + 1.8, 'goldman', 'MCU', -10, 4, 42, {move: 'arc', lead: 0.15, dur: 0.65, push: 1.06}),
    ],
  },
  {
    name: 'line',
    why: 'Golden hour reveal of the block-long crowd line',
    keys: [
      K(R.line ?? 46, ['magee', 'goldman', 'woman'], 'FS', 8, 6, 48, {push: 1.04}),
      K((R.line ?? 46) + 2.2, ['goldman', 'woman', 'man', 'grandma'], 'FS', 14, 7, 52, {move: 'pullpush', lead: 0.2, dur: 0.9, push: 1.04}),
    ],
  },
  {
    name: 'karma',
    why: 'Mocking bakers come back begging Otto for his machine',
    keys: [
      K(R.karma ?? 52, ['rancher', 'magee', 'shopper2'], 'FS', 0, 6, 48, {push: 1.08}),
    ],
  },
  {
    name: 'ending',
    why: 'Final triumph on Otto, Frank Bench & the sliced loaf',
    keys: [
      K(R.ending ?? 55, ['magee', 'goldman'], 'FS', 6, 6, 46, {push: 1.08}),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
