// The upright Short, 270x480: year 117 framed again from nothing, not cut out of the wide film. Times are the Short's own.
import { retime } from './retime.js'; import { KEYS } from './keys.js';
import { cut, walk } from './sets.js';
const big = 'big', K = (n, side, o = {}) => ({ side, k: n, ...o });
const g = (n, x, y, dx, dy, per, k) => Array.from({ length: n }, (_, i) => ['grave', x + (i % per) * dx - Math.floor(i / per) * 8, y + Math.floor(i / per) * dy, { k }]);
/** candlelight in a tall room: the wall fills the top half */
const TABLE = { mood: 'room', wallY: 232, tall: 260, beam: 150, posts: [0, 131, 263], light: { amb: 0x34303c, sun: 0x7c90c8, i: .3 } };
const CLOSE = { mood: 'room', wallY: 196, tall: 220, beam: 120, posts: [18, 246], light: { amb: 0x2c2c40, sun: 0x7c90c8, i: .3 } };
export const SHORT = retime([
  cut('v01', 0, 6.35, { mood: 'day', top: 150, turn: 24, slant: .62, seed: 5, k: .62, hill: 1.2, birds: 3, river: { pts: [[150, 138], [270, 124], [480, 146]], w: [4, 26], bank: 5 }, border: [0, 5.25],
    zones: [{ kind: 'wheat', at: [12, 330, 60, 40], dir: 'a', crop: 'wheat', h: 5, step: 4 }, { kind: 'wheat', at: [176, 322, 56, 36], dir: 'a', crop: 'wheat', h: 5, step: 4 }],
    things: [['store', 36, 206, { k: .8 }], ['ohome', 6, 176], ['ohome', 74, 180], ['ohome', 2, 252], ['ohome', 76, 262], ['ohome', 34, 290], ['chome', 176, 178, { w: 62, d: 34, h: 32, rh: 22 }], ['barn', 222, 204, { w: 44, full: 1 }], ['chome', 166, 236, { w: 34, wall: 'stone' }], ['chome', 214, 254, { w: 50 }], ['barn', 170, 288], ['shed', 226, 300]],
    trees: [[112, 172, { h: 24 }], [10, 232, { h: 30 }], [156, 212, { h: 26 }], [258, 236, { h: 34 }], [20, 440, { h: 60 }], [240, 430, { h: 56 }], [104, 330, { h: 34 }]] },
    { ui: [[.3, 6.5, 'label', 'SOCIALIST', 72, 62, 'O', big], [1.9, 6.5, 'label', 'CAPITALIST', 192, 92, 'C', big], [5.25, 6.5, 'big', 'BORDER GONE', 214, 'P', 3]] }),
  cut('v02', 6.35, 13, { mood: 'drought', top: 176, size: 92, seed: 13, dry: 1, dust: 44, sunx: 200, suny: 96, hill: 1.4, zones: [{ kind: 'wheat', at: [10, 356, 290, 110], dir: 'a', crop: 'wheat', dry: 1, h: 13 }], things: [['ohome', 8, 206, { k: 1.1 }], ['chome', 196, 200, { w: 50, k: 1.1 }]], trees: [[140, 214, { h: 90, dead: 1 }]] },
    { people: [K(2, 'O', { x: 80, y: 336, size: 112, face: 40, pose: { nod: .35 } }), K(3, 'C', { x: 178, y: 338, size: 112, face: 140, do: 'cover', amt: .8 })], ui: [[.2, 7, 'label', 'YEAR 117', 135, 56, 'N', big]] }),
  cut('v03', 13, 17.7, { mood: 'bleak', top: 190, size: 270, seed: 14, dry: 1, dust: 36, hill: 1.4, things: [['grave', 176, 318, { k: 4 }]], trees: [[214, 236, { h: 130, dead: 1 }]] },
    { people: [{ who: 'asta', x: 92, y: 424, face: 35, acts: [[2.6, { pose: { nod: .4 } }]] }], ui: [[.2, 5, 'label', 'ASTA', 135, 56, 'O', big]] }),
  cut('v04', 17.7, 23.15, { mood: 'bleak', top: 176, size: 270, seed: 15, dry: 1, dust: 36, hill: 1.4, things: g(16, 26, 208, 34, 34, 4, 1.5), trees: [[20, 200, { h: 70, dead: 1 }]] },
    { people: [{ who: 'cora', x: 196, y: 424, face: 145, acts: [[3.4, { pose: { nod: .35 } }]] }], ui: [[.2, 6, 'label', 'CORA', 135, 56, 'C', big]] }),
  cut('v05', 23.15, 26.2, { ...TABLE, size: 250, flames: [[206, 262, 7, 16]], lamps: [[206, 290, 260, 0xffb870, 1.4, 26, .2]], things: [['table', 138, 308, { k: 2.8 }]] },
    { people: [{ who: 'cora', x: 74, y: 430, face: 40 }], ui: [[0, 9, 'menu', "CORA'S CHOICES", ['Stay', 'Ask for new rules', 'Hold back food', 'Leave'], 33, 48, 204, [[.1, 0], [.5, 1], [.9, 2], [1.3, 3]]]] }),
  cut('v06', 26.2, 33.05, { ...CLOSE, flames: [[222, 298, 8, 18]], lamps: [[222, 320, 280, 0xffb870, 1.5, 26, .2]], things: [['table', 160, 322, { k: 3.4 }]] },
    { people: [{ who: 'asta', x: 112, y: 520, size: 400, face: 35, acts: [[.3, { talk: 1 }], [2.2, { talk: 0, pose: { nod: .2 } }], [2.7, { talk: 1, pose: {} }], [6.2, { talk: 0 }]] }] }),
  cut('v07', 33.05, 35.4, { ...CLOSE, flames: [[46, 298, 8, 18]], lamps: [[46, 320, 280, 0xffb870, 1.5, 26, .2]], things: [['table', -60, 322, { k: 3.4 }]], tag: 'right' },
    { people: [{ who: 'cora', x: 158, y: 520, size: 400, face: 145, acts: [[.7, { talk: 1 }], [1.6, { talk: 0 }]] }] }),
  cut('v08', 35.4, 47.3, { mood: 'room', wallY: 236, tall: 260, beam: 170, posts: [0, 263], windows: [[176]], light: { amb: 0x2c3450, sun: 0x90a8e0, i: .45 }, lamps: [[196, 150, 220, 0x88a4e8, 1.1, 40], [190, 330, 190, 0x9cb4f0, .8, 60], [10, 340, 140, 0xffa860, .7, 20, .25]] },
    { people: [{ who: 'cora', x: 110, y: 470, size: 330, face: 30, acts: [[3.4, { pose: { nod: -.1 } }], [6.8, { pose: { nod: .3 } }], [8.8, { pose: { nod: 0 } }]] }] }),
  cut('v09', 47.3, 50.15, { mood: 'drought', top: 176, size: 104, seed: 13, dry: 1, dust: 60, sunx: 90, suny: 90, hill: 1.4, zones: [{ kind: 'wheat', at: [0, 352, 160, 110], dir: 'a', crop: 'wheat', dry: 1, h: 13 }, { kind: 'wheat', at: [200, 348, 160, 110], dir: 'a', crop: 'wheat', dry: 1, h: 13 }], trees: [[172, 214, { h: 80, dead: 1 }]] },
    { world: [340, 480], cam: [[0, 0, 0], [2.85, 40, 0]], people: [K(2, 'O', { x: 100, y: 338, face: 40, pose: { nod: .4, bow: .1 } }), K(3, 'C', { x: 226, y: 336, face: 150, do: 'cover', amt: .8 })] }),
  cut('v10', 50.15, 56.6, { mood: 'room', wall: 'board', wallY: 214, tall: 240, beam: 150, size: 84, light: { amb: 0x34344a, i: .5, sun: 0x90a8d8 }, posts: [0, 88, 176, 263], things: [['sacks', 112, 316, { n: 5, k: 1.3 }]], lamps: [[135, 300, 220, 0xffc888, 1, 20, .12]] },
    { people: [{ who: 'asta', x: 74, y: 330, face: 20, acts: [[4, { pose: { nod: .3 } }]] }, { who: 'cora', x: 200, y: 332, face: 160, acts: [[4.4, { pose: { nod: .3 } }]] }], ui: [[.4, 9, 'big', '731 PEOPLE', 56, 'P', 3], [2.7, 9, 'big', 'FOUR DAYS', 96, 'N', 3], [2.7, 9, 'big', 'OF FOOD', 124, 'N', 3]] }),
  cut('v11', 56.6, 62.3, { ...TABLE, size: 190, windows: [[186]], flames: [[135, 272, 7, 16]], lamps: [[135, 300, 260, 0xffb870, 1.35, 26, .2]], things: [['table', 74, 300, { k: 2 }], ['bowl', 96, 306, { k: 2 }], ['bowl', 152, 306, { k: 2 }]] },
    { people: [{ who: 'asta', x: 46, y: 424, face: 22 }, { who: 'cora', x: 226, y: 424, face: 158, acts: [[1.6, { face: 80 }]] }], ui: [[1.9, 9, 'big', 'WOULD YOU', 56, 'P', 3], [1.9, 9, 'big', 'HAVE STAYED?', 84, 'P', 3], [3.4, 9, 'label', 'THE FULL 200 YEARS IS ON THE CHANNEL', 135, 124, 'N'], [3.4, 9, 'label', 'ONE RUN OF A TOY MODEL, NOT PROOF', 135, 142, 'N']] }),
], KEYS.short);
