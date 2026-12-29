// The village: one set of parts, reused by every case. x right, y up, z away from us. A villager is about 4 high.
// THE RULE OF SNOW: it stopped at midnight. Unbroken snow means nobody has been there since. Footprints are always drawn on purpose, with `prints`.
import { hash, clamp, mix, smooth } from './canvas.js'; import { mat, tube, box, panel, lathe, flat } from './kit.js'; import { WOOD, IRON, BRASS, COAL, CREAM, loaf } from './cast.js';
const { sin, cos, abs, floor, min, max, hypot, PI } = Math;
export const SNOW = mat([0x44508c, 0x6c80b8, 0x9cb4dc, 0xcce0f4, 0xf0f8ff, 0xffffff], { amb: 0.26, day: 0.46, lamp: 0.24 });
const STONE = mat([0x28284c, 0x40446c, 0x606890, 0x868eb0, 0xb0b8d0, 0xd8e0ec]), PLANK = mat([0x34183c, 0x543048, 0x80504c, 0xac7850, 0xd4a068, 0xf0c890]), SLATE = mat([0x1c1c40, 0x2c305c, 0x444c7c]), TREE = mat([0x0c2840, 0x144050, 0x1c5c58, 0x348068]);
/** put a point of the world on a px of the picture, seen from distance D and from above by `down` radians */
export const aim = (P, D, down, cx, cy, f) => ({ p: [P[0], P[1] + sin(down) * D, P[2] - cos(down) * D], yaw: 0, pitch: -down, f, cx, cy });

// ---- sky and light
const SKIES = { dawn: [0xffd8a0, 0xffbc94, 0xf89c98, 0xd884a8, 0xa874b0, 0x7868ac, 0x5460a0], night: [0x3c4c94, 0x303c80, 0x242c6c, 0x1c2058, 0x141848, 0x100f38] };
export const LIGHT = {
  dawn: { lamp: [-30, 14, -24], glow: 0.5, reach: 120, day: 1, dir: [-0.45, 0.75, -0.5], haze: 0xe8a0a8, near: 26, far: 110, most: 0.7 }, night: { lamp: [-30, 40, -30], glow: 0.34, reach: 120, day: 0.55, dir: [-0.5, 0.7, -0.5], haze: 0x243070, near: 26, far: 110, most: 0.7 },
  fire: { lamp: [-5, 3, -3], glow: 1.1, reach: 13, day: 0.5, dir: [-0.3, 0.7, -0.6], haze: 0, near: 1e6, far: 2e6, most: 0 },
};
export function sky(S, kind = 'dawn', hz) { const { W, H } = S, R = SKIES[kind]; hz ??= S.project([0, 0, 400])[1]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = (hz - y) / 250 * R.length + sin(x * 0.02 + v0(y)) * 0.28, i = y * W + x; S.c[i] = R[clamp(floor(v), 0, R.length - 1)]; S.z[i] = 1e8; if (kind === 'night' && hash(x, y, 5) > 0.9975) S.c[i] = hash(x, y, 6) > 0.5 ? 0xd8e4ff : 0x7888c8; } S.light = LIGHT[kind]; }
const v0 = (y) => y * 0.03;

// ---- ground
/** a line of footprints from a to b */
export function trail(a, b, side = 0.24, step = 0.62) { const dx = b[0] - a[0], dz = b[1] - a[1], d = hypot(dx, dz), n = floor(d / step), u = dx / d, v = dz / d; return Array.from({ length: n }, (_, i) => { const e = i % 2 ? 1 : -1, t = (i + 0.5) * step; return { x: a[0] + u * t - v * side * e, z: a[1] + v * t + u * side * e, u, v }; }); }
/** snow. prints: footprints; shadows: [x, z, rx, rz]; trod: [x, z, rx, rz] snow many feet have walked on; edge(x, z) true where there is no ground */
export function snow(S, { y = 0, x0 = -40, x1 = 40, z0 = -9, z1 = 60, prints = [], shadows = [], trod = [], edge, m = SNOW, calm = 0.18 } = {}) {
  const tex = (x, _, z) => {
    if (edge?.(x, z)) return null; let t = (sin(x * 0.45 + z * 0.3) + sin(z * 0.8 - x * 0.2)) * calm;
    for (const [a, b, rx, rz] of shadows) if (((x - a) / rx) ** 2 + ((z - b) / rz) ** 2 < 1) t -= 1.3;
    for (const [a, b, rx, rz] of trod) { const d = ((x - a) / rx) ** 2 + ((z - b) / rz) ** 2; if (d < 1 && hash(floor(x * 3.1), floor(z * 2.3), 9) > 0.42 + d * 0.4) t -= 0.9; }
    for (const p of prints) { const a = x - p.x, b = z - p.z, f = a * p.u + b * p.v, s = -a * p.v + b * p.u; if (abs(f) < 0.3 && abs(s) < 0.2) { const q = (f / 0.29) ** 2 + (s / 0.17) ** 2; if (q < 1) t -= 1.9; } }
    return t; };
  S.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], { ...m, keep: true, tex }, [0, 1, 0]);
}
/** a soft bank of snow along an edge */
export const drift = (S, A, B, r, seed = 1) => { const d = hypot(B[0] - A[0], B[2] - A[2]), n = Math.ceil(d / (r * 0.6)); for (let i = 0; i <= n; i++) { const t = i / n; S.ball([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - r * 0.45, A[2] + (B[2] - A[2]) * t], r * (0.8 + hash(i, seed) * 0.35), SNOW, { squash: 0.8 }); } };
/** open water: dark, with the sky lying on it in broken lines. t moves them */
export function water(S, { y = -0.5, x0 = -40, x1 = 40, z0 = -9, z1 = 70, t = 0, night = false } = {}) {
  const R = night ? [0x10183c, 0x182858, 0x284078, 0x5878b0] : [0x163860, 0x1f4c78, 0x346c94, 0xe8a4a0];
  S.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], { ramp: [0], keep: true, clear: true, tex: (x, _, z) => { const b = floor(z * 1.5), q = x * 0.36 + hash(b, 2) * 9 + sin(t * 0.8 + b) * 0.25, h = hash(floor(q), b, 4), u = q - floor(q), l = h > 0.45 && u > 0.15 && u < 0.25 + h * 0.6 && abs(z * 1.5 - b - 0.5) < 0.24; return { c: l ? (h > 0.86 ? R[3] : R[2]) : (sin(z * 0.5 + x * 0.12) > 0.2 ? R[1] : R[0]) }; } }, [0, 1, 0]);
}

// ---- buildings
/** a cottage, gable to us. roof: snow, always whole */
export function house(S, x, z, { w = 6, h = 4, d = 6, peak = 3.2, wall = PLANK, lit = true, door = true, chimney = true, y = 0, win = 0xffc860 } = {}) {
  const x0 = x - w / 2, x1 = x + w / 2, T = (a, b) => (abs(a - x0) < 0.25 || abs(x1 - a) < 0.25 || abs(b - y - h) < 0.16 ? -1.3 : ((b - y) % 0.8) < 0.1 ? -0.7 : 0);
  box(S, x0, y, z, x1, y + h, z + d, wall, (a, b) => T(a, b)); S.tri([x0, y + h, z], [x1, y + h, z], [x, y + h + peak, z], { ...wall, keep: true, tex: (a, b) => T(a, b) }, [0, 0, -1]);
  const e = 0.7, k = peak / (w / 2), yo = y + h - e * k, F = z - 0.5, B = z + d + 0.3, th = 0.75;
  for (const s of [-1, 1]) { const A = [x + s * (w / 2 + e), yo, F], C = [x, y + h + peak, F], up = (P) => [P[0], P[1] + th, P[2]], bk = (P) => [P[0], P[1], B]; S.quad(up(A), up(C), up(bk(C)), up(bk(A)), { ...SNOW, keep: true }, [s * 0.5, 0.8, -0.1]); S.quad(A, C, up(C), up(A), { ...SNOW, keep: true, tex: () => -0.4 }, [0, 0.3, -1]); S.quad(A, up(A), up(bk(A)), bk(A), { ...SNOW, keep: true, tex: () => -0.6 }, [s, 0, 0]); }
  if (door) panel(S, x - 0.75, y, x + 0.75, y + 2.5, z - 0.03, (u, v) => (min(u, 1 - u) < 0.1 || v > 0.94 ? 0x3c2040 : hypot(u - 0.8, v - 0.45) < 0.07 ? 0xffd070 : (u * 4) % 1 < 0.12 ? 0x5c3040 : 0x8c4848));
  for (const s of door ? [-1, 1] : [0]) panel(S, x + s * w * 0.31 - 0.62, y + 1.4, x + s * w * 0.31 + 0.62, y + 2.7, z - 0.04, (u, v) => (min(u, 1 - u) < 0.1 || min(v, 1 - v) < 0.1 || abs(u - 0.5) < 0.05 || abs(v - 0.5) < 0.05 ? 0x3c2040 : lit ? (v > 0.5 ? win : 0xffe49c) : 0x34406c));
  if (chimney) { box(S, x + w * 0.2, y + h + 1, z + d * 0.5, x + w * 0.2 + 1, y + h + peak + 1.2, z + d * 0.5 + 1, STONE); box(S, x + w * 0.2 - 0.1, y + h + peak + 1.2, z + d * 0.5 - 0.1, x + w * 0.2 + 1.1, y + h + peak + 1.6, z + d * 0.5 + 1.1, SNOW); }
}
export function pine(S, x, z, h = 7, y = 0) { S.limb([x, y, z], [x, y + 1.2, z], 0.3, 0.3, PLANK); for (let i = 0; i < 4; i++) { const b = y + 0.9 + i * h * 0.21, r = h * 0.27 * (1 - i * 0.21); lathe(S, [x, b, z], [x, b + h * 0.33, z], [[0, r], [1, 0.02]], TREE, { N: 12 }); lathe(S, [x, b + h * 0.13, z], [x, b + h * 0.34, z], [[0, r * 0.66], [1, 0.02]], SNOW, { N: 12 }); } }
/** the bell itself, hung from P */
export function bell(S, P, s = 1, swing = 0) { const D = [sin(swing), -cos(swing), 0], at = (k) => [P[0] + D[0] * k * s, P[1] + D[1] * k * s, P[2]]; tube(S, P, at(0.35), 0.16 * s, 0.16 * s, IRON); lathe(S, at(0.3), at(2.5), [[0, 0.1 * s], [0.05, 0.55 * s], [0.2, 0.78 * s], [0.6, 0.95 * s], [0.82, 1.2 * s], [0.94, 1.48 * s], [1, 1.5 * s]], BRASS, { N: 40, tex: (u, v) => (abs(v - 0.2) < 0.02 || abs(v - 0.82) < 0.02 ? -1 : 0) }); S.ball(at(2.62), 0.28 * s, IRON); }
/** the tower. bell: true or false; clock: hours. Its foot is never shown: we must not say who walked there */
export function tower(S, x, z, { h = 16, w = 5, bell: has = false, clock = 7.1, y = 0, swing = 0 } = {}) {
  const x0 = x - w / 2, x1 = x + w / 2, B = 5.4, r = w * 0.31, y1 = y + h, brick = (a, b) => { const j = floor(b / 0.75); return ((b / 0.75) % 1 + 1) % 1 < 0.13 || (((a + 90) / 1.3 + (j & 1) * 0.5) % 1) < 0.08 ? -0.9 : (hash(floor((a + 90) / 1.3 + (j & 1) * 0.5), j) - 0.5) * 0.7; };
  box(S, x0, y, z, x1, y1, z + w, STONE, (a, b, c, f) => brick(f === 'f' ? a : c, b));
  const hole = (a, b) => { const v = b - y1 - 0.5; return v > 0 && (v < 2.6 ? abs(a - x) < r : hypot(a - x, v - 2.6) < r); }, rim = (a, b) => { const v = b - y1 - 0.5; return v > -0.3 && (v < 2.6 ? abs(a - x) < r + 0.35 : hypot(a - x, v - 2.6) < r + 0.35); };
  for (const q of [z + w, z]) S.quad([x0, y1, q], [x1, y1, q], [x1, y1 + B, q], [x0, y1 + B, q], { ...STONE, keep: true, tex: (a, b) => (hole(a, b) ? null : q > z ? -1.8 : rim(a, b) ? 1.2 : brick(a, b)) }, [0, 0, -1]);
  for (const s of [-1, 1]) S.quad([x + s * w / 2, y1, z], [x + s * w / 2, y1, z + w], [x + s * w / 2, y1 + B, z + w], [x + s * w / 2, y1 + B, z], { ...STONE, keep: true, tex: (a, b, c) => (abs(c - z - w / 2) < r && b > y1 + 0.5 && b < y1 + 3.6 ? null : -1.2) }, [s, 0, 0]);
  box(S, x0 - 0.3, y1 - 0.25, z - 0.3, x1 + 0.3, y1 + 0.1, z + w, STONE, () => 1);
  const by = y1 + 4.0; tube(S, [x0 + 0.4, by, z + w / 2], [x1 - 0.4, by, z + w / 2], 0.2, 0.2, WOOD); if (has) bell(S, [x, by, z + w / 2], w * 0.2, swing); else for (const s of [-1, 1]) tube(S, [x + s * 0.16, by, z + w / 2], [x + s * 0.3, by - 0.75 - s * 0.2, z + w / 2], 0.09, 0.05, mat([0x6c5040, 0xb08c60, 0xe8cc90]));
  const o = 0.6, top = y1 + B, P = [x, top + w * 0.6, z + w / 2], c = [[x0 - o, top, z - o], [x1 + o, top, z - o], [x1 + o, top, z + w + o], [x0 - o, top, z + w + o]]; box(S, x0 - o, top - 0.35, z - o, x1 + o, top + 0.1, z + w + o, SNOW, () => -0.3); for (let i = 0; i < 4; i++) S.tri(c[i], c[(i + 1) % 4], P, { ...SNOW, cull: true }); tube(S, P, [P[0], P[1] + 1.3, P[2]], 0.1, 0.06, BRASS); S.ball([P[0], P[1] + 0.35, P[2]], 0.24, BRASS);
  const R = w * 0.33, cy = y1 - R - 0.9; panel(S, x - R, cy - R, x + R, cy + R, z - 0.05, (u, v) => { const a = (u - 0.5) * 2, b = (v - 0.5) * 2, d = hypot(a, b); if (d > 1) return null; if (d > 0.84) return 0x8c5828; const hand = (t, l, k) => { const s = sin(t * 2 * PI), q = cos(t * 2 * PI), p = a * s + b * q; return p > -0.1 && p < l && abs(a * q - b * s) < k; }; if (hand(clock % 1, 0.72, 0.07) || hand((clock % 12) / 12, 0.48, 0.1)) return 0x241838; const n = Math.round(Math.atan2(a, b) / (PI / 6)); return d > 0.64 && d < 0.8 && hypot(a - sin(n * PI / 6) * 0.72, b - cos(n * PI / 6) * 0.72) < (n % 3 ? 0.05 : 0.1) ? 0x54386c : 0xfff4d4; });
}

// ---- the boat
/** a rowing boat, seen from above, at a mooring. at: middle of its floor. THE CLUE is `seat`: 'smooth' snow nobody has sat in; 'sat' has a dent; 'bare' none */
export function boat(S, at, { yaw = 0, len = 9, w = 4.4, seat = 'smooth', bob = 0 } = {}) {
  const c = cos(yaw), s = sin(yaw), P = (x, y, z) => [at[0] + x * c + z * s, at[1] + y + bob, at[2] - x * s + z * c], N = 22, half = (u) => (w / 2) * (u > 0 ? (1 - u ** 2.6) : (1 - 0.3 * u * u)), hi = (u) => 1.35 + 0.5 * max(0, u) ** 2 + 0.12 * u * u, Z = (u) => u * len / 2;
  const OUT = mat([0x4c1838, 0x7c2840, 0xac3c44, 0xd85c50, 0xf48c68]), IN = mat([0x30183c, 0x4c2c48, 0x744850, 0x9c6858]), rim = mat([0x743c44, 0xa8644c, 0xd89858, 0xf8c880]);
  for (let i = 0; i < N; i++) { const a = -1 + i / N * 2, b = -1 + (i + 1) / N * 2; for (const e of [-1, 1]) { const A = P(e * half(a), hi(a), Z(a)), B = P(e * half(b), hi(b), Z(b)), C = P(e * half(b) * 0.7, 0, Z(b) * 0.94), D = P(e * half(a) * 0.7, 0, Z(a) * 0.94); S.quad(A, B, C, D, { ...IN, tex: (x, y) => (((y - at[1] - bob) % 0.45) < 0.09 ? -0.8 : 0) }); const o = 0.14; S.quad(P(e * (half(a) + o), hi(a), Z(a)), P(e * (half(b) + o), hi(b), Z(b)), P(e * (half(b) * 0.72 + o), -0.5, Z(b)), P(e * (half(a) * 0.72 + o), -0.5, Z(a)), { ...OUT, tex: (x, y) => (y - at[1] - bob > 0.95 ? { c: 0xfff0d8 } : 0) }); } 
    S.quad(P(-half(a) * 0.7, 0.02, Z(a) * 0.94), P(half(a) * 0.7, 0.02, Z(a) * 0.94), P(half(b) * 0.7, 0.02, Z(b) * 0.94), P(-half(b) * 0.7, 0.02, Z(b) * 0.94), seat === 'bare' ? { ...IN, tex: (x) => (((x + 40) % 0.7) < 0.1 ? -1 : -0.4) } : flat(0x7484b8)); }
  const hs = half(-1); S.quad(P(-hs - 0.14, hi(-1), Z(-1) - 0.05), P(hs + 0.14, hi(-1), Z(-1) - 0.05), P(hs * 0.72 + 0.16, -0.52, Z(-1) - 0.05), P(-hs * 0.72 - 0.16, -0.52, Z(-1) - 0.05), { ...OUT, tex: (x, y) => (y - at[1] - bob > 1.05 ? { c: 0xfff0d8 } : 0) });
  for (const e of [-1, 1]) for (let i = 0; i < N; i++) { const a = -1 + i / N * 2, b = -1 + (i + 1) / N * 2; tube(S, P(e * half(a), hi(a), Z(a)), P(e * half(b), hi(b), Z(b)), 0.13, 0.13, rim); } tube(S, P(-hs, hi(-1), Z(-1)), P(hs, hi(-1), Z(-1)), 0.15, 0.15, rim);
  // the seat: a plank, and one slab of snow on it, the brightest thing in the shot
  const u0 = -0.28, u1 = 0.12, q = half(-0.1) - 0.12, y0 = 0.95, y1 = seat === 'bare' ? y0 : y0 + 0.42, V = (x, y, u) => P(x, y, Z(u)); S.quad(V(-q, y0 - 0.2, u0), V(q, y0 - 0.2, u0), V(q, y0, u0), V(-q, y0, u0), { ...rim, keep: true }, [0, 0, -1]); S.quad(V(-q, y0, u0), V(q, y0, u0), V(q, y0, u1), V(-q, y0, u1), { ...rim, keep: true }, [0, 1, 0]);
  if (seat !== 'bare') { const M = 26, rnd = (x) => (1 - abs(x / q) ** 7), pt = (i, j) => { const x = -q + 0.05 + (2 * q - 0.1) * i / M, v = j / 6, u = u0 + 0.012 + (u1 - u0 - 0.02) * v, dent = seat === 'sat' ? 0.4 * Math.exp(-((x / 0.85) ** 4) - ((v - 0.5) / 0.5) ** 4) : 0; return V(x, y0 + (y1 - y0) * rnd(x) * (j === 0 ? 0.72 : 1) - dent, u); };
    for (let i = 0; i < M; i++) { S.quad(V(-q + 0.05 + (2 * q - 0.1) * i / M, y0, u0), V(-q + 0.05 + (2 * q - 0.1) * (i + 1) / M, y0, u0), pt(i + 1, 0), pt(i, 0), flat(0xa8c0e8), [0, 0, -1]); for (let j = 0; j < 6; j++) S.quad(pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1), seat === 'sat' ? { ...SNOW, keep: true } : flat(0xffffff), [0, 1, 0]); } }
  return { P, bow: P(0, hi(1), Z(1)), stern: P(hs * 0.6, hi(-1), Z(-1)) };
}
/** planks over the water under the same snow as everywhere, with the prints of whoever has walked out on it */
export function dock(S, x0, x1, z0, z1, { y = 0, prints = [], shadows = [] } = {}) {
  for (const x of [x0 + 0.2, x1 - 0.2]) for (let z = z0 + 0.5; z <= z1; z += 3.5) tube(S, [x, y - 2, z], [x, y - 0.6, z], 0.22, 0.22, WOOD);
  box(S, x0, y - 0.5, z0, x1, y - 0.14, z1, PLANK, (x, _, z, f) => (f === 't' ? (((z + 40) / 0.9) % 1 < 0.1 ? -2 : hash(floor((z + 40) / 0.9), 3) * 0.8 - 0.4) : ((z + 40) / 0.9) % 1 < 0.12 ? -2 : -0.6)); const e = (z) => 0.16 + 0.1 * sin(z * 1.7) + 0.05 * sin(z * 4.1);
  for (const [x, s] of [[x0, -1], [x1, 1]]) S.quad([x - s * 0.2, y, z0], [x - s * 0.2, y, z1], [x - s * 0.1, y - 0.14, z1], [x - s * 0.1, y - 0.14, z0], { ...SNOW, keep: true, tex: () => -0.8 }, [s, 0.4, 0]);
  snow(S, { y, x0, x1, z0, z1: z1 - 0.1, prints, shadows, edge: (x, z) => x < x0 + e(z) || x > x1 - e(z + 5) });
}
export const post = (S, x, z, h = 1.6, y = 0) => { tube(S, [x, y - 1, z], [x, y + h, z], 0.24, 0.24, WOOD); S.ball([x, y + h + 0.06, z], 0.3, SNOW, { squash: 0.7 }); };
export function rope(S, A, B, sag = 0.5) { const n = 14, at = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - sin(t * PI) * sag, A[2] + (B[2] - A[2]) * t], m = mat([0x80604c, 0xc0986c, 0xf0d8a0]); for (let i = 0; i < n; i++) tube(S, at(i / n), at((i + 1) / n), 0.07, 0.07, m); }
export { STONE, PLANK, SLATE };
