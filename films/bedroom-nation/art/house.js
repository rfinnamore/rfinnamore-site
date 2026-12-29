// The house, cut open like a dollhouse. One set for the whole film: every shot is a camera on it, every new law is a new object in it.
// x left to right, y up, z into the house (0 is the cut). Units: a child is 4 high.
import { hash, clamp, mix } from './canvas.js'; import { mat, tube, RED, GREEN, WHITE, NAVY, ORANGE, dog } from './people.js';
const { sin, cos, abs, floor, min, max, hypot, PI } = Math;
export const X0 = -8.1, X1 = 8.1, D0 = 4.1, D1 = 4.4, DEEP = 8, LF = 0.3, LC = 6.9, BF = 7.4, BC = 16.1, TOP = 16.6, APEX = 19.7;   // left, right, closet wall, depth, floors and ceilings
export const BED = { x0: 0.25, x1: 3.75, z0: 1.7, z1: 7.4, y: BF + 1.75 };

// ---- materials
const PAPER = mat([0x1c1c50, 0x2c3070, 0x40488c, 0x5864a8, 0x7884c4, 0x9cacdc]), HONEY = mat([0x74384c, 0xa45c4c, 0xcc8850, 0xe8b064, 0xfcd484, 0xfff0b4]), ROSE = mat([0x34143c, 0x5c2450, 0x8c3c60, 0xb85c70, 0xe08880, 0xfcb89c]);
const WOOD = mat([0x48203c, 0x743840, 0x9c5444, 0xc47c50, 0xe4a468, 0xfccc8c]), TILE = mat([0x4c4870, 0x74789c, 0xa4b0bc, 0xd0dccc, 0xf4f8e0]), CUT = mat([0xe8c8b0, 0xf8e4c8, 0xfff4dc]), SIDING = mat([0x5c3060, 0x8c4c70, 0xbc7480, 0xe4a090]), ROOF = mat([0x381444, 0x5c1c50, 0x8c2c58, 0xb84860, 0xe07468]);
const PINE = mat([0x54283c, 0x84443c, 0xb46c44, 0xdc9c5c, 0xf8c880]), METAL = mat([0x40406c, 0x6c7898, 0xa0b4c0, 0xd0e4e0, 0xf8fff4]), DARK = mat([0x140e2c, 0x20183c, 0x342850, 0x503c68]), CARD = mat([0x5c3030, 0x8c5438, 0xbc8048, 0xe0a860, 0xf8cc84]), SEAT = mat([0x143c50, 0x1c5c68, 0x308c80, 0x5cb898, 0xa0dcb0]), QUILT = mat([0x4c1c4c, 0x883058, 0xd05858, 0xf88c60, 0xffbc78, 0xffe0a0]);
const flat = (c) => ({ ramp: [c], keep: true, clear: true, tex: () => ({ c }) });

/** a box; tex(x, y, z, face) with face 'f' front, 't' top, 'l', 'r' */
export function box(S, x0, y0, z0, x1, y1, z1, m, tex) {
  const f = (s) => ({ ...m, keep: true, tex: tex ? (x, y, z) => tex(x, y, z, s) : undefined });
  S.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], f('f'), [0, 0, -1]); S.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], f('t'), [0, 1, 0]);
  if (S.p[0] < x0) S.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], f('l'), [-1, 0, 0]); if (S.p[0] > x1) S.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], f('r'), [1, 0, 0]);
}
/** a picture facing us: fn(u 0..1, v 0..1 up) gives a colour, or null for a hole */
const panel = (S, x0, y0, x1, y1, z, fn) => S.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], { ramp: [0], keep: true, clear: true, tex: (x, y) => { const c = fn((x - x0) / (x1 - x0), (y - y0) / (y1 - y0), x, y); return c == null ? null : { c }; } }, [0, 0, -1]);
const bitmap = (rows) => (u, v) => { const j = floor(v * rows.length), r = rows[j]; return r ? r[floor(u * r.length)] === '#' : false; };
export const PAD = bitmap(['..##.....##..', '.####...####.', '#############', '##.#######.##', '#...#####.#.#', '##.#######.##', '#############', '####.....####', '###.......###', '.#.........#.']);
export const BEAR = bitmap(['.##...##.', '.#######.', '..#.#.#..', '..#####..', '.#######.', '#########', '#.#####.#', '..#####..', '..#####..', '.###.###.', '.###.###.']);
const NO = (u, v) => { const a = u - 0.5, b = v - 0.5, d = hypot(a, b); return d < 0.5 && (d > 0.38 || abs(a - b) < 0.07); };

// ---- outside
const SKY = [0x1c1448, 0x2c1a5c, 0x44206c, 0x642878, 0x8c327c, 0xb8407c, 0xe05c74, 0xf88468, 0xffb068];
function outside(S, o) {
  const { W, H } = S, hz = S.project([0, 0, 90])[1];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = (hz - y) / 300, t = clamp(8.4 - v * 9 + sin(x * 0.021 + v * 5 + (o.t ?? 0) * 0.1) * 0.34, 0, 8), i = y * W + x; S.c[i] = SKY[Math.round(t)]; S.z[i] = 1e8; if (t < 4 && hash(x, y, 5) > 0.9984) S.c[i] = hash(x, y) > 0.5 ? 0xfff4dc : 0xd8a8e0; }
  S.light = { lamp: [-40, 40, -30], glow: 0.5, reach: 200, day: 0.7, dir: [-0.5, 0.7, -0.5], haze: 0xc84c7c, near: 45, far: 130, most: 0.72 };
  const HILL = mat([0x281448, 0x3c1c58, 0x5c2c68, 0x84407c]), TREE = mat([0x1c1844, 0x24304c, 0x2c5050, 0x4c7c50, 0x94a854, 0xe4cc6c], { rough: 1.7 });
  for (let i = -12; i <= 12; i++) S.ball([i * 7 + hash(i, 3) * 4, -8 - hash(i, 4) * 4, 78], 17, HILL);
  for (const [x, z, h] of [[-13.5, 13, 9], [13.8, 12, 11], [-17, 24, 13], [18, 26, 12], [-9, 32, 10], [9, 34, 12]]) { S.limb([x, 0, z], [x, h * 0.6, z], 0.5, 0.35, WOOD); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = h * 0.2 * (i ? 0.75 + hash(i, x) * 0.4 : 1.3); S.ball([x + cos(a) * h * 0.2 * (i ? 1 : 0), h * 0.72 + sin(a * 1.3) * h * 0.17, z + sin(a) * h * 0.13], q, TREE, { leaf: true, seed: i + floor(x) }); } }
  const GRASS = mat([0x1c2c50, 0x1c4c58, 0x2c7458, 0x58a050, 0xa0c858]);
  const g0 = max(-30, S.p[2] + 1); S.quad([-80, 0, g0], [80, 0, g0], [80, 0, 95], [-80, 0, 95], { ...GRASS, tex: (x, y, z) => { const path = abs(x + 0.4) < 1.9 && z < 0; if (path) { const a = floor(z / 1.9), u = (z / 1.9 - a), e = abs(x + 0.4) > 1.7 || u < 0.1; return { c: e ? 0x4c5058 : [0xa88c88, 0xb89c90, 0x9c8084][floor(hash(a, 2) * 3)] }; } const h = hash(floor(x * 2.4 + floor(z * 1.6) * 0.5), floor(z * 1.6)); return (h > 0.8 ? 0.8 : h < 0.15 ? -0.7 : 0) - (z > -1.4 && z < 0 && abs(x) < 9 ? 1 : 0) - 0.4; } }, [0, 1, 0]);
}

// ---- the shell: cut walls, floors, roof
function shell(S) {
  S.light = { lamp: [-6, 12, -30], glow: 0.9, reach: 90, day: 1, dir: [-0.4, 0.5, -0.8], haze: 0, near: 1e6, far: 2e6, most: 0 };
  const f = (x0, y0, x1, y1, m = CUT, z = -0.02, tex) => S.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], { ...m, keep: true, tex }, [0, 0, -1]), w = 0.38;
  f(X0 - w, 0, X0, TOP); f(X1, 0, X1 + w, TOP); f(X0, LC, X1, BF, CUT, -0.02, (x, y) => (y < LC + 0.12 || y > BF - 0.12 ? -1 : abs((x + 40) % 1.6 - 0.8) < 0.18 ? { c: 0xc89478 } : 0)); f(X0, BC, X1, TOP); f(D0, BF, D1, BC); f(X0 - w, 0, X1 + w, LF);
  for (const [s, x] of [[-1, X0 - w], [1, X1 + w]]) S.quad([x, 0, 0], [x, 0, DEEP], [x, TOP, DEEP], [x, TOP, 0], { ...SIDING, keep: true, tex: (a, y) => (y % 0.8 < 0.12 ? -1 : 0) }, [s, 0, 0]);
  const e = X1 + 1.1, y = TOP - 0.05;
  S.tri([-e + 0.5, y, -0.3], [e - 0.5, y, -0.3], [0, APEX - 0.3, -0.3], { ...SIDING, keep: true, tex: (x, v) => (v % 0.7 < 0.11 ? -1 : 0) }, [0, 0, -1]);
  for (const s of [-1, 1]) { const a = [s * e, y - 0.35, -0.7], b = [0, APEX, -0.7], t = 0.62; S.quad(a, b, [0, APEX + t, -0.7], [s * (e + 0.2), y - 0.35 + t * 0.8, -0.7], { ...ROOF, keep: true, tex: (x) => (((x * s + 40) % 1.1) < 0.14 ? -1.2 : 0.4) }, [0, 0, -1]); S.quad([s * (e + 0.2), y - 0.35 + t * 0.8, -0.7], [0, APEX + t, -0.7], [0, APEX + t, DEEP + 0.5], [s * (e + 0.2), y - 0.35 + t * 0.8, DEEP + 0.5], { ...ROOF, keep: true }, [s * 0.32, 0.94, 0]); }
  panel(S, -0.95, TOP + 0.55, 0.95, TOP + 2.45, -0.34, (u, v) => { const d = hypot(u - 0.5, v - 0.5); return d > 0.5 ? null : d > 0.4 || abs(u - 0.5) < 0.05 || abs(v - 0.5) < 0.05 ? 0xfff0d0 : v > u ? 0xffc868 : 0xf8a050; });
  box(S, 4.6, 17.4, 3, 6.2, 21, 4.4, SIDING, (x, v, z) => ((floor(v / 0.5) & 1) ^ (floor((x + z) / 0.6) & 1) ? -0.6 : 0)); box(S, 4.4, 20.8, 2.8, 6.4, 21.3, 4.6, CUT);
}
/** a room: back wall, two sides, floor, ceiling */
function room(S, x0, x1, y0, y1, wall, floorM, floorTex, o = {}) {
  const wt = (u, y) => { const v = y - y0; return v < 0.55 ? { c: o.skirt ?? 0xf4dcc4 } : v < 0.68 ? -1 : o.paper ? o.paper(u, v) : 0; };
  S.quad([x0, y0, DEEP], [x1, y0, DEEP], [x1, y1, DEEP], [x0, y1, DEEP], { ...wall, keep: true, tex: (x, y) => { const e = o.hole?.(x, y - y0); return e ? null : wt(x, y); } }, [0, 0, -1]);
  S.quad([x0, y0, 0], [x0, y0, DEEP], [x0, y1, DEEP], [x0, y1, 0], { ...wall, keep: true, tex: (x, y, z) => o.left?.(z, y - y0) ?? wt(z, y) }, [1, 0, 0]); S.quad([x1, y0, 0], [x1, y0, DEEP], [x1, y1, DEEP], [x1, y1, 0], { ...wall, keep: true, tex: (x, y, z) => o.right?.(z, y - y0) ?? wt(z, y) }, [-1, 0, 0]);
  if (o.ceiling) S.quad([x0, y1, 0], [x1, y1, 0], [x1, y1, DEEP], [x0, y1, DEEP], { ...wall, keep: true, tex: (x, y, z) => ({ c: z < 0.5 ? o.ceiling[1] : o.ceiling[0] }) }, [0, -1, 0]);
  S.quad([x0, y0, 0], [x1, y0, 0], [x1, y0, DEEP], [x0, y0, DEEP], { ...floorM, keep: true, tex: (x, y, z) => floorTex(x, z) }, [0, 1, 0]);
}
const planks = (x, z) => { const i = floor(x / 0.85), h = hash(i, floor((z + hash(i, 1) * 4) / 3.4)); return (((x / 0.85) % 1 + 1) % 1 < 0.09 ? -1 : 0) + (h > 0.7 ? 0.5 : h < 0.25 ? -0.5 : 0); };

// ---- downstairs: her country
function downstairs(S, o) {
  S.light = { lamp: [1, 5.6, -0.5], glow: 0.72, reach: 15, day: 0.5, dir: [-0.2, 0.7, -0.6], haze: 0, near: 1e6, far: 2e6, most: 0 };
  room(S, X0, X1, LF, LC, HONEY, WOOD, (x, z) => (x < -1.9 ? { c: (floor(x / 1.05) + floor(z / 1.05)) & 1 ? 0xf0dcb8 : 0xb87060 } : planks(x, z)), { paper: (u, v) => (v < 2.6 ? (((u + 40) % 0.7) < 0.1 ? -0.8 : -0.5) : v < 2.75 ? 1 : 0) });
  // kitchen
  box(S, -7.9, LF, 4.6, -5.7, LF + 5.2, 7.9, METAL, (x, y, z, f) => (f !== 'f' ? 0 : abs(y - LF - 3.3) < 0.07 ? -2 : x > -6.25 && x < -6.08 && (y < LF + 3 ? y > LF + 1.8 : y > LF + 3.6 && y < LF + 4.6) ? -1.6 : 0.3));
  if (o.note !== false) panel(S, -7.62, LF + 3.55, -6.4, LF + 4.9, 4.5, (u, v) => (NO(u, v) ? 0xe03c48 : PAD((u - 0.12) / 0.76, 1 - (v - 0.2) / 0.6) && u > 0.12 && u < 0.88 && v > 0.2 && v < 0.8 ? 0x2c2454 : 0xfffaf0));
  box(S, -5.6, LF, 5.4, -2.1, LF + 2.35, 7.9, PINE, (x, y, z, f) => (f === 't' ? { c: 0xf4ecd8 } : y > LF + 2.1 ? { c: 0xd8ccc0 } : ((x + 5.6) % 1.17) < 0.09 ? -1.4 : abs((x + 5.6) % 1.17 - 0.95) < 0.07 && abs(y - LF - 1.6) < 0.2 ? { c: 0xffe49c } : 0));
  box(S, -5.6, LF + 4.4, 6.7, -4.4, LC, 7.9, PINE, (x, y) => (y < LF + 4.55 ? -1 : 0)); box(S, -3.2, LF + 4.4, 6.7, -2.1, LC, 7.9, PINE, (x, y) => (y < LF + 4.55 ? -1 : 0));
  panel(S, -4.25, LF + 3.3, -3.35, LF + 5.7, 7.9, (u, v) => (min(u, 1 - u) < 0.1 || min(v, 1 - v) < 0.05 || abs(v - 0.5) < 0.03 ? 0xfff4dc : v > 0.45 ? 0xb8407c : 0xf07c6c));
  tube(S, [-2.75, LF + 2.6, 6.4], [-2.75, LF + 2.95, 6.4], 0.36, 0.36, RED); tube(S, [-2.75, LF + 2.75, 6.4], [-2.2, LF + 3.05, 6.4], 0.1, 0.07, RED);
  // stairs up to the hall
  for (let i = 0; i < 9; i++) { const x = 2.75 - i * 0.5; box(S, x - 0.5, LF, 6.2, x, LF + 0.72 * (i + 1), 7.95, WOOD, (a, y, z, f) => (f === 't' ? 1 : y > LF + 0.72 * (i + 1) - 0.14 ? 1.3 : -0.6)); }
  // the couch, a lamp, pictures
  box(S, 3.7, LF + 0.3, 4.6, 7.5, LF + 1.6, 7.4, SEAT, (x, y, z, f) => (f === 'f' && abs((x - 5.6)) < 0.06 ? -1.4 : 0)); box(S, 3.7, LF + 1.5, 6.5, 7.5, LF + 3.1, 7.5, SEAT, (x) => (abs(x - 5.6) < 0.06 ? -1.4 : -0.2)); for (const x of [3.7, 7.5]) tube(S, [x, LF + 1.75, 4.9], [x, LF + 1.75, 7.2], 0.42, 0.42, SEAT);
  for (let i = 0; i < 5; i++) S.ball([7.4, LF + 4.7 - i * 0.14, 5.6], 0.3 + i * 0.1, flat(i > 2 ? 0xfff4c0 : 0xffd078)); tube(S, [4.5, LF + 2.1, 5.9], [4.9, LF + 2.3, 5.9], 0.5, 0.5, QUILT);
  for (const [x, y, w, h, a, b] of [[4.2, 4.1, 1.3, 1.6, 0x4c8c8c, 0xf8c070], [5.9, 4.5, 1.5, 1.1, 0xd05858, 0x402c5c]]) panel(S, x, LF + y, x + w, LF + y + h, 7.9, (u, v) => (min(u, 1 - u) < 0.1 || min(v, 1 - v) < 0.1 ? 0x74384c : v > 0.42 + 0.2 * sin(u * 6) ? b : a));
  S.limb([7.7, LF, 5.8], [7.7, LF + 3.9, 5.8], 0.1, 0.1, DARK); 
  if (!o.dogOut) for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; S.ball([-4.0 + cos(a) * 1.35, LF + 0.32, 2.2 + sin(a) * 0.8], 0.32, SEAT); }
  o.downstairs?.(S);
  for (const [x, y, z, r, k] of [[7.45, LF + 4.3, 5, 34, 0.26]]) { const [sx, sy, Z, q] = S.project([x, y, z]); S.glow(sx, sy, r * q / 15, 0xffb050, k, { from: 0, steps: 7 }); }
}

// ---- upstairs
/** the hall behind the bedroom door */
const DOOR = { x0: -7.6, x1: -4.9, h: 6.3 };
function bedroom(S, o) {
  const lamp = { lamp: [-1.2, BC - 2.2, -1.5], glow: 0.74, reach: 17, day: 0.5, dir: [-0.3, 0.7, -0.6], haze: 0, near: 1e6, far: 2e6, most: 0 };
  const open = o.door ?? 0, inDoor = (x, v) => x > DOOR.x0 && x < DOOR.x1 && v < DOOR.h;
  S.light = { ...lamp, lamp: [-5, BF + 6, 10], reach: 12 };
  if (open > 0) { S.quad([DOOR.x0 - 1, BF, 12.5], [DOOR.x1 + 2, BF, 12.5], [DOOR.x1 + 2, BC, 12.5], [DOOR.x0 - 1, BC, 12.5], { ...HONEY, keep: true, tex: (x, y) => (y - BF < 2.8 ? -0.8 : 0.4) }, [0, 0, -1]); S.quad([DOOR.x0 - 1, BF, 8], [DOOR.x1 + 2, BF, 8], [DOOR.x1 + 2, BF, 12.5], [DOOR.x0 - 1, BF, 12.5], { ...WOOD, keep: true }, [0, 1, 0]); }
  o.hall?.(S); S.light = lamp;
  room(S, X0, D0, BF, BC, PAPER, WOOD, planks, { ceiling: [0x34346c, 0x28285c], skirt: 0xc8c4dc, hole: (x, v) => open > 0 && inDoor(x, v), paper: (u, v) => { const a = floor(u / 1.5), b = floor(v / 1.5 + (a & 1) * 0.5), p = ((u / 1.5) % 1 + 1) % 1 - 0.5, q = ((v / 1.5 + (a & 1) * 0.5) % 1 + 1) % 1 - 0.5; return abs(p) + abs(q) < 0.13 ? 1 : 0; },
    right: (z, v) => (z > 0.7 && z < 4.2 && v < 6.3 ? { c: z < 0.95 || z > 3.95 || v > 6.05 ? 0xf0d8d0 : (z > 1.35 && z < 3.5 && (abs(v - 1.6) < 1 || abs(v - 4.4) < 1.2)) ? 0xb48094 : 0xcc9ca4 } : null) });
  // the door, hinged on its left side
  for (const [a, b, c, d] of [[DOOR.x0 - 0.3, 0, DOOR.x0, DOOR.h + 0.3], [DOOR.x1, 0, DOOR.x1 + 0.3, DOOR.h + 0.3], [DOOR.x0, DOOR.h, DOOR.x1, DOOR.h + 0.3]]) box(S, a, BF + b, 7.82, c, BF + d, 7.98, CUT);
  { const w = DOOR.x1 - DOOR.x0, a = open * 1.35, P = (u, v) => [DOOR.x0 + cos(a) * w * u, BF + v, 7.9 - sin(a) * w * u]; S.quad(P(0, 0), P(1, 0), P(1, DOOR.h), P(0, DOOR.h), { ...mat([0x5c3050, 0x8c506c, 0xc07c88, 0xe8aca4, 0xffd8c4]), keep: true, tex: (x, y, z) => { const u = (a < 0.7 ? (x - DOOR.x0) / cos(a) : (7.9 - z) / sin(a)) / w, v = y - BF; return hypot((u - 0.9) * w, v - 3) < 0.19 ? { c: 0xffd868 } : u > 0.14 && u < 0.8 && (abs(v - 1.5) < 1 || abs(v - 4.4) < 1.4) ? -0.9 : 0; } }, a < 0.9 ? [0, 0, -1] : [0.9, 0, -0.4]); }
  // the window, over the bed
  box(S, 0.6, BF + 3.9, 7.75, 3.5, BF + 7.1, 7.98, CUT); panel(S, 0.85, BF + 4.15, 3.25, BF + 6.85, 7.7, (u, v) => (abs(u - 0.5) < 0.05 || abs(v - 0.5) < 0.04 ? 0xfff0d8 : hypot((u - 0.74) * 0.8, v - 0.76) < 0.11 ? 0xfff4c4 : v > 0.72 ? 0x44206c : v > 0.45 ? 0x8c327c : v > 0.2 ? 0xe05c74 : 0x3c1c58));
  // a dresser with the reason for all this on top
  box(S, -3.2, BF, 6.0, 0.1, BF + 2.75, 7.8, PINE, (x, y, z, f) => { if (f !== 'f') return 0.6; const v = (y - BF) % 0.92; return y - BF > 2.6 ? 0.8 : v < 0.09 ? -1.6 : abs(abs(x + 1.55) - 0.8) < 0.16 && abs(v - 0.5) < 0.09 ? { c: 0xffe49c } : 0; });
  box(S, -3.1, BF + 2.95, 6.7, 0, BF + 5.3, 7.3, DARK); panel(S, -2.9, BF + 3.15, -0.2, BF + 5.1, 6.65, (u, v) => screen(u, v, o.screen ?? 'play', o.t ?? 0));
  box(S, -0.85, BF + 2.75, 6.1, -0.1, BF + 3.0, 6.6, WHITE);
  for (const [x0, y0, x1, y1, fn] of [[-4.35, 5.0, -3.25, 6.6, (u, v) => (hypot(u - 0.5, (v - 0.55) * 1.3) < 0.27 ? 0xffd868 : hypot(u - 0.5, (v - 0.55) * 1.3) < 0.4 && abs(v - 0.55 - (u - 0.5) * 0.4) < 0.08 ? 0xfc8060 : 0x20245c)], [-1.1, 5.9, 0.15, 7.1, (u, v) => (v < 0.3 + 0.25 * abs(sin(u * 7)) ? 0x248454 : v < 0.62 + 0.14 * sin(u * 4) ? 0x5c40a4 : 0xffa840)]]) panel(S, x0, BF + y0, x1, BF + y1, 7.9, (u, v) => (min(u, 1 - u, v, 1 - v) < 0.05 ? 0xfff4dc : fn(u, v)));
  // the rug
  S.quad([-3.6, BF + 0.03, 0.4], [-0.1, BF + 0.03, 0.4], [-0.1, BF + 0.03, 5], [-3.6, BF + 0.03, 5], { ...ROSE, keep: true, tex: (x, y, z) => { const e = min(x + 3.6, -0.1 - x, z - 0.4, 5 - z); return e < 0.2 ? { c: 0xffdcb0 } : e < 0.55 ? 0.8 : e < 0.7 ? { c: 0xffdcb0 } : 0; } }, [0, 1, 0]);
  // the bed
  const b = BED; box(S, b.x0, BF + 0.3, b.z0, b.x1, BF + 0.95, b.z1, PINE); for (const x of [b.x0 + 0.15, b.x1 - 0.15]) { S.limb([x, BF, b.z0], [x, BF + 2.0, b.z0], 0.2, 0.2, PINE); S.ball([x, BF + 2.15, b.z0], 0.28, PINE); }
  box(S, b.x0, BF + 0.4, b.z1 - 0.1, b.x1, BF + 3.4, b.z1 + 0.3, PINE); box(S, b.x0 + 0.1, BF + 0.9, b.z0 + 0.25, b.x1 - 0.1, b.y, b.z1 - 0.1, QUILT, (x, y, z, f) => { const i = floor((x - b.x0 - 0.1) / 0.75), j = floor(((f === 'f' ? y : z)) / 0.85); return f === 't' && z > 5.8 ? { c: 0xfff4e4 } : ((i + j) & 1 ? 0.7 : -0.7); });
  if (!o.pillowsGone) tube(S, [1.3, b.y + 0.3, 6.5], [2.7, b.y + 0.3, 6.5], 0.45, 0.45, WHITE);
  // a string of lights along the ceiling
  for (let i = 0; i < 13; i++) { const u = i / 12, x = X0 + 0.4 + u * (D0 - X0 - 0.8), y = BC - 0.5 - 0.75 * abs(sin(u * PI * 3)), P = [x, y, 7.4], c = [0xffd868, 0xfc8060, 0x84d468, 0x9cacf4][i % 4]; const [sx, sy, Z] = S.project(P); S.put(Math.round(sx), Math.round(sy), Z, c); S.put(Math.round(sx), Math.round(sy) + 1, Z, c); S.put(Math.round(sx) + 1, Math.round(sy), Z, c); S.put(Math.round(sx) + 1, Math.round(sy) + 1, Z, 0xfffaf0); S.glow(sx, sy, 9, c, 0.3, { steps: 3 }); }
  // the lamp
  S.limb([-1.2, BC, 3], [-1.2, BC - 1.1, 3], 0.05, 0.05, DARK); for (let i = 0; i < 5; i++) S.ball([-1.2, BC - 1.0 - i * 0.09, 3], 0.2 + i * 0.09, ORANGE); S.ball([-1.2, BC - 1.5, 3], 0.27, flat(0xfffad8));
  if (o.pillows) pillows(S, o.pillows); if (o.post) post(S, o); if (o.ballot) ballot(S, o); if (o.flag) flag(S, o.flagAt ?? FLAG, { ...o.flag, t: o.t }); 
  o.cast?.(S);
  { const [x, y, Z, k] = S.project([-1.2, BC - 1.5, 3]); S.glow(x, y, k * 6, 0xffa048, 0.13, { steps: 8 }); const [a, c, , q] = S.project([-1.55, BF + 4.1, 6.6]); if (o.screen !== 'off') S.glow(a, c, q * 3, 0x58c8f0, 0.2, { steps: 5 }); }
}
/** the game: a small hill, a small hero, a coin always just out of reach. Ours, not anybody's */
function screen(u, v, kind, t) {
  if (kind === 'off') return v > 0.9 - u * 0.5 && v < 1.02 - u * 0.5 ? 0x443c6c : 0x1c1838; const i = floor(u * 26), j = floor(v * 18);
  if (kind === 'ban') return NO(clamp((u - 0.5) * 1.3 + 0.5, 0, 1), v) ? 0xfc5058 : 0x2c1444;
  if (j < 4) return j === 3 ? 0x84d468 : (i + j) & 1 ? 0xb46c44 : 0x9c5444; if (i > 14 && i < 20 && j < 7) return j === 6 ? 0x84d468 : 0xb46c44; if (i > 6 && i < 10 && j < 8) return j < 6 ? 0xe85048 : 0xfcc484; if (hypot(i - 17, j - 11 - floor(t * 2) % 2) < 1.8) return 0xffe45c; if (hypot((i - 22) / 2.2, j - 14) < 1.1 || hypot((i - 4) / 2.4, j - 13) < 1.1) return 0xf4fffa; return 0x50b8e8;
}

// ---- what the nation builds
export const FLAG = [BED.x1 - 0.45, BED.y, 2.5];
/** at: the foot of the pole. icon 'pad' on red, 'bear' on green */
export function flag(S, at, { icon = 'pad', h = 6.6, w = 2.75, t = 0, dir = -1, lean = 0 } = {}) {
  const top = [at[0] + lean * h, at[1] + h, at[2]]; tube(S, at, top, 0.13, 0.11, WOOD); S.ball(top, 0.24, mat([0xb87c18, 0xecb428, 0xffdc58, 0xfff4a0]));
  const fh = w * 0.7, N = 14, m = icon === 'pad' ? RED : GREEN, art = icon === 'pad' ? PAD : BEAR, P = (u, v) => [top[0] + dir * (0.1 + u * w) - lean * (1 - v) * fh, top[1] - 0.25 - (1 - v) * fh - u * u * 0.32 + sin(u * 6 - t * 5) * 0.1 * u, at[2] + sin(u * 7 - t * 5) * 0.24 * u];
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, A = P(a, 0), B = P(b, 0), C = P(b, 1), D = P(a, 1), sl = (B[2] - A[2]) / (w / N); S.quad(A, B, C, D, { ...m, keep: true, tex: (x, y) => { const k = (x - A[0]) / (B[0] - A[0] || 1e-6), u = a + (b - a) * k, y0 = A[1] + (B[1] - A[1]) * k, v = (y - y0) / fh, q = dir < 0 ? 1 - u : u, bx = icon === 'pad' ? (q - 0.17) / 0.66 : (q - 0.31) / 0.38, by = icon === 'pad' ? (1 - v - 0.18) / 0.66 : (1 - v - 0.12) / 0.76; return bx >= 0 && bx < 1 && by >= 0 && by < 1 && art(bx, by) ? { c: sl * dir > 0.35 ? 0xd8c8d0 : 0xfffaf0 } : sl * dir * -1.1; } }, [0, 0.2, -1]); }
}
const PILLOW = [WHITE, QUILT, mat([0x24407c, 0x3c6cb0, 0x64a0dc, 0xa0d4f8, 0xe0f8ff]), mat([0x7c4c10, 0xb87c18, 0xecb428, 0xffdc58, 0xfff4a0]), mat([0x3c2470, 0x5c40a4, 0x8468d0, 0xb098f0, 0xdcccff]), SEAT];
/** n 0..1 of the wall is up. It stands across the door */
export function pillows(S, n = 1) {
  for (let q = 0; q < Math.round(n * PILE.length); q++) pillow(S, q, PILE[q]);
}
/** where the eight pillows of the wall belong */
export const PILE = [[-7.5, -5.95, -4.95], [-6.95, -5.35], [-7.45, -5.9, -4.95]].flatMap((r, j) => r.map((x) => [x, BF + 0.48 + j * 0.86, 3.1 - j * 0.05]));
/** pillow q with its middle at P, turned by a */
export function pillow(S, q, P, a = (hash(q, 7) - 0.5) * 0.4) {
  const m = PILLOW[(q * 5 + 1) % 6], c = cos(a) * 0.55, d = sin(a) * 0.55, A = [P[0] - c, P[1] - d, P[2]], st = q % 3 === 0;
  tube(S, A, [P[0] + c, P[1] + d, P[2]], 0.47, 0.47, m, { paint: st ? (X, Y) => (floor(((X - A[0]) * c + (Y - A[1]) * d) / 0.55 / 0.36 + 9) & 1 ? null : WHITE) : null });
}
/** a removal box stood on end, a striped pole, a bowl */
export function post(S, o = {}) {
  const x0 = -4.35, x1 = -2.1, z = 1.2, m = CARD, F = BF + (o.postY ?? 0), y1 = F + 4.35;
  S.quad([x0, F, z + 1.9], [x1, F, z + 1.9], [x1, y1, z + 1.9], [x0, y1, z + 1.9], { ...m, keep: true, tex: () => -1.6 }, [0, 0, -1]); for (const [x, n] of [[x0, 1], [x1, -1]]) S.quad([x, F, z], [x, F, z + 1.9], [x, y1, z + 1.9], [x, y1, z], { ...m, keep: true, tex: () => -0.6 }, [n, 0, 0]);
  for (const [a, b] of [[x0 - 0.12, x0 + 0.14], [x1 - 0.14, x1 + 0.12]]) box(S, a, F, z - 0.05, b, y1, z + 0.1, m, () => 0.4);
  box(S, x0 - 0.3, y1, z - 0.3, x1 + 0.3, y1 + 0.95, z + 2, m, (x, y, z2, f) => (f === 't' ? 0.8 : y < y1 + 0.1 ? -1 : 0)); panel(S, (x0 + x1) / 2 - 0.42, y1 + 0.1, (x0 + x1) / 2 + 0.42, y1 + 0.86, z - 0.36, (u, v) => (hypot(u - 0.5, (v - 0.3) * 1.2) < 0.24 || [[0.14, 0.58], [0.38, 0.84], [0.62, 0.84], [0.86, 0.58]].some(([a, b]) => hypot(u - a, v - b) < 0.13) ? 0x5c2028 : null));
  if (o.guard !== false) dog(S, { at: [(x0 + x1) / 2, BF, z + 0.95], sit: true, helmet: true, s: 1, ...(o.guard ?? {}) });
}
export const BALLOT = [-0.95, BF, 0.55];
/** a shoe box with a slot, on a stool */
export function ballot(S, o = {}) {
  const [x, , z] = BALLOT, y = BF + (o.ballotY ?? 0); for (const e of [-0.55, 0.55]) S.limb([x + e, y, z], [x + e * 0.8, y + 1.3, z], 0.12, 0.12, WOOD); box(S, x - 0.8, y + 1.3, z - 0.3, x + 0.8, y + 1.5, z + 0.9, WOOD, (a, b, c, f) => (f === 't' ? 0.5 : 0));
  box(S, x - 0.7, y + 1.5, z - 0.2, x + 0.7, y + 2.65, z + 0.8, mat([0x3c5888, 0x6490bc, 0x9cc8e4, 0xd4f0fc, 0xf8ffff]), (a, b, c, f) => (f === 't' ? (abs(c - z - 0.3) < 0.13 && abs(a - x) < 0.42 ? { c: 0x20184c } : 0.6) : b > y + 2.4 ? -1 : 0));
  panel(S, x - 0.36, y + 1.6, x + 0.36, y + 2.32, z - 0.26, (u, v) => (abs(v - (u < 0.36 ? 0.62 - u * 1.2 : u * 1.15 - 0.22)) < 0.17 && u > 0.05 && u < 0.98 ? 0xe03c48 : null));
  const s = o.slip ?? 0.6; if (s > 0) S.quad([x - 0.3, y + 2.62, z + 0.3], [x + 0.3, y + 2.62, z + 0.3], [x + 0.36, y + 2.62 + s, z + 0.3], [x - 0.24, y + 2.62 + s, z + 0.3], flat(0xfffaf0), [0, 0, -1]);
}

// ---- the closet: the next country
export const SUITCASE = [6.35, BF + 1.75, 2.6];
function closet(S, o) {
  const k = o.closet ?? 0; S.light = { lamp: [6.2, BC - 2.4, 1.6], glow: 0.35 + 0.42 * k, reach: 15, day: 0.25 + 0.3 * k, dir: [-0.3, 0.7, -0.6], haze: 0, near: 1e6, far: 2e6, most: 0 };
  room(S, D1, X1, BF, BC, ROSE, WOOD, planks, { ceiling: k > 0.5 ? [0x9c4860, 0x7c3458] : [0x44203c, 0x381838], skirt: k > 0.5 ? 0xf0c8b8 : 0x8c5870, paper: (u, v) => (((u + 40) % 1.1) < 0.12 ? -0.9 : 0) });
  box(S, D1, BF + 6.9, 5, X1, BF + 7.15, 8, PINE); for (const [x, w, h, m] of [[4.6, 1.3, 1.0, CARD], [6.1, 1.6, 0.7, SEAT]]) box(S, x, BF + 7.15, 5.4, x + w, BF + 7.15 + h, 7, m); tube(S, [D1, BF + 6.3, 6], [X1, BF + 6.3, 6], 0.1, 0.1, METAL);
  [[4.75, NAVY, 3.0], [5.35, ORANGE, 2.3], [6.95, mat([0x3c2470, 0x5c40a4, 0x8468d0, 0xb098f0]), 2.7], [7.6, WHITE, 3.3], [6.15, SEAT, 2.4]].forEach(([x, m, h]) => { S.limb([x, BF + 6.3, 6], [x, BF + 5.95, 6], 0.05, 0.05, METAL); tube(S, [x, BF + 5.6, 6], [x, BF + 5.9 - h, 6], 0.2, 0.42, m); tube(S, [x - 0.2, BF + 5.6, 5.9], [x - 0.42, BF + 4.2, 5.8], 0.17, 0.17, m); });
  box(S, 4.6, BF, 4.2, 5.6, BF + 0.7, 5.8, CARD, (x, y) => (y > BF + 0.5 ? 0.7 : 0)); box(S, 4.7, BF + 0.7, 4.3, 5.6, BF + 1.3, 5.7, WHITE, (x, y) => (y > BF + 1.12 ? 0.7 : -0.4));
  const c = SUITCASE; box(S, c[0] - 1.55, BF, c[2] - 0.9, c[0] + 1.5, BF + 0.95, c[2] + 1.0, mat([0x143c50, 0x1c5c68, 0x308c80, 0x5cb898, 0xa0dcb0]), (x, y, z, f) => (f === 'f' && (abs(abs(x - c[0]) - 0.95) < 0.11) ? { c: 0x743840 } : f === 'f' && abs(y - BF - 0.5) < 0.05 ? -1.5 : 0));
  box(S, c[0] - 1.4, BF + 0.95, c[2] - 0.75, c[0] + 1.35, c[1], c[2] + 0.9, QUILT, (x, y, z, f) => (f === 'f' && abs(y - BF - 1.35) < 0.05 ? -1.5 : f === 'f' && abs(abs(x - c[0]) - 0.8) < 0.1 ? { c: 0xfff0d0 } : 0));
  S.limb([6.2, BC, 4], [6.2, BC - 0.5, 4], 0.04, 0.04, DARK); S.ball([6.2, BC - 0.7, 4], 0.27, flat(k > 0.5 ? 0xfffad8 : 0x8c7088));
  if (o.flag2) flag(S, [c[0] + 1.2, c[1], c[2] - 0.1], { icon: 'bear', ...o.flag2, t: o.t }); o.closetCast?.(S);
  if (k > 0.3) { const [x, y, , q] = S.project([6.2, BC - 0.7, 4]); S.glow(x, y, q * 5.5, 0xffb058, 0.26 * k, { steps: 7 }); }
}

// ---- cameras
export const WIDE = { p: [0, 16, -34], yaw: 0, pitch: 0, f: 517, cx: 135, cy: 162 };
/** the shot that opens the film on you, and closes it on him: same lens, same distance, another room */
export const PLANT = (x, y) => ({ p: [x, y + 6, -13], yaw: 0, pitch: 0, f: 517, cx: 135, cy: 118 });
export function house(S, o = {}) { S.look(o.cam ?? WIDE); outside(S, o); o.yard?.(S); shell(S); downstairs(S, o); closet(S, o); bedroom(S, o); S.contour(0.5, 0.55, 9 - S.p[2]); o.after?.(S); }
