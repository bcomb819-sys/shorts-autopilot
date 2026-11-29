// STRICT SCRIPT -> SCENE PLANNER
// Every beat (one narrated script segment) becomes an explicit scene spec that is derived ONLY from that
// segment's own words: environment, actors, physical action, every named object, camera, expected outcome.
// Nothing is filled in from the story title / theme / a template, and nothing is shown that the segment
// does not call for (no default partner, no baked-in props, no generic room).
import crypto from 'node:crypto';

// ---------------------------------------------------------------------------------------------
// 1. ENVIRONMENT VOCABULARY (scored per segment; location prepositions weigh more)
// ---------------------------------------------------------------------------------------------
const ENV_VOCAB = {
  ocean_open: ['ocean', 'oceans', 'sea', 'seas', 'open sea', 'waves', 'water', 'waters', 'drifted', 'drifting', 'floating', 'afloat', 'lifeboat', 'buoy', 'deck', 'sailors', 'sailor', 'sailed', 'voyage', 'shipwreck', 'overboard', 'drowned', 'abandoned ship', 'ship', 'ships', 'vessel', 'storm at sea', 'hull'],
  ocean_lighthouse: ['lighthouse', 'beacon', 'pier', 'cliff', 'cliffs', 'coastal', 'coast', 'shore', 'shoreline', 'harbor', 'harbour', 'dock', 'docks', 'island', 'keeper'],
  forest_wild: ['forest', 'woods', 'jungle', 'trees', 'tree', 'pine', 'evergreen', 'trail', 'moss', 'boulders', 'wilderness', 'fallen log'],
  fire_disaster: ['fire', 'caught fire', 'on fire', 'flames', 'blaze', 'blazing', 'burning', 'inferno', 'smoke', 'smoky', 'crackled'],
  ancient_desert: ['desert', 'dunes', 'sand', 'pyramid', 'tomb', 'temple', 'ruins', 'ancient', 'relic', 'pedestal', 'egypt'],
  prison_courtyard: ['prison', 'cell', 'cell bars', 'jail', 'courtyard', 'yard', 'guard tower', 'searchlight', 'inmate', 'prisoner'],
  downtown_city: ['city', 'downtown', 'street', 'streets', 'sidewalk', 'avenue', 'crosswalk', 'storefronts', 'shops', 'shoppers', 'commuters', 'traffic', 'town', 'corner', 'street lamps', 'cars', 'alley', 'parked'],
  science_lab: ['lab', 'laboratory', 'microscope', 'flask', 'beaker', 'petri', 'experiment', 'scientist', 'hospital'],
  bridge_engineering: ['bridge', 'dam', 'railway', 'train', 'skyscraper', 'cable'],
  battlefield_fortress: ['battle', 'army', 'soldiers', 'fortress', 'castle', 'tank', 'trenches', 'battlefield'],
  interior_cabin: ['inside', 'room', 'cabin', 'house', 'kitchen', 'bedroom', 'office', 'attic', 'table', 'desk', 'shelter', 'hallway'],
};
// strong event words outweigh incidental nouns (a cabin that "caught fire" is a fire scene)
const ENV_EVENT_WEIGHT = { 'caught fire': 4, 'on fire': 4, inferno: 2, blazing: 2, burning: 2, flames: 2 };
const ARRIVE_PREP = '(?:in|inside|into|at|on|onto|across|through|toward|towards|along|over|past|around|under|out in|deep inside|back at|back to)';
const LEAVE_PREP = '(?:from|beyond|away from|out of|off)';

// Compound phrases that contain an environment word but describe an OBJECT (removed before env scoring)
const OBJECT_COMPOUNDS = [/\bship'?s? log\b/g, /\bship deck\b/g, /\blog ?book\b/g, /\bstreet clock\b/g];
const ENV_ONLY_COMPOUNDS = [/\bship deck\b/g, /\bstreet clock\b/g];

export const ENV_DESC = {
  ocean_open: 'open ocean water (blue sea with waves) around a ship deck',
  ocean_lighthouse: 'coastal lighthouse (red-and-white striped tower) with cliff and pier by the sea',
  forest_wild: 'dense forest with many pine trees and a dirt trail',
  fire_disaster: 'a building on fire with big visible flames and smoke',
  ancient_desert: 'sandy desert with ancient stone columns / ruins',
  prison_courtyard: 'grey concrete prison courtyard with a high wall and barred cell window',
  downtown_city: 'city street with building facades, sidewalk and windows',
  science_lab: 'science laboratory with lab bench, flasks and chalkboard',
  bridge_engineering: 'waterfront with a large red suspension bridge',
  battlefield_fortress: 'military fortress / battlefield with stone wall and army tent',
  interior_cabin: 'indoor room with walls, a door and a window',
};
// Camera anchor that frames each environment's signature landmark
const ENV_LANDMARK = {
  ocean_open: [0, 0, 3.4, 3.2], ocean_lighthouse: [-1.6, 4.5, 0.6, 4.2], forest_wild: [0, 2.6, 2.6, 3.8],
  fire_disaster: [0, 2.6, 3.0, 3.6], ancient_desert: [0, 2.6, 2.4, 4.0], prison_courtyard: [-1.2, 2.2, 2.8, 3.4],
  downtown_city: [0, 2.2, 3.6, 3.6], science_lab: [0, 1.6, 3.7, 3.2], bridge_engineering: [0, 4.0, -2.5, 6.0],
  battlefield_fortress: [-1.5, 2.4, 1.2, 4.6], interior_cabin: [0, 1.6, 3.2, 3.2],
};

// ---------------------------------------------------------------------------------------------
// 2. NAMED OBJECT / EVENT LEXICON -> renderable EventProp kinds (studio-v6 worlds.tsx)
// ---------------------------------------------------------------------------------------------
// place: water (in the sea in front of the deck), back (behind actors), far (distant), path (on the hero's route),
//        goal (where the hero arrives), start (where the hero begins), hand (carried by the hero)
const OBJECT_LEXICON = [
  { kind: 'street_lamp', re: /\b(street ?lamps?|lamp ?posts?)\b/, desc: 'glowing street lamp', place: 'back' },
  { kind: 'bodies', re: /\b(bod(?:y|ies)|corpses?)\b/, desc: 'bodies (figures in orange life vests) floating face-down', place: 'water' },
  { kind: 'lifeboat', re: /\b(life ?boats?|rowboats?|rafts?|boats?)\b/, desc: 'white lifeboat on the water', place: 'water' },
  { kind: 'wreckage', re: /\b(wreck(?:age)?|debris|hull damage)\b/, desc: 'broken boat wreckage floating', place: 'water' },
  { kind: 'buoy', re: /\bbuoys?\b/, desc: 'red buoy floating', place: 'water' },
  { kind: 'ship', re: /\b(ships?|vessel|schooner|steamer|freighter)\b/, desc: 'large ship on the sea', place: 'far', worlds: ['ocean_open', 'ocean_lighthouse'] },
  { kind: 'logbook', re: /\b(ship'?s? log|log ?book|journal|diary|final entry|entry|ledger)\b/, desc: 'open book / log on a table', place: 'goal' },
  { kind: 'door', re: /\b(doors?|doorway|entrance)\b/, desc: 'a door (opening)', place: 'goal' },
  { kind: 'wall', re: /\b(walls?|fence)\b/, desc: 'a tall concrete wall', place: 'goal' },
  { kind: 'searchlight', re: /\b(searchlights?|spotlights?)\b/, desc: 'tower searchlight with a sweeping light beam', place: 'back' },
  { kind: 'guard_tower', re: /\b(guard ?tower|watch ?tower|tall tower)\b/, desc: 'tall guard tower', place: 'far' },
  { kind: 'cell_bars', re: /\b(cell bars|iron bars|bars|cell)\b/, desc: 'iron cell bars', place: 'start' },
  { kind: 'carved_stones', re: /\b(carved stones?|standing stones?|strange (?:carved )?stones|stone carvings?|carvings)\b/, desc: 'standing stones with carved marks', place: 'goal' },
  { kind: 'rocks', re: /\b(boulders?|rocks?)\b/, desc: 'large boulders', place: 'back' },
  { kind: 'fallen_log', re: /\b(fallen log|log covered|tree trunk|fallen tree|log)\b/, desc: 'fallen log on the trail', place: 'path' },
  { kind: 'smoke', re: /\bsmok(?:e|y)\b/, desc: 'rising grey smoke', place: 'back' },
  { kind: 'flames', re: /\b(fire|flames?|blaz\w+|burning|inferno)\b/, desc: 'visible fire / flames', place: 'back', notWorlds: ['fire_disaster'] },
  { kind: 'pyramid', re: /\bpyramids?\b/, desc: 'stone pyramid half buried in sand', place: 'far' },
  { kind: 'relic', re: /\b(relic|artifact|idol|treasure|golden (?:idol|statue))\b/, desc: 'golden relic on a stone pedestal', place: 'goal' },
  { kind: 'lantern', re: /\b(lanterns?|lamps?|torch(?:es)?)\b/, desc: 'glowing lantern', place: 'hand' },
  { kind: 'table', re: /\btables?\b/, desc: 'wooden table', place: 'goal' },
  { kind: 'map', re: /\bmaps?\b/, desc: 'map spread on a table', place: 'goal' },
  { kind: 'coat', re: /\b(coat|jacket|disguise)\b/, desc: 'a coat lying on a wooden crate', place: 'goal' },
  { kind: 'crate', re: /\b(crates?|cargo|boxes)\b/, desc: 'wooden crates', place: 'goal' },
  { kind: 'flask', re: /\b(flasks?|beakers?|petri|test tubes?)\b/, desc: 'lab flasks', place: 'goal' },
  { kind: 'blueprint', re: /\b(blueprints?|plans|designs?)\b/, desc: 'blueprint on a table', place: 'goal' },
  { kind: 'radio', re: /\b(radio|telegraph|transmitter)\b/, desc: 'radio set', place: 'goal' },
];
// objects that make another redundant
const SUPERSEDES = { logbook: ['table'], coat: ['crate'], map: ['table'], wreckage: ['lifeboat'] };

const CROWD_RE = /\b(crowd(?:ed)?|shoppers|commuters|people|witness(?:es)?|villagers|onlookers|passers-?by|pedestrians|everyone|cheering)\b/;
const POLICE_RE = /\b(police|officers?|cops?|guards?|detectives?|sheriff)\b/;
const GROUP_RE = /\b(crew|sailors|investigators|rescuers|rescue crew|team|they|soldiers|explorers|scientists|men|searchers)\b/;
const CARS_RE = /\b(cars?|automobiles?|traffic|vehicles?)\b/;
const ACTOR_RE = /\b(he|she|they|him|her|them|his|their|man|woman|boy|girl|captain|sailors?|crew|explorer|prisoner|fugitive|investigators?|police|officers?|guards?|witness(?:es)?|shoppers|commuters|crowd|people|scientist|doctor|keeper|soldiers?|team|rescuers|detective|inventor|king|queen|engineer|workers?)\b/;
// the protagonist (or the protagonist's group) is on screen only when the segment refers to them
const HERO_RE = /\b(he|she|they|him|her|them|his|their|man|woman|boy|girl|captain|sailors?|crew|explorer|prisoner|fugitive|investigators?|scientist|doctor|keeper|soldiers?|team|rescuers|detective|inventor|king|queen|engineer|workers?|searchers)\b/;
const NEGATION_RE = /\b(no|not|never|without|nobody|none|neither|nor)\s+(?:\w+\s+){0,2}$/;

// ---------------------------------------------------------------------------------------------
// 3. ACTION VOCABULARY (ordered: first match is the beat's primary physical action)
// ---------------------------------------------------------------------------------------------
const ACTIONS = [
  { kind: 'climb', re: /\b(climb\w*|scaled|scrambled up|clamber\w*)\b/, desc: 'climbing up onto the wall' },
  { kind: 'open_door', re: /\b(open\w* the door|unlock\w*|pushed the door|kicked the door)\b/, desc: 'walking to a door, opening it and going through' },
  { kind: 'enter', re: /\b(enter\w*|stepped into|went into|walked into|came inside|went inside)\b/, desc: 'walking through a doorway into the place' },
  { kind: 'run', re: /\b(ran|run|running|runs|abandon\w*|fled|flee\w*|escap\w*|rush\w*|chas\w*|sprint\w*|bolt\w*|dash\w*|raced|hurri\w*)\b/, desc: 'running fast across the scene' },
  { kind: 'fall', re: /\b(fell|falls?|falling|collaps\w*|tumbl\w*|tripped|slipped and)\b/, desc: 'falling / collapsing to the ground' },
  { kind: 'pickup', re: /\b(pick\w* up|picked|grab\w*|lift\w*|took|seized|snatched)\b/, desc: 'reaching out and picking the object up' },
  { kind: 'carry', re: /\b(carr\w*|holding|held|brought)\b/, desc: 'walking while carrying the object' },
  { kind: 'vanish', re: /\b(vanish\w*|disappear\w*|ducked|slipped (?:past|away|out))\b/, desc: 'slipping out of sight' },
  { kind: 'discover', re: /\b(discover\w*|found|uncover\w*|unearth\w*)\b/, desc: 'finding the object and reacting with surprise' },
  { kind: 'spot', re: /\b(spott\w*|stared|saw|notic\w*|watch\w*|looked|gazed|pointed|spied)\b/, desc: 'looking and pointing at the thing' },
  { kind: 'inspect', re: /\b(inspect\w*|examin\w*|open\w*|read|studied|stud\w*|search\w*|investigat\w*)\b/, desc: 'examining the object closely' },
  { kind: 'walk', re: /\b(walk\w*|march\w*|cross\w*|follow\w*|sail\w*|travel\w*|approach\w*|head\w* (?:to|for|toward)|stepp\w*|went|wander\w*|patroll?\w*|led|move\w*|came)\b/, desc: 'walking across the scene' },
  { kind: 'cheer', re: /\b(cheer\w*|celebrat\w*|won|victory|triumph\w*)\b/, desc: 'cheering' },
];
const MOVING = new Set(['climb', 'open_door', 'enter', 'run', 'walk', 'carry', 'vanish', 'pickup', 'discover']);

const STOP = new Set('a an the and or but of to in on at by for with from into onto as is was were be been being that this those these it its he she they him her them his their there then than so just over past up down out off any all no not never had has have did do does would could should will can one two three miles years year day days night that\'s which who whom what when where while seconds later before after again ever truly entire every single same own very also only'.split(' '));

function scoreEnv(text) {
  let t = ` ${text.toLowerCase()} `;
  for (const re of OBJECT_COMPOUNDS) t = t.replace(re, ' ');
  const scores = {};
  for (const [world, terms] of Object.entries(ENV_VOCAB)) {
    let s = 0;
    for (const term of terms) {
      const esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${esc}\\b`, 'g');
      let mm;
      while ((mm = re.exec(t))) {
        const before = t.slice(Math.max(0, mm.index - 40), mm.index);
        if (NEGATION_RE.test(before)) continue; // "no storm", "never found"
        let w = ENV_EVENT_WEIGHT[term] || 1;
        if (new RegExp(`\\b${LEAVE_PREP}\\s+(?:the|a|an|any|his|her|their|those|that)?\\s*(?:\\w+\\s+){0,2}$`).test(before)) w = Math.max(w, 2);
        else if (new RegExp(`\\b${ARRIVE_PREP}\\s+(?:the|a|an|this|that|those|his|her|their)?\\s*(?:\\w+\\s+){0,2}$`).test(before)) w = Math.max(w, 3);
        s += w;
      }
    }
    if (s > 0) scores[world] = s;
  }
  return scores;
}

function matchObjects(text, world) {
  let t = text.toLowerCase();
  for (const re of ENV_ONLY_COMPOUNDS) t = t.replace(re, ' ');
  const found = [];
  for (const o of OBJECT_LEXICON) {
    if (o.worlds && !o.worlds.includes(world)) continue;
    if (o.notWorlds && o.notWorlds.includes(world)) continue;
    const re = new RegExp(o.re.source, 'g');
    let mm, hit = null;
    while ((mm = re.exec(t))) {
      const before = t.slice(Math.max(0, mm.index - 30), mm.index);
      if (NEGATION_RE.test(before)) continue;
      hit = mm[0];
      break;
    }
    if (hit) {
      found.push({ ...o, word: hit });
      // consume so 'street lamps' is not also a 'lamp', 'ship log' not also a 'log', etc.
      t = t.replace(new RegExp(o.re.source, 'g'), ' ');
    }
  }
  const kinds = new Set(found.map((o) => o.kind));
  return found.filter((o) => !Object.entries(SUPERSEDES).some(([k, v]) => kinds.has(k) && v.includes(o.kind)));
}

function mapExpr(text) {
  const t = text.toLowerCase();
  if (/\b(shock|vanish|horror|terrif\w*|stunn|disappear|gasp|explod|collaps|baffl|suddenly|mysterious|strange|panic)\b/.test(t)) return 'shock';
  if (/\b(laugh|mock|joke|funny|trick|fooled)\b/.test(t)) return 'grin';
  if (/\b(angr|furious|slammed|smashed)\b/.test(t)) return 'angry';
  if (/\b(sad|tragic|silence|empty|dead|bodies|lost|abandoned|nobody)\b/.test(t)) return 'sad';
  if (/\b(proved|won|saved|triumph|legacy|brilliant|solved|discover)\b/.test(t)) return 'proud';
  if (/\b(warn|danger|fear|afraid|worried|search|rushed|sirens)\b/.test(t)) return 'worried';
  return 'neutral';
}

function stationaryAct(text, expr) {
  const t = text.toLowerCase();
  if (/\b(nobody knows|no one knows|never (?:found|caught|solved)|mystery|unknown)\b/.test(t)) return 'shrug';
  if (/\b(warn\w*|told|said|explain\w*|announced|claimed)\b/.test(t)) return 'talk';
  if (expr === 'sad') return 'slump';
  if (expr === 'shock') return 'eureka';
  if (expr === 'proud') return 'proud';
  return 'think';
}

const HERO_POOL = ['magee', 'youngman', 'man', 'rancher', 'preacher', 'shopper2'];
const COMPANION_POOL = ['youngman', 'man', 'rancher', 'shopper2', 'preacher', 'magee'];
const CROWD_POOL = ['woman', 'grandma', 'youngwoman', 'shopper', 'kid', 'man'];

function hashNum(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}

/**
 * Build the strict scene list. Throws if a segment cannot be turned into a valid visual scene.
 */
export function planScenes(story, fallbackWorld) {
  const lines = (story.lines || []).map((l) => String(l.text || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  if (lines.length === 0) throw new Error('SCENE PLAN FAILED: story has no script lines');
  const storyId = story.key || story.id || `story-${hashNum(story.title || lines[0])}`;
  const allText = lines.join(' ').toLowerCase();
  const seed = hashNum(`${storyId}|${allText}`);
  // police/guards are antagonists in this story -> the protagonist must never be dressed as a cop
  const hero = HERO_POOL[seed % HERO_POOL.length];
  const companions = COMPANION_POOL.filter((c) => c !== hero).slice(seed % 3, (seed % 3) + 2);
  const crowd = CROWD_POOL.filter((c) => c !== hero && !companions.includes(c)).slice(0, 4);

  let prevWorld = null;
  let prevCam = '';
  const scenes = lines.map((text, i) => {
    const beatId = `b${i + 1}`;
    const tLow = text.toLowerCase();
    const sceneHash = crypto.createHash('sha1').update(`${storyId}|${i}|${text}`).digest('hex').slice(0, 8);

    // --- environment: highest score; zero score = the story genuinely stays where it was ---
    const scores = scoreEnv(text);
    let world;
    const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    if (ranked.length === 0) world = prevWorld || fallbackWorld;
    else {
      const top = ranked[0][1];
      const tied = ranked.filter(([, s]) => s === top).map(([w]) => w);
      world = prevWorld && tied.includes(prevWorld) ? prevWorld : tied[0];
    }
    if (!world) throw new Error(`SCENE PLAN FAILED ${beatId}: no environment could be determined for "${text}"`);
    const envChanged = world !== prevWorld;
    prevWorld = world;
    const variant = world === 'fire_disaster' && /\b(wooden|cabin|hut|barn|log)\b/.test(tLow) ? 'wood' : '';

    // --- actors (negated mentions like "no crew left alive" do NOT put people on screen) ---
    const positive = (re) => {
      const g = new RegExp(re.source, 'g');
      let mm;
      while ((mm = g.exec(tLow))) {
        if (!NEGATION_RE.test(tLow.slice(Math.max(0, mm.index - 30), mm.index))) return true;
      }
      return false;
    };
    const police = positive(POLICE_RE) ? 2 : 0;
    const crowdN = positive(CROWD_RE) ? 4 : 0;
    const group = positive(GROUP_RE) && !police ? 2 : 0;
    const heroPresent = positive(HERO_RE) || group > 0;
    const hasActor = heroPresent || police > 0 || crowdN > 0;
    // who performs the segment's action: the protagonist if mentioned, else the police, else the crowd
    const lead = heroPresent ? 'hero' : police ? 'police' : crowdN ? 'crowd' : 'none';
    const cars = CARS_RE.test(tLow) && world === 'downtown_city';

    // --- action ---
    let action = ACTIONS.find((a) => a.re.test(tLow)) || null;
    if (!hasActor) action = null; // pure narration about a place/event -> environment scene, no filler character
    const expr = mapExpr(text);

    // --- objects named in THIS segment ---
    let objects = matchObjects(text, world);
    if (action && (action.kind === 'enter' || action.kind === 'open_door') && !objects.some((o) => o.kind === 'door')) {
      objects.push({ kind: 'door', desc: 'a door (opening)', place: 'goal', word: '(implied by entering)' });
    }
    if (action && action.kind === 'climb' && !objects.some((o) => o.kind === 'wall')) {
      objects.push({ kind: 'wall', desc: 'a tall wall', place: 'goal', word: '(implied by climbing)' });
    }
    const water = world === 'ocean_open' || world === 'ocean_lighthouse';
    objects = objects.filter((o) => !(o.place === 'water' && !water) || o.kind === 'bodies');

    // --- spatial plan on the shared stage floor (x -4.4..4.4, z 5.6..7.4, y 0) ---
    const dir = (seed + i) % 2 === 0 ? 1 : -1;
    const X = (x) => +(x * dir).toFixed(2);
    let heroPath = [[0, X(-1.0), 0, 6.5], [1, X(-1.0), 0, 6.5]];
    let heroActs = [[0, stationaryAct(text, expr)]];
    let pace = 1.0;
    const goalX = X(1.7);
    const kind = action ? action.kind : 'none';
    if (kind === 'run') {
      heroPath = [[0, X(-3.9), 0, 6.55], [0.8, X(2.6), 0, 6.45], [1, X(2.6), 0, 6.45]];
      heroActs = [[0, 'walk'], [0.8, /\b(away|escap|vanish|into)\b/.test(tLow) ? 'walk' : 'tired']];
      if (/\b(away|escap|vanish|into the)\b/.test(tLow)) heroPath = [[0, X(-3.9), 0, 6.55], [1, X(3.6), 0, 6.45]];
      pace = 1.85;
    } else if (kind === 'walk' || kind === 'carry') {
      heroPath = [[0, X(-3.4), 0, 6.55], [0.75, X(0.4), 0, 6.5], [1, X(0.4), 0, 6.5]];
      heroActs = [[0, 'walk'], [0.75, kind === 'carry' ? 'present' : (expr === 'shock' ? 'eureka' : 'lookSide')]];
      pace = /\b(march|fast|hurr)\b/.test(tLow) ? 1.3 : 1.05;
    } else if (kind === 'vanish') {
      heroPath = [[0, X(-1.2), 0, 6.5], [1, X(4.9), 0, 6.3]];
      heroActs = [[0, 'walk']];
      pace = 1.4;
    } else if (kind === 'climb') {
      heroPath = [[0, X(-3.2), 0, 6.55], [0.4, X(0.6), 0, 6.15], [0.75, X(0.6), 2.25, 5.6], [1, X(0.6), 2.25, 5.6]];
      heroActs = [[0, 'walk'], [0.4, 'pull'], [0.75, 'cheer']];
    } else if (kind === 'open_door' || kind === 'enter') {
      heroPath = [[0, X(-3.0), 0, 6.55], [0.4, goalX - 0.1 * dir, 0, 6.3], [0.7, goalX - 0.1 * dir, 0, 6.3], [1, goalX, 0, 5.55]];
      heroActs = [[0, 'walk'], [0.4, 'push'], [0.7, 'walk']];
    } else if (kind === 'pickup') {
      heroPath = [[0, X(-2.8), 0, 6.55], [0.5, goalX - 0.8 * dir, 0, 6.45], [1, goalX - 0.8 * dir, 0, 6.45]];
      heroActs = [[0, 'walk'], [0.5, 'pull'], [0.72, 'present']];
    } else if (kind === 'discover') {
      heroPath = [[0, X(-2.8), 0, 6.55], [0.55, goalX - 1.0 * dir, 0, 6.45], [1, goalX - 1.0 * dir, 0, 6.45]];
      heroActs = [[0, 'walk'], [0.55, 'eureka']];
    } else if (kind === 'fall') {
      heroPath = [[0, X(-2.6), 0, 6.5], [0.45, X(-0.6), 0, 6.5], [1, X(-0.6), 0, 6.5]];
      heroActs = [[0, 'walk'], [0.45, 'slump']];
    } else if (kind === 'spot') {
      heroPath = [[0, X(-1.6), 0, 6.5], [1, X(-1.6), 0, 6.5]];
      heroActs = [[0, 'lookSide'], [0.3, 'point']];
    } else if (kind === 'inspect') {
      const searching = /\bsearch\w*\b/.test(tLow);
      heroPath = searching ? [[0, X(-2.8), 0, 6.55], [1, X(0.6), 0, 6.5]] : [[0, X(-0.2), 0, 6.5], [1, X(-0.2), 0, 6.5]];
      heroActs = searching ? [[0, 'walk']] : [[0, 'think']];
      pace = 0.85;
    } else if (kind === 'cheer') {
      heroActs = [[0, 'cheer']];
    }
    const start = heroPath[0], end = heroPath[heroPath.length - 1];
    const heroEnd = [end[1], end[2], end[3]];
    const displacement = +Math.hypot(end[1] - start[1], end[2] - start[2], end[3] - start[3]).toFixed(2);

    // --- object placement ---
    let backSlot = 0;
    const backXs = [X(-2.2), X(2.4), X(0.2), X(-3.6)];
    const placed = objects.map((o) => {
      let p;
      let attach = '';
      if (o.place === 'water') p = water ? [backXs[backSlot++ % 4], 0, 3.9] : [backXs[backSlot++ % 4], 0, 5.0];
      else if (o.place === 'far') p = o.kind === 'pyramid' ? [X(1.5), 0, -3.5] : o.kind === 'ship' ? [X(1.0), 0, -4.5] : [X(3.4), 0, 2.2];
      else if (o.place === 'back') p = o.kind === 'searchlight' ? [X(2.8), 0, 3.4] : [backXs[backSlot++ % 4], 0, 4.4];
      else if (o.place === 'start') p = [start[1] - 0.2 * dir, 0, 5.8];
      else if (o.place === 'path') p = [+(((start[1] + end[1]) / 2)).toFixed(2), 0, 6.5];
      else if (o.place === 'hand') { p = [heroEnd[0], 0, heroEnd[2]]; attach = 'hero'; }
      else if (o.kind === 'wall') p = [heroEnd[0], 0, 5.6];
      else if (o.kind === 'door') p = [goalX, 0, 5.45];
      else p = [+(heroEnd[0] + 1.0 * dir).toFixed(2), 0, 5.75]; // goal: right beside where the hero arrives
      return { kind: o.kind, desc: o.desc, word: o.word, p, attach, water: water && o.place === 'water', ry: o.kind === 'wall' || o.kind === 'door' ? 0 : 0 };
    });
    // a path obstacle the hero walks over -> hop
    const hop = placed.find((o) => o.kind === 'fallen_log');

    // --- camera: the frame must contain the environment AND every named object ---
    const lm = ENV_LANDMARK[world] || [0, 2, 3, 3.5];
    const objSubs = placed.filter((o) => !o.attach).map((o) => {
      const r = o.kind === 'pyramid' ? 3.5 : o.kind === 'ship' ? 3.0 : o.kind === 'bodies' ? 1.8 : o.kind === 'wall' ? 2.4 : o.kind === 'searchlight' ? 1.6 : 0.9;
      const y = o.kind === 'pyramid' ? 2.2 : o.kind === 'ship' ? 1.5 : o.kind === 'searchlight' ? 3.0 : o.kind === 'door' || o.kind === 'wall' ? 1.2 : 0.5;
      return `pos:${o.p[0]},${y},${o.p[2]},${r}`;
    });
    let camera;
    if (!hasActor) {
      camera = { style: 'environment_wide', size: 'WS', subs: [`pos:${lm.join(',')}`, ...objSubs], el: 14 };
    } else {
      const lowProps = placed.some((o) => o.place === 'water' || o.kind === 'fallen_log' || o.kind === 'bodies');
      const leadSub = lead === 'hero' ? hero : lead === 'police' ? 'cop' : crowd[0];
      const subs = [leadSub, ...objSubs];
      if (envChanged || objSubs.length === 0) subs.push(`pos:${lm.join(',')}`);
      const style = displacement >= 1 ? 'tracking_follow' : envChanged ? 'establish_then_full' : 'full_shot';
      camera = { style: style === prevCam && style === 'full_shot' ? 'full_shot_alt' : style, size: subs.length > 2 || envChanged ? 'WS' : 'FS', subs, el: lowProps ? 20 : 11 };
    }
    prevCam = camera.style;

    // --- expected outcome + required visuals (used by the pre-render gate and the vision gate) ---
    const required = [ENV_DESC[world], ...placed.map((o) => o.desc)];
    if (police) required.push('police officers (characters in blue police uniforms)');
    if (crowdN) required.push('a crowd of several people');
    if (cars) required.push('parked cars');
    const actors = hasActor ? [...(heroPresent ? ['protagonist'] : []), ...(group ? ['2 companions'] : []), ...(police ? ['2 police officers'] : []), ...(crowdN ? ['crowd'] : [])] : [];
    const actionDesc = action ? action.desc : (hasActor ? `standing, ${heroActs[0][1]}` : 'no characters — the place/event itself is the subject');
    const expectedOutcome = `${ENV_DESC[world]}; ${actors.length ? actors.join(', ') + ' ' + actionDesc : actionDesc}${placed.length ? '; visible: ' + placed.map((o) => o.desc).join(', ') : ''}`;

    // --- word coverage: which script words are represented by which visual decision ---
    const words = tLow.replace(/[^a-z' ]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w));
    const envTerms = new Set(Object.values(ENV_VOCAB).flat().flatMap((t) => t.split(' ')));
    const objWords = new Set(placed.flatMap((o) => String(o.word || '').split(/\s+/)));
    const mapped = [], unmapped = [];
    for (const w of words) {
      const hit = envTerms.has(w) || objWords.has(w) || (action && action.re.test(w)) || ACTOR_RE.test(w) || POLICE_RE.test(w) || CROWD_RE.test(w) || CARS_RE.test(w) || mapExpr(w) !== 'neutral';
      (hit ? mapped : unmapped).push(w);
    }

    return {
      index: i,
      beatId,
      uniqueSceneId: `${storyId}-S${String(i + 1).padStart(2, '0')}-${sceneHash}`,
      text,                                   // ORIGINAL script segment (stays linked through render + validation)
      event: `${action ? action.kind : 'establish'}${placed.length ? ' + ' + placed.map((o) => o.kind).join(', ') : ''} @ ${world}`,
      world,
      env: world,
      variant,
      envChanged,
      tod: i >= lines.length - 1 || /\b(sunset|sunrise|dusk|evening)\b/.test(tLow) ? 'golden' : 'day',
      hasActor,
      heroPresent,
      lead,
      cast: { hero: heroPresent ? hero : null, companions: group ? companions : [], police: police ? ['cop', 'cop'] : [], crowd: crowdN ? crowd : [] },
      action: action ? action.kind : 'none',
      actionDesc,
      heroPath,
      heroActs,
      heroPace: pace,
      heroDir: end[1] >= start[1] ? 1 : -1,
      hExpr: expr,
      hop: hop ? hop.p[0] : null,
      displacement,
      elements: placed,
      cars,
      camera,
      required,
      expectedOutcome,
      coverage: { mapped, unmapped, pct: words.length ? Math.round((mapped.length / words.length) * 100) : 100 },
    };
  });

  const ROOM_ACCENTS = ['#2f6f73', '#4b5d7a', '#6b4c3b', '#3e6257', '#5a4a6e', '#7a4b3a'];
  return {
    storyId,
    title: story.title,
    world: scenes[0]?.world || fallbackWorld,
    roomAccent: ROOM_ACCENTS[seed % ROOM_ACCENTS.length],
    isDowntown: scenes.some((s) => s.world === 'downtown_city'),
    hero,
    manifestHash: crypto.createHash('sha1').update(JSON.stringify(scenes)).digest('hex').slice(0, 12),
    scenes,
  };
}

/**
 * PRE-RENDER GATE: verifies each scene spec actually represents its script segment.
 * Returns {ok, errors[]}; any error = the video is NOT rendered.
 */
export function validateScenePlan(plan) {
  const errors = [];
  const validKinds = new Set(OBJECT_LEXICON.map((o) => o.kind).concat(['door', 'wall']));
  for (const sc of plan.scenes) {
    const t = sc.text.toLowerCase();
    const must = [
      [/\b(ocean|sea|waves|floating in|drifted|lifeboat|overboard)\b/, ['ocean_open', 'ocean_lighthouse'], 'ocean/sea'],
      [/\b(forest|woods|jungle|pine trees)\b/, ['forest_wild'], 'forest'],
      [/\b(caught fire|on fire|burning building|inferno)\b/, ['fire_disaster'], 'fire'],
      [/\b(desert|dunes)\b/, ['ancient_desert'], 'desert'],
      [/\b(prison|cell bars|courtyard)\b/, ['prison_courtyard'], 'prison'],
      [/\b(city|downtown|sidewalk|avenue)\b/, ['downtown_city'], 'city'],
      [/\b(lighthouse)\b/, ['ocean_lighthouse'], 'lighthouse'],
    ];
    for (const [re, worlds, label] of must) {
      if (!re.test(t)) continue;
      // a segment can mention two places ("from the forest into the desert"); require the env to be ONE of the mentioned
      const mentioned = must.filter(([r]) => r.test(t)).flatMap(([, w]) => w);
      if (!mentioned.includes(sc.world)) errors.push(`${sc.beatId}: script names ${label} ("${sc.text.slice(0, 60)}") but scene environment is ${sc.world}`);
      break;
    }
    if (['run', 'walk', 'climb', 'enter', 'open_door', 'vanish', 'carry'].includes(sc.action) && sc.displacement < 1.0) {
      errors.push(`${sc.beatId}: action "${sc.action}" requires real movement but displacement is ${sc.displacement}m`);
    }
    for (const el of sc.elements) {
      if (!validKinds.has(el.kind)) errors.push(`${sc.beatId}: no 3D asset exists for "${el.word}" (${el.kind}) — cannot show it`);
      if (!el.attach && !sc.camera.subs.some((s) => s.startsWith(`pos:${el.p[0]},`))) errors.push(`${sc.beatId}: "${el.word}" is placed but NOT inside the camera framing`);
    }
    if (!sc.hasActor && sc.cast.companions.length) errors.push(`${sc.beatId}: filler characters added to a scene without actors`);
  }
  return { ok: errors.length === 0, errors };
}
