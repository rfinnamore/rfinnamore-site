// Paradise, as things on the stage: gold clouds, islands, trees, falls of light. Everything is made once from a seed and drawn from any side.
import { hash, clamp, lerp, mix, smooth } from './canvas.js'; import { add, norm, sub } from './stage.js';
export const GOLDC = { ramp: [0x2b1858, 0x562676, 0x923c7c, 0xce6468, 0xf0924e, 0xffbe58, 0xffe08a, 0xfff6cc], amb: 0.2, day: 0.6, lamp: 0.9, wrap: 0.4 };
export const GRASS = { ramp: [0x141640, 0x17344e, 0x1d5a54, 0x3a8650, 0x7eb24a, 0xc8d458, 0xf8ee92], amb: 0.16, day: 0.3, lamp: 0.85, cull: true };
export const ROCK = { ramp: [0x1a1040, 0x33205c, 0x5a3470, 0x8c5078, 0xc07c74, 0xeab080, 0xffe0a4], amb: 0.16, day: 0.42, lamp: 0.8 };
export const BARK = { ramp: [0x1c0f38, 0x3c1c48, 0x683250, 0x9c5450, 0xd08a58, 0xf8c880], amb: 0.14, day: 0.35, lamp: 0.9 };
export const LEAVES = {
  rose: { ramp: [0x34164e, 0x68225f, 0xa83670, 0xe0607c, 0xff9a8c, 0xffcca4, 0xfff0d2], amb: 0.2, day: 0.45, lamp: 0.85, rough: 1.7 },
  gold: { ramp: [0x3a1846, 0x742e46, 0xb25634, 0xe28c2c, 0xffbe3e, 0xffe27a, 0xfff8c8], amb: 0.2, day: 0.45, lamp: 0.85, rough: 1.7 },
  jade: { ramp: [0x10183e, 0x143a50, 0x1a6258, 0x3a9058, 0x86bc52, 0xd2dc68, 0xfcf4a4], amb: 0.18, day: 0.42, lamp: 0.85, rough: 1.7 } };
export const FALL = { ramp: [0x5a3c8c, 0x9060a4, 0xd098b0, 0xf8ccb0, 0xffecc8, 0xfffcf0], amb: 0.42, day: 0.45, lamp: 0.5, keep: true };
export const SKY = [0x100c34, 0x1a1250, 0x2e1a68, 0x4e2478, 0x7c3080, 0xb0447a, 0xdc6a68, 0xf49858, 0xffc460, 0xffe08c];
const STARS = Array.from({ length: 420 }, (_, i) => { const az = hash(i, 1) * 6.283, el = 0.42 + 1.1 * hash(i, 2) ** 1.4, c = Math.cos(el); return [[Math.sin(az) * c, Math.sin(el), Math.cos(az) * c], hash(i, 3) > 0.55 ? 0xffe8c8 : 0x9a78c0, hash(i, 4) > 0.7 ? 2 : 1]; });
/** 0 where the words stand, 1 away from them: a star beside a word reads as a full stop */
const quiet = (x, y) => clamp(Math.max(36 - y, y - 80, 30 - x, x - 240) / 5, 0, 1);
/** the sky by direction: it stands still while everything else slides past it. dim 0..1 draws the gold out of it */
export function sky(S, { dim = 0, star = 1 } = {}) {
  const { W, H } = S; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [dx, dy, dz] = S.ray(x, y), az = Math.atan2(dx, dz), el = Math.asin(dy);
    const wave = Math.sin(az * 5 + 1) * 0.02 + Math.sin(az * 13 + el * 9) * 0.008; let t = (el + wave > -0.14 ? 8.6 - (el + wave + 0.1) * 10.4 : 9 + (el + wave + 0.14) * 9) - Math.abs(az) * 0.6; t = clamp(t - dim * 4.2, el < 0 ? 3 - dim * 2 : 0, 9); let c = SKY[Math.round(t)];
    S.c[y * W + x] = c; S.z[y * W + x] = 1e8; }
  if (star) for (const [d, c, s] of STARS) { const [x, y, Z] = S.project(add(S.p, d, 1000)); if (Z < 1) continue; const X = Math.floor(x), Y = Math.floor(y), k = quiet(X, Y); if (k > 0) for (let j = 0; j < s; j++) S.blend(X, Y + j, 9e7, c, k); }
}
/** cloud: lobes with puffs on them. [ball position, radius, group normal, offset] */
export function cloud({ c, w, h, d = w * 0.5, n = 9, seed = 1, off = 0 }) {
  const out = []; for (let k = 0; k < n; k++) { const u = (k + 0.2 + 0.6 * hash(k, 1, seed)) / n, e = Math.pow(Math.max(0, 1 - (2 * u - 1) ** 2), 0.55), R = h * (0.2 + 0.26 * hash(k, 2, seed)) * (0.45 + 0.55 * e), P = [c[0] + (u - 0.5) * w, c[1] + R * 0.55 + e * h * 0.5 * hash(k, 3, seed), c[2] + (hash(k, 4, seed) - 0.5) * d];
    out.push([P, R, null, off]);
    for (let j = 0; j < 13; j++) { const a = j * 2.39996 + k, y = 1 - (j + 0.5) / 13 * 1.35, r = Math.sqrt(Math.max(0, 1 - y * y)), N = [Math.cos(a) * r, y, Math.sin(a) * r], q = R * (0.3 + 0.22 * hash(k, j, seed + 7)); out.push([add(P, N, R * 0.82), q, N, off - (y < -0.05 ? 1 : 0)]);
      if (h > 9 && y > -0.2) for (let i = 0; i < 4; i++) { const b = i * 1.7 + j * 2.1, M = norm([N[0] + Math.cos(b) * 0.7, N[1] + 0.25 + Math.sin(b * 1.3) * 0.4, N[2] + Math.sin(b) * 0.7]); out.push([add(add(P, N, R * 0.82), M, q * 0.8), q * (0.34 + 0.2 * hash(i, j, k)), norm(add(N, M, 0.6)), off]); } } }
  return { draw(S, m = GOLDC) { for (const [P, r, g, o] of out) S.ball(P, r, m, { group: g, own: g ? 0.5 : 1, off: o }); } };
}
/** the island's edge: radius by angle */
const rim = (a, r, seed) => r * (1 + 0.1 * Math.sin(a * 2 + seed) + 0.07 * Math.sin(a * 5 + seed * 2) + 0.04 * Math.sin(a * 9 + seed));
/** island: grass on top, rock that hangs under it in broken steps. pool: [x, z, rx, rz] in it */
export function island({ c, r, deep = r * 1.1, seed = 1, pool, sz = 1 }) {
  const n = 40, at = (i, k, y, j = 0) => { const a = (i / n) * Math.PI * 2, q = rim(a, r, seed) * k * (1 + j * (hash(i, Math.round(y * 3), seed) - 0.5)); return [c[0] + Math.cos(a) * q, c[1] + y, c[2] + Math.sin(a) * q * sz]; };
  const G = { ...GRASS, tex: (x, y, z, N, Z) => { const s = 0.14 * 2 ** clamp(Math.round(Math.log2(Z / 13) + (hash(Math.floor(x * 2), Math.floor(z * 2)) - 0.5) * 0.5), 0, 3), b = Math.floor(z / (s * 3.2)), a = Math.floor(x / s + hash(b, 2) * 9), h = hash(a, b, seed), big = Math.sin(x * 0.42 + seed) * Math.sin(z * 0.5 + x * 0.17) + 0.6 * Math.sin(x * 1.1 + z * 0.7); return (h > 0.9 ? 0.8 : h < 0.09 ? -0.8 : 0) + big * 0.5; } };
  const K = { ...ROCK, tex: (x, y, z) => { const v = (y - c[1]) * 1.1 + Math.sin(x * 0.7 + z * 0.5) * 0.7, f = v - Math.floor(v); return (f < 0.16 ? -1 : 0) + (hash(Math.floor(x * 1.3), Math.floor(v), Math.floor(z * 1.3)) - 0.5) * 0.9; } };
  // still water: what the mirrored ray meets (the sky, the clouds' gold low down, the eye), broken into level strokes
  let ST = null; const P = { ramp: FALL.ramp, amb: 0, day: 0, lamp: 0, keep: true, tex: (x, y, z) => { const q = ST.p, V = norm([x - q[0], y - q[1], z - q[2]]), row = Math.floor(z * 3), w = (hash(row, Math.floor(x / 1.7 + hash(row, 4) * 6), 5) - 0.5) * 0.05, el = Math.asin(-V[1]) + w, D = norm([ST.light.lamp[0] - x, ST.light.lamp[1] - y, ST.light.lamp[2] - z]), g = V[0] * D[0] - V[1] * D[1] + V[2] * D[2] + w * 0.5; let t = 8.8 - el * 9.5 - (1 - ST.light.day) * 3; if (g > 0.985) t = 9.4; else if (g > 0.95) t += 1.6 * ST.light.glow; else if (g > 0.87) t += 0.8; if (w > 0.021) t += 1; return { c: SKY[clamp(Math.round(t), 0, 9)] }; } };
  const inPool = (x, z, g = 1) => pool && ((x - pool[0]) / (pool[2] * g)) ** 2 + ((z - pool[1]) / (pool[3] * g)) ** 2 < 1 + 0.12 * Math.sin(Math.atan2(z - pool[1], x - pool[0]) * 5);
  if (pool) { const g = G.tex; G.tex = (x, y, z, N, Z) => (inPool(x, z) ? null : inPool(x, z, 1.1) ? -1.4 : g(x, y, z, N, Z)); P.tex = ((t) => (x, y, z) => (inPool(x, z, 1.08) ? t(x, y, z) : null))(P.tex); }
  const levels = [[1, 0, 0], [1.03, -0.5, 0.02], [0.93, -deep * 0.12, 0.08], [0.9, -deep * 0.26, 0.16], [0.68, -deep * 0.34, 0.16], [0.62, -deep * 0.55, 0.25], [0.36, -deep * 0.64, 0.25], [0.3, -deep * 0.84, 0.3], [0.03, -deep, 0]];
  return { top: c[1], draw(S) { ST = S;
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) S.quad(at(i, k / 3, 0), at(i, (k + 1) / 3, 0), at(i + 1, (k + 1) / 3, 0), at(i + 1, k / 3, 0), G, [0, 1, 0]);
      for (let l = 0; l + 1 < levels.length; l++) { const [a, y, j] = levels[l], [b, v, q] = levels[l + 1]; S.quad(at(i % n, a, y, j), at((i + 1) % n, a, y, j), at((i + 1) % n, b, v, q), at(i % n, b, v, q), l === 0 ? { ...GRASS, tex: () => -0.6 } : K); } }
    if (pool) { const [x, z, a, b] = pool, y = c[1] - 0.12; S.quad([x - a * 1.2, y, z - b * 1.2], [x + a * 1.2, y, z - b * 1.2], [x + a * 1.2, y, z + b * 1.2], [x - a * 1.2, y, z + b * 1.2], P, [0, 1, 0]); }
    // tufts that break the edge, flowers in drifts
    for (let i = 0; i < r * r * 3.2; i++) { const a = hash(i, 1, seed) * 6.283, q = i % 3 ? Math.sqrt(hash(i, 2, seed)) * 0.97 : 0.99, R = rim(a, r, seed) * q, x = c[0] + Math.cos(a) * R, z = c[2] + Math.sin(a) * R * sz; if (inPool(x, z, 1.06)) continue; const [sx, sy, Z, k] = S.project([x, c[1], z]); if (Z < 1 || Z > 150) continue;
      const h = clamp(Math.round(k * (0.22 + 0.36 * hash(i, 3, seed))), 1, 13), X = Math.floor(sx), Y = Math.floor(sy), L = S.lit(x, c[1], z, 0, 1, 0, GRASS) * 6; for (let j = 0; j < h; j++) { S.put(X + (j > h * 0.6 ? (i & 1 ? 1 : -1) : 0), Y - j, Z - 0.05, S.tone(GRASS, L + (j / h) * 1.7 - 0.3, Z)); if (h > 4 && j < h - 2) S.put(X + 1, Y - j, Z - 0.05, S.tone(GRASS, L - 0.6, Z)); }
      if (i % 5 === 1 && k > 3.4 && hash(Math.floor(x / 3), Math.floor(z / 3), 9) > 0.45) { const f = [0xfff6dc, 0xff9a8c, 0xffd05a, 0xf0b0e0][Math.floor(hash(Math.floor(x / 3), Math.floor(z / 3), 8) * 4)], s = k > 13 ? 2 : 1, c2 = mix(0x5a2c70, f, clamp(L / 4.6, 0.35, 1)); for (let b = 0; b < s; b++) for (let e = 0; e < s; e++) S.put(X + e, Y - h - b, Z - 0.1, c2); if (s > 1) for (const [e, b] of [[-1, 0], [2, 1], [0, 2], [1, -1]]) S.put(X + e, Y - h - b, Z - 0.1, mix(c2, 0x5a2c70, 0.25)); } }
  } };
}
/** tree: a trunk that forks, crowns of leaf balls. kind rose | gold | jade; weep: hanging strands */
export function tree({ c, h, kind = 'gold', seed = 1, weep = false, lean = 0 }) {
  const M = LEAVES[kind], limbs = [], crowns = [], top = add(c, [lean * h * 0.3, h * 0.5, 0]), mid = add(c, [lean * h * 0.05 + (hash(seed, 1) - 0.5) * h * 0.1, h * 0.26, 0]);
  limbs.push([add(c, [0, -0.2, 0]), mid, h * 0.062, h * 0.045], [mid, top, h * 0.045, h * 0.034]);
  for (let k = 0; k < 4; k++) limbs.push([add(c, [Math.cos(k * 1.6 + seed) * h * 0.09, -0.15, Math.sin(k * 1.6 + seed) * h * 0.09]), add(c, [0, h * 0.09, 0]), h * 0.02, h * 0.045]);
  const n = 8; for (let k = 0; k < n; k++) { const a = k * 2.4 + seed, q = k === 0 ? 0 : 0.26 + 0.12 * hash(k, 3, seed), P = add(top, [Math.cos(a) * h * q, h * (0.12 + (k === 0 ? 0.3 : 0.24 * hash(k, 4, seed))), Math.sin(a) * h * q * 0.9]); limbs.push([k % 2 ? top : mid, add(P, [0, -h * 0.05, 0]), h * 0.024, h * 0.009]); crowns.push([P, h * (0.15 + 0.06 * hash(k, 5, seed))]); }
  const mean = add(top, [0, h * 0.18, 0]);
  return { draw(S) { const [, , zt, k0] = S.project(top), k = Math.min(k0, S.f / 1.5); if (zt < -h * 0.5) return;
    for (const [a, b, r, q] of limbs) S.limb(a, b, r, q, BARK);
    for (const [i, [P, R]] of crowns.entries()) { const m = k * R > 34 ? 22 : 13; for (let j = 0; j < m; j++) { const y = 1 - (j + 0.5) / m * 1.7, r = Math.sqrt(Math.max(0, 1 - y * y)), b = j * 2.39996 + i, N = [Math.cos(b) * r, y, Math.sin(b) * r], Q = add(P, N, R * 0.72); S.ball(Q, R * (0.42 + 0.14 * hash(i, j, seed)), M, { group: norm(add(N, norm(sub(Q, mean)), 0.8)), own: 0.35, leaf: true, seed: i * 40 + j + seed, off: y < -0.2 ? -0.9 : 0 }); }
      if (weep) for (let j = 0; j < 16; j++) { const b = j * 2.4 + i, r = R * (0.5 + 0.6 * hash(i, j, seed + 3)), X = P[0] + Math.cos(b) * r, V = P[2] + Math.sin(b) * r, len = h * (0.22 + 0.3 * hash(j, i, seed + 4)); for (let q = 0; q < 1; q += 0.6 / Math.max(6, len * k)) { const y = P[1] - q * len, [sx, sy, Z] = S.project([X + Math.sin(q * 3 + j) * 0.12, y, V]); if (Z < 1.5) break; const step = Math.floor(q * len * k / 3); const L = S.lit(X, y, V, Math.cos(b), 0.3, Math.sin(b), M) * 6 + (step % 2 ? 0.7 : -0.4) - q; S.put(Math.floor(sx), Math.floor(sy), Z, S.tone(M, L, Z)); if (step % 2 && q < 0.9 && k > 5) S.put(Math.floor(sx) + (step % 4 === 1 ? 1 : -1), Math.floor(sy), Z, S.tone(M, L, Z)); } } }
  } };
}
/** a fall of light: over the lip, then straight down, streaks sliding. from, dir (which way it leaves), w, h px of the world */
export function fall({ from, dir, w, h, seed = 1, mist = true }) {
  const D = norm([dir[0], 0, dir[1]]), X = [D[2], 0, -D[0]], n = 14, at = (v, u) => { const o = (v > 0 ? 0.95 : -0.5) + w * 0.7 * smooth(Math.min(1, v * 5)), wd = w * (0.8 + 0.35 * v); return add(add(from, D, o), [X[0] * u * wd, 0.06 - h * v * v * 0.35 - h * v * 0.65, X[2] * u * wd]); };
  return { draw(S, t = 0) {
    const U = (x, z) => ((x - from[0]) * X[0] + (z - from[2]) * X[2]);
    const m = { ...FALL, tex: (x, y, z, N, Z) => { const v = (from[1] - y) / h, wd = w * (0.8 + 0.35 * v), u = U(x, z) / wd, cs = 0.04 * w * 2 ** Math.max(0, Math.ceil(Math.log2(1.1 * Z / S.f / (0.04 * w)))), col = Math.floor(U(x, z) / cs), s = hash(col, 1, seed), run = Math.floor((v * h * 0.55 + s * 9 - t * 5.5) * (0.7 + 0.5 * s)), k = hash(col, run, seed + 2); if (Math.abs(u) > 0.42 && k < 0.45) return null; if (v > 0.6 && k < (v - 0.6) * 1.7) return null; return (s - 0.5) * 1.6 + (k > 0.72 ? 1.3 : k < 0.25 ? -1.2 : 0) - v * 0.5; } };
    const V = [0, 0.002, ...Array.from({ length: n }, (_, i) => (i + 1) / n)]; for (let i = 0; i + 1 < V.length; i++) S.quad(at(V[i], -0.5), at(V[i], 0.5), at(V[i + 1], 0.5), at(V[i + 1], -0.5), m, norm([D[0], 0.35, D[2]]));   // over the lip first, then down
    if (mist) for (let i = 0; i < 12; i++) S.ball(add(at(1, hash(i, 1, seed) * 1.6 - 0.8), [0, hash(i, 2, seed) * w * 0.5, 0]), w * (0.2 + 0.25 * hash(i, 3, seed)), { ...FALL, lamp: 0.4 }, { off: 0.6 });
  } };
}

/** petals and motes that hang in the air and never come down: in heaven nothing falls */
export function hanging({ box, n, seed = 1 }) {
  const P = Array.from({ length: n }, (_, i) => [0, 1, 2].map((e) => lerp(box[e], box[e + 3], hash(i, e, seed)))); const C = [0xffd8a0, 0xff9a9c, 0xfff2c8, 0xf0a8d0];
  return { draw(S) { for (const [i, p] of P.entries()) { const fell = Math.max(0, (S.drop ?? 0) - hash(i, 7) * 0.9), yy = Math.max(0.05, p[1] - 2.2 * fell * fell), [x, y, Z, k] = S.project([p[0] + (fell ? Math.sin(fell * 3 + i) * 0.4 * Math.min(1, fell) : 0), yy, p[2]]); if (Z < 2.5 || quiet(x, y) < 1) continue; const s = clamp(Math.round(k * 0.13), 1, 4), c = mix(0x6a2c78, C[i % 4], clamp(0.45 + 0.6 * S.light.glow, 0, 1)), X = Math.floor(x), Y = Math.floor(y); if (s === 1 && Z > 45) continue; for (let e = 0; e < s + (i & 1); e++) for (let b = 0; b < Math.max(1, s - 1 + ((i >> 1) & 1)); b++) S.put(X + e + (b & i & 1), Y + b, Z, b ? mix(c, 0x6a2c78, 0.3) : c); } } };
}
