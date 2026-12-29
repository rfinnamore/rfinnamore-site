// film.js: frame(S, t). One house, one unbroken story: tracks of poses for everyone, a camera on the set, and what is drawn over it.
import { track, ease, span, ring } from './act.js'; import { S as SAY, AT, CAPTIONS, END, W } from './script.js'; import * as fx from './fx.js';
import { kid, brother, mom, dog, friend, FOLDED, tube, mat, RED, WHITE, CREAM } from '../art/people.js'; import { house, pillow, PILE, post, ballot, flag, BED, BF, LF, BC, FLAG, SUITCASE, BALLOT, PAD, BEAR } from '../art/house.js';
import { pad, gummy, ham, sign, GUMS } from '../art/frames.js'; import { hash, clamp, lerp } from '../art/canvas.js';
export { END }; const { PI, sin, cos, abs, floor, min, max, round, hypot } = Math, B = BED.y, F = BF;
const near = (t, a, b) => t >= a && t < b, arc = (P, Q, h, u) => [lerp(P[0], Q[0], u), lerp(P[1], Q[1], u) + h * 4 * u * (1 - u), lerp(P[2], Q[2], u)];

// ---- the camera: what stands at (x, Y) stays at screen height sy; D is how far away we are
const PLANT = (x, Y) => ({ x, Y, D: 15, sy: 324.8, up: 6 }), WIDE = { x: 0, Y: 10, D: 36, sy: 248.2, up: 6 }, CUT = { cut: true };
const cam = track([
  [0, 0, PLANT(FLAG[0] - 1.2, B)], [0.42, 0.95, WIDE], [2.36, 0.75, { x: 0.1, Y: F, D: 24, sy: 332 }], [4.5, 0.65, { x: -0.2, Y: F, D: 33.5, sy: 292 }],
  [6.2, 0.75, { x: -2.3, D: 25, sy: 330 }], [8.9, 0.8, { x: -2.1, D: 24 }], [11.4, 0.6, { x: -3.2, D: 21, sy: 335 }], [12.5, 0.6, { x: -0.5, D: 34, sy: 296 }], [13.85, 0.6, { x: -3.0, D: 21.5, sy: 335 }],
  [15.6, 0.6, { x: -2.5, D: 16.5, sy: 345 }], [19.4, 0.55, { x: -3.7, D: 19.5, sy: 338 }], [21.3, 0.6, { x: -3.6, D: 15.5, sy: 345 }], [23.9, 0.6, { x: -0.7, D: 20.5, sy: 335 }],
  [28.45, 0.55, { x: -1.7, D: 26, sy: 330 }], [34.7, 0.4, { x: -0.6, D: 23, sy: 332 }], [AT.kick + 0.02, 0.5, WIDE], [36.5, 0.7, { x: -0.2, Y: F, D: 21, sy: 335 }], [39.5, 1.5, { x: 1.3, D: 13.5, sy: 352 }], [41.6, 1.0, { D: 11.8, sy: 366 }],
  [AT.ban - 0.04, 0.22, { x: 0.9, D: 18, sy: 345 }], [44.3, 0.8, { x: 0, Y: F, D: 33.5, sy: 292 }], [45.5, 0.7, { x: -2.2, D: 24, sy: 332 }],
  [AT.face, 0, { x: 1.62, Y: F + 2.95, D: 9.8, sy: 262, up: 1.2 }], [AT.face + 0.02, 1.4, { D: 8.5 }, { lin: true }], [AT.near, 0, { x: 0.35, Y: F, D: 14.5, sy: 392, up: 5 }], [AT.near + 0.05, 2.6, { D: 13, sy: 398 }],
  [AT.whip, 0.62, PLANT(SUITCASE[0], SUITCASE[1])],
]);
const KNOCKS = [[0, 5], [AT.hit, 3], [AT.box, 4], [AT.hat, 2], [AT.ballot, 3], [AT.kick, 4], [AT.crash, 3], [AT.ban, 6], [AT.topple, 3], [AT.plant2, 5]];
function look(t) { const c = cam(t), D = c.D, sh = KNOCKS.reduce((q, [a, k]) => q + ring(t, a, 9, 11) * k, 0); return { p: [c.x, c.Y + c.up, 2 - D], yaw: 0, pitch: 0, f: 517, cx: 135 + round(sh * 0.4), cy: c.sy - c.up * 517 / D + round(sh) }; }

// ---- YOU
const HIP = [[1.0, 1.35, 0.25], [-1.0, 1.35, 0.25]], ALOFT = [[1.45, 2.75, 0.4], [-1.0, 1.3, 0.1]], POLE = [1.2, 2.3, 0.2], HOLD = [[0.5, 1.55, 0.85], [-0.5, 1.55, 0.85]];
const YOU = track([
  [0, 0, { at: [FLAG[0] - 1.3, B, 2.6], yaw: 0.2, turn: 0, tilt: 0, arms: [POLE, [-0.95, 1.3, 0.3]], sit: false, face: { mouth: 'shout', brow: -0.6 }, wind: -0.35 }],
  [1.3, 0.14, { face: { eyes: 'wide', mouth: 'o', brow: 0.9, lift: 1 }, turn: -0.5, wind: 0 }], [2.0, 0.2, { face: { mouth: 'flat', brow: -0.8 }, turn: 0 }],
  [2.6, 0.2, { arms: [POLE, [-1.1, 2.9, 0.3]], face: { mouth: 'shout', brow: -0.6 }, wind: -0.3 }, { out: true, jump: 0.3 }], [AT.country, 0.25, { arms: [POLE, [-1.25, 3.0, 0.2]] }, { jump: 0.7 }], [4.55, 0.25, { arms: [POLE, HIP[1]], face: { mouth: 'smirk', brow: -0.4 }, wind: 0 }],
  [5.1, 0.4, { at: [1.75, B - 0.85, 1.95], yaw: -0.1, sit: true, arms: HOLD }, { jump: 1.1 }], [5.6, 0.1, { face: { eyes: 'glad', mouth: 'smile' } }],
  [AT.notice, 0.1, { face: { eyes: 'wide', mouth: 'o', brow: 0.8, lift: 1 }, turn: -0.6 }], [9.32, 0.3, { at: [1.75, B, 2.6], sit: false, yaw: -0.5, turn: 0, arms: [[0.9, 1.5, 0.3], [-1.0, 2.7, -0.3]], face: { eyes: 'angry', mouth: 'grit', brow: -1 } }, { jump: 0.9 }],
  [11.3, 0.25, { yaw: -0.15, arms: HIP, face: { mouth: 'smirk', brow: -0.4 } }, { out: true }], [12.0, 0.2, { yaw: -0.5, face: { mouth: 'flat', brow: -0.3 } }], [12.75, 0.12, { face: { eyes: 'wide', mouth: 'frown', brow: 0.7, lift: 0.6 } }],
  [13.3, 0.2, { arms: [HIP[0], [-1.35, 2.2, 0.5]], face: { mouth: 'shout', brow: -0.3 } }], [14.7, 0.2, { arms: HIP, face: { mouth: 'smile' } }], [15.5, 0.2, { face: { mouth: 'smirk', brow: -0.4 } }],
  [16.0, 0.45, { at: [0.3, F, 1.25], yaw: -0.8, arms: [[0.9, 1.25, 0.1], [-0.9, 1.25, 0.1]] }, { jump: 1.4 }], [16.5, 0.6, { at: [-0.75, F, 1.3], yaw: -0.65, face: { mouth: 'flat', brow: 0.3 } }, { walk: true }],
  [17.95, 0.3, { arms: [[0.55, 1.5, 0.85], [-0.55, 1.5, 0.85]], face: { eyes: 'down', mouth: 'flat', brow: 0.5 } }], [18.85, 0.2, { yaw: 0.1, arms: [[0.75, 1.9, 0.7], [-0.75, 1.9, 0.7]] }], [AT.out, 0.14, { arms: [[1.25, 1.95, 0.35], [-1.25, 1.95, 0.35]], face: { mouth: 'frown', brow: 1, lift: 0.8 } }, { out: true }],
  [19.75, 0.2, { yaw: -1.0, arms: [[0.9, 1.25, 0.1], [-0.9, 1.25, 0.1]], face: { eyes: 'half', mouth: 'flat', brow: -0.2 } }], [AT.hop - 0.25, 0.25, { arms: [[0.9, 1.25, 0.1], [-1.35, 2.0, 0.4]], face: { mouth: 'smirk' } }], [21.6, 0.3, { arms: HIP, face: { mouth: 'smirk', brow: -0.4 } }],
  [23.7, 0.7, { at: [2.45, F, 0.8], yaw: -0.5, arms: [[0.9, 1.25, 0.12], [-0.9, 1.25, 0.12]], face: { mouth: 'smile' } }, { walk: true }], [AT.vote + 0.1, 0.15, { face: { eyes: 'half', mouth: 'flat', brow: 0.2 } }], [27.2, 0.2, { arms: [[1.3, 1.95, 0.3], [-1.3, 1.95, 0.3]], face: { eyes: 'half', mouth: 'frown', brow: 0.6 } }, { out: true }], [27.95, 0.25, { arms: [[0.9, 1.25, 0.12], [-0.9, 1.25, 0.12]] }],
  [28.7, 0.12, { yaw: -0.7, face: { eyes: 'wide', mouth: 'flat', brow: 0.6, lift: 0.8 } }], [29.5, 0.45, { at: [1.9, B, 2.6], yaw: -0.4, arms: HOLD }, { jump: 1.2 }], [AT.land[2], 0.12, { face: { eyes: 'wide', mouth: 'o', brow: 0.9, lift: 1 } }], [32.0, 0.2, { yaw: -0.1, face: { mouth: 'frown', brow: 0.8, up: 0.6 } }],
  [AT.take, 0.15, { arms: [[0.9, 2.9, 0.4], [-0.9, 2.9, 0.4]], face: { eyes: 'wide', mouth: 'o', brow: 0.9, lift: 1 } }, { out: true }], [AT.tue + 0.1, 0.12, { face: { eyes: 'wide', mouth: 'shout', brow: 0.6 } }], [34.55, 0.15, { arms: [[1.0, 1.1, 0.1], [-1.0, 1.1, 0.1]], face: { eyes: 'angry', mouth: 'grit', brow: -1 }, tilt: 0 }],
  [34.98, 0.38, { at: [0.35, F, 0.7], yaw: -0.9 }, { jump: 1.6 }], [AT.kick - 0.03, 0.1, { arms: [[1.2, 2.2, -0.3], [-1.0, 2.4, 0.3]], tilt: 0.25, face: { eyes: 'angry', mouth: 'shout', brow: -1 } }, { jump: 0.5 }], [35.85, 0.25, { yaw: 0, tilt: 0, arms: HIP, face: { mouth: 'smirk', brow: -0.5 } }, { out: true }],
  [36.75, 0.1, { face: { eyes: 'wide', mouth: 'o', brow: 0.9, lift: 1 }, yaw: 0.6 }], [36.95, 0.8, { at: [-4.6, F, 0.65], yaw: 0.55, arms: [[0.7, 2.3, 0.6], [-0.7, 2.3, 0.6]] }, { walk: true }],
  [39.15, 0.9, { at: [-1.4, F, 0.55], yaw: 1.0, arms: [[0.5, 2.05, 0.7], [-0.8, 1.4, 0.4]], face: { mouth: 'flat', brow: -0.4 } }, { walk: true }], [40.35, 0.7, { at: [1.3, F, 1.42], yaw: 0, arms: [[0.8, 1.3, 0.2], [-0.8, 1.3, 0.2]], face: { eyes: 'down', mouth: 'flat' } }, { walk: true }],
  [41.75, 0.1, { face: { eyes: 'half', mouth: 'flat', bags: true } }], [AT.snatch, 0.16, { arms: [[0.5, 1.7, 1.0], [-0.5, 1.7, 1.0]] }], [AT.ban - 0.1, 0.14, { arms: ALOFT, face: { eyes: 'angry', mouth: 'shout', brow: -1 }, wind: -0.25 }, { out: true, jump: 0.25 }], [43.9, 0.2, { face: { eyes: 'angry', mouth: 'flat', brow: -1 }, wind: 0 }],
  [44.9, 0.3, { face: { eyes: 'half', mouth: 'flat', brow: -0.3, bags: true } }], [AT.knock + 0.12, 0.15, { turn: -0.7, face: { eyes: 'wide', mouth: 'flat', brow: 0.5, bags: true, lift: 0.6 } }],
  [AT.face, 0, { yaw: -0.12, turn: 0, face: { eyes: 'wide', mouth: 'grit', brow: -0.7, bags: true } }], [AT.face + 0.42, 0.3, { face: { eyes: 'half', mouth: 'flat', brow: 0.3, bags: true, lift: 0.3 } }], [AT.face + 0.85, 0.3, { tilt: 0.1, face: { eyes: 'half', mouth: 'frown', brow: 0.9, bags: true, up: -0.2 } }],
  [AT.near, 0, { yaw: -0.35, arms: [[0.85, 1.05, 0.15], [-0.8, 1.05, 0.15]], tilt: 0.05, face: { eyes: 'half', mouth: 'frown', brow: 0.7, bags: true } }], [50.65, 0.25, { face: { eyes: 'down', mouth: 'flat', brow: 0.6, bags: true }, tilt: -0.08 }], [AT.click + 0.06, 0.16, { yaw: 0.5, tilt: 0, face: { eyes: 'wide', mouth: 'flat', brow: 0.4, lift: 0.8, bags: true } }],
]);

// ---- YOUR LITTLE BROTHER
const TIP = [[0.7, 1.7, 0.7], [-0.6, 1.75, 0.7]], LOW = [[0.85, 0.9, 0.2], [-0.85, 0.9, 0.2]], [SX, SY, SZ] = SUITCASE;
const BRO = track([
  [0, 0, { at: [-6.2, F, 12], yaw: 0.4, turn: 0, arms: TIP, face: { eyes: 'wide', mouth: 'flat', look: 0.6 }, sit: false, tail: 0.12 }],
  [AT.sneak - 0.2, 0.6, { at: [-6.0, F, 7.0] }, { walk: true, lin: true }], [7.35, 1.05, { at: [-2.75, F, 4.0], yaw: 1.0 }, { walk: true, lin: true, stride: 2.6 }], [AT.tv - 0.05, 0.2, { yaw: 0.5, arms: [[0.5, 1.5, 0.8], [-0.5, 1.5, 0.8]], face: { eyes: 'glad', mouth: 'laugh' } }],
  [AT.hit, 0.5, { at: [-6.2, F, 5.6], yaw: 0.2, arms: [[1.2, 2.3, 0.3], [-1.2, 2.3, 0.3]], face: { eyes: 'wide', mouth: 'o', brow: 0.9 } }, { jump: 1.5 }], [10.7, 0.3, { arms: LOW, face: { mouth: 'frown', brow: 0.6 } }],
  [AT.peek, 0.2, { at: [-6.2, F + 1.0, 4.4], arms: [[0.8, 2.0, 0.55], [-0.8, 2.0, 0.55]], face: { eyes: 'wide', mouth: 'flat' }, turn: 0.4 }, { out: true }], [11.9, 0.12, { turn: -0.4 }], [12.15, 0.12, { turn: 0.2 }], [AT.climb, 0.42, { at: [-6.2, F + 2.1, 3.3], sit: true, turn: 0, yaw: 0.2 }, { jump: 0.7 }], [AT.up, 0.15, { arms: [[1.1, 2.7, 0.1], [-1.1, 2.7, 0.1]], face: { eyes: 'glad', mouth: 'laugh' } }, { out: true }],
  [AT.dogLeap + 0.03, 0.4, { at: [-6.9, F, 5.8], sit: false, arms: [[1.2, 2.3, 0.3], [-1.2, 2.3, 0.3]], face: { eyes: 'wide', mouth: 'o', brow: 0.9 } }, { jump: 1.2 }], [15.3, 0.25, { at: [-6.4, F + 0.95, 4.4], arms: [[0.8, 2.0, 0.55], [-0.8, 2.0, 0.55]], face: { eyes: 'wide', mouth: 'frown', brow: 0.7 }, yaw: 0.6 }], [16.1, 0.25, { at: [-6.4, F - 0.6, 5.2] }],
  [AT.gummy, 0.25, { at: [-5.9, F + 1.0, 4.4], yaw: 0.35, arms: [[1.0, 2.7, 0.3], [-0.8, 2.0, 0.55]], face: { mouth: 'smile' } }, { out: true }], [AT.hop, 0.44, { at: [-5.6, F, 1.3], yaw: 0.4, face: { mouth: 'laugh', eyes: 'glad' } }, { jump: 1.7 }], [21.5, 0.2, { yaw: 0.75, arms: [[0.7, 1.35, 0.95], [-0.7, 1.0, 0.95]], face: { eyes: 'open', mouth: 'frown', brow: 0.8 } }],
  [23.55, 0.2, { arms: LOW, face: { mouth: 'flat', brow: 0.4 } }], [23.95, 0.75, { at: [0.55, F, 0.7], yaw: 0.35, arms: [[0.9, 1.0, 0.1], [-1.15, 2.6, 0.2]] }, { walk: true }], [AT.taxed - 0.1, 0.15, { arms: [[0.9, 1.0, 0.1], [-1.2, 3.0, 0.2]], face: { mouth: 'shout', brow: 0.4 } }, { out: true, jump: 0.3 }], [AT.vote, 0.2, { arms: [[1.2, 3.1, 0.1], [-0.85, 1.0, 0.1]], face: { mouth: 'shout', brow: -0.4 }, yaw: 0.1 }, { out: true }],
  [27.1, 0.2, { yaw: -0.5, face: { eyes: 'wide', mouth: 'o', up: 0.6 }, arms: LOW }], [27.75, 0.2, { arms: [[0.8, 1.0, 0.1], [-1.25, 2.5, 0.35]], face: { mouth: 'smile' } }], [AT.slip + 0.05, 0.2, { arms: [[1.1, 2.7, 0.1], [-1.1, 2.7, 0.1]], face: { eyes: 'glad', mouth: 'laugh' }, yaw: 0 }, { out: true, jump: 0.5 }],
  [28.9, 0.25, { yaw: -0.8, arms: [[0.8, 1.0, 0.1], [-1.3, 2.4, 0.4]], face: { mouth: 'smirk', brow: -0.5 } }], [AT.cast[0] - 0.1, 0.15, { yaw: -0.4, arms: [[0.8, 1.0, 0.1], [-1.25, 2.5, 0.35]] }], [32.5, 0.2, { yaw: 0.6, arms: [[1.1, 2.4, 0.3], [-0.8, 1.0, 0.1]] }], [AT.take + 0.35, 0.15, { yaw: 0, arms: [[0.55, 2.9, 0.4], [-0.55, 2.9, 0.4]], face: { eyes: 'glad', mouth: 'laugh' } }, { out: true, jump: 0.6 }],
  [AT.kick, 0.12, { arms: [[1.0, 2.2, 0.2], [-1.0, 2.2, 0.2]], face: { eyes: 'wide', mouth: 'o', brow: 0.9 }, at: [1.3, F, 0.75] }], [36.1, 0.2, { face: { eyes: 'angry', mouth: 'frown', brow: -1 }, arms: LOW }], [AT.bed[0] - 0.35, 0.35, { at: [1.05, B, 2.2], yaw: 0, arms: [[0.95, 2.2, 0.3], [-1.3, 2.0, 0.2]], face: { mouth: 'shout', brow: -0.5 } }, { jump: 1.1 }],
  [AT.tug - 0.1, 0.35, { at: [-0.05, F, 0.7], yaw: 0.95, arms: [[0.55, 1.75, 1.25], [-0.45, 1.65, 1.2]], face: { eyes: 'angry', mouth: 'grit', brow: -1 } }, { jump: 0.8 }], [AT.snatch + 0.08, 0.3, { at: [-1.0, F - 0.45, 0.55], yaw: 0.5, sit: true, arms: [[1.0, 1.9, 0.4], [-1.1, 1.9, 0.2]], face: { eyes: 'wide', mouth: 'o', brow: 0.9 } }, { jump: 0.6 }],
  [44.0, 0.2, { arms: LOW, face: { mouth: 'frown', brow: 0.8 } }], [44.75, 0.25, { at: [-1.0, F, 0.4], sit: false, yaw: 0.6, face: { mouth: 'smirk', brow: -0.6 } }, { jump: 0.3 }], [AT.slip2, 1.35, { at: [5.6, F, 0.9], yaw: 1.35, arms: TIP }, { walk: true, lin: true, stride: 2.4 }],
  [50, 0, { at: [SX - 0.1, SY, SZ], yaw: 0.2, arms: [[1.45, 2.6, 0.2], [-0.95, 1.2, 0.3]], face: { mouth: 'smirk', brow: -0.6 }, turn: 0 }], [52.3, 0.2, { turn: -0.25 }], [52.95, 0.3, { turn: 0, face: { mouth: 'smile', brow: -0.5 } }],
  [AT.wind, 0.35, { arms: [[1.45, 3.3, 0.2], [-1.15, 2.6, 0.2]], face: { eyes: 'glad', mouth: 'laugh' } }, { out: true }], [AT.plant2 - 0.1, 0.1, { arms: [[1.5, 2.2, 0.2], [-0.95, 1.2, 0.3]], face: { mouth: 'shout', brow: -0.6 } }],
]);

// ---- MOM, the government downstairs
const SCOLD = { arms: [[1.55, 4.0, 0.4], [-1.0, 2.25, 0.35]], elbows: [[1.4, 2.95, 0.2], [-1.25, 2.95, -0.1]] };
const MOM = track([
  [0, 0, { at: [1.1, LF, 2.4], yaw: 0.1, turn: 0, tilt: 0, ...SCOLD, face: { eyes: 'angry', mouth: 'flat', brow: -1 } }], [W('a1', 3), 0.12, { face: { eyes: 'angry', mouth: 'shout', brow: -1 } }], [2.3, 0.2, { face: { eyes: 'angry', mouth: 'flat', brow: -1 } }], [3.3, 0.15, { face: { eyes: 'wide', mouth: 'o', brow: 0.6, up: 0.7 } }],
  [4.72, 0.18, { arms: [[1.3, 4.9, 0.3], [-1.3, 4.9, 0.3]], elbows: [[1.35, 3.5, 0.1], [-1.35, 3.5, 0.1]], face: { eyes: 'angry', mouth: 'shout', brow: -1, up: 1 } }, { out: true }], [6.1, 0.35, { ...FOLDED, face: { eyes: 'half', mouth: 'flat', brow: -0.5 } }],
  [AT.dogUp + 0.2, 0.15, { turn: -0.5, face: { eyes: 'wide', mouth: 'o', brow: 0.7 } }], [13.0, 0.3, { turn: 0.6 }], [14.1, 0.3, { turn: 0, face: { eyes: 'half', mouth: 'flat', brow: 0.2 } }], [AT.kick + 0.15, 0.15, { turn: -0.4, face: { eyes: 'wide', mouth: 'o', brow: 0.8 } }], [36.6, 0.3, { turn: 0, face: { eyes: 'half', mouth: 'smirk', up: 0.6 } }], [AT.ban + 0.15, 0.15, { face: { eyes: 'wide', mouth: 'flat', brow: 0.6, up: 0.9 } }],
  [AT.stairs - 0.2, 0.45, { at: [3.0, LF, 5.3], yaw: 0.6, arms: [[1.0, 2.3, 0.3], [-1.0, 2.3, 0.3]], elbows: [[1.2, 3.0, 0], [-1.2, 3.0, 0]] }, { walk: true, stride: 1.4 }], [AT.stairs + 0.28, 0.55, { at: [0.2, LF + 3.7, 7.0], yaw: -1.2 }, { walk: true, lin: true, stride: 2 }], [45.6, 0, { at: [-6.2, F, 10.6], yaw: 0.1, face: { brow: 0, mouth: 'flat' } }],
  [AT.door2 + 0.1, 0.75, { at: [-5.9, F, 5.0], yaw: 0.45 }, { walk: true, stride: 1.4 }], [AT.near, 0, { at: [-1.15, F, 1.9], yaw: 0.55, turn: 0.1, tilt: 0.12, arms: [[1.0, 2.4, 0.2], [-1.0, 2.35, 0.2]], elbows: [[1.1, 3.0, 0], [-1.2, 3.0, 0]], face: { eyes: 'open', mouth: 'flat', brow: 0.6, lift: 0.5 } }],
  [AT.near + 0.25, 0.4, { tilt: 0.55, arms: [[0.6, 3.75, 1.0], [-1.0, 2.35, 0.2]], elbows: [[1.2, 3.0, 0.6], [-1.2, 3.0, 0]], face: { eyes: 'half', mouth: 'flat', brow: 0.6, lift: 0.5 } }], [SAY.i4 - 0.03, 0.12, { face: { eyes: 'half', mouth: 'o', brow: 0.7, lift: 0.6 } }], [SAY.i4 + 0.42, 0.1, { face: { eyes: 'half', mouth: 'smirk', brow: 0.7, lift: 0.6 } }], [50.95, 0.35, { tilt: 0.1, arms: [[1.45, 3.0, 0.35], [-1.0, 2.35, 0.2]], elbows: [[1.2, 3.2, 0.1], [-1.2, 3.0, 0]], face: { eyes: 'glad', mouth: 'smile' } }], [AT.click + 0.1, 0.15, { turn: 0.55, face: { eyes: 'wide', mouth: 'flat', brow: 0.7, lift: 0.8 } }],
]);

// ---- THE DOG
const IN = [-3.225, F, 2.15];
const DOG = track([
  [0, 0, { at: [-4, LF + 0.3, 2.3], yaw: 0.5, turn: 0, sit: true, ears: 0, s: 0.9 }], [1.6, 0.2, { turn: 0.4 }], [4.9, 0.15, { turn: 0.2, ears: 0.5 }], [6.4, 0.2, { ears: 0 }], [AT.dogUp - 0.15, 0.1, { ears: -0.25, turn: 0 }], [AT.dogUp + 0.1, 0.55, { at: [3.0, LF, 5.2], yaw: 1.2, sit: false }, { lin: true }], [AT.dogUp + 0.65, 0.55, { at: [0.2, LF + 3.7, 7.0], yaw: -1.2 }, { lin: true }],
  [13.7, 0, { at: [-6.2, F, 11], yaw: 0.1, s: 1 }], [13.75, 0.35, { at: [-6.2, F, 5.4] }, { lin: true }], [AT.dogLeap, 0.5, { at: IN, yaw: 0.6 }, { jump: 2.0 }], [14.66, 0.15, { sit: true, yaw: 0.1 }], [16.2, 0.3, { yaw: 0.35 }], [AT.out + 0.05, 0.25, { yaw: -0.25, turn: -0.5, ears: 0.55 }], [21.6, 0.2, { yaw: -0.2, turn: 0, ears: -0.1 }],
  [24.5, 0.3, { yaw: 0.2, ears: 0 }], [28.7, 0.15, { turn: -0.6 }], [31.3, 0.3, { turn: 0.4, ears: 0.3 }], [AT.kick + 0.1, 0.15, { turn: -0.3, ears: -0.2 }], [37.2, 0.2, { turn: 0.3, ears: 0 }], [AT.ban + 0.1, 0.15, { turn: 0.5, ears: 0.55 }], [AT.topple, 0.12, { turn: -0.6, ears: 0.2 }], [49, 0.3, { turn: 0.3, ears: 0.4 }],
]);

// ---- three friends
const LANDS = [[-7.0, F, 1.0], [-5.75, F, 0.55], [-4.5, F, 0.75]], BEDS = [[2.15, B, 5.0], [2.15, F, 0.6], [3.3, B, 2.6]], UP = [[1.0, 2.9, 0.2], [-1.0, 2.9, 0.2]], REST = [[0.9, 1.2, 0.12], [-0.9, 1.2, 0.12]];
const PALS = [0, 1, 2].map((i) => track([
  [0, 0, { at: [-7.1 + i * 1.05, F - 1.5, 4.7], yaw: 0.3, turn: 0, arms: [[0.75, 2.2, 0.5], [-0.75, 2.2, 0.5]], face: { eyes: 'wide', mouth: 'flat' }, sit: false }], [AT.heads[i], 0.2, { at: [-7.1 + i * 1.05, F + 0.75, 4.5], face: { eyes: 'open', mouth: 'smile' } }, { out: true }], [AT.land[i] - 0.4, 0.4, { at: LANDS[i], yaw: 0.2, arms: UP, face: { eyes: 'glad', mouth: 'laugh' } }, { jump: 1.8 }], [AT.land[i] + 0.25, 0.2, { arms: REST, face: { mouth: 'smile' } }],
  [AT.cast[i + 1] - 0.12, 0.15, { arms: [[1.2, 2.4, 0.4], REST[1]] }], [32.75, 0.2, { arms: REST, yaw: 0.3, face: { eyes: 'open', mouth: 'smirk', up: 0.5 } }], [AT.tue, 0.15, { arms: UP, face: { eyes: 'glad', mouth: 'laugh' } }, { out: true, jump: 0.5 }], [AT.kick + 0.04 * i, 0.12, { arms: [[0.7, 2.3, 0.5], [-0.7, 2.3, 0.5]], face: { eyes: 'wide', mouth: 'o', brow: 0.9 } }], [36.05, 0.2, { arms: REST, face: { eyes: 'angry', mouth: 'frown', brow: -1 } }],
  [AT.bed[i + 1] - 0.5, 0.5, { at: BEDS[i], yaw: [0, -0.35, -0.2][i], arms: [[[0.95, 2.9, 0.2], [-0.95, 3.0, 0.2]], [[0.9, 1.5, 0.3], [-1.05, 2.5, 0.3]], [[1.1, 2.3, 0.3], [-1.0, 2.0, 0.3]]][i], face: { mouth: 'shout', brow: -0.6 } }, { jump: 2.2 }],
  ...(i === 1 ? [[AT.tug - 0.1, 0.35, { at: [2.7, F, 0.7], yaw: -0.95, arms: [[0.45, 1.6, 1.1], [-0.55, 1.7, 1.15]], face: { eyes: 'angry', mouth: 'grit', brow: -1 } }], [AT.snatch + 0.08, 0.3, { at: [3.6, F - 0.55, 0.55], yaw: -0.4, sit: true, arms: [[1.0, 2.1, 0.3], [-1.0, 2.1, 0.3]], face: { eyes: 'wide', mouth: 'o', brow: 0.9 } }, { jump: 0.6 }]] : [[AT.snatch + 0.1, 0.15, { arms: [[0.7, 2.3, 0.5], [-0.7, 2.3, 0.5]], face: { eyes: 'wide', mouth: 'o', brow: 0.9 } }]]),
  [AT.drop[i], 0.3, { arms: [[0.75, 0.95, 0.2], [-0.75, 0.95, 0.2]], face: { eyes: 'down', mouth: 'frown', brow: 0.9 }, ...(i === 1 ? {} : { sit: true, at: [BEDS[i][0], B - 0.65, BEDS[i][2]] }) }],
]));

// ---- drawing people from their tracks. Everyone breathes on the beat, and blinks
const alive = (t, seed) => 0.05 * max(0, sin(t * 2 * PI * 2 - seed)), chant = (t, k) => (near(t, AT.signs[0], AT.tug) ? 0.42 * abs(sin((t * 2 + k * 0.5) * PI)) : 0);
const blink = (q, t, seed) => { const e = q.face?.eyes ?? 'open'; return e === 'open' && (t + 0.9 + seed * 1.37) % 2.9 < 0.1 ? { ...q, face: { ...q.face, eyes: 'down' } } : q; };
const put = (fn, S, q, t, seed, o = {}) => fn(S, { ...blink(q, t, seed), hop: alive(t, seed) + (o.hop ?? 0), ...o.more });
const inRoom = (P) => P[1] > LF + 6 && P[2] <= 8 && P[0] < 4.25;

const drawYou = (S, t) => {
  const q = YOU(t), throwing = AT.stack.findIndex((s) => t < s), th = near(t, AT.throw0 - 0.2, AT.stack[7]) ? ease(span(t, (throwing ? AT.stack[throwing - 1] : AT.throw0 - 0.2), AT.stack[throwing])) : 0;
  if (near(t, AT.throw0 - 0.2, AT.stack[7] + 0.1)) q.arms = [[0.95, 1.6, 0.3], [-0.9 - 0.7 * sin(th * PI * 0.8), 2.9 - 1.2 * th, -0.4 + 1.5 * th]];
  const plant = ring(t, 0, 3.2, 7) * 0.12, r = put(kid, S, q, t, 0, { hop: abs(plant), more: { hat: true, cape: { wind: q.wind + 0.06 * sin(t * 5), t: t * 5 } } });
  if (near(t, 5.35, AT.notice + 0.25)) pad(S, r.L(0, 1.62, 1.05), 1); if (near(t, 29.85, AT.take)) pad(S, r.L(0, 1.6, 1.05), 1); if (near(t, AT.snatch + 0.12, AT.ban - 0.08)) pad(S, r.L(0, 1.75, 1.15), 1.15); if (near(t, AT.ban - 0.08, AT.near)) pad(S, r.L(q.arms[0][0] + 0.1, q.arms[0][1] + 0.35, 0.6), 1.15);
  if (near(t, 17.95, 19.7)) { const f = span(t, AT.out - 0.05, AT.out + 0.12), P = r.L(0.1, 1.62 + (q.arms[0][1] - 1.5) * 0.9, 1.3); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; S.ball([P[0] + cos(a) * 0.72, P[1] + sin(a) * 0.72 * (0.3 + 0.7 * f), P[2] + sin(a) * 0.45 * (1 - f)], 0.13, WHITE); } S.ball(P, 0.62, mat([0x9c90b4, 0xcccad8, 0xe4dce0]), { squash: 0.35 + 0.6 * f }); tube(S, [P[0] - 0.28, P[1] + 0.12, P[2] - 0.55], [P[0] + 0.28, P[1] + 0.02, P[2] - 0.55], 0.09, 0.09, CREAM); for (const e of [-1, 1]) for (const v of [-0.09, 0.09]) S.ball([P[0] + e * 0.32, P[1] + 0.07 - e * 0.05 + v, P[2] - 0.55], 0.12, CREAM); }
  return r;
};
const drawBro = (S, t) => {
  const q = BRO(t), playing = near(t, AT.tv + 0.1, AT.hit), shout = near(t, AT.vote, AT.ballot - 0.4), tugging = near(t, AT.tug + 0.25, AT.snatch), w = playing || near(t, AT.up, AT.dogLeap) || t > 51 ? 0.5 * sin(t * 14) : 0.12 * sin(t * 4);
  if (tugging) q.at = [q.at[0] + tugX(t), q.at[1], q.at[2]];
  const r = put(brother, S, q, t, 1, { hop: (playing ? 0.35 * abs(sin(t * PI * 4)) : 0) + (shout ? 0.5 * abs(sin((t - AT.vote) * PI * 2.6)) : 0) + chant(t, 0), more: { wag: w } });
  if (playing) pad(S, r.L(0, 1.55, 1.0), 0.95); if (near(t, AT.gummy, AT.gum[0] - 0.3)) gummy(S, r.L(1.05, 3.1, 0.35), 1.7, GUMS[0]); if (near(t, AT.take + 0.4, AT.kick)) pad(S, r.L(0, 3.15, 0.5), 1.1);
  if (near(t, 23.95, AT.vote + 0.1)) { const [x, y, z] = r.L(q.arms[1][0] - 0.05, q.arms[1][1] + 0.25, 0.4), f = 0.12 * sin(t * 9); S.quad([x - 0.45, y - 0.1, z], [x + 0.45, y - 0.1, z], [x + 0.45 + f, y + 1.3, z], [x - 0.45 + f, y + 1.3, z], { ramp: [0], keep: true, clear: true, tex: (a, b) => ({ c: floor((b - y) * 6) % 2 && abs(a - x - 0.05) < 0.3 ? 0x9c84a8 : 0xfffaf0 }) }, [0, 0, -1]); }
  return r;
};
const tugX = (t) => 0.42 * sin((t - AT.tug) * PI * 2) * (t > 41.6 ? 0.35 : 1);
const CROWN = ['...........', '#....#....#', '#...###...#', '##.#####.##', '###########', '###########', '###########', '...........'];
const PLACARD = [PAD, (u, v) => (abs(u - v) < 0.1 ? 0xe03c48 : CROWN[floor(v * 8)]?.[floor(u * 11)] === '#' ? 0xe8a428 : null), (u, v) => hypot((u - 0.42) / 0.36, (v - 0.55) / 0.34) < 1 || (abs(u - v * -0.8 - 1.02) < 0.09 && u > 0.6)];
/** the signs: up one by one, dropped one by one */
function placards(S, t) {
  const spots = [[-0.35, B + 1.0, 1.95, 0xe03c48], [3.55, B + 2.6, 2.3, 0x5c40a4], [-1.55, F + 0.2, 1.1, 0xd05870]];
  spots.forEach(([x, y, z, c], i) => { if (t < AT.signs[i]) return; const u = ease(span(t, AT.signs[i], AT.signs[i] + 0.14)), f = span(t, AT.drop[i], AT.drop[i] + 0.35), Y = i === 0 && t > AT.tug ? y - 1.1 * ease(span(t, AT.tug, AT.tug + 0.25)) : y, floorY = i === 1 ? B + 0.4 : F - 1.0; if (t > AT.drop[i] + 0.35 && i !== 2) return; sign(S, x, lerp(Y - 1.6 * (1 - u) + chant(t, i) * (i < 2 ? 1 : 0.6), floorY, f * f), z - f * 0.5, c, PLACARD[i]); });
}
/** the wall of pillows: thrown, stacked, sat on, knocked over */
function wall(S, t) {
  AT.stack.forEach((land, q) => { const go = q === 0 ? AT.throw0 : land - 0.34; if (t < go) return; const u = min(1, (t - go) / (land - go)); let P = PILE[q], a = (hash(q, 7) - 0.5) * 0.4;
    if (q === 0 && t < AT.hit + 0.35) { const h = BRO(AT.hit).at; if (t < AT.hit) P = arc([0.6, B + 2.4, 2.2], [h[0], h[1] + 2.2, h[2] - 0.6], 0.3, span(t, go, AT.hit)); else P = arc([h[0], h[1] + 2.2, h[2] - 0.6], PILE[0], 0.6, span(t, AT.hit, AT.hit + 0.35)); a += t * 9; } else if (u < 1) { P = arc([0.6, B + 2.4, 2.2], P, 1.3, u); a += (1 - u) * 7; }
    const near8 = q === 6 || q === 5; if (near8 && t > AT.climb && t < AT.dogLand) P = [P[0], P[1] - 0.16 * ease(span(t, AT.climb + 0.3, AT.climb + 0.45)), P[2]]; for (const [h, x] of [...AT.land.map((l, i) => [l - 0.38, -7.1 + i * 1.05]), [AT.dogLeap + 0.05, -6.2], [AT.hop + 0.05, -5.9]]) P = [P[0], P[1] - 0.12 * abs(ring(t, h, 4, 8)) * (abs(P[0] - x) < 1.4 ? 1 : 0.3), P[2]];
    if (t > AT.topple) { const v = t - AT.topple - hash(q, 3) * 0.08, w = max(0, v); if (w > 0) { const x = P[0] + (hash(q, 11) - 0.35) * 5.2 * min(w, 0.62), z = max(0.5, P[2] - (1.2 + hash(q, 12) * 3.4) * min(w, 0.62)), y = max(F + 0.45, P[1] + (2.6 + hash(q, 13) * 2) * w - 13 * w * w); P = [x, y, z]; a += (hash(q, 14) - 0.5) * 9 * min(w, 0.6); } }
    pillow(S, q, P, a); });
}
/** the ballot box: falls in, fills, is voted out of the house */
const KICK = (t) => { const w = t - AT.kick, u = min(w, AT.crash - AT.kick), T = AT.crash - AT.kick, x = BALLOT[0] - 5.0 * u / T, z = BALLOT[2] - 5.2 * u / T, y = F + 2.0 + 7.2 * u - (F + 1.4 + 7.2 * T) / T / T * u * u; return [x, max(0.6, y), z, w < T ? w * 9 : 9 * T + 0.35]; };
function crate(S, [x, y, z], a) { const c = cos(a), s = sin(a), M = mat([0x3c5888, 0x6490bc, 0x9cc8e4, 0xd4f0fc, 0xf8ffff]), P = (u, v, w) => [x + (u * c - v * s) * 0.7, y + (u * s + v * c) * 0.6, z + w * 0.5], q = (A, C, D, E, N, tex) => S.quad(A, C, D, E, { ...M, keep: true, tex }, N), un = (X, Y) => [((X - x) * c + (Y - y) * s) / 0.7, (-(X - x) * s + (Y - y) * c) / 0.6];
  q(P(-1, -1, -1), P(1, -1, -1), P(1, 1, -1), P(-1, 1, -1), [0, 0, -1], (X, Y) => { const [u, v] = un(X, Y), a = u / 2 + 0.5, b = v / 2 + 0.5; return abs(b - (a < 0.4 ? 0.62 - a * 0.9 : a * 0.95 - 0.12)) < 0.13 && a > 0.12 && a < 0.9 ? { c: 0xe03c48 } : max(abs(u), abs(v)) > 0.88 ? -1 : 0; }); for (const [A, C, D, E, N] of [[P(-1, 1, -1), P(1, 1, -1), P(1, 1, 1), P(-1, 1, 1), [-s, c, 0]], [P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), [s, -c, 0]], [P(-1, -1, -1), P(-1, 1, -1), P(-1, 1, 1), P(-1, -1, 1), [-c, -s, 0]], [P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), P(1, -1, 1), [c, s, 0]]]) if (N[1] > -0.1 || true) q(A, C, D, E, N, () => (N[1] > 0.5 ? 0.5 : -0.6)); }
const paper = (S, P, a = 0) => { const c = cos(a) * 0.33, s = sin(a) * 0.33; S.quad([P[0] - c, P[1] - s, P[2]], [P[0] + c, P[1] + s, P[2]], [P[0] + c - s * 1.5, P[1] + s + c * 1.5, P[2]], [P[0] - c - s * 1.5, P[1] - s + c * 1.5, P[2]], { ramp: [0xfffaf0], keep: true, clear: true, tex: () => ({ c: 0xfffaf0 }) }, [0, 0, -1]); };
const SLOT = [BALLOT[0], F + 2.75, BALLOT[2] + 0.3];
function votes(S, t) {
  if (near(t, AT.slip - 0.3, AT.slip)) paper(S, arc(BRO(AT.slip - 0.3).at.map((v, i) => v + [-1.0, 2.2, -0.3][i]), SLOT, 0.5, span(t, AT.slip - 0.3, AT.slip)), t * 5);
  AT.cast.forEach((land, i) => { const from = i ? LANDS[i - 1] : [0.55, F, 0.7]; if (near(t, land - 0.42, land)) paper(S, arc([from[0] + (i ? 0.9 : -0.9), F + 2.4, from[2] - 0.2], SLOT, 1.5, span(t, land - 0.42, land)), t * 8 + i); });
}
const BOWL = [0, 1, 2, 3, 4].map((i) => [-4.35 + i * 0.6, F + 0.4, 0.75 - (i % 2) * 0.15]);
function gummies(S, t) {
  for (const [i, land] of AT.gum.entries()) { const go = land - 0.36, gone = AT.eat + i * 0.09; if (t < go || t > gone) continue; const u = min(1, (t - go) / 0.36); gummy(S, arc([-4.75, F + 1.5, 0.75], BOWL[i], 1.5, u), 1.55 * (1 + 0.25 * max(0, ring(t, land, 3, 9))), GUMS[i]); }
}

function people(S, t) {
  wall(S, t);
  if (t >= AT.box - 0.32) { const f = span(t, AT.box - 0.32, AT.box); post(S, { postY: 11 * (1 - f * f) * (1 - f * 0.2) * (t < AT.box ? 1 : 0), guard: false }); }
  const d = DOG(t), b = BRO(t), you = drawYou(S, t); if (inRoom(d.at) && t > 13.7) drawDog(S, t, d); if (inRoom(b.at) && t < 50) drawBro(S, t);
  PALS.forEach((p, i) => { if (t > AT.heads[i] - 0.05 && t < AT.face) { const q = p(t); if (i === 1 && near(t, AT.tug + 0.25, AT.snatch)) q.at = [q.at[0] + tugX(t), q.at[1], q.at[2]]; put((Q, o) => friend(Q, i, o), S, q, t, 2 + i, { hop: chant(t, i + 1) + (near(t, AT.tue + 0.1, AT.kick) ? 0.3 * abs(sin((t + i * 0.2) * PI * 2.5)) : 0) }); } });
  const m = MOM(t); if (t > 45.6 && m.at[2] <= 8 && t < AT.whip + 0.6) put(mom, S, m, t, 6);
  const drop = span(t, AT.ballot - 0.3, AT.ballot); if (t > AT.ballot - 0.3 && t < AT.kick) ballot(S, { ballotY: 12 * (1 - drop * drop) + 0.18 * abs(ring(t, AT.ballot, 4, 9)) + AT.cast.reduce((q, l) => q + 0.12 * max(0, ring(t, l, 5, 12)), 0), slip: t < AT.slip ? 0 : t < AT.cast[0] ? 0.35 : t < AT.cast[3] ? 0.5 : 0.62 });
  if (t > AT.signs[0] && t < AT.face) placards(S, t); votes(S, t); gummies(S, t);
  if (near(t, AT.tug + 0.2, AT.snatch + 0.12)) pad(S, [1.32 + tugX(t), F + 1.62 + 0.05 * sin(t * 20), 0.35], 1.25);
  if (near(t, AT.take, AT.take + 0.42)) pad(S, arc([1.9, B + 2.6, 1.6], [0.55, F + 2.6, 0.4], 1.2, span(t, AT.take, AT.take + 0.4)), 1.1);
  // dust
  fx.puff(S, [FLAG[0], B, 2.3], t, 0, { seed: 1 }); fx.puff(S, [-2.75, F + 2.2, 3.2], t, AT.hit, { n: 9, far: 1.8, up: 1.2, c: [0xcccad8, 0xf0ece4, 0xfffaf0] }); AT.stack.forEach((a, q) => q && fx.puff(S, PILE[q], t, a, { n: 4, far: 0.9, r: 0.28, seed: q, life: 0.3 })); fx.puff(S, [-3.2, F, 1.0], t, AT.box, { n: 11, far: 2.4, r: 0.5, c: [0x8c5438, 0xe0a860, 0xffe4b0] }); fx.puff(S, [-3.2, F, 1.4], t, AT.dogLand, { n: 6 });
  fx.puff(S, [BALLOT[0], F, 0.5], t, AT.ballot, { n: 9, far: 1.8 }); AT.land.forEach((a, i) => fx.puff(S, LANDS[i], t, a, { n: 5, far: 1.1, r: 0.32, seed: i })); fx.puff(S, [-5.6, F, 1.2], t, AT.inn, { n: 5, far: 1.1, r: 0.32 }); fx.puff(S, [BALLOT[0], F + 2, 0.4], t, AT.kick, { n: 8, far: 1.6, up: 1 }); AT.bed.forEach((a, i) => fx.puff(S, i ? BEDS[i - 1] : [1.05, B, 2.2], t, a, { n: 5, r: 0.32, far: 1, seed: i + 4 })); fx.puff(S, [-6, F + 1, 3], t, AT.topple + 0.05, { n: 12, far: 2.8, up: 2, r: 0.5, life: 0.6, c: [0xcccad8, 0xf0ece4, 0xfffaf0] });
}
function drawDog(S, t, d = DOG(t)) {
  const run = near(t, AT.dogUp + 0.1, AT.dogUp + 1.2) || near(t, 13.7, AT.dogLeap), hungry = near(t, AT.bubble, AT.out), fed = near(t, AT.gum[0], 25), hatU = t < AT.hat - 0.22 ? null : 0;
  dog(S, { ...d, hop: alive(t, 5) + (run ? 0.55 * abs(sin(t * 20)) : 0) + (near(t, AT.eat, AT.eat + 0.6) ? 0.12 * abs(sin(t * 26)) : 0), helmet: t >= AT.hat, tongue: hungry || fed || (t > AT.hat && t < AT.bubble), eyes: near(t, AT.out + 0.1, AT.gum[0] - 0.4) || near(t, 26, 28.4) || near(t, 31.4, AT.kick) || t > 44.4 ? 'half' : 'open', wag: hungry || fed ? 0.3 * sin(t * 16) : 0.12 * sin(t * 3) });
  if (hatU === 0 && t < AT.hat) { const u = span(t, AT.hat - 0.22, AT.hat), M = mat([0x5c6488, 0x8c9cb8, 0xc0d0dc, 0xf0fcfc]); S.ball([d.at[0] + 0.05, F + 2.9 + 1.2 * (1 - u * u), d.at[2] - 0.7], 0.82, M, { squash: 0.6 }); }
}
function yard(S, t) { if (t < AT.kick) return; const k = KICK(t); crate(S, k, k[3]); if (near(t, AT.crash, AT.crash + 0.5)) fx.puff(S, [k[0], 0.2, k[2]], t, AT.crash, { n: 10, far: 2.2, r: 0.5, c: [0x2c7458, 0x58a050, 0xa0c858] }); }

/** the frontier: dashes laid round the cut edge of the room */
const EDGE = [[-8.05, BF + 0.1], [-8.05, BC - 0.05], [4.05, BC - 0.05], [4.05, BF + 0.1], [-8.05, BF + 0.1]];
const EDGE2 = [[8.05, BF + 0.1], [8.05, BC - 0.05], [4.45, BC - 0.05], [4.45, BF + 0.1], [8.05, BF + 0.1]];
function border(S, t, EDGE, from, to, color, flashes) {
  const total = 2 * (abs(EDGE[1][1] - EDGE[0][1]) + abs(EDGE[2][0] - EDGE[1][0])), shown = total * span(t, from, to), lit = near(t, to, to + 0.4) || flashes.some((b) => near(t, b, b + 0.1)); let s = 0; if (shown <= 0) return;
  for (let e = 0; e < 4; e++) { const [ax, ay] = EDGE[e], [bx, by] = EDGE[e + 1], len = hypot(bx - ax, by - ay), dx = (bx - ax) / len, dy = (by - ay) / len; for (let q = 0; q < len; q += 0.9) { if (s + q > shown) return; const a = q, b = min(len, q + 0.55), w = 0.1, P = (u, v) => [ax + dx * u - dy * v, ay + dy * u + dx * v, -0.06]; S.quad(P(a, -w), P(b, -w), P(b, w), P(a, w), { ramp: [0], keep: true, clear: true, tex: () => ({ c: lit ? 0xfffaf0 : color }) }, [0, 0, -1]); } s += len; }
}
/** 2D, on top of it all */
function over(S, t) {
  const P = (x, y, z) => S.project([x, y, z]), k = S.f / (2 - S.p[2]) > 27 ? 3 : 2;
  if (t > AT.border + 0.5 && t < AT.face) { const [x, y] = P(-2.0, BC + 0.02, -0.1); if (y > 112 && !near(t, AT.week, AT.tear + 0.6)) fx.banner(S, x, y - 4, 'BEDROOM NATION', span(t, AT.country - 0.1, AT.country + 0.25)); }
  // her law comes up against the frontier
  AT.bonk.forEach((b, i) => { const u = span(t, b - 0.32, b), v = span(t, b, b + 0.42); if (t < b - 0.32 || v >= 1) return; const x = 1.1 + (i - 1) * 1.7, y = t < b ? lerp(LF + 5.0, 6.1, u) : 6.1 - 5.4 * v * v - 0.4 * sin(v * PI), [X, Y] = P(x + (i - 1) * v * 1.5, y, 0); fx.icon(S, fx.ICON.no, X, Y, 1, { out: true }); if (t >= b) { const [A, C] = P(x, 7.0, 0); fx.sparks(S, A, C, t, b, { n: 6, far: 16, life: 0.25, c: 0xfffaf0 }); } });
  if (near(t, W('a1', 3), 2.45)) { const m = MOM(t), [X, Y] = P(m.at[0] + 0.2, LF + 6.2, 1.6); fx.bubble(S, fx.ICON.no, X - 6, Y + 6, 2, span(t, W('a1', 3), W('a1', 3) + 0.16), { dx: -44, shake: round(2 * ring(t, W('a1', 3) + 0.1, 8, 5)) }); }
  { const [X, Y] = P(2.6, F + 9.2, 2.6); if (t < AT.country + 0.7) fx.sparks(S, X, Y, t, AT.country, { n: 12, far: 58, life: 0.6 }); } { const [X, Y] = P(FLAG[0], B, 2.3); fx.sparks(S, X, Y, t, 0, { n: 8, far: 40, life: 0.4 }); }
  if (near(t, AT.notice, 9.7)) { const q = YOU(t), [X, Y] = P(q.at[0], q.at[1] + (q.sit ? 4.6 : 5.6), q.at[2]); fx.icon(S, fx.ICON.oh, X - 30, Y + 14, 4, { out: true }); }
  { const [X, Y] = P(-2.75, F + 2.3, 3); fx.sparks(S, X, Y, t, AT.hit, { n: 9, far: 34, life: 0.35, c: 0xfffaf0 }); } { const [X, Y] = P(-3.2, F + 3.2, 1.4); fx.sparks(S, X, Y, t, AT.hat, { n: 6, far: 26, life: 0.3, c: 0xd0e4e0 }); }
  if (near(t, AT.bubble, 19.55)) { const [X, Y] = P(-3.2, F + 5.35, 1.2), pulse = near(t, AT.ham, AT.ham + 0.3), u = span(t, AT.bubble, AT.bubble + 0.18) * (t > 19.4 ? 1 - span(t, 19.4, 19.55) : 1); fx.bubble(S, fx.ICON.ham, X, Y + 4, pulse ? 4 : 3, u, { thought: true, dx: 30, cross: span(t, AT.out, AT.out + 0.2), dim: t > AT.out ? 0.55 : 0, shake: round(3 * ring(t, AT.out, 7, 6)) }); }
  AT.gum.forEach((a, i) => { const [X, Y] = P(...BOWL[i]); fx.sparks(S, X, Y - 4, t, a, { n: 5, far: 14, life: 0.25, seed: i }); }); if (near(t, AT.eat, AT.eat + 0.5)) { const [X, Y] = P(-3.2, F + 5.4, 1.2); fx.sparks(S, X, Y + 20, t, AT.eat + 0.1, { n: 7, far: 34, life: 0.4, c: 0xffb4d0 }); }
  if (near(t, AT.vote, AT.ballot - 0.35)) { const q = BRO(t), [X, Y] = P(q.at[0], q.at[1] + 4.6, q.at[2]); fx.bubble(S, fx.ICON.vote, X, Y, 3, span(t, AT.vote, AT.vote + 0.16), { dx: -14, shake: round(2 * sin(t * 24) * (near(t, W('e2', 4), W('e2', 4) + 0.3) ? 1 : 0)) }); }
  { const [X, Y] = P(...SLOT); fx.sparks(S, X, Y, t, AT.slip, { n: 7, far: 22, life: 0.35 }); AT.cast.forEach((a, i) => fx.sparks(S, X, Y, t, a, { n: 5, far: 16, life: 0.22, seed: i })); }
  AT.land.forEach((a, i) => { if (near(t, a + 0.02, a + 1.0)) { const q = PALS[i](t), [X, Y] = P(q.at[0], q.at[1] + 4.3, q.at[2]); fx.bubble(S, fx.ICON.bear, X, Y, 2, span(t, a + 0.02, a + 0.16) * (1 - span(t, a + 0.9, a + 1.0))); } });
  if (t >= AT.week && t < AT.tear + 0.7) fx.week(S, t, round(112 - 90 * (1 - ease(span(t, AT.week, AT.week + 0.22))) + 5 * max(0, ring(t, AT.week + 0.2, 4, 8))), AT.days.filter((d) => t >= d).length, t >= AT.tue, span(t, AT.tear, AT.tear + 0.7));
  if (near(t, AT.light + 0.35, AT.snatch)) [[BRO(t).at, 0], [PALS[1](t).at, 1]].forEach(([p, i]) => { const a = W('g2', 6) + i * 0.16, [X, Y] = P(p[0], p[1] + (i ? 4.2 : 4.3), p[2]); if (t > a) fx.bubble(S, fx.ICON.pad, X, Y, 2, span(t, a, a + 0.15)); });
  if (near(t, AT.ban, AT.ban + 0.4)) { const [X, Y] = P(2.8, F + 3.6, 0.8); fx.sparks(S, X, Y, t, AT.ban, { n: 14, far: 80, life: 0.4, c: 0xfc7858 }); }
  { const [X, Y] = P(SX + 1.2, SY, SZ); fx.sparks(S, X, Y, t, AT.plant2, { n: 8, far: 40, life: 0.4 }); }
  // the one thing
  const s = ease(span(t, AT.light, AT.light + 0.35)) * (1 - span(t, AT.snatch, AT.snatch + 0.1)); if (s > 0) { const [X, Y, , q] = P(1.32 + tugX(t), F + 1.62, 0.4); fx.spot(S, X, Y - 8, lerp(150, 66, ease(span(t, AT.light, 41.2))) * q / 40, 0.5 * s); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + t * 0.9, r0 = 30 + 3 * sin(t * 8), r1 = r0 + 9; for (let r = r0; r < r1; r++) fx.px(S, round(X + cos(a) * r), round(Y + sin(a) * r * 0.8), 2, 2, i % 2 ? 0xffdc58 : 0xfffaf0); } }
  fx.flash(S, 0xfc5058, 0.4 * (1 - span(t, AT.ban, AT.ban + 0.2)) * (t >= AT.ban ? 1 : 0));
}

const screenAt = (t) => (t < AT.off ? 'play' : t < AT.on ? 'off' : t < AT.ban ? 'play' : 'ban');
const FL = (t) => ({ lean: 0.05 * ring(t, 0, 4, 6) });
/** his flag: up in his hand, higher, and down */
const FL2 = (t) => { const up = t < AT.wind ? 0.75 + 0.12 * sin(t * 6) : t < AT.plant2 - 0.1 ? 0.75 + 1.3 * ease(span(t, AT.wind, AT.wind + 0.35)) : 2.05 * (1 - span(t, AT.plant2 - 0.1, AT.plant2) ** 2); return { at: [SX + 1.2, SY + up, SZ - 0.1], lean: t < AT.wind ? 0.03 * sin(t * 6) : 0.05 * ring(t, AT.plant2, 4, 6) }; };
export function frame(S, t) {
  const m = MOM(t), d = DOG(t), door = max(ease(span(t, AT.door1, AT.door1 + 0.35)) * (1 - ease(span(t, 31.4, 31.75))) * 0.8, (t > AT.door2 ? ease(span(t, AT.door2, AT.door2 + 0.18)) * 0.95 : t > AT.knock ? 0.04 * abs(ring(t, AT.knock, 6, 3)) : 0)), b = BRO(t), lit = t < AT.click ? 0.15 : 1;
  house(S, { cam: look(t), t, door, screen: screenAt(t), closet: lit, flag: FL(t), pillowsGone: t > AT.throw0, dogOut: t > AT.dogUp + 0.1,
    yard: (Q) => yard(Q, t),
    hall: (Q) => { if (t > 6.2 && t < 7 && b.at[2] > 8) drawBro(Q, t); if (near(t, 13.7, AT.dogLeap) && d.at[2] > 8) drawDog(Q, t, d); if (t > 45.6 && m.at[2] > 8) put(mom, Q, m, t, 6); },
    downstairs: (Q) => { if (d.at[1] < LF + 5) { if (t < AT.dogUp + 1.2) drawDog(Q, t, d); } if (m.at[1] < LF + 3.6 && t < 45.6) { const shake = near(t, W('a1', 3), 2.3) ? 0.12 * sin(t * 40) : 0, r = put(mom, Q, { ...m, arms: [[m.arms[0][0], m.arms[0][1] + shake, m.arms[0][2]], m.arms[1]] }, t, 6); if (t < 4.72) pad(Q, r.L(1.75, 4.4 + shake, 0.6), 1.15); } },
    closetCast: (Q) => { if (t >= 50 || b.at[0] >= 4.25) { drawBro(Q, t); fx.puff(Q, [SX + 1.2, SY, SZ - 0.2], t, AT.plant2, { seed: 1 }); } if (t > 50) { const f = FL2(t); flag(Q, f.at, { icon: 'bear', t, lean: f.lean }); } },
    cast: (Q) => { people(Q, t); border(Q, t, EDGE, AT.border, AT.country, 0xf05048, AT.bonk); border(Q, t, EDGE2, AT.border2, W('j', 7), 0x84d468, [AT.plant2]); }, after: (Q) => { over(Q, t); } });
  const c = CAPTIONS.find((q) => t >= q.a && t < q.b); if (c) fx.caption(S, c, t);
}
