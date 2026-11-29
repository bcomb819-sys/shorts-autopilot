// Staging for "The Greatest Thing Since Sliced Bread" (60 s):
// Sidewalk action sits in the lamp-free corridor x=-4.5..+5.0 (no lamps between x=-6.75 and +15.75!).
// Workshop action sits tightly inside x=10.5..13.2, z=-0.3..+0.4 so camera stays cleanly inside z < 3.4.
import {TOTAL, shotAt} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf;
  const P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  const extra: string[] = [];

  // Parked 1930s cars well outside the central camera corridor
  K.push(
    {p: [9.2, 0, 9.45], ry: Math.PI, col: '#2f4f6a'},
    {p: [-12.5, 0, 9.45], ry: Math.PI, col: '#a8443a'},
  );

  switch (s.name) {
    case 'hook': {
      // Otto on the lamp-free downtown sidewalk, bakers laughing at him
      P.push(
        {who: 'magee', p: [-2.0, 0, 6.6], ...seq(lf, [[0, 'present', 'proud'], [55, 'shrug', 'worried']]), gaze: 'cam'},
        {who: 'rancher', p: [-3.3, 0, 6.65], ...seq(lf, [[0, 'idle', 'smirk'], [40, 'point', 'grin']]), gaze: [-2.0, 1.3, 6.6]},
        {who: 'shopper2', p: [-0.7, 0, 6.65], ...seq(lf, [[0, 'cross', 'smug'], [45, 'point', 'grin']]), gaze: [-2.0, 1.3, 6.6]},
      );
      break;
    }
    case 'stores': {
      // Otto walking past three storefronts in the lamp-free corridor x=-4.5..+2.0
      const walkX = -4.2 + Math.min(1, lf / 150) * 5.2;
      P.push(
        {who: 'magee', p: [walkX, 0, 6.6], act: lf < 145 ? 'walk' : 'present', expr: lf < 95 ? 'neutral' : 'proud', dir: 1, gaze: 'cam'},
        {who: 'preacher', p: [2.4, 0, 6.55], act: 'talk', expr: 'smug', gaze: [walkX, 1.3, 6.6]},
      );
      break;
    }
    case 'mock1': {
      // Inside Otto's workshop (shifted right of x=10.5 sawhorse so zero foreground overlap!)
      P.push(
        {who: 'magee', p: [12.35, 0, -0.25], act: 'present', expr: 'happy', gaze: [11.35, 1.3, 0.05]},
        {who: 'rancher', p: [11.35, 0, 0.05], ...seq(lf, [[0, 'point', 'angry'], [25, 'talk', 'smug']]), talk: true, gaze: [12.35, 1.3, -0.25]},
        {who: 'shopper2', p: [13.35, 0, 0.05], act: 'cross', expr: 'smirk', gaze: [12.35, 1.3, -0.25]},
      );
      break;
    }
    case 'mock2': {
      // Second baker laughs: "Sliced bread will turn to rock in an hour!"
      P.push(
        {who: 'magee', p: [12.35, 0, -0.25], act: 'shrug', expr: 'worried', gaze: [13.35, 1.3, 0.05]},
        {who: 'rancher', p: [11.35, 0, 0.05], act: 'cross', expr: 'grin', gaze: [12.35, 1.3, -0.25]},
        {who: 'shopper2', p: [13.35, 0, 0.05], ...seq(lf, [[0, 'point', 'grin'], [25, 'talk', 'smug']]), talk: true, gaze: [12.35, 1.3, -0.25]},
      );
      break;
    }
    case 'fire': {
      // Nighttime factory fire on the workbench (Otto right beside flames so both fill the frame!)
      P.push(
        {who: 'magee', p: [12.65, 0, -0.15], ...seq(lf, [[0, 'idle', 'shock'], [20, 'slump', 'worried']]), sweat: true, gaze: [12.0, 1.2, -0.9]},
      );
      break;
    }
    case 'ash': {
      // Morning after: Otto staring at the charred blueprints
      P.push(
        {who: 'magee', p: [12.55, 0, -0.15], ...seq(lf, [[0, 'slump', 'sad'], [45, 'tired', 'sad']]), gaze: [12.0, 0.95, -0.95]},
      );
      break;
    }
    case 'rebuild': {
      // Otto starts over from memory -> eureka!
      P.push(
        {who: 'magee', p: [12.5, 0, -0.15], ...seq(lf, [[0, 'think', 'neutral'], [55, 'eureka', 'surprised'], [95, 'present', 'happy']]), gaze: 'cam'},
      );
      break;
    }
    case 'turn': {
      // "You see..." — Otto right beside the upgraded wax-paper slicing machine!
      P.push(
        {who: 'magee', p: [12.65, 0, -0.15], ...seq(lf, [[0, 'present', 'proud'], [70, 'point', 'grin']]), gaze: [12.0, 1.15, -0.95]},
      );
      break;
    }
    case 'reject': {
      // Big bakery slams the door on Otto
      P.push(
        {who: 'magee', p: [-2.8, 0, 6.6], act: 'present', expr: 'worried', gaze: [-1.1, 1.3, 6.6]},
        {who: 'preacher', p: [-1.1, 0, 6.6], act: 'cross', expr: 'angry', gaze: [-2.8, 1.3, 6.6]},
      );
      break;
    }
    case 'bench': {
      // Frank Bench (goldman) agrees to try it at his small Missouri bakery
      P.push(
        {who: 'magee', p: [-3.1, 0, 6.6], act: 'present', expr: 'happy', gaze: [-0.9, 1.3, 6.6]},
        {who: 'goldman', p: [-0.9, 0, 6.6], ...seq(lf, [[0, 'think', 'neutral'], [35, 'wave', 'happy'], [65, 'proud', 'grin']]), gaze: [-3.1, 1.3, 6.6]},
      );
      break;
    }
    case 'line': {
      // Golden hour: excited crowd line outside Frank Bench's shop!
      P.push(
        {who: 'magee', p: [-3.4, 0, 6.4], act: 'proud', expr: 'happy', gaze: 'cam'},
        {who: 'goldman', p: [-1.8, 0, 6.4], act: 'cheer', expr: 'grin', gaze: 'cam'},
        {who: 'woman', p: [-0.5, 0, 6.65], act: 'bounce', expr: 'happy', gaze: [-1.8, 1.3, 6.4]},
        {who: 'man', p: [0.8, 0, 6.65], act: 'wave', expr: 'grin', gaze: [-1.8, 1.3, 6.4]},
        {who: 'grandma', p: [2.1, 0, 6.65], act: 'cheer', expr: 'happy', gaze: [-1.8, 1.3, 6.4]},
        {who: 'youngman', p: [3.4, 0, 6.65], act: 'bounce', expr: 'grin', gaze: [-1.8, 1.3, 6.4]},
        {who: 'kid', p: [4.6, 0, 6.65], act: 'cheer', expr: 'grin', gaze: [-1.8, 1.3, 6.4]},
      );
      break;
    }
    case 'karma': {
      // The mocking bakers rush up begging Otto for his machine!
      P.push(
        {who: 'magee', p: [-2.0, 0, 6.6], act: 'proud', expr: 'smug', gaze: 'cam'},
        {who: 'rancher', p: [-3.3, 0, 6.65], act: 'wave', expr: 'worried', sweat: true, gaze: [-2.0, 1.3, 6.6]},
        {who: 'shopper2', p: [-0.7, 0, 6.65], act: 'shrug', expr: 'surprised', sweat: true, gaze: [-2.0, 1.3, 6.6]},
      );
      break;
    }
    case 'ending':
    default: {
      // Final triumph: Otto & Frank Bench beside the golden wax-wrapped sliced loaf!
      P.push(
        {who: 'magee', p: [-3.0, 0, 6.55], act: 'present', expr: 'proud', gaze: 'cam'},
        {who: 'goldman', p: [-0.9, 0, 6.55], act: 'cheer', expr: 'grin', gaze: 'cam'},
      );
      break;
    }
  }

  autoGaze(P, Mt);
  return {
    people: P,
    carts: [],
    extra,
    cars: K,
    meters: Mt,
    things: {},
    clock: 9 + f / 30 / 120,
    nStoryCars: K.length,
  };
}
