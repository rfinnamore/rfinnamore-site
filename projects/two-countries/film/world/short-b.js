// The second Short, upright: the scoreboard. Times are its own; shot changes sit just before each line of short-b.txt.
import { cut, walk } from './sets.js';
const K = (n, side, o = {}) => ({ side, k: n, ...o });
/** the valley from above, a town on each bank */
const VALLEY = { mood: 'day', top: 150, turn: 24, slant: .62, seed: 5, k: .62, hill: 1.2, birds: 3, river: { pts: [[150, 138], [270, 124], [480, 146]], w: [4, 26], bank: 5 },
  zones: [{ kind: 'wheat', at: [12, 330, 60, 40], dir: 'a', crop: 'wheat', h: 5, step: 4 }, { kind: 'wheat', at: [176, 322, 56, 36], dir: 'a', crop: 'wheat', h: 5, step: 4 }],
  things: [['store', 36, 206, { k: .8 }], ['ohome', 6, 176], ['ohome', 74, 180], ['ohome', 2, 252], ['ohome', 76, 262], ['ohome', 34, 290], ['chome', 176, 178, { w: 62, d: 34, h: 32, rh: 22 }], ['barn', 222, 204, { w: 44, full: 1 }], ['chome', 166, 236, { w: 34, wall: 'stone' }], ['chome', 214, 254, { w: 50 }], ['barn', 170, 288], ['shed', 226, 300]],
  trees: [[112, 172, { h: 24 }], [10, 232, { h: 30 }], [156, 212, { h: 26 }], [258, 236, { h: 34 }], [20, 440, { h: 60 }], [240, 430, { h: 56 }], [104, 330, { h: 34 }]] };
const TOY = ['label', 'ONE RUN OF A TOY MODEL, NOT PROOF', 135, 6, 'N'];
const FIELD = { top: 176, seed: 13, hill: 1.4 };
export const SHORTB = [
  cut('vb1', 0, 9.6, VALLEY, { border: [0, 99], ui: [TOY, [0, 3, 'big', 'SAME LAND', 40, 'P', 3], [1.4, 3, 'big', 'SAME ODDS', 70, 'N', 3],
    [0, 9.6, 'label', 'SOCIALIST', 70, 112, 'O'], [0, 9.6, 'label', 'CAPITALIST', 200, 112, 'C'], [3, 9.6, 'big', 'STARVED IN', 36, 'P', 3], [3, 9.6, 'big', '27 YEARS', 64, 'N', 3], [3, 9.6, 'score', [2.6, 1], [4.4, 35]]] }),
  cut('vb2', 9.6, 11.7, { mood: 'day', top: 176, size: 90, seed: 5, birds: 3, hill: 1.2, sway: 1, zones: [{ kind: 'path', px: [[0, 340], [270, 320], [270, 366], [0, 392]] }, { kind: 'wheat', at: [10, 400, 250, 70], dir: 'a', crop: 'wheat' }], things: [['store', 74, 250, { k: 1.5 }], ['ohome', 186, 232, { k: 1.2 }]], trees: [[18, 230, { h: 80 }]] },
    { people: walk('O', 4, 40, 350, 160, 340, 2.1, 46), ui: [[0, 3, 'big', 'SHARED', 60, 'O', 3]] }),
  cut('vb3', 11.7, 14.55, { mood: 'day', top: 176, size: 90, seed: 8, birds: 3, hill: 1.2, sway: 1, zones: [{ kind: 'path', px: [[0, 340], [270, 352], [270, 396], [0, 380]] }, { kind: 'wheat', at: [10, 410, 250, 60], dir: 'a', crop: 'wheat' }], things: [['chome', 8, 230, { w: 62, d: 34, h: 32, rh: 22, k: 1.2 }], ['barn', 150, 244, { w: 44, full: 1, k: 1.6 }], ['fence', 4, 300, { n: 14 }]], trees: [[246, 220, { h: 80 }]] },
    { people: walk('C', 3, 230, 356, 120, 366, 2.9, 60), ui: [[0, 3, 'big', 'YOURS TO', 56, 'C', 3], [0, 3, 'big', 'KEEP', 84, 'C', 3]] }),
  cut('vb4', 14.55, 18.2, VALLEY, { ui: [['dim', .55], [0, 4, 'big', 'SO SHARING', 120, 'P', 3], [0, 4, 'big', 'WINS?', 150, 'O', 3], [1.95, 4, 'big', 'NOT SO', 222, 'N', 3], [1.95, 4, 'big', 'FAST', 250, 'N', 3]] }),
  cut('vb5', 18.2, 24.55, { mood: 'day', top: 170, size: 100, seed: 18, birds: 3, hill: 1.2, zones: [{ kind: 'soil', px: [[0, 250], [270, 236], [270, 480], [0, 480]] }], things: [['barn', 186, 208, { w: 50, d: 30, full: 1, k: 1.2 }], ['chome', 8, 204, { w: 50, k: 1.2 }], ['drill', 92, 300, { k: 2.4 }]], trees: [[128, 206, { h: 60 }]] },
    { people: [K(1, 'C', { x: 56, y: 334, face: 30, do: 'work' }), K(5, 'C', { x: 228, y: 336, face: 150, do: 'point', aim: [-1, -.1] })], ui: [[0, 7, 'label', 'CALDER', 135, 30, 'C', 'big'], [.3, 3.4, 'big', 'SEED DRILL', 64, 'N', 3], [1.5, 3.4, 'big', '41 YEARS', 96, 'P', 3], [1.5, 3.4, 'big', 'EARLIER', 124, 'P', 3], [3.5, 7, 'big', 'AND THEY', 64, 'P', 3], [3.5, 7, 'big', 'ATE BETTER', 92, 'N', 3]] }),
  cut('vb6', 24.55, 29.55, { ...FIELD, mood: 'drought', size: 100, dry: 1, dust: 44, sunx: 200, suny: 96, zones: [{ kind: 'wheat', at: [10, 356, 290, 110], dir: 'a', crop: 'wheat', dry: 1, h: 13 }], things: [['ohome', 8, 206, { k: 1.1 }], ['store', 160, 214, { k: 1 }]], trees: [[140, 214, { h: 90, dead: 1 }]] },
    { people: [K(2, 'O', { x: 70, y: 338, face: 40, pose: { nod: .35 } }), K(5, 'O', { x: 140, y: 344, face: 90, pose: { nod: .3 } }), K(9, 'O', { x: 206, y: 336, face: 150, do: 'cover', amt: .7 })], ui: [[0, 6, 'label', 'OSTREL, YEAR 28', 135, 30, 'O', 'big'], [2.2, 6, 'big', '1 IN 3', 66, 'P', 3], [2.2, 6, 'big', 'GOES HUNGRY', 96, 'N', 3]] }),
  cut('vb7', 29.55, 35.4, VALLEY, { border: [0, 4.5], ui: [[0, 2.9, 'label', 'YEAR 100', 135, 30, 'N', 'big'], [.3, 2.9, 'big', 'THEY MEET', 66, 'P', 3], [2.95, 7, 'label', 'YEAR 110', 135, 30, 'N', 'big'], [4.5, 7, 'big', 'BORDER', 62, 'P', 3], [4.5, 7, 'big', 'DELETED', 90, 'N', 3]] }),
  cut('vb8', 35.4, 38.75, { ...FIELD, mood: 'drought', size: 100, dry: 1, dust: 70, sunx: 135, suny: 110, zones: [{ kind: 'wheat', at: [0, 356, 300, 110], dir: 'a', crop: 'wheat', dry: 1, h: 13 }], things: [['ohome', 4, 232, { k: 1.1 }], ['chome', 190, 228, { w: 50, k: 1.1 }]], trees: [[132, 230, { h: 110, dead: 1 }]] },
    { people: [K(2, 'O', { x: 76, y: 338, face: 40, pose: { nod: .3 } }), K(3, 'C', { x: 192, y: 338, face: 140, do: 'cover', amt: .8 })], ui: [[0, 4, 'big', 'THE WORST', 44, 'P', 3], [0, 4, 'big', 'DROUGHT', 72, 'N', 3]] }),
  cut('vb9', 38.75, 44.6, VALLEY, { ui: [['wash', 0, 0, 135, 480, 0x00808c, .34], ['wash', 135, 0, 135, 480, 0xd83810, .42], ['face', { cx: 135, cy: 200, W: 270, H: 480 }], TOY,
    [0, 1.6, 'big', 'WHO', 40, 'P', 3], [0, 1.6, 'big', 'STARVES?', 68, 'N', 3], [1.6, 7, 'big', 'WATCH THE', 40, 'P', 3], [1.6, 7, 'big', 'FULL VIDEO', 68, 'N', 3], [1.6, 7, 'tap', 34, 396]] }),
];
