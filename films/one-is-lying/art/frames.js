// The stills: concepts c1..c7, storyboard s01..s10 (one a row of the script), and the second beats inside rows 2, 8 and 9.
import * as shot from './shots.js'; import { CAST } from './cast.js'; import { caption, name, timer } from './hud.js';
/** thirty counts from the end of the first line to the reveal at 31 s, so a count is a hair under a second */
export const START = 2.9, REVEAL = 31, left = (t) => Math.max(0, Math.ceil(30 * (REVEAL - t) / (REVEAL - START)));
const say = (S, who, lines, t) => { name(S, CAST[who].label, CAST[who].color); caption(S, lines, { y: 63 }); timer(S, left(t)); };
const STARE = { face: { brow: 0.55 } };
export { safe } from './hud.js';
export const FRAMES = {
  c1: (S) => shot.lineup(S), c2: (S) => shot.baker(S), c3: (S) => shot.blacksmith(S), c4: (S) => shot.fisherman(S), c5: (S) => shot.grandmother(S), c6: (S) => shot.kid(S), c7: (S) => shot.seat(S),
  s01: (S) => { shot.lineup(S); caption(S, ['One of these', 'five is *lying.']); },
  s02: (S) => { shot.night(S); caption(S, ['stopped', 'at *midnight.']); timer(S, left(4)); },
  s03: (S) => { shot.baker(S); say(S, 'baker', ['I was baking', 'all night.'], 10); },
  s04: (S) => { shot.blacksmith(S); say(S, 'blacksmith', ['I never left', 'my forge.'], 14); },
  s05: (S) => { shot.fisherman(S); say(S, 'fisherman', ['I was out in my', 'boat till dawn.'], 18); },
  s06: (S) => { shot.grandmother(S); say(S, 'grandmother', ["I didn't", 'hear a thing.'], 22); },
  s07: (S) => { shot.kid(S); say(S, 'kid', ['I saw a lantern', 'go by the lake.'], 26); },
  s08: (S) => { shot.lineup(S, STARE); caption(S, ['Last chance.']); timer(S, left(29.6)); },
  s09: (S) => { shot.seat(S); caption(S, ['*Nobody sat', 'in that boat']); },
  s10: (S) => { shot.kid(S, { loaf: true, pose: shot.EATING }); caption(S, ['is hiding', '*something...']); },
  b02: (S) => { shot.night(S, { bell: false, clock: 12.6, flakes: 0 }); caption(S, ['Then someone', '*stole *the *bell.']); timer(S, left(6.5)); },
  b09: (S) => { shot.fisherman(S, { pose: { face: { look: -1.6, brow: 0.55 } } }); },
  b10: (S) => { shot.lineup(S); },
};
