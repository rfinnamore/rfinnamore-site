// The third Short, upright: the rumour. Times are its own; shot changes sit just before each line of short-c.txt.
import { cut } from './sets.js';
/** the empty valley: a river down the middle */
const RIVER = { mood: 'dawn', top: 150, turn: 24, slant: .62, seed: 11, k: .62, hill: 1.2, birds: 3, river: { pts: [[150, 138], [270, 124], [480, 146]], w: [4, 30], bank: 6 },
  zones: [{ kind: 'fallow', px: [[0, 160], [270, 150], [270, 480], [0, 480]] }], things: [], trees: [[18, 184, { h: 34 }], [246, 196, { h: 40 }], [16, 420, { h: 66 }], [250, 404, { h: 60 }]] };
const CLOSE = { mood: 'room', wallY: 196, tall: 220, beam: 120, posts: [18, 246], light: { amb: 0x2c2c40, sun: 0x7c90c8, i: .3 } };
export const SHORTC = [
  cut('vc1', 0, 3.95, RIVER, { people: [{ who: 'delia', x: 74, y: 470, size: 230, face: 35, acts: [[2.5, { pose: { nod: -.15 } }]] }],
    ui: [['label', 'ONE RUN OF A TOY MODEL, NOT PROOF', 135, 6, 'N'], [0, 4, 'big', 'SHE SAW', 40, 'P', 3], [.5, 4, 'shout', '9', 135, 74, 5, 0xffd860], [.5, 4, 'big', 'SPEARS', 122, 'N', 3]] }),
  cut('vc2', 3.95, 10.5, { mood: 'night', top: 176, size: 150, seed: 11, hill: 1.2, river: { pts: [[176, 190], [300, 214], [480, 196]], w: [6, 30], bank: 6 }, zones: [{ kind: 'fallow', px: [[0, 190], [270, 190], [270, 480], [0, 480]] }], trees: [[24, 214, { h: 60 }]], flames: [[135, 346, 18, 26]], lamps: [[135, 330, 230, 0xffa050, 1.7, 20, .25]] },
    { people: [{ who: 'aud', x: 62, y: 340, face: 20, acts: [[1.2, { do: 'point', aim: [1, -.1] }], [3, { do: null }]] }, { who: 'delia', x: 210, y: 340, face: 160 }],
      ui: [[0, 7, 'label', 'YEAR 100', 135, 30, 'N', 'big'], [.3, 4.3, 'big', 'THE FIRST', 66, 'P', 3], [.3, 4.3, 'big', 'STRANGER', 94, 'N', 3], [4.4, 7, 'big', 'SHE TELLS', 66, 'P', 3], [4.4, 7, 'big', 'SOMEONE', 94, 'N', 3]] }),
  cut('vc3', 10.5, 13.2, { mood: 'room', wallY: 236, tall: 260, beam: 170, size: 110, posts: [0, 131, 263], light: { amb: 0x34303c, sun: 0x7c90c8, i: .35 }, lamps: [[135, 260, 260, 0xffb870, 1.3, 30, .15]] },
    { people: [{ who: 'delia', x: 46, y: 330, face: 30, acts: [[0, { talk: 1 }], [.8, { talk: 0 }]] }, { side: 'C', k: 3, x: 135, y: 334, face: 40, acts: [[.8, { talk: 1 }], [1.6, { talk: 0 }]] }, { who: 'giles', x: 224, y: 330, face: 150, acts: [[1.6, { talk: 1 }]] }],
      ui: [[0, 3, 'big', '9 SPEARS', 40, 'P', 3], [.8, 3, 'big', 'A FEW...', 80, 'N', 3], [1.7, 3, 'big', 'HARDLY ANY', 120, 'C', 3]] }),
  cut('vc4', 13.2, 20.1, { ...CLOSE, flames: [[46, 298, 8, 18]], lamps: [[46, 320, 280, 0xffb870, 1.5, 26, .2]], things: [['table', -60, 322, { k: 3.4 }]] },
    { people: [{ who: 'marcus', x: 150, y: 520, size: 390, face: 140, acts: [[4.5, { pose: { nod: -.12 } }]] }],
      ui: [[0, 7, 'label', 'THEIR LEADER HEARS', 135, 30, 'C', 'big'], [1.9, 4.4, 'big', 'FAT AND', 66, 'P', 3], [1.9, 4.4, 'big', 'CONTENT', 94, 'P', 3], [4.5, 7, 'big', 'HARDLY', 66, 'N', 3], [4.5, 7, 'big', 'A SPEAR', 94, 'N', 3]] }),
  cut('vc5', 20.1, 25.75, { ...RIVER, mood: 'day' }, { ui: [['wash', 0, 0, 108, 480, 0x00808c, .3], ['wash', 108, 0, 162, 480, 0xd83810, .42], ['crack', 108],
    [0, 6, 'label', 'HE ASKS FOR', 135, 30, 'N', 'big'], [1.3, 6, 'shout', '60%', 135, 70, 5, 0xffd860], [1.3, 6, 'big', 'OF THE VALLEY', 122, 'P', 3], [.2, 6, 'label', 'THEIRS 40', 66, 196, 'O', 'big'], [.2, 6, 'label', 'HIS 60', 194, 196, 'C', 'big'], [3.7, 6, 'big', 'AND THEY', 250, 'P', 3], [3.7, 6, 'big', 'SAY...', 278, 'N', 3]] }),
  cut('vc6', 25.75, 30.6, RIVER, { ui: [['wash', 0, 0, 135, 480, 0x00808c, .34], ['wash', 135, 0, 135, 480, 0xd83810, .42], ['face', { cx: 135, cy: 200, W: 270, H: 480 }], ['label', 'ONE RUN OF A TOY MODEL, NOT PROOF', 135, 6, 'N'],
    [0, 6, 'big', 'DOES IT END', 40, 'P', 3], [0, 6, 'big', 'IN WAR?', 68, 'N', 3], [.8, 6, 'label', 'WATCH THE FULL VIDEO', 135, 110, 'N'], [.8, 6, 'tap', 34, 396]] }),
];
