// A Tuesday: late sun, a crossing, a bus at its stop. Built on the same stage, in daylight; nothing here is purple.
import { hash, clamp, mix, lerp } from '../../what-rain-sounds-like/art/canvas.js'; import { tree, LEAVES } from '../../what-rain-sounds-like/art/paradise.js'; import { passenger, mat } from './people.js';
LEAVES.town = { ramp: [0x24383c, 0x34543c, 0x567840, 0x88a044, 0xc4c458, 0xf4e488, 0xfff8c4], amb: 0.3, day: 0.4, lamp: 0.6, rough: 1.7 };
const ROAD = mat([0x3c3840, 0x54504e, 0x706860, 0x8c8070, 0xac9c80, 0xd0bc94]), PATH = mat([0x5c5048, 0x887460, 0xb49c7c, 0xd8c096, 0xf0dcb0, 0xfff0cc]), TEAL = mat([0x14343c, 0x1c5054, 0x2c7468, 0x4c9c7c, 0x88c494, 0xc8e4b4]), CREAM = mat([0x786050, 0xac9074, 0xd8bc90, 0xf4dcac, 0xfff0cc, 0xfffae8]), DARK = mat([0x181c24, 0x282c34, 0x40444c, 0x646460, 0x908878]);
const WALLS = [[0x5c3430, 0x8c5040, 0xb87450, 0xdc9c68, 0xf4c48c], [0x6c5440, 0x9c7c58, 0xc8a478, 0xe8cc98, 0xfce8bc], [0x44504c, 0x68786c, 0x94a088, 0xc0c4a0, 0xe8e4c0], [0x6c3c30, 0xa05c40, 0xd08858, 0xecb078, 0xfcd8a0]].map((r) => mat(r));
const SKYDAY = [0x9cc8bc, 0xb4d4b8, 0xd0deb0, 0xe8e2a8, 0xf8e09c, 0xffd888, 0xffe6a4, 0xfff2c4];
export const SUN = { lamp: [-46, 34, -30], reach: 400, glow: 0.92, day: 1, dir: [-0.5, 0.6, -0.62], haze: 0xffe2a4, near: 34, far: 130, most: 0.5 };
export const BUS = { x: -16, z: 12, len: 34, w: 3.6, n: 8 };
const flat = (c) => ({ ramp: [c], keep: true, clear: true, tex: () => ({ c }) });
function daySky(S, warm) { const { W, H } = S; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = S.ray(x, y), el = Math.asin(d[1]), az = Math.atan2(d[0], d[2]), t = clamp(6.6 - el * 9 + Math.sin(az * 6 + el * 7) * 0.25 + warm * 1.4, 0, 7); S.c[y * W + x] = SKYDAY[Math.round(t)]; S.z[y * W + x] = 1e8; } }
/** the bus, its left end at x. shut in glass: thirty-one people, none of whom look up */
export function bus(S, x0 = BUS.x, { wheels = 0 } = {}) {
  const { z, len, w, n } = BUS, x1 = x0 + len, z1 = z + 6, y0 = 1, y1 = 8.7, wx = (i) => x0 + 1.2 + i * w, win = (X, Y, m = 0) => { const i = Math.floor((X - x0 - 1.2) / w); if (i < 0 || i >= n) return false; const u = X - wx(i), a = Math.min(u - 0.18, w - 0.18 - u), b = Math.min(Y - 4.2, 7.3 - Y); return a > m && b > m && a + b > 0.35 + m; };
  const dx = x0 + 1.2 + n * w + 0.35, arch = (X, Y) => Math.min(Math.hypot(X - x0 - 6.4, Y - 1.2), Math.hypot(X - x0 - 25.6, Y - 1.2));
  // what is inside, seen through the holes
  S.quad([x0, 3.4, z1 - 0.2], [x1, 3.4, z1 - 0.2], [x1, y1, z1 - 0.2], [x0, y1, z1 - 0.2], { ...DARK, keep: true, clear: true, tex: (X, Y) => ({ c: Y > 7.4 ? 0x4c5450 : Y > 4.3 && ((X - x0) % 3.6 + 3.6) % 3.6 > 0.5 ? (Y > 6.2 ? 0xe8dca4 : 0xd4c48c) : 0x343c40 }) }, [0, 0, -1]);
  S.quad([x0, 3.4, z], [x1, 3.4, z], [x1, 3.4, z1], [x0, 3.4, z1], flat(0x2c3038), [0, 1, 0]); S.quad([x0, 7.9, z], [x1, 7.9, z], [x1, 7.9, z1], [x0, 7.9, z1], flat(0xb8b08c), [0, -1, 0]);
  let c = 0; for (const [zz, off] of [[z + 4.2, 0.35], [z + 1.35, 0]]) for (let i = 0; i < n; i++) for (const e of [0.75, 2.35]) { if (c++ === 0) continue; const X = wx(i) + e + off; S.quad([X - 0.75, 3.4, zz - 0.3], [X - 0.6, 3.4, zz + 0.7], [X - 0.75, 5.5, zz + 0.7], [X - 0.9, 5.5, zz - 0.3], mat([0x3c2c34, 0x744440, 0xa86450]), [-1, 0, 0]); passenger(S, [X, 5.75 + (c % 3) * 0.08, zz], c); }
  // the side
  S.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], { ...TEAL, tex: (X, Y) => { if (arch(X, Y) < 1.5) return { c: 0x181c24 }; if (win(X, Y, 0.16)) { const g = ((X - x0) * 0.8 - Y * 0.9) % 7; return g > 0 && g < 0.35 && Y > 5.6 ? { c: 0xe4ecc8 } : null; } if (win(X, Y)) return { c: 0x1c2c34 };
      if (X > dx && X < dx + 2.5 && Y > 1.3 && Y < 7.5) { const u = X - dx, e = Math.min(u, 2.5 - u, Math.abs(u - 1.25)); return e < 0.12 || Y > 7.35 ? { c: 0x1c2c34 } : Y > 2 ? { c: Y > 4.6 - u * 0.6 && Y < 5.2 - u * 0.6 ? 0xc8dcc0 : 0x5c7c78 } : -1.5; }
      if (Y > 7.6) return Y > 7.75 ? { c: Y > 8.45 ? 0xfff0cc : 0xf4dcac } : -2; if (Y > 3.1 && Y < 3.55) return { c: 0xf4dcac }; if (Math.abs(arch(X, Y) - 1.62) < 0.12) return -1.4; if (Y < 1.35) return -1.8; if (Math.abs(((X - x0) % 7.2) - 3) < 0.05) return -0.8; return Y > 3.55 ? 0.5 : Y < 2 ? -0.5 : 0; } }, [0, 0, -1]);
  for (const X of [x0, x1]) S.quad([X, y0, z], [X, y0, z1], [X, y1, z1], [X, y1, z], { ...TEAL, tex: (a, Y, V) => (Y > 7.6 ? { c: 0xf4dcac } : Y > 3.9 && V > z + 0.4 && V < z1 - 0.4 ? { c: Y > 6 ? 0x8cb4a8 : 0x4c7470 } : Y > 1.7 && Y < 2.3 && (V < z + 1.2 || V > z1 - 1.2) ? { c: X === x0 ? 0xe05444 : 0xfff2c4 } : 0) }, [X === x0 ? -1 : 1, 0, 0]);
  S.quad([x0, y1, z], [x1, y1, z], [x1, y1, z1], [x0, y1, z1], CREAM, [0, 1, 0]);
  for (const X of [x0 + 6.4, x0 + 25.6]) S.quad([X - 1.3, 0, z + 0.12], [X + 1.3, 0, z + 0.12], [X + 1.3, 2.5, z + 0.12], [X - 1.3, 2.5, z + 0.12], { ...DARK, keep: true, tex: (a, Y) => { const d = Math.hypot(a - X, Y - 1.2), t = Math.atan2(Y - 1.2, a - X) + wheels; return d > 1.2 ? null : d > 0.72 ? { c: d > 1.08 ? 0x34343c : 0x24242c } : { c: d < 0.2 || Math.abs(((t / 1.2566) % 1 + 1) % 1 - 0.5) < 0.16 ? 0x908878 : 0xd8c8a0 }; } }, [0, 0, -1]);
}
/** a post with three lamps. on: which is lit */
export function signal(S, [x, y, z], on = 0) {
  S.limb([x, 0, z], [x, y, z], 0.2, 0.16, DARK); S.quad([x - 0.75, y - 0.2, z - 0.4], [x + 0.75, y - 0.2, z - 0.4], [x + 0.75, y + 3.6, z - 0.4], [x - 0.75, y + 3.6, z - 0.4], { ...DARK, tex: (a, b) => (Math.min(a - x + 0.75, x + 0.75 - a) < 0.1 ? 1 : -0.6) }, [0, 0, -1]);
  [[0xff5040, 0x5c2028], [0xffc040, 0x5c4420], [0x60e090, 0x1c4838]].forEach(([a, b], i) => { const Y = y + 2.95 - i * 1.15; S.quad([x - 0.5, Y - 0.5, z - 0.5], [x + 0.5, Y - 0.5, z - 0.5], [x + 0.5, Y + 0.5, z - 0.5], [x - 0.5, Y + 0.5, z - 0.5], { ramp: [a], keep: true, tex: (X, V) => { const d = Math.hypot(X - x, V - Y); return d > 0.46 ? null : { c: i !== on ? b : d < 0.2 ? 0xffd0a0 : a }; } }, [0, 0, -1]); if (i === on) { const [sx, sy, Z, k] = S.project([x, Y, z - 0.5]); S.glow(sx, sy, k * 2.4, a, 0.5, { steps: 6 }); } });
}
/** the crossing. bus: its x or null; warm 0..1: how much sun gets down into the street */
export function street(S, { cam, busX = BUS.x, wheels = 0, warm = 0, light = {}, on = 0, after, ...o }) {
  S.light = { ...SUN, glow: lerp(0.4, 0.74, warm), day: lerp(0.62, 0.86, warm), most: lerp(0.4, 0.5, warm), ...light }; S.look(cam); daySky(S, warm);
  const shade = (x, z) => (busX != null && warm < 1 && z > 5.2 + 0.12 * Math.sin(x * 3) && x > busX - 1 && x < busX + BUS.len + 1 ? -1.1 * (1 - warm) : 0);
  // across the road: the other side of an ordinary street
  let x = -60; for (let i = 0; x < 60; i++) { const w = 9 + Math.floor(hash(i, 1) * 3) * 2.5, h = 15 + hash(i, 2) * 9, X = x, m = WALLS[(i * 3 + 1) % 4], shop = [0xc85840, 0x4c8c7c, 0xe0a040][i % 3]; S.quad([X, 0, 27], [X + w, 0, 27], [X + w, h, 27], [X, h, 27], { ...m, tex: (a, Y) => { const u = (a - X) % 3.1, r = (Y - 7) % 4.2; if (Y > h - 0.7) return 1.4; if (Y > 7) { if (u > 0.9 && u < 2.3 && r > 0.8 && r < 3.3) return { c: r < 0.95 || r > 3.1 ? 0xfff0cc : hash(Math.floor((a - X) / 3.1), Math.floor((Y - 7) / 4.2), i) > 0.6 ? 0xf8dc90 : Math.abs(u - 1.6) < 0.08 ? 0xfff0cc : 0x6c8c84 }; return hash(Math.floor(a * 1.6 + Math.floor(Y * 2.4) * 0.5), Math.floor(Y * 2.4), i) > 0.86 ? -0.7 : 0; }
      if (Y > 4.8 && Y < 6.1) return { c: Math.floor((a - X) * 1.2) % 2 ? 0xfff0cc : shop }; return Y > 1 && Y < 4.8 && (a - X) % 4.4 > 0.4 ? { c: (a + Y * 0.7) % 5 < 0.6 ? 0xb8ccb0 : 0x5c7874 } : -1; } }, [0, 0, -1]); S.quad([X + w, 0, 27], [X + w, 0, 36], [X + w, h, 36], [X + w, h, 27], m, [1, 0, 0]); x += w; }
  S.quad([-70, 0, 11], [70, 0, 11], [70, 0, 22.5], [-70, 0, 22.5], { ...ROAD, tex: (a, Y, z) => (Math.abs(z - 20) < 0.14 && ((a % 5) + 5) % 5 < 3 ? 2 : 0) + (hash(Math.floor(a * 2.2), Math.floor(z * 2.2)) > 0.9 ? 0.6 : 0) + (z > 11 && z < 18.4 && busX != null && a > busX && a < busX + BUS.len ? -1.8 : 0) }, [0, 1, 0]);
  S.quad([-70, 0, 22.5], [70, 0, 22.5], [70, 0, 27], [-70, 0, 27], PATH, [0, 1, 0]);
  S.quad([2.6, 0, -20], [40, 0, -20], [40, 0, 11], [2.6, 0, 11], { ...ROAD, tex: (a, Y, z) => (z > 5 && z < 8.6 && ((a % 2) + 2) % 2 < 1.05 ? 2.2 : z > 3.4 && z < 4 ? 2.2 : 0) + (hash(Math.floor(a * 2.2), Math.floor(z * 2.2)) > 0.9 ? 0.5 : 0) + shade(a, z) * 0.7 }, [0, 1, 0]);
  S.quad([-40, 0.28, -20], [2.3, 0.28, -20], [2.3, 0.28, 10.8], [-40, 0.28, 10.8], { ...PATH, tex: (a, Y, z) => (((a % 2.6) + 2.6) % 2.6 < 0.09 || ((z % 2.6) + 2.6) % 2.6 < 0.09 ? -1 : 0) + (z > 10.2 || a > 1.8 ? 0.8 : 0) + (hash(Math.floor(a * 1.7), Math.floor(z * 1.7), 3) > 0.92 ? -0.4 : 0) - 1 + shade(a, z) }, [0, 1, 0]);
  S.quad([-40, 0, 10.8], [2.3, 0, 10.8], [2.3, 0.28, 10.8], [-40, 0.28, 10.8], PATH, [0, 0, 1]); S.quad([2.3, 0, -20], [2.3, 0, 10.8], [2.3, 0.28, 10.8], [2.3, 0.28, -20], { ...PATH, tex: () => -1.2 }, [1, 0, 0]);
  for (const t of TREES) t.draw(S);
  if (busX != null) bus(S, busX, { wheels }); signal(S, o.signal ?? [-6.4, 7.4, 9.6], on);
  after?.(S); if (o.flood) { S.glow(20, 150, 330, 0xffa030, 0.42 * o.flood, { steps: 12 }); }   // the bus has gone and the sun gets in
}
const TREES = [tree({ c: [-19, 0, 24], h: 15, kind: 'town', seed: 3 }), tree({ c: [16, 0, 24.5], h: 17, kind: 'town', seed: 8 }), tree({ c: [-3, 0, 25], h: 13, kind: 'town', seed: 12 })];
/** a round shadow under someone */
export const shadow = (S, [x, y, z], r = 0.8) => { for (let j = -20; j <= 20; j++) for (let i = -60; i <= 60; i++) { const a = i / 60, b = j / 20; if (a * a + b * b > 1) continue; const [X, Y, Z, k] = S.project([x + a * r * 1.3 + 0.35, y + 0.02, z + b * r * 0.7 + 0.2]), q = Math.floor(Y) * S.W + Math.floor(X); if (X < 0 || X >= S.W || Y < 0 || Y >= S.H || S.seen?.has(q)) continue; (S.seen ??= new Set()).add(q); S.blend(Math.floor(X), Math.floor(Y), Z - 0.1, 0x3c2c3c, 0.45); } S.seen = null; };
