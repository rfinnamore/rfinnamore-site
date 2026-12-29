// Everything here is made of boxes. A node is a place with its own three directions; a cube is six faces hung on a node, painted by the texel;
// a World is a map of blocks that only draws the faces you could see. 1 unit is 1 block, y up, z into the picture, the ground's top is y = 0.
import { hash, mix } from './canvas.js';
const { sin, cos, floor, abs, min, max, hypot } = Math, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], rot = (a, b, t) => { const c = cos(t), s = sin(t); return [[a[0] * c + b[0] * s, a[1] * c + b[1] * s, a[2] * c + b[2] * s], [b[0] * c - a[0] * s, b[1] * c - a[1] * s, b[2] * c - a[2] * s]]; };
export const mat = (ramp, o = {}) => ({ ramp, amb: 0.3, day: 0.62, lamp: 0.42, wrap: 0.3, ...o });
/** x to the right of the picture, y up, z towards us */
export class Node {
  constructor(o, s = 1, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, -1]) { Object.assign(this, { o, s, X, Y, Z }); }
  pt(x, y, z) { const { o, s, X, Y, Z } = this; return [o[0] + (X[0] * x + Y[0] * y + Z[0] * z) * s, o[1] + (X[1] * x + Y[1] * y + Z[1] * z) * s, o[2] + (X[2] * x + Y[2] * y + Z[2] * z) * s]; }
  /** a new node at (x, y, z) of this one. yaw: + turns to the right of the picture, nod: + looks down, tilt: + leans to the right */
  at(x, y, z, { yaw = 0, nod = 0, tilt = 0, s = 1 } = {}) { let { X, Y, Z } = this; if (yaw) [Z, X] = rot(Z, X, yaw); if (nod) [Y, Z] = rot(Y, Z, nod); if (tilt) [Y, X] = rot(Y, X, tilt); return new Node(this.pt(x, y, z), this.s * s, X, Y, Z); }
}
const FACES = [['f', 0, 0, 1], ['b', 0, 0, -1], ['l', -1, 0, 0], ['r', 1, 0, 0], ['t', 0, 1, 0], ['u', 0, -1, 0]];
/** skin(face, u, v, w, h): u, v in units from the face's lower left as you look at it. Gives a colour, a material, [material, tone], or null for a hole */
export function cube(S, n, x0, y0, z0, x1, y1, z1, skin, only) {
  const P = (x, y, z) => n.pt(x, y, z);
  for (const [f, a, b, c] of FACES) {
    if (only && !only.includes(f)) continue; const N = [0, 1, 2].map((i) => n.X[i] * a + n.Y[i] * b + n.Z[i] * c), q = P(a > 0 ? x1 : x0, b > 0 ? y1 : y0, c > 0 ? z1 : z0); if (N[0] * (q[0] - S.p[0]) + N[1] * (q[1] - S.p[1]) + N[2] * (q[2] - S.p[2]) >= 0) continue;
    const [A, B, C, D, U, V, w, h] = f === 'f' ? [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), n.X, n.Y, x1 - x0, y1 - y0] : f === 'b' ? [P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0), n.X.map((v) => -v), n.Y, x1 - x0, y1 - y0] : f === 'l' ? [P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0), n.Z, n.Y, z1 - z0, y1 - y0] : f === 'r' ? [P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), n.Z.map((v) => -v), n.Y, z1 - z0, y1 - y0] : f === 't' ? [P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0), n.X, n.Z.map((v) => -v), x1 - x0, z1 - z0] : [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), n.X, n.Z, x1 - x0, z1 - z0];
    S.quad(A, B, C, D, paint(S, (X, Y, Z) => { const d = [X - A[0], Y - A[1], Z - A[2]]; return skin(f, min(w - 1e-4, max(0, dot(d, U) / n.s)), min(h - 1e-4, max(0, dot(d, V) / n.s)), w, h, X, Y, Z); }), N);
  }
}
const paint = (S, fn) => ({ ramp: [0, 0], keep: true, tex: (x, y, z, N, Z) => { const r = fn(x, y, z); if (r == null) return null; if (typeof r === 'number') return { c: r }; const m = r.ramp ? r : r[0]; return { c: S.tone(m, S.lit(x, y, z, N[0], N[1], N[2], m) * (m.ramp.length - 1) + (r.ramp ? 0 : r[1]), Z) }; } });
/** one material all over; edge darkens its rim a little */
export const plain = (m, off = 0) => () => [m, off];

// ---------------------------------------------------------------- what the world is made of. Eight texels to a block
const T = 8, tx = (u) => floor(u * T);
export const M = {
  grass: mat([0x14444c, 0x1c6450, 0x2f8c50, 0x58b450, 0x94d858, 0xd0f078]), dirt: mat([0x3c1c38, 0x5c2c40, 0x844448, 0xa86450, 0xcc8c64]), stone: mat([0x2c2850, 0x444470, 0x646c90, 0x8c98b0, 0xb8c8d0]), deep: mat([0x1c1840, 0x2c2858, 0x444070, 0x605c90]),
  plank: mat([0x5c2c3c, 0x8c4c44, 0xbc7c4c, 0xe0a85c, 0xf8d080, 0xffecb0]), log: mat([0x341c38, 0x542c40, 0x7c4844, 0xa46c50, 0xcc9868]), roof: mat([0x44143c, 0x742048, 0xa83450, 0xd85858, 0xf88c70]), leaf: mat([0x103c4c, 0x185c50, 0x2c8450, 0x54ac50, 0x98d45c]), bloom: mat([0x742858, 0xb44878, 0xe878a0, 0xffb0c0]),
  sand: mat([0x8c5c50, 0xc08c60, 0xe8bc78, 0xfce4a4]), wheat: mat([0x8c5020, 0xc88428, 0xf0bc3c, 0xffe878]), wool: mat([0x7c1c40, 0xb42c48, 0xe84850, 0xff8068]), white: mat([0x6c6490, 0xa49cc0, 0xd8d4e4, 0xfffaf4]), iron: mat([0x3c3c64, 0x64709c, 0x98a8c0, 0xccdce0, 0xf8fffc]),
  smoke: mat([0x34244c, 0x58406c, 0x846890, 0xb898b0, 0xe4ccd0]), gold: mat([0x7c4010, 0xb87018, 0xe8a428, 0xffd048, 0xffec90]), dark: mat([0x140e2c, 0x241c44, 0x3c3060]), ember: mat([0x2c0c28, 0x4c1430, 0x781c38, 0xa42c40, 0xcc4c4c]), glass: mat([0x3c74a4, 0x70b4d0, 0xb0e8f0, 0xf0fffc]),
};
const speck = (m, k = 0.6, salt = 0) => (f, u, v, w, h, X, Y, Z, id) => { const q = hash(tx(u) + id * 11, tx(v) + salt, id); return [m, q > 0.86 ? k : q < 0.14 ? -k : 0]; };
const boards = (m, rows = 2) => (f, u, v, w, h, X, Y, Z, id) => { const r = floor(v * rows), y = tx(v) % (T / rows), x = tx(u + (r % 2) * 0.5) % T; return [m, y === 0 ? -(rows < 3 ? 0.62 : 1) : x === 0 && hash(r, id, 6) > 0.62 ? -0.6 : hash(r, floor(Y * 2 + 0.02), floor((X + Z) / 3 + 0.13)) > 0.6 ? 0.3 : 0]; };
const LAVA = [0xd8402c, 0xf87830, 0xffb040, 0xffe878];
/** skins by name: (face, u, v, w, h, X, Y, Z, id, t) */
export const SKIN = {
  grass: (f, u, v, w, h, X, Y, Z, id) => { if (f === 't') { const q = hash(tx(u) >> 1, tx(v), id); return [M.grass, q > 0.9 ? 0.6 : q < 0.1 ? -0.5 : 0]; } const y = tx(v), edge = 5 + (hash(tx(u), id, 9) > 0.5 ? 1 : 0); return y > edge ? [M.grass, -0.4] : speck(M.dirt, 0.8)(f, u, v, w, h, X, Y, Z, id); },
  dirt: speck(M.dirt, 0.8), sand: speck(M.sand, 0.5), path: (f, u, v, w, h, X, Y, Z, id) => (f === 't' ? speck(M.sand, 0.7) : speck(M.dirt, 0.8))(f, u, v, w, h, X, Y, Z, id),
  stone: speck(M.stone, 0.7), deep: speck(M.deep, 0.7), ore: (f, u, v, w, h, X, Y, Z, id) => (hash(tx(u) >> 1, tx(v) >> 1, id) > 0.66 ? [id % 2 ? M.gold : M.glass, 0.6] : speck(M.deep, 0.7)(f, u, v, w, h, X, Y, Z, id)),
  cobble: (f, u, v, w, h, X, Y, Z, id) => { const r = tx(v) >> 1, x = tx(u) + (r % 2) * 2; return [M.stone, tx(v) % 4 === 0 || (x + (r > 1 ? 1 : 0)) % 4 === 0 ? -1.1 : hash(x >> 2, r >> 1, id) > 0.5 ? 0.4 : 0]; },
  plank: boards(M.plank), floor: boards(M.plank, 2), roof: (f, u, v, w, h, X, Y, Z, id) => { const r = floor(v * 2), y = tx(v) % 4, x = tx(u + (r % 2) * 0.25) % 4; return [M.roof, y === 0 ? -1 : x === 0 ? -0.7 : hash(r, id, tx(u) >> 2) > 0.6 ? 0.4 : 0]; }, log: (f, u, v) => (f === 't' || f === 'u' ? [M.plank, max(abs(u - 0.5), abs(v - 0.5)) > 0.36 ? -1.4 : tx(max(abs(u - 0.5), abs(v - 0.5)) * 2) % 2 ? -0.5 : 0.2] : [M.log, tx(u) % 3 === 0 ? -0.8 : hash(tx(u), tx(v) >> 1) > 0.8 ? 0.6 : 0]),
  leaf: (f, u, v, w, h, X, Y, Z, id) => { const q = hash(tx(u), tx(v), id); return [M.leaf, q > 0.72 ? 0.9 : q < 0.28 ? -0.9 : 0]; }, bloom: (f, u, v, w, h, X, Y, Z, id) => { const q = hash(tx(u) >> 1, tx(v) >> 1, id); return q > 0.7 ? [M.bloom, 0.5] : SKIN.leaf(f, u, v, w, h, X, Y, Z, id); },
  glass: (f, u, v) => { const a = tx(u), b = tx(v); return a === 0 || b === 0 || a === 7 || b === 7 ? [M.plank, 0.6] : a + b === 6 || a + b === 7 ? 0xf0fffc : 0x88c8e0; }, ember: speck(M.ember, 0.9), soot: speck(M.dark, 0.8),
  lava: (f, u, v, w, h, X, Y, Z, id, t = 0) => LAVA[floor(hash(floor(X * 4 + sin(t + Z) * 0.8), floor((f === 't' ? Z : Y + t) * 4), 4) * 3.99)], glow: (f, u, v, w, h, X, Y, Z, id) => { const q = hash(tx(u) >> 1, tx(v) >> 1, id); return q > 0.6 ? 0xfff4a8 : q > 0.25 ? 0xffc850 : 0xe88838; },
  portal: (f, u, v, w, h, X, Y, Z, id, t = 0) => { const q = sin(X * 3 + sin(Y * 2.2 + t * 2) * 1.6 + t) + sin(Y * 3.4 - t * 2 + Z * 3); return q > 1 ? 0xf0b0ff : q > 0.2 ? 0xc060f0 : q > -0.8 ? 0x8434d0 : 0x5820a0; }, frame: speck(M.dark, 0.9),
  wheat: (f, u, v) => (f === 't' ? null : hash(tx(u), 7) * 8 > tx(v) - 1 ? [M.wheat, tx(v) > 4 ? 0.8 : -0.4] : null),
};
const DIRS = { f: [0, 0, -1], b: [0, 0, 1], l: [-1, 0, 0], r: [1, 0, 0], t: [0, 1, 0], u: [0, -1, 0] }, seeThrough = new Set(['glass', 'wheat', 'portal']);
export class World {
  constructor() { this.m = new Map(); }
  set(x, y, z, k) { const q = x + ',' + y + ',' + z; k ? this.m.set(q, { x, y, z, k }) : this.m.delete(q); return this; }
  fill(x0, y0, z0, x1, y1, z1, k) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, typeof k === 'function' ? k(x, y, z) : k); return this; }
  get(x, y, z) { return this.m.get(x + ',' + y + ',' + z)?.k; }
  solid(x, y, z) { const k = this.get(x, y, z); return k && !seeThrough.has(k); }
  draw(S, t = 0, skip) {
    for (const b of this.m.values()) { if (skip?.(b)) continue; const { x, y, z, k } = b, open = Object.keys(DIRS).filter((f) => { const d = DIRS[f]; return !this.solid(x + d[0], y + d[1], z + d[2]) || skip?.({ x: x + d[0], y: y + d[1], z: z + d[2] }); }); if (!open.length) continue; const id = floor(hash(x, y, z) * 997), sk = SKIN[k], n = new Node([x + 0.5, y, z + 0.5]);
      const up = [this.solid(x - 1, y + 1, z), this.solid(x + 1, y + 1, z), this.solid(x, y + 1, z - 1), this.solid(x, y + 1, z + 1)];   // the corner a wall makes with the ground is darker
      const e = 0.14; cube(S, n, -0.5, 0, -0.5, 0.5, 1, 0.5, (f, u, v, w, h, X, Y, Z) => { const r = sk(f, u, v, w, h, X, Y, Z, id, t); if (r == null || typeof r === 'number') return r; let q = r[1]; if (f === 't' && ((up[0] && u < e) || (up[1] && u > 1 - e) || (up[2] && v < e) || (up[3] && v > 1 - e))) q -= 0.8; return [r[0], q]; }, open); }
  }
}
/** the camera: what stands at `at` is at (sx, sy) of the picture, k px to a block */
export const shoot = (S, { at, yaw = 0, pitch = -0.42, k = 24, sx = 135, sy = 240, D = 46 }) => { const F = [sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)]; S.look({ p: mad(at, F, -D), yaw, pitch, f: k * D, cx: sx, cy: sy }); };
/** a ragged puff of little cubes. m: ramp material, r: its size, n: how many */
export function puff(S, P, r, m, seed = 1, n = 9, q = 0.42) { for (let i = 0; i < n; i++) { const a = hash(i, seed) * 6.3, b = hash(i, seed, 2) * 2 - 1, d = r * (i ? 0.45 + hash(i, seed, 3) * 0.55 : 0), e = r * q * (1.25 - d / r * 0.55), c = Math.sqrt(1 - b * b); cube(S, new Node([P[0] + cos(a) * c * d, P[1] + b * d, P[2] + sin(a) * c * d]).at(0, 0, 0, { yaw: hash(i, seed, 5) * 1.5, nod: hash(i, seed, 6) }), -e, -e, -e, e, e, e, plain(m, 0.4)); } }
/** fire: white in the middle, orange, red, then smoke that goes up. u 0..1: how old */
export function fireball(S, P, r, u = 0.4, seed = 3) { for (let i = 0; i < 90; i++) { const a = hash(i, seed) * 6.3, b = hash(i, seed, 2) * 1.7 - 0.6, d = 0.15 + hash(i, seed, 3) * 0.95, c = Math.sqrt(max(0.05, 1 - b * b)), smoke = d > 0.78 && b > -0.1, q = d * r * (smoke ? 1.12 : 1), e = r * (0.09 + hash(i, seed, 4) * 0.11) * (smoke ? 1.15 : 1.35 - d * 0.5), n = new Node([P[0] + cos(a) * c * q, P[1] + b * q + (smoke ? u * 1.6 : 0), P[2] + sin(a) * c * q]).at(0, 0, 0, { yaw: hash(i, seed, 5) * 1.5, nod: hash(i, seed, 6) * 1.5 }), col = d < 0.42 ? [0xffffff, 0xfff8c0, 0xffec80] : d < 0.62 ? [0xffe878, 0xffc848, 0xf8a030] : [0xffa838, 0xf87830, 0xd84830]; cube(S, n, -e, -e, -e, e, e, e, smoke ? plain(M.smoke, 0.3) : (f) => col[f === 't' ? 0 : f === 'f' || f === 'l' ? 1 : 2]); } }
/** banded sky with square stars, a square sun or moon and slab clouds */
export function sky(S, ramp, { sun, moon, stars = 0, clouds = 0, cloud = 0xffffff, t = 0, top = 0, bottom = 470 } = {}) {
  const { W, H } = S, n = ramp.length - 1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = (y - top) / (bottom - top) * n + sin(x * 0.03 + 2) * 0.22, i = y * W + x, q = floor(v), d = v - q; S.c[i] = ramp[min(n, max(0, d > 0.86 && (x + y) % 2 ? q + 1 : q))]; S.z[i] = 1e8; if (stars && hash(x >> 1, y >> 1, 8) > 1 - stars && y < bottom * 0.7) S.c[i] = 0xfff4dc; }
  const sq = (x0, y0, w, h, c, a = 1) => { for (let y = max(0, y0); y < min(H, y0 + h); y++) for (let x = max(0, x0); x < min(W, x0 + w); x++) S.c[y * W + x] = a < 1 ? mix(S.c[y * W + x], c, a) : c; };
  if (sun) { const [x, y, r] = sun; sq(x - r - 8, y - r - 8, r * 2 + 16, r * 2 + 16, 0xffd070, 0.25); sq(x - r - 4, y - r - 4, r * 2 + 8, r * 2 + 8, 0xffe090, 0.4); sq(x - r, y - r, r * 2, r * 2, 0xfff4c0); } if (moon) { const [x, y, r] = moon; sq(x - r - 5, y - r - 5, r * 2 + 10, r * 2 + 10, 0xb0c0ff, 0.16); sq(x - r, y - r, r * 2, r * 2, 0xf0f4ff); sq(x - r + 3, y - r + 4, 5, 5, 0xc4ccec); sq(x + 2, y + 1, 4, 4, 0xc4ccec); }
  for (let i = 0; i < clouds; i++) { const y = 20 + floor(hash(i, 3) * 300), x = floor(((hash(i, 1) * 380 + t * (4 + i)) % 400) - 60), w = 30 + floor(hash(i, 2) * 40); sq(x, y, w, 8, cloud, 0.5); sq(x + 8, y - 6, w - 20, 6, cloud, 0.5); sq(x + 4, y + 8, w - 14, 4, cloud, 0.3); }
}
export { hypot };
