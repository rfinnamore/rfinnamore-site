// The film's scene kit: colours, ground, buildings, trees, people. Everything is drawn from code, seeded, no image files.
import { rampFrom, patternOf, createSlantView, paintSurfaces, PixelBuf, Z, crownMass, treeTrunk, bakeOcclusion, valueNoise } from './engine/pixelcore.js';
import { createBody } from './engine/body.js';
import { onTwo } from './engine/body/onTwo.js';

const R = (a, n = 7) => rampFrom(a, n);
export const RAMP = {
  grass: R([0x1c3a30, 0x35603c, 0x5a8446, 0x8ca658]), dry: R([0x4a3626, 0x8a6a3e, 0xb8955a, 0xdcc088]),
  soil: R([0x20150f, 0x47301f, 0x74502f, 0xa67c4c]), path: R([0x4a3a2a, 0x86694a, 0xb8986c, 0xdcc398]),
  wheat: R([0x5a3c14, 0xa87420, 0xdca83a, 0xf6dc80]), water: R([0x10304a, 0x1f5a78, 0x3f8ea0, 0x9ad4cc]),
  floor: R([0x2a2024, 0x54423a, 0x84705c, 0xb4a084]), timber: R([0x2a1a14, 0x5a3a26, 0x8a6240, 0xb98f62]), dark: R([0x0c0a10, 0x1a151c, 0x2c2430]),
  plaster: R([0x6a5c50, 0xa8967e, 0xd8c8a8, 0xf4ead0]), stone: R([0x33343c, 0x5e6068, 0x8c8c8c, 0xc0bcb0]),
  teal: R([0x0e2a34, 0x1c5058, 0x35807e, 0x72b8a6]), rust: R([0x3a1414, 0x7c2e1e, 0xb8532c, 0xe89054]),
  thatch: R([0x3a2a1a, 0x785a32, 0xae8a4c, 0xdcbe7e]), cloth: R([0x6a5a48, 0xa8947a, 0xdcccae, 0xf6ecd4]),
  bark: R([0x1c1416, 0x3c2a24, 0x64483a, 0x8c6a52]), leaf: R([0x12302c, 0x265038, 0x4a7a40, 0x86a850]), deadleaf: R([0x3a2418, 0x7a4a24, 0xaa7434, 0xd0a458]),
};
const M = {
  teal: { ramp: RAMP.teal, body: 3, pattern: patternOf('scales', { cell: 5 }) }, rust: { ramp: RAMP.rust, body: 3, pattern: patternOf('tiles', { cell: 4 }) },
  thatch: { ramp: RAMP.thatch, body: 3, pattern: patternOf('streaks', { cell: [9, 2], along: 'v' }) },
  board: { ramp: RAMP.timber, body: 3, pattern: patternOf('boards', { cell: [26, 4], along: 'v' }) }, beam: { ramp: RAMP.timber, body: 2 }, pale: { ramp: RAMP.timber, body: 5 },
  plaster: { ramp: RAMP.plaster, body: 4, pattern: patternOf('streaks', { cell: [22, 5], along: 'u', amount: .16, relief: 0 }) }, stone: { ramp: RAMP.stone, body: 3, pattern: patternOf('courses', { cell: 5 }) },
  dark: { ramp: RAMP.dark, body: 1 }, nightpane: { ramp: [0x141c34, 0x243458, 0x34507c], body: 1, emis: 30 }, glow: { ramp: [0xd07830, 0xffb850, 0xffe090], body: 1, emis: 110 }, cloth: { ramp: RAMP.cloth, body: 4 }, sack: { ramp: RAMP.path, body: 4 }, grain: { ramp: RAMP.wheat, body: 4, pattern: patternOf('clumps', { cell: 3 }) },
  tealflat: { ramp: RAMP.teal, body: 4 }, rustflat: { ramp: RAMP.rust, body: 4 }, soil: { ramp: RAMP.soil, body: 3 },
};
export { M };

const oct = (cx, cy, rx, ry) => Array.from({ length: 8 }, (_, i) => [cx + rx * Math.cos((i + .5) * .7854), cy + ry * Math.sin((i + .5) * .7854)]);
const sack = (x, y, h0) => [{ kind: 'prism', plan: oct(x + 5, y + 4, 4.4, 3.8), top: oct(x + 5, y + 4, 5.2, 4.4), h: [h0, h0 + 5], material: 'sack' }, { kind: 'prism', plan: oct(x + 5, y + 4, 5.2, 4.4), top: oct(x + 5, y + 4, 1.6, 1.4), h: [h0 + 5, h0 + 10], material: 'sack' }, { kind: 'prism', plan: oct(x + 5, y + 4, 1.2, 1.1), top: oct(x + 5, y + 4, 2.2, 1.8), h: [h0 + 10, h0 + 12], material: 'pale' }];
const door = (face, u, w = 9, h = 15, lit) => [{ kind: 'patch', face, at: [u - 1, 0, u + w + 1, h + 1], material: 'beam' }, { kind: 'opening', face, at: [u, 0, u + w, h], deep: 2, material: 'beam', back: lit ? 'glow' : 'dark' }];
const win = (face, u, up, w = 6, h = 6, lit) => [{ kind: 'patch', face, at: [u - 1, up - 1, u + w + 1, up + h + 1], material: 'beam' }, { kind: 'opening', face, at: [u, up, u + w, up + h], deep: 1, material: 'beam', back: lit ? 'glow' : 'dark' }];
const gable = (w, d, h, rh, mat, over = 4, end = 'plaster') => ({ kind: 'prism', along: 'a', from: -over, to: w + over, profile: [[-over, h - 2], [d / 2, h + rh], [d + over, h - 2]], material: mat, faces: { end } });

/** Buildings as rows of plan data. w along the picture, d into it */
export const BUILD = {
  // OSTREL: every home the same size and make: timber walls, teal scale roof
  ohome: ({ lit } = {}) => [{ kind: 'box', at: [0, 0, 52, 30], h: 19, material: 'board' }, ...door('b+', 22, 9, 14, lit), ...win('b+', 7, 6, 7, 6, lit), ...win('b+', 39, 6, 7, 6, lit), ...win('a+', 12, 6, 6, 6, lit), gable(52, 30, 19, 17, 'teal', 4, 'board')],
  // the common storehouse: one great round granary
  store: ({ open } = {}) => { const n = 12, r = 40, ring = (q) => Array.from({ length: n }, (_, i) => [40 + q * Math.cos((i + .5) / n * 6.2832), 40 + q * Math.sin((i + .5) / n * 6.2832)]);
    return [{ kind: 'prism', plan: ring(r + 4), h: 4, material: 'stone' }, { kind: 'prism', plan: ring(r), h: [4, 42], material: 'board' }, { kind: 'prism', plan: ring(r + 1), h: [36, 40], material: 'tealflat' }, { kind: 'prism', plan: ring(r + 8), top: ring(6), h: [41, 72], material: 'teal' }, { kind: 'prism', plan: ring(7), top: ring(1), h: [72, 80], material: 'thatch' }]; },
  // CALDER: no two homes alike: plaster or stone, rust tile roof, a chimney, a barn of its own
  chome: ({ w = 40, d = 28, h = 18, rh = 18, wall = 'plaster', lit } = {}) => [{ kind: 'box', at: [0, 0, w, d], h, material: wall }, ...door('b+', w * .55, 8, 13, lit), ...win('b+', 6, 6, 6, 6, lit), ...(h > 28 ? [...win('b+', 6, 21, 6, 6, lit), ...win('b+', w - 14, 21, 6, 6, lit)] : []), ...win('a+', d / 2 - 3, 6, 6, 6, lit), { kind: 'patch', face: 'b+', at: [0, 0, w, 3], material: 'stone' }, gable(w, d, h, rh, 'rust', 3, wall), { kind: 'box', at: [w - 12, d / 2 - 9, w - 5, d / 2 - 3], h: [h + 6, h + rh + 7], material: 'stone' }],
  barn: ({ w = 34, d = 26, full, lit } = {}) => [{ kind: 'box', at: [0, 0, w, d], h: 17, material: 'board' }, { kind: 'patch', face: 'b+', at: [w / 2 - 9, 0, w / 2 + 9, 15], material: 'pale' }, { kind: 'opening', face: 'b+', at: [w / 2 - 8, 0, w / 2 + 8, 14], deep: 3, material: 'beam', back: lit ? 'glow' : full ? 'grain' : 'dark' }, { kind: 'prism', along: 'a', from: -3, to: w + 3, profile: [[-3, 16], [d * .2, 27], [d / 2, 33], [d * .8, 27], [d + 3, 16]], material: 'rust', faces: { end: 'board' } }],
  shed: () => [{ kind: 'box', at: [0, 0, 24, 20], h: 12, material: 'stone' }, ...door('b+', 8, 7, 10), gable(24, 20, 12, 9, 'thatch', 3, 'stone')],
  fence: ({ n = 5, step = 12, dir = 'a' } = {}) => { const r = []; for (let i = 0; i <= n; i++) r.push({ kind: 'post', at: dir === 'a' ? [i * step, 0] : [0, i * step], h: 8, w: 2, material: 'beam' }); for (const h of [3, 6]) r.push({ kind: 'bar', from: [0, 0, h], to: dir === 'a' ? [n * step, 0, h] : [0, n * step, h], w: 1, material: 'pale' }); return r; },
  sacks: ({ n = 6 } = {}) => { const r = [], low = Math.ceil(n * .6); for (let i = 0; i < n; i++) r.push(...(i < low ? sack(i * 11, (i % 2) * 2, 0) : sack((i - low) * 11 + 5.5, 1, 8))); return r; },
  crate: ({ m = 'grain' } = {}) => [{ kind: 'box', at: [0, 0, 16, 12], h: 9, material: 'board', faces: { top: m } }],
  cart: ({ full = true } = {}) => [{ kind: 'box', at: [0, 0, 30, 16], h: [6, 13], material: 'board', faces: { top: full ? 'grain' : 'dark' } }, ...(full ? [{ kind: 'prism', along: 'a', from: 2, to: 28, profile: [[2, 13], [8, 19], [14, 13]], material: 'grain' }] : []), { kind: 'bar', from: [30, 8, 8], to: [46, 8, 4], w: 2, material: 'beam' }, ...[7, 23].map((x) => ({ kind: 'wall', line: [x - 6, 17, x + 6, 17], outline: Array.from({ length: 12 }, (_, i) => [6 + 6 * Math.cos(i * .5236), 6 + 6 * Math.sin(i * .5236)]), thick: 1, material: 'pale' })), ...[7, 23].map((x) => ({ kind: 'wall', line: [x - 2, 18, x + 2, 18], outline: [[0, 4], [4, 4], [4, 8], [0, 8]], thick: 1, material: 'beam' }))],
  well: () => [{ kind: 'box', at: [0, 0, 16, 16], h: 8, material: 'stone', faces: { top: 'dark' } }, { kind: 'post', at: [1, 8], h: 24, w: 2, material: 'beam' }, { kind: 'post', at: [15, 8], h: 24, w: 2, material: 'beam' }, { kind: 'prism', along: 'a', from: -3, to: 19, profile: [[-2, 22], [8, 30], [18, 22]], material: 'thatch' }],
  flag: ({ c = 'teal' } = {}) => [{ kind: 'post', at: [0, 0], h: 44, w: 2, material: 'beam' }, { kind: 'wall', line: [1, 0, 20, 0], outline: [[0, 30], [19, 32], [15, 36], [19, 42], [0, 43]], thick: 0, material: c + 'flat' }],
  wallrun: ({ n = 120, gap } = {}) => [{ kind: 'box', at: [0, 0, n, 8], h: 20, material: 'stone' }, ...Array.from({ length: Math.floor(n / 12) }, (_, i) => ({ kind: 'box', at: [i * 12, 0, i * 12 + 7, 8], h: [20, 25], material: 'stone' }))],
  scaffold: () => [0, 18, 36].flatMap((x) => [{ kind: 'post', at: [x, 10], h: 30, w: 2, material: 'beam' }]).concat([{ kind: 'bar', from: [0, 10, 15], to: [36, 10, 15], w: 2, material: 'pale' }, { kind: 'bar', from: [0, 10, 28], to: [36, 10, 28], w: 2, material: 'pale' }]),
  grave: ({ h = 9 } = {}) => [{ kind: 'box', at: [-4, 2, 5, 16], h: 2, material: 'soil' }, { kind: 'box', at: [0, 0, 2, 2], h, material: 'pale' } , { kind: 'box', at: [-2, 0, 4, 2], h: [h - 5, h], material: 'pale' }],
  stone: ({ s = 8 } = {}) => [{ kind: 'prism', plan: [[0, 0], [s, -2], [s * 1.5, s * .5], [s, s], [0, s * .8]], top: [[2, 1], [s - 1, 0], [s * 1.2, s * .5], [s - 1, s - 2], [2, s * .6]], h: s * .7, material: 'stone' }],
  // inside
  table: ({ w = 62, d = 26 } = {}) => [{ kind: 'box', at: [2, 2, 5, 5], h: 12, material: 'beam' }, { kind: 'box', at: [w - 5, 2, w - 2, 5], h: 12, material: 'beam' }, { kind: 'box', at: [2, d - 5, 5, d - 2], h: 12, material: 'beam' }, { kind: 'box', at: [w - 5, d - 5, w - 2, d - 2], h: 12, material: 'beam' }, { kind: 'box', at: [0, 0, w, d], h: [12, 15], material: 'board', edge: 1 }],
  bowl: ({ full } = {}) => [{ kind: 'box', at: [0, 0, 6, 5], h: [15, 18], material: 'stone', faces: { top: full ? 'grain' : 'dark' } }],
  stool: () => [{ kind: 'box', at: [0, 0, 9, 8], h: 8, material: 'beam', faces: { top: 'pale' } }],
  hearth: ({ lit = true } = {}) => [{ kind: 'box', at: [0, 0, 34, 12], h: 34, material: 'stone' }, { kind: 'opening', face: 'b+', at: [8, 2, 26, 18], deep: 5, material: 'dark', back: lit ? 'glow' : 'dark' }, { kind: 'box', at: [8, 0, 26, 9], h: [34, 80], material: 'stone' }, { kind: 'box', at: [-2, -1, 36, 14], h: [32, 35], material: 'beam' }],
  shelf: ({ n = 5 } = {}) => [{ kind: 'box', at: [0, 0, 46, 7], h: [18, 20], material: 'beam' }, { kind: 'box', at: [0, 0, 46, 7], h: [32, 34], material: 'beam' }, ...Array.from({ length: n }, (_, i) => ({ kind: 'box', at: [3 + i * 8, 1, 8 + i * 8, 6], h: i % 2 ? [20, 27] : [34, 40], material: i % 3 ? 'stone' : 'rustflat' }))],
  drill: () => [{ kind: 'box', at: [0, 0, 26, 12], h: [10, 18], material: 'board', faces: { top: 'grain' }, edge: 1 }, ...[4, 22].map((x) => ({ kind: 'wall', line: [x - 6, 13, x + 6, 13], outline: Array.from({ length: 12 }, (_, i) => [6 + 6 * Math.cos(i * .5236), 6 + 6 * Math.sin(i * .5236)]), thick: 1, material: 'pale' })), ...[8, 13, 18].map((x) => ({ kind: 'bar', from: [x, 12, 10], to: [x - 3, 14, 0], w: 1, material: 'stone' })), { kind: 'bar', from: [26, 6, 13], to: [46, 6, 16], w: 2, material: 'beam' }],
  bridge: ({ n = 60 } = {}) => [{ kind: 'box', at: [0, 0, n, 20], h: [3, 7], material: 'board', edge: 1 }, ...[0, n / 2 - 1, n - 2].flatMap((x) => [{ kind: 'post', at: [x, 1], h: 17, w: 2, material: 'beam' }, { kind: 'post', at: [x, 19], h: 17, w: 2, material: 'beam' }]), { kind: 'bar', from: [0, 1, 15], to: [n, 1, 15], w: 1, material: 'pale' }, { kind: 'bar', from: [0, 19, 15], to: [n, 19, 15], w: 1, material: 'pale' }],
  stake: ({ c } = {}) => [{ kind: 'post', at: [0, 0], h: 13, w: 2, material: 'pale' }, ...(c ? [{ kind: 'box', at: [-1, -1, 2, 2], h: [10, 13], material: c + 'flat' }] : [])],
  map: () => [{ kind: 'box', at: [0, 0, 40, 18], h: [27, 28], material: 'cloth' }, { kind: 'box', at: [18, 0, 22, 18], h: [28, 28.6], material: 'tealflat' }],
  pileg: ({ s = 1 } = {}) => [{ kind: 'prism', plan: Array.from({ length: 12 }, (_, i) => [30 * s + 30 * s * Math.cos(i * .5236), 18 * s + 18 * s * Math.sin(i * .5236)]), top: Array.from({ length: 12 }, (_, i) => [30 * s + 7 * s * Math.cos(i * .5236), 18 * s + 4 * s * Math.sin(i * .5236)]), h: 30 * s, material: 'grain' }],
  bin: ({ level = 0 } = {}) => [{ kind: 'box', at: [0, 0, 44, 30], h: 20, material: 'board', edge: 1 }, { kind: 'opening', face: 'top', at: [3, 3, 41, 27], deep: 14, material: 'beam', back: level ? 'grain' : 'dark' }],
};

/** Paint one thing on the plan. */
export function place(pb, V, rows, at, turn = 0) { const b = V.build(rows, { materials: M, at, turn }); paintSurfaces(pb, b.surfaces); return b; }

/** Something painted flat (a tree) copied onto the floor: each row as near as it is high over its foot. */
export function stand(pb, tmp, foot, floorZ) {
  const f = Math.round(floorZ * 255);
  for (let y = 0; y < tmp.h; y++) for (let x = 0; x < tmp.w; x++) {
    const i = (y * tmp.w + x) * 4; if (!tmp.aux[i]) continue;
    const z = Math.max(1, f - 1 - Math.min(78, Math.max(0, foot - y))), j = i; if (pb.aux[j] && pb.aux[j] < z) continue;
    for (let k = 0; k < 3; k++) pb.albedo[j + k] = tmp.albedo[i + k]; pb.albedo[j + 3] = 0; pb.aux[j] = z; pb.aux[j + 1] = tmp.aux[i + 1]; pb.aux[j + 2] = tmp.aux[i + 2]; pb.aux[j + 3] = tmp.aux[i + 3];
  }
}
export function tree(pb, x, y, o = {}) {
  const t = new PixelBuf(pb.w, pb.h), h = o.h ?? 46, seed = o.seed ?? x * 7 + y; t.brush({ z: .5, occ: 0 });
  const tr = treeTrunk(t, { x, y, h: h * .62, w: h * .11, lean: (seed % 7) - 3, flare: 3, knees: 1, limbs: o.dead ? 7 : 3, ...(o.dead ? { h: h * .8, w: h * .075, reach: .34 } : {}), ramp: RAMP.bark, seed });
  if (!o.dead) { t.brush({ z: .48, occ: 0 }); crownMass(t, { x: x + (seed % 5) - 2, y: y - h * .68, rx: h * .36, ry: h * .32, ramp: o.dry ? RAMP.deadleaf : RAMP.leaf, seed, leafy: true }); }
  stand(pb, t, y, o.z ?? Z.WALL);
}

/** The ground: each px finds its place on the plan, then what grows there. zones: { kind, poly [[a,b]…] or river } */
export function ground(pb, V, o) {
  const { top = 96, seed = 1, dry = 0, zones = [], river } = o, inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const G = dry > .5 ? RAMP.dry : RAMP.grass, zb = V.floor.z, n2 = (x, y, s) => valueNoise(x, y, seed + s);
  pb.brush({ z: zb, occ: 0, emis: 0, ztest: false });
  for (let y = Math.max(0, top - 8); y < pb.h; y++) for (let x = 0; x < pb.w; x++) {
    if (y < top + 5 * n2(x * .02, 3, 9)) continue;
    const [a, b] = V.plan(x, y), big = n2(x * .012, y * .03, 1), mid = n2(x * .06, y * .14, 2), fine = n2(Math.floor(x / 2) * .7, y * .8, 3);
    let ramp = G, s = 3 + (big > .62 ? 1 : big < .3 ? -1 : 0) + (mid > .72 ? 1 : 0) - (fine > .86 ? 1 : 0), nx = 0, ny = -.72, wet = false;
    if (dry > .5 && fine > .8 && mid < .4) s -= 1;
    for (const z of zones) { if (!inside(z.poly, a + 2 * (n2(a * .1, b * .1, 5) - .5), b + 2 * (n2(b * .1, a * .1, 6) - .5))) continue;
      const v = z.dir === 'a' ? b : a, row = ((v % 7) + 7) % 7;
      if (z.kind === 'path') { ramp = RAMP.path; s = 3 + (mid > .6 ? 1 : 0) - (fine > .82 ? 1 : 0); }
      else if (z.kind === 'soil') { ramp = RAMP.soil; s = (row < 3 ? 4 : 2) - (fine > .8 ? 1 : 0) + (z.dry ? 1 : 0); ny = -.6; nx = row < 3 ? -.3 : .3; }
      else if (z.kind === 'fallow') { ramp = mid > .56 ? RAMP.leaf : RAMP.soil; s = 3 + (big > .55 ? 1 : 0) - (fine > .8 ? 1 : 0); }
      else if (z.kind === 'wheat') { ramp = z.dry ? RAMP.dry : RAMP.wheat; s = z.dry ? 3 - (row < 3 ? 1 : 0) - (fine > .7 ? 1 : 0) : (row < 4 ? 4 : 3) + (fine > .75 ? 1 : 0) - (fine < .2 ? 1 : 0); ny = -.6; }
      else if (z.kind === 'green') { ramp = z.dry ? RAMP.soil : RAMP.leaf; s = row < 4 ? 5 : 3; s -= fine > .8 ? 1 : 0; if (row > 4) { ramp = RAMP.soil; s = 3; } }
      else if (z.kind === 'floor') { ramp = RAMP.floor; s = 3 - (((v % 13) + 13) % 13 < 1 ? 1 : 0); ny = -.8; } }
    if (river) { const c = river.at(x, y), w = river.w(y), e = Math.abs(x - c) + 3 * (n2(y * .12, x > c ? 2 : 7, 8) - .5) * 2;
      if (e < w) { wet = true; ramp = RAMP.water; const k = n2(x * .05, y * .5, 4); s = 3 + (k > .72 ? 2 : k > .55 ? 1 : k < .25 ? -1 : 0) + (e > w - 2 ? 1 : 0); nx = 0; ny = -.5; }
      else if (e < w + (river.bank ?? 6)) { ramp = river.low ? RAMP.path : RAMP.soil; s = 3 + (fine > .7 ? 1 : 0); } }
    pb.brush({ nx, ny }); pb.rect(x, y, 1, 1, ramp[Math.max(0, Math.min(6, s))]);
  }
  pb.brush({ nx: 0, ny: 0, ztest: true });
}
/** Standing blades along the rows of a crop, so a field has height. */
export function crop(pb, V, poly, { kind = 'wheat', dry, step = 6, h = 9, seed = 1, from } = {}) {
  const [a0, b0, a1, b1] = poly, z0 = Math.round(V.floor.z * 255), ramp = kind === 'wheat' ? (dry ? RAMP.dry : RAMP.wheat) : RAMP.leaf;
  for (let b = b0; b < b1; b += step) for (let a = a0; a < a1; a += 1.6) {
    const r = valueNoise(a * 3.1, b * 1.7, seed), g = valueNoise(a * .08, b * .09, seed + 4); if (dry && r > .42) continue;
    const [x, y] = V.pt(a, b + (r - .5) * 3, 0), hh = Math.round((dry ? h * .55 : h) * (.75 + .5 * r)), X = Math.round(x), Y = Math.round(y);
    for (let k = 0; k < hh; k++) { const t = k / hh; pb.brush({ z: (z0 - 1 - k) / 255, occ: 0, emis: 0, nx: (r - .5) * .8, ny: -.35 * t }).rect(X + (k > hh * .7 && r > .6 ? 1 : 0), Y - k, 1, 1, ramp[Math.max(0, Math.min(6, (t < .3 ? 1 : t < .65 ? 3 : 4) + (g > .55 ? 1 : 0) + (r > .8 ? 1 : 0)))]); }
  }
}

// ---- people: a row of proportions and colours each -------------------------------------------------------------
const SK = { fair: R([0x4a2a24, 0x8a5040, 0xc88a68, 0xeec09a, 0xfce4c8], 6), tan: R([0x38201a, 0x6e4030, 0xa86e4c, 0xd4a078, 0xf0cca4], 6), deep: R([0x20120e, 0x44281e, 0x744830, 0xa06c48, 0xc89870], 6) };
const lift = (h, q) => [16, 8, 0].reduce((s, b) => s | Math.min(255, Math.round(((h >> b) & 255) * q + 10)) << b, 0), C = (a) => R(a.map((h) => lift(h, 1.25)), 6), HR = { blond: C([0x5a3c18, 0xa87c34, 0xe0bc64, 0xf8e4a0]), dark: C([0x120c10, 0x2a1c1c, 0x4a3228]), red: C([0x3a120a, 0x8a3414, 0xd06a2c]), brown: C([0x20120c, 0x50301c, 0x845634]), grey: C([0x4a4a50, 0x8c8c90, 0xd0d0d0]), white: C([0x7a7a80, 0xc0c0c4, 0xf4f4f0]) };
const T = { teal: C([0x0c2c34, 0x1a5a60, 0x3a908a, 0x84c8b0]), deepteal: C([0x0a1c2c, 0x163c50, 0x2c6478, 0x5c98a0]), sea: C([0x1c3a3a, 0x3c6c60, 0x74a084, 0xb0d0a8]), rust: C([0x3c1410, 0x84301c, 0xc45a2c, 0xf09a58]), crimson: C([0x3c0a14, 0x861824, 0xbc3034, 0xe87060]), ochre: C([0x4a2c0c, 0x966018, 0xd89a30, 0xf8d070]), wine: C([0x2c0c1c, 0x641c30, 0x9c3844, 0xcc7068]), cream: C([0x6a5a48, 0xac987c, 0xe0d0b0, 0xfaf0d8]), slate: C([0x14161e, 0x2c303c, 0x4a505c, 0x747a84]), umber: C([0x1c120e, 0x3c2820, 0x644434, 0x8c6850]), gold: C([0x6a4410, 0xb88020, 0xecc048, 0xfcec98]), black: C([0x0c0c10, 0x1e1c24, 0x383440]) };
export const CAST = {
  asta: { row: { head: .185, hem: .16, hairLen: .1, belt: true, skirtHem: .1 }, c: { skin: SK.fair, top: T.teal, skirt: T.deepteal, legs: T.slate, shoes: T.umber, hair: HR.blond } },
  cora: { row: { build: 1.05, head: .18, hem: .32, belt: true, hairLen: .05 }, c: { skin: SK.tan, top: T.crimson, legs: T.umber, shoes: T.black, hair: HR.dark, over: T.ochre } },
  aud: { row: { build: .92, head: .19, hem: .3, hairLen: .16 }, c: { skin: SK.fair, top: T.sea, legs: T.umber, shoes: T.black, hair: HR.red, pack: T.umber } },
  delia: { row: { build: .95, head: .18, hem: .3, hood: 'down', hairLen: .05, drape: { ramp: 'cloak', length: 'knee' } }, c: { skin: SK.deep, top: T.ochre, legs: T.umber, shoes: T.black, hair: HR.dark, cloak: T.wine } },
  marcus: { row: { build: 1.2, head: .175, hem: .28, belt: true }, c: { skin: SK.tan, top: T.wine, legs: T.slate, shoes: T.black, hair: HR.grey } },
  hale: { row: { build: 1.12, head: .175, hem: .14, belt: true }, c: { skin: SK.fair, top: T.cream, over: T.deepteal, legs: T.slate, shoes: T.umber, hair: HR.white } },
  siv: { row: { head: .185, hem: .4, skirtHem: .12, hairLen: .06 }, c: { skin: SK.fair, top: T.cream, skirt: T.teal, legs: T.umber, shoes: T.umber, hair: HR.brown } },
  effie: { row: { head: .185, hem: .4, skirtHem: .1, hairLen: .12 }, c: { skin: SK.deep, top: T.gold, skirt: T.rust, legs: T.umber, shoes: T.black, hair: HR.dark } },
  nils: { row: { build: 1.05, head: .18, hem: .36 }, c: { skin: SK.fair, top: T.sea, legs: T.umber, shoes: T.black, hair: HR.brown } },
  pella: { row: { build: .88, head: .215, hem: .34, skirtHem: .16, hairLen: .1 }, c: { skin: SK.fair, top: T.sea, skirt: T.teal, legs: T.umber, shoes: T.umber, hair: HR.blond } },
  elna: { row: { build: .82, head: .27, hem: .24, skirtHem: .16, hairLen: .08 }, c: { skin: SK.fair, top: T.cream, skirt: T.sea, legs: T.umber, shoes: T.umber, hair: HR.blond } },
  bo: { row: { build: 1.05, head: .18, hem: .36 }, c: { skin: SK.fair, top: T.teal, legs: T.umber, shoes: T.black, hair: HR.blond, over: T.ochre } },
  ida: { row: { head: .185, hem: .4, skirtHem: .12, hairLen: .1 }, c: { skin: SK.tan, top: T.rust, skirt: T.wine, legs: T.umber, shoes: T.black, hair: HR.dark } },
  greta: { row: { head: .18, hem: .12, belt: true, hairLen: .04, brim: 0, hood: 'up' }, c: { skin: SK.fair, top: T.deepteal, legs: T.slate, shoes: T.umber, hair: HR.brown } },
  conrad: { row: { build: 1.18, head: .175, hem: .3, belt: true, brim: -1 }, c: { skin: SK.tan, top: T.ochre, legs: T.umber, shoes: T.black, hair: HR.brown, hat: T.umber } },
  minna: { row: { build: .95, head: .19, hem: .32, hairLen: .08, brim: -1 }, c: { skin: SK.fair, top: T.teal, legs: T.umber, shoes: T.black, hair: HR.brown, pack: T.umber, hat: T.gold } },
  vera: { row: { build: .98, head: .18, hem: .3, hood: 'down', hairLen: .08, drape: { ramp: 'cloak', length: 'knee' } }, c: { skin: SK.deep, top: T.cream, legs: T.umber, shoes: T.black, hair: HR.dark, cloak: T.rust } },
  lena: { row: { head: .185, hem: .4, skirtHem: .1, hairLen: .1 }, c: { skin: SK.deep, top: T.wine, skirt: T.ochre, legs: T.umber, shoes: T.black, hair: HR.dark } },
  prue: { row: { head: .185, hem: .4, skirtHem: .1, hairLen: .04, belt: true }, c: { skin: SK.tan, top: T.wine, skirt: T.umber, legs: T.umber, shoes: T.black, hair: HR.brown } },
  winnie: { row: { head: .185, hem: .4, skirtHem: .12, hairLen: .12 }, c: { skin: SK.tan, top: T.ochre, skirt: T.wine, legs: T.umber, shoes: T.black, hair: HR.dark } },
  clara: { row: { head: .185, hem: .4, skirtHem: .1, hairLen: .14 }, c: { skin: SK.tan, top: T.crimson, skirt: T.umber, legs: T.umber, shoes: T.black, hair: HR.brown } },
  giles: { row: { build: 1.02, head: .18, hem: .34, belt: true }, c: { skin: SK.tan, top: T.rust, legs: T.umber, shoes: T.black, hair: HR.brown } },
  tove: { row: { head: .185, hem: .34, hairLen: .12, belt: true }, c: { skin: SK.fair, top: T.deepteal, legs: T.umber, shoes: T.black, hair: HR.brown } },
  oldasta: { row: { build: .95, head: .185, hem: .16, hairLen: .1, belt: true, skirtHem: .1 }, c: { skin: SK.fair, top: T.teal, skirt: T.deepteal, legs: T.slate, shoes: T.umber, hair: HR.white } },
  oldcora: { row: { build: 1, head: .18, hem: .32, belt: true, hairLen: .05 }, c: { skin: SK.tan, top: T.crimson, legs: T.umber, shoes: T.black, hair: HR.grey, over: T.ochre } },
  oldelna: { row: { build: .92, head: .19, hem: .24, skirtHem: .12, hairLen: .08 }, c: { skin: SK.fair, top: T.cream, skirt: T.sea, legs: T.umber, shoes: T.umber, hair: HR.white } },
  cyrus: { row: { build: 1.05, head: .18, hem: .32, hood: 'up', drape: { ramp: 'cloak', length: 'knee' } }, c: { skin: SK.deep, top: T.cream, legs: T.umber, shoes: T.black, hair: HR.dark, cloak: T.rust } },
};
const pick = (a, n) => a[Math.abs(n) % a.length];
/** Someone from the crowd: k picks looks, side 'O' or 'C' the dye of their clothes. */
export function folk(side, k) {
  const tops = side === 'O' ? [T.teal, T.sea, T.deepteal, T.cream] : [T.rust, T.ochre, T.wine, T.cream], w = k % 2, kid = k % 9 === 4;
  return { row: { build: w ? .92 : 1.08, head: kid ? .26 : .183, hem: w ? .4 : .34, ...(w ? { skirtHem: .13, hairLen: .04 + (k % 4) * .03 } : {}), belt: k % 3 === 0 }, c: { skin: pick(Object.values(SK), k * 5 + 1), top: pick(tops, k), skirt: pick(tops, k + 1), legs: k % 3 ? T.umber : T.slate, shoes: T.black, hair: pick([HR.brown, HR.dark, HR.blond, HR.red, HR.dark, HR.brown, HR.grey], k * 3 + 2) }, kid };
}
const HELD = { sack: RAMP.path, bread: RAMP.wheat, spear: RAMP.timber };
/** hold: 'sack' in both arms, 'bundle' on the back, 'spear' or 'staff' upright in the near hand */
export function person(def, size, hold) {
  const s = Math.round(def.kid ? size * .66 : size);
  return createBody({ built: onTwo(), row: def.row, size: s, colors: def.c, z: Z.WALL, shadow: 'full', ...(hold ? {
    parts: { held: { ramp: HELD[hold === 'staff' ? 'spear' : hold] ?? RAMP.path, layer: hold === 'bundle' ? 'back' : 'front', ...(hold === 'spear' || hold === 'staff' ? { flat: true } : {}) }, tip: { ramp: RAMP.stone, flat: true, layer: 'front' } },
    add(fig, J, layer) { const P = fig.part;
      if (hold === 'sack' && layer === 'front') fig.ellipse(J.handU?.[0] ?? s * .24, s * .56, s * .13, s * .15, P.held);
      if (hold === 'bundle' && layer === 'back') fig.ellipse(-s * .2, s * .68, s * .15, s * .19, P.held);
      if ((hold === 'spear' || hold === 'staff') && layer === 'front') { fig.capsule(s * .27, 0, s * .27, s * 1.12, .7, .7, P.held); if (hold === 'spear') fig.capsule(s * .27, s * 1.12, s * .27, s * 1.22, 1.4, .4, P.tip); } } } : {}) });
}
