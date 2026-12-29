// Three places indoors: the bakery, the forge seen through its open front, the grandmother's parlour.
import { hash, clamp } from './canvas.js'; import { mat, tube, box, panel, lathe, flat } from './kit.js'; import { WOOD, IRON, BRASS, COAL, CREAM, LEATHER, loaf } from './cast.js'; import { SNOW, STONE, PLANK, LIGHT, drift } from './village.js';
const { sin, cos, abs, floor, min, max, hypot, PI } = Math;
const BRICK = mat([0x3c1834, 0x642840, 0x903c44, 0xbc5c4c, 0xe08860]), PLASTER = mat([0x5c3450, 0x8c5460, 0xbc8070, 0xe4b088, 0xfcdcac]), PAPER = mat([0x241c50, 0x38306c, 0x504888, 0x7068a4, 0x9490c0]), CLOTH = mat([0x54344c, 0x845c60, 0xb48c78, 0xdcbc98, 0xf8e4bc]);
const fire = (u, v, t = 0) => { const f = 0.5 + 0.22 * sin(u * 9 + t * 7) + 0.12 * sin(u * 21 - t * 11); return v < f * 0.45 ? 0xfff4b0 : v < f * 0.75 ? 0xffc040 : v < f * 1.05 ? 0xf87030 : 0x781c30; };
const arch = (u, v) => (v < 0.5 ? abs(u - 0.5) < 0.5 : hypot(u - 0.5, (v - 0.5)) < 0.5);
const planks = (x, z) => { const i = floor((x + 40) / 0.95); return ((x + 40) / 0.95) % 1 < 0.09 ? -1.2 : (hash(i, floor((z + hash(i, 1) * 4 + 40) / 3.4)) - 0.5) * 0.8; };
export const FLAMES = { bakery: [-2.9, 1.1, 2.2], forge: [2.6, 1.6, 4.6] };

export function bakery(S, { t = 0, gap = true } = {}) {
  S.light = { ...LIGHT.fire, lamp: [-2.4, 4.6, -2.5], glow: 1.05, reach: 12 }; const B = 4.2;
  S.quad([-9, 0, -8], [9, 0, -8], [9, 0, B], [-9, 0, B], { ...PLANK, keep: true, tex: (x, y, z) => planks(x, z) - (hypot((x - 0), z * 1.1) < 1 ? 1.2 : 0) }, [0, 1, 0]);
  S.quad([-9, 0, B], [9, 0, B], [9, 9, B], [-9, 9, B], { ...PLASTER, keep: true, tex: (x, y) => (y < 0.4 ? -1.5 : -0.3) }, [0, 0, -1]);
  // the oven: brick, a wide lit mouth
  box(S, -5.6, 0, 1.6, -1.35, 1.8, B, BRICK, (x, y, z, f) => { const j = floor(y / 0.4), u = (x + 3.35) / 2.3 + 0.5, v = (y - 0.2) / 1.35; if (f === 't') return { c: 0x74303c }; if (u > -0.09 && u < 1.09 && v > -0.05 && arch((u - 0.5) * 0.86 + 0.5, v * 0.92)) return arch(u, v) && v > 0 ? { c: fire(u, v, t) } : 1.2; return (y / 0.4) % 1 < 0.14 || (((x + 40) / 0.85 + (j & 1) * 0.5) % 1) < 0.1 ? -1 : 0; });
  // two shelves of loaves, side by side. One place is empty: one loaf gone, and nothing else out of order
  for (const [j, y] of [[0, 2.2], [1, 3.42]]) { box(S, -5.7, y - 0.2, 3.0, -1.2, y, B, WOOD, (x, a, z, f) => (f === 't' ? -0.6 : 0.6)); for (const x of [-5.5, -1.45]) box(S, x, y - 0.42, 3.3, x + 0.2, y - 0.2, B, WOOD);
    panel(S, -5.7, y, -1.2, y + 1.02, B - 0.02, (u, v) => (v > 0.96 ? 0x743840 : 0x4c2438));
    for (let i = 0; i < 4; i++) { if (gap && j === 0 && i === 2) continue; loaf(S, [-5.12 + i * 1.12, y + 0.28, 3.5], 0.86); } }
  // flour and a table edge, a hanging lamp's light
  for (const [x, s] of [[2.6, 1], [3.7, 0.85]]) { S.ball([x, 0.75 * s, 3.0], 0.85 * s, CREAM); S.ball([x, 1.55 * s, 3.0], 0.42 * s, CREAM); tube(S, [x - 0.3, 1.35 * s, 2.7], [x + 0.3, 1.35 * s, 2.7], 0.1, 0.1, WOOD); }
}
/** what is under the cloth: an anvil on its stump. The cloth stops short, so the stump and the point of the horn can be seen */
export function covered(S, x, z) {
  lathe(S, [x, 0, z], [x, 1.25, z], [[0, 0.72], [0.1, 0.66], [1, 0.62]], WOOD, { tex: (u) => ((u * 16) % 1 < 0.2 ? -1 : 0) });
  const M = 48, N = 14, pt = (i, j) => { const a = i / M * PI * 2, v = j / N, r = 0.66 * min(1, v * 3.2) ** 0.55 + 0.12 * v + 0.42 * max(0, v - 0.55) ** 1.4 * 2.4, f = 1 + 0.09 * sin(a * 6) * v; return [x + cos(a) * r * f, 3.35 - max(0, v - 0.12) * 2.35 + 0.06 * sin(a * 6 + 1) * v, z + sin(a) * r * f * 0.8]; };
  for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) S.quad(pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1), { ...CLOTH, tex: () => 0.5 * sin(i / M * PI * 12) * (j / N) - (j === N - 1 ? 0.7 : 0) });
  tube(S, [x - 0.6, 1.5, z - 0.5], [x - 1.62, 1.62, z - 0.5], 0.3, 0.06, IRON, { off: -1.6 }); 
}
/** the forge, seen from outside through its wide open door. Between us and him: snow, whole. It takes no option to break it */
export function forge(S, { t = 0 } = {}) {
  S.light = { ...LIGHT.fire, lamp: [1.6, 3.6, 0.6], glow: 1.05, reach: 11 }; const B = 6.4, X0 = -3.05, X1 = 1.45, HT = 4.75, F = -0.55;
  S.quad([-9, 0, F], [9, 0, F], [9, 0, B], [-9, 0, B], { ...STONE, keep: true, tex: (x, y, z) => (((x + 40) / 1.3) % 1 < 0.08 || ((z + 40) / 1.3) % 1 < 0.08 ? -2.4 : -1.4) - (hypot(x, z * 1.1) < 1.1 ? 0.8 : 0) }, [0, 1, 0]);
  S.quad([-9, 0, B], [9, 0, B], [9, 9, B], [-9, 9, B], { ...BRICK, keep: true, tex: (x, y) => { const j = floor(y / 0.5); return -1 + ((y / 0.5) % 1 < 0.14 || (((x + 40) / 1.05 + (j & 1) * 0.5) % 1) < 0.08 ? -1 : 0); } }, [0, 0, -1]);
  box(S, 0.9, 0, 4.4, 5, 1.7, B, STONE, (x, y, z, f) => (f === 't' ? { c: fire((x - 0.9) / 4, (z - 4.4) / 2.6, t) } : ((y / 0.55) % 1) < 0.14 ? -1.8 : -1)); 
  for (const [i, x] of [[0, -3.3], [1, -2.4], [2, -1.5]]) { tube(S, [x, 5.2, B - 0.2], [x, 3.9, B - 0.2], 0.08, 0.08, WOOD); tube(S, [x - 0.32, 3.9, B - 0.2], [x + 0.32, 3.9 + (i - 1) * 0.2, B - 0.2], 0.2, 0.14 + i * 0.03, IRON); } tube(S, [-4, 5.25, B - 0.2], [-0.8, 5.25, B - 0.2], 0.08, 0.08, WOOD);
  covered(S, -1.95, 1.5);
  // outside: the wall round the door, and dawn
  const inside = S.light; S.light = { ...LIGHT.dawn, near: 1e6, far: 2e6, most: 0 }; const wall = (x, y) => (((y + 9) / 0.95) % 1 < 0.1 ? -1.6 : (hash(floor((y + 9) / 0.95), 7) - 0.5) * 0.6 - 0.8);
  for (const [a, b, c, d] of [[-12, 0, X0, 12], [X1, 0, 12, 12], [X0, HT, X1, 12]]) S.quad([a, b, F], [c, b, F], [c, d, F], [a, d, F], { ...PLANK, keep: true, tex: wall }, [0, 0, -1]);
  for (const x of [X0 - 0.4, X1]) box(S, x, 0, F - 0.25, x + 0.4, HT + 0.4, F, WOOD); box(S, X0 - 0.5, HT, F - 0.3, X1 + 0.5, HT + 0.5, F, WOOD);
  const m = { ...SNOW, keep: true, tex: (x, y, z) => { const d = hypot((x - 0.4) * 0.6, z - F + 0.2); return (sin(x * 0.5 + z * 0.3) + sin(z * 1.1 + x * 0.25)) * 0.26 + (d < 1.1 ? 0.3 : 0); } };
  S.quad([-14, 0.16, -9], [14, 0.16, -9], [14, 0.16, F - 0.25], [-14, 0.16, F - 0.25], m, [0, 1, 0]); S.quad([-14, 0, F - 0.02], [14, 0, F - 0.02], [14, 0.16, F - 0.25], [-14, 0.16, F - 0.25], { ...SNOW, keep: true, tex: () => -0.5 }, [0, 1, 0.3]);
  for (const [a, b] of [[-12, X0 - 0.2], [X1 + 0.2, 12]]) drift(S, [a, 0.25, F - 0.4], [b, 0.25, F - 0.4], 0.62, a); S.light = inside;
}
export function parlour(S, { t = 0 } = {}) {
  S.light = { ...LIGHT.fire, lamp: [-2.6, 4.2, -2.4], glow: 0.95, reach: 12, day: 0.6 }; const B = 4.2;
  S.quad([-9, 0, -8], [9, 0, -8], [9, 0, B], [-9, 0, B], { ...PLANK, keep: true, tex: (x, y, z) => { const e = hypot(x * 0.75, z + 0.4); return e < 2.6 ? { c: e > 2.35 ? 0xf0c890 : e > 1.9 ? 0x8c2c50 : floor(e * 4) & 1 ? 0xb84c60 : 0xa03c58 } : planks(x, z); } }, [0, 1, 0]);
  S.quad([-9, 0, B], [9, 0, B], [9, 9, B], [-9, 9, B], { ...PAPER, keep: true, tex: (x, y) => { if (y < 1.5) return { c: y > 1.35 ? 0xe0b48c : ((x + 40) / 1.1) % 1 < 0.08 ? 0x54304c : 0x80505c }; const a = floor((x + 40) / 0.9), p = ((x + 40) / 0.9) % 1 - 0.5, q = ((y / 1.1 + (a & 1) * 0.5) % 1) - 0.5; return hypot(p, q) < 0.16 ? 1.3 : 0; } }, [0, 0, -1]);
  // her window: still dark blue, frost in the corners
  box(S, -5.6, 2.2, B - 0.2, -2.6, 5.4, B, WOOD); panel(S, -5.35, 2.45, -2.85, 5.15, B - 0.25, (u, v) => (abs(u - 0.5) < 0.035 || abs(v - 0.5) < 0.035 ? 0x9c5444 : hypot(min(u, 1 - u), min(v, 1 - v)) < 0.13 ? 0xd8ecff : v < 0.16 + 0.03 * sin(u * 9) ? 0xb8cdf0 : v < 0.4 ? 0xf0a0a0 : v < 0.65 ? 0xa874b0 : 0x5460a0));
  for (const [x, e] of [[-5.75, 1], [-2.45, -1]]) for (let i = 0; i < 3; i++) tube(S, [x + e * i * 0.22 - e * 0.2, 5.6, B - 0.45], [x + e * i * 0.12 - e * 0.35, 2.0, B - 0.45], 0.2, 0.26, mat([0x5c1c40, 0x8c2c50, 0xc04c68, 0xe87884]));
  tube(S, [-6, 5.65, B - 0.45], [-2.1, 5.65, B - 0.45], 0.1, 0.1, BRASS);
  // a round table with a candle and her knitting
  lathe(S, [-3.1, 0, 1.6], [-3.1, 1.5, 1.6], [[0, 0.6], [0.1, 0.2], [1, 0.2]], WOOD); lathe(S, [-3.1, 1.5, 1.6], [-3.1, 1.68, 1.6], [[0, 1.25], [1, 1.25], [1, 0.01]], WOOD); tube(S, [-3.5, 1.7, 1.7], [-3.5, 2.4, 1.7], 0.14, 0.14, CREAM); S.ball([-3.5, 2.6, 1.7], 0.13, flat(0xffe890)); S.ball([-3.5, 2.75, 1.7], 0.07, flat(0xffc040)); S.ball([-2.6, 2.0, 1.4], 0.36, mat([0x14485c, 0x207078, 0x389c90, 0x70c8a8]));
  // the back of her chair
  tube(S, [-0.9, 2.6, 1.3], [0.9, 2.6, 1.3], 0.65, 0.65, mat([0x0c2c44, 0x14485c, 0x207078, 0x389c90])); tube(S, [-0.9, 1.2, 1.3], [0.9, 1.2, 1.3], 0.9, 0.9, mat([0x0c2c44, 0x14485c, 0x207078, 0x389c90])); for (const e of [-1, 1]) tube(S, [e * 1.5, 0.4, 1.4], [e * 1.5, 1.5, 0.6], 0.36, 0.36, mat([0x0c2c44, 0x14485c, 0x207078, 0x389c90]));
}
