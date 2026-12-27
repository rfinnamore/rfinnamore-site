// The one place the film happens in. Ghost near the origin; the angel hangs over the far edge. Every shot is a camera in this world.
import { cloud, island, tree, fall, hanging } from './paradise.js';
export const HOME = [0, 0, 0], EYE = [0, 19, 30];
const T = (x, y, z, h, kind, seed, o = {}) => tree({ c: [x, y, z], h, kind, seed, ...o });
export const THINGS = [
  island({ c: HOME, r: 19, deep: 19, seed: 3, pool: [7, 3, 5.6, 3.8] }),
  T(-16, 0, 5, 16, 'rose', 2, { lean: 0.12 }), T(16.5, 0, 7, 13, 'gold', 5, { weep: true, lean: -0.15 }), T(-15, 0, -9, 14, 'gold', 9, { lean: -0.1 }), T(15.5, 0, -8, 12, 'jade', 11, { lean: 0.15 }), T(-11, 0, 13.5, 5.5, 'jade', 4), T(9, 0, 15.5, 5, 'rose', 6),
  fall({ from: [12.4, -0.1, 4.6], dir: [0.35, 1], w: 3.2, h: 36, seed: 2 }), fall({ from: [-13.5, 0, 13], dir: [-0.6, 1], w: 3, h: 36, seed: 3 }), fall({ from: [4.5, 0, -18.4], dir: [0.1, -1], w: 3.4, h: 34, seed: 4 }),
  island({ c: [-33, 9, 44], r: 10.5, deep: 14, seed: 5, pool: [-29, 38.5, 3.8, 2.6] }), T(-37, 9, 45, 13, 'gold', 12, { lean: 0.15 }), T(-29, 9, 48, 9, 'rose', 13), fall({ from: [-27.5, 9, 34.8], dir: [0.25, -1], w: 5, h: 48, seed: 6 }), fall({ from: [-36.5, 9, 34.6], dir: [-0.2, -1], w: 2.4, h: 44, seed: 26 }),
  island({ c: [36, 15, 52], r: 12, deep: 16, seed: 7, pool: [31, 45.5, 4.2, 2.8] }), T(41, 15, 53, 15, 'rose', 14, { lean: -0.15 }), T(33, 15, 57, 10, 'jade', 15), fall({ from: [29.5, 15, 41.6], dir: [-0.2, -1], w: 5.6, h: 56, seed: 8 }), fall({ from: [40, 15, 40.8], dir: [0.2, -1], w: 2.6, h: 50, seed: 28 }),
  island({ c: [-20, 31, 104], r: 9, deep: 13, seed: 9 }), T(-22, 31, 104, 14, 'jade', 16), T(-15, 31, 102, 10, 'gold', 17), fall({ from: [-14.5, 31, 97], dir: [0.3, -1], w: 3.8, h: 74, seed: 9 }),
  island({ c: [22, 42, 128], r: 11, deep: 16, seed: 11 }), T(19, 42, 126, 16, 'gold', 18), T(28, 42, 128, 12, 'rose', 19), fall({ from: [15, 42, 119.4], dir: [-0.3, -1], w: 4.4, h: 90, seed: 10 }),
  island({ c: [-78, 16, 104], r: 16, deep: 20, seed: 13 }), T(-80, 16, 102, 20, 'rose', 20), T(-70, 16, 100, 15, 'gold', 21), fall({ from: [-70, 16, 91], dir: [0.3, -1], w: 6, h: 62, seed: 11 }),
  island({ c: [88, 22, 92], r: 16, deep: 20, seed: 15 }), T(86, 22, 90, 19, 'jade', 22), T(96, 22, 90, 14, 'gold', 23), fall({ from: [79, 22, 79.6], dir: [-0.3, -1], w: 6, h: 66, seed: 12 }),
  island({ c: [-64, 4, -34], r: 15, deep: 18, seed: 17 }), T(-66, 4, -34, 18, 'gold', 24), fall({ from: [-52, 4, -26], dir: [0.8, 0.6], w: 5, h: 50, seed: 13 }), island({ c: [62, 9, -44], r: 14, deep: 18, seed: 19 }), T(62, 9, -46, 17, 'rose', 25), fall({ from: [51, 9, -36], dir: [-0.8, 0.6], w: 5, h: 50, seed: 14 }),
  hanging({ box: [-26, 0.6, -24, 26, 26, 34], n: 190, seed: 4 }) ];
export const CLOUDS = [];
const add = (x, y, z, w, h, seed, n = 9) => CLOUDS.push(cloud({ c: [x, y, z], w, h, d: w * 0.5, seed, n }));
// a sea of them under everything, banks to the sides, towers far off, on every side so that the camera may turn
for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283 + 0.2, r = 34 + (i % 3) * 17; add(Math.sin(a) * r, -31 + (i % 4) * 1.6, Math.cos(a) * r + 14, 34 + (i % 5) * 5, 10 + (i % 3) * 3, i + 3, 7); }
for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, r = 150 + (i % 3) * 26; add(Math.sin(a) * r, -30, Math.cos(a) * r + 20, 78 + (i % 4) * 12, 34 + ((i * 7) % 5) * 11, i + 60, 11); }
add(-52, -14, 66, 44, 22, 31); add(58, -13, 72, 48, 25, 32); add(-6, -24, 74, 60, 15, 33); add(-20, -17, 58, 26, 9, 34); add(26, -16, 60, 28, 9, 35); add(8, -10, 130, 90, 20, 36, 11); add(-44, 0, 128, 60, 26, 37); add(60, 6, 140, 70, 30, 38);
