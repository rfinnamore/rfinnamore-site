// Inside the car: a second pass over the street with its own camera. The roof is dark so that words stand on it.
import { mat, SKIN, driver, tube, INK } from './people.js'; import { add } from '../../what-rain-sounds-like/art/stage.js';
const VINYL = mat([0x1c1820, 0x2c242c, 0x443438, 0x644c44, 0x8c6c54, 0xc09870], { day: 0.36, lamp: 0.42, amb: 0.22 }), LINER = mat([0x181420, 0x241c28, 0x382c34, 0x503e40], { day: 0.3, lamp: 0.1, amb: 0.2 }), WHEEL = mat([0x18141c, 0x2c2428, 0x4c3c38, 0x7c6048, 0xb89064]);
export const WC = [-1.55, 2.75, 3.3], WR = 1.62; const T = 0.5;   // the wheel: its middle, its radius, its lean
export const rim = (a) => [WC[0] + Math.cos(a) * WR, WC[1] + Math.sin(a) * WR * Math.cos(T), WC[2] + Math.sin(a) * WR * Math.sin(T)];
/** a hand on the wheel at angle a; up 0..1: two fingers lifted off it */
export function hand(S, a, up = 0, side = 1) {
  const P = add(rim(a), [0, 0.06, -0.14]), M = SKIN.a; S.ball(P, 0.4, M, { squash: 0.9 }); S.ball(add(P, [-side * 0.3, -0.12, -0.12]), 0.19, M);
  for (let i = 0; i < 4; i++) { const u = i < 2 ? up : 0, x = side * (-0.3 + i * 0.2 - (i === 0 ? 0.05 * u : 0) + (i === 1 ? 0.02 * u : 0)), b = add(P, [x, 0.22, 0.02]), t = add(b, [(i === 0 ? 0.02 : 0.05) * side * u, 0.1 + 0.64 * u, 0.24 * (1 - u) + 0.05]); tube(S, b, t, 0.135, 0.12, M); }
}
/** o: { cam, up, face, showDriver, look: the eyes in the mirror } */
export function car(S, o) {
  const zb = o.cam.p[2] + 2.4;   // surfaces start just before the lens
  S.light = { lamp: [-9, 12, 14], reach: 60, glow: 0.8, day: 0.8, dir: [-0.4, 0.6, 0.4], haze: 0xffe2a4, near: 1e6, far: 2e6, most: 0, ...o.light }; S.look(o.cam);
  const Q = (a, b, c, d, m, n) => S.quad(a, b, c, d, m, n);
  Q([-7, 2.55, 4.4], [7, 2.55, 4.4], [7, 3.0, 7.4], [-7, 3.0, 7.4], { ...VINYL, tex: (x, y, z) => (z > 6.6 ? -0.8 : 0) + (z < 4.7 ? 0.7 : 0) }, [0, 1, 0]); Q([-7, -9, 4.2], [7, -9, 4.2], [7, 2.55, 4.4], [-7, 2.55, 4.4], { ...VINYL, tex: (x, y) => (x > 0.9 && x < 3.1 && y > 0.9 && y < 2.1 ? (Math.floor(y * 5) % 2 ? -0.6 : 0.4) : y > 2.3 ? 0.6 : -0.7) }, [0, 0.2, -1]);
  // the dials, behind the wheel
  Q([WC[0] - 1.3, 2.2, 4.05], [WC[0] + 1.3, 2.2, 4.05], [WC[0] + 1.1, 3.25, 4.3], [WC[0] - 1.1, 3.25, 4.3], { ...VINYL, tex: (x, y) => { const u = Math.min(Math.hypot(x - WC[0] + 0.55, y - 2.7), Math.hypot(x - WC[0] - 0.55, y - 2.7)); return u < 0.42 ? { c: u > 0.34 ? 0xd8b880 : 0x2c2430 } : 0.3; } }, [0, 0.3, -1]);
  Q([-14, 11.4, zb], [14, 11.4, zb], [14, 9.8, 3.6], [-14, 9.8, 3.6], LINER, [0, -1, 0]); Q([-19, 9.8, 3.6], [19, 9.8, 3.6], [19, 9.3, 4.2], [-19, 9.3, 4.2], { ...LINER, tex: () => 0.8 }, [0, -0.6, -1]);
  for (const s of [-1, 1]) tube(S, [s * 4.6, 2.6, 7.2], [s * 4.0, 9.9, 3.6], 0.3, 0.34, LINER);
  // the mirror, and in it whoever is driving
  const [mx, my, mz] = o.mirrorAt ?? [1.35, 8.45, 4.0]; tube(S, [mx, 9.5, 4.2], [mx, my + 0.3, mz + 0.1], 0.08, 0.08, VINYL);
  Q([mx - 1.25, my - 0.46, mz], [mx + 1.25, my - 0.46, mz], [mx + 1.25, my + 0.46, mz], [mx - 1.25, my + 0.46, mz], { ...VINYL, keep: true, tex: (x, y) => { let u = x - mx; const v = y - my, e = Math.min(1.25 - Math.abs(u), 0.46 - Math.abs(v)); if (e < 0 || 1.25 - Math.abs(u) + 0.46 - Math.abs(v) < 0.16) return null; if (e < 0.08) return { c: 0x2c242c }; if (o.mirror === false) return { c: v > 0.05 ? 0xf0dca4 : 0xb8a078 };
    u += (1 - (o.inMirror ?? 1)) * 2.4; const d = Math.hypot(u, v * 1.0 + 0.2); if (d < 0.86) { if (v > 0.24 - u * u * 0.3) return { c: 0x243c80 }; for (const s of [-1, 1]) { const a = (u - s * 0.36) / 0.13, b = (v + 0.06) / 0.2; if (o.glad ? Math.abs(b - 0.1 + a * a * 0.55) < 0.32 && Math.abs(a) < 1.4 : a * a + b * b < 1) return { c: !o.glad && a < -0.1 && b > 0.25 ? 0xf4fdff : INK }; if (Math.abs(u - s * 0.36) < 0.17 && Math.abs(v - 0.2) < 0.035) return { c: 0x182458 }; } return { c: u < -0.5 ? 0xb86c48 : u > 0.3 ? 0xf4b474 : 0xda9058 }; } return { c: v > 0.1 ? 0xf0dca4 : 0x8c7460 }; } }, [0, 0, -1]);
  // the wheel
  for (let i = 0; i < 480; i++) S.ball(rim(i / 480 * 6.283), 0.155, WHEEL); for (const a of [0.12, 3.02, 4.71]) tube(S, rim(a), WC, 0.13, 0.2, WHEEL); S.ball(add(WC, [0, 0, 0.1]), 0.52, WHEEL);
  const A = o.hands ?? [2.35, 0.95], hs = A.map((a) => add(rim(a), [0, -0.1, -0.4])); if (o.showDriver) driver(S, { at: o.showDriver, yaw: o.yaw ?? Math.PI, turn: Math.PI, hands: [hs[1], hs[0]], face: o.face, elbow: [add(hs[1], [0.7, -1.3, -1.5]), add(hs[0], [-0.7, -1.3, -1.5])] }); else for (const [i, h] of hs.entries()) tube(S, h, add(h, [i ? 0.9 : -0.9, -2, -1.2]), 0.3, 0.42, mat([0x142a7c, 0x2450ae, 0x3f7cd8, 0x66aaf2, 0x9ad2ff, 0xcdeeff]));
  hand(S, A[0], 0, -1); hand(S, A[1], o.up ?? 0, 1);
}
/** the driver from the front, through the windscreen */
export function front(S, { cam, up = 1, face, light = {} }) {
  S.light = { lamp: [-7, 11, 13], reach: 60, glow: 0.8, day: 0.8, dir: [-0.4, 0.6, 0.6], haze: 0xffe2a4, near: 1e6, far: 2e6, most: 0, ...light, glow: 0.55, day: 0.62 }; S.look(cam); for (let y = 0; y < S.H; y++) for (let x = 0; x < S.W; x++) { S.c[y * S.W + x] = 0x241c28; S.z[y * S.W + x] = 1e8; }
  S.quad([-9, 1.5, -7], [9, 1.5, -7], [9, 9, -7], [-9, 9, -7], { ...LINER, keep: true, tex: (x, y) => { const e = Math.min(6.2 - Math.abs(x), y - 4.2, 7.6 - y); return e < 0 ? 0 : e < 0.15 ? 1 : { c: y > 6.7 ? 0xd0deb0 : y > 6 - Math.sin(x * 1.3) * 0.3 ? 0xf8e09c : y > 5.1 ? 0xdcac70 : 0xac7c5c }; } }, [0, 0, 1]);
  S.quad([-3.4, -1, -1.2], [0.3, -1, -1.2], [0.3, 4.4, -1.6], [-3.4, 4.4, -1.6], { ...VINYL, tex: (x) => (Math.abs(((x + 9) % 0.9) - 0.45) < 0.06 ? -0.8 : 0.6) }, [0, 0.2, 1]); tube(S, [-2.2, 5, -1.5], [-0.9, 5, -1.5], 0.6, 0.6, VINYL);
  const A = [2.45, 0.85], hs = A.map((a) => add(rim(a), [0, -0.1, -0.4])); driver(S, { at: [-1.55, 5.35, 0], yaw: Math.PI, turn: Math.PI, hands: [hs[1], hs[0]], face, elbow: [add(hs[1], [0.7, -1.3, -1.5]), add(hs[0], [-0.7, -1.3, -1.5])] });
  for (let i = 0; i < 480; i++) S.ball(rim(i / 480 * 6.283), 0.155, WHEEL); hand(S, A[0], 0, -1); hand(S, A[1], up, 1);
}
