// Case 1, the bell. Every picture of the film as a function of a few numbers; frames.js poses them, the film will move them.
import { sky, snow, water, house, pine, tower, boat, dock, post, rope, drift, trail, aim, LIGHT, SNOW } from './village.js'; import { bakery, forge, parlour, FLAMES } from './rooms.js';
import { villager, ORDER, loaf } from './cast.js'; import { hash } from './canvas.js';
/** THE portrait: one lens, one distance, one height for all five, so that nobody is filmed as the guilty one */
export const portrait = (D = 12) => aim([0, 1.95, 0], D, 0.4, 176, 232, 588), PORTRAIT = portrait();
/** nearer, for the fisherman once he is caught: his face and the boat */
export const close = (D) => aim([-0.55, 2.35, 0.4], D, 0.4, 146, 226, 588);
export const between = (a, b, k, dy = 0) => ({ ...a, p: a.p.map((v, i) => v + (b.p[i] - v) * k), pitch: a.pitch + (b.pitch - a.pitch) * k, cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k + dy });
const ink = (S) => S.contour(0.5, 0.45, 60);
const fireglow = (S, P, r, k = 0.3, from = 0) => { const [x, y, , q] = S.project(P); S.glow(x, y, r * q, 0xff8838, k, { steps: 8, from }); };

const LINE = { baker: -4.0, blacksmith: -2.02, fisherman: 0.02, grandmother: 1.98, kid: 3.72 };
/** the lineup: first shot, last shot, and the stare. o.face for all, o.who: { name: { face, turn } } for one */
export function lineup(S, o = {}) {
  S.look(aim([-0.12, 0, 0], o.D ?? 26, 0.13, 128, 372, 572)); sky(S, 'dawn', 300);
  for (const [x, z, h] of [[-19, 52, 13], [-14, 58, 15], [13, 56, 14], [18, 50, 13], [23, 54, 16], [-24, 56, 15]]) pine(S, x, z, h);
  tower(S, 0.2, 24, { h: 11.2, w: 7, bell: false, clock: 7.15 });
  house(S, -8.6, 14, { w: 7, h: 4.4, d: 7, peak: 3.6 }); house(S, 8.8, 15, { w: 7.2, h: 4.2, d: 7, peak: 3.4, wall: undefined });
  const shadows = ORDER.map((n) => [LINE[n] + 0.25, 0.1, 1.0, 0.7]);
  snow(S, { z0: 4 - (o.D ?? 26), z1: 90, shadows, trod: [[0, 0.3, 6.4, 2.6]] }); drift(S, [-11, 0, 12.6], [-5, 0, 12.6], 0.9, 2); drift(S, [5.4, 0, 13.6], [12, 0, 13.6], 0.9, 3);
  drift(S, [-4.6, 0, 20], [5, 0, 20], 1.9, 4);
  for (const n of ORDER) { const q = o.who?.[n] ?? {}; villager(S, n, { at: [LINE[n], 0, 0], yaw: 0, empty: true, ...(n === 'grandmother' && { rest: true, arms: [[0.95, 1.05, 0.2], [-0.42, 1.12, 0.86]] }), ...q, face: { up: 0.25, ...o.face, ...q.face } }); } S.contour(0.5, 1.7, 60);
}
/** the tower at night. has: the bell is there; clock: hours; flakes: 0..1 how much is still falling */
export function night(S, { bell = true, clock = 12, t = 1.2, swing = 0, D = 26 } = {}) {
  S.look(aim([0, 15.2, 0], D, -0.1, 135, 236, 580)); sky(S, 'night', 520);
  { const x = 26, y = 186, r = 15; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j < r * r) S.c[(y + j) * 270 + x + i] = Math.hypot(i + 6, j - 4) < 4 || Math.hypot(i - 7, j + 6) < 3 ? 0xd8dcf0 : 0xf8f8ff; S.glow(x, y, 60, 0x7088d0, 0.4, { steps: 6 }); }
  S.light = { ...LIGHT.night, glow: 0.62, lamp: [-16, 26, -24], reach: 70, day: 0.7 }; tower(S, 0, 0, { h: 13.6, w: 7.2, bell, clock, swing });
  house(S, -9.2, -3.5, { w: 8, h: 2.6, d: 6, peak: 3.4, door: false, y: 2.2 }); house(S, 9.4, -3, { w: 8, h: 2.2, d: 6, peak: 3.2, door: false, lit: false, y: 2.2 }); ink(S);
  if (bell) { const [x, y, , q] = S.project([0, 16, 3]); S.glow(x, y, q * 3.4, 0xffb040, 0.22, { steps: 6 }); }
  // the last of the snow: no flake follows the last one down, and the sky is empty by midnight
  for (let i = 0; i < 110; i++) { const near = hash(i, 3) > 0.6, v = near ? 230 : 165, x = Math.floor((hash(i) * 270 + Math.sin(t * 1.5 + i) * 6 + 270) % 270), y = Math.floor(480 - v * 1.75 * hash(i, 1) ** 0.8 + t * v), s = near ? 3 : 2; for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) S.put(x + a, y + b, 0.5, near ? 0xffffff : 0xc0d0f4); }
}
export function baker(S, o = {}) { S.look(o.cam ?? PORTRAIT); S.c.fill(0x140c34); bakery(S, o); villager(S, 'baker', { at: [0, 0, 0], ...o.pose }); ink(S); fireglow(S, [-3.35, 1.0, 1.5], 3.2, 0.34); }
export function blacksmith(S, o = {}) { S.look(o.cam ?? PORTRAIT); S.c.fill(0x140c34); forge(S, o); S.light = { ...S.light, lamp: [-3, 5, -5], reach: 14 }; villager(S, 'blacksmith', { at: [0, 0, 0], ...o.pose }); ink(S); fireglow(S, FLAMES.forge, 4.2, 0.3, 12.8); }
const MOOR = [-3.2, -0.7, 5.0];
/** the far side of the lake */
const farShore = (S) => { for (let i = -9; i <= 9; i++) S.ball([i * 9 + hash(i, 3) * 5, -7, 72], 10 + hash(i, 4) * 4, SNOW); for (let i = -22; i <= 22; i++) pine(S, i * 2.6 + hash(i, 5) * 2, 62 + hash(i, 6) * 5, 4 + hash(i, 7) * 4, -0.6); };
/** the fisherman on his dock, the boat tied up beside his head, open water all round. seat: see boat() */
export function fisherman(S, o = {}) {
  S.look(o.cam ?? PORTRAIT); sky(S, 'dawn'); S.light = { ...LIGHT.dawn, near: 40 }; water(S, { t: o.t ?? 0, y: -0.75, z0: o.near ?? -9 }); farShore(S);
  const b = boat(S, MOOR, { w: 3.7, yaw: -0.1, bob: o.bob ?? 0, seat: o.seat }); dock(S, -1.5, 2.6, o.near ?? -9, 3.2, { shadows: [[0.2, 0.05, 1.0, 0.7]], prints: trail([0.7, -8], [0.1, -0.5]) }); post(S, -1.2, 0.3, 0.9); post(S, 2.3, 2.7, 1.3); rope(S, [-1.2, 0.7, 0.3], b.stern, 0.3);
  if (!o.nobody) villager(S, 'fisherman', { at: [0, 0, 0], ...o.pose }); ink(S);
}
/** the reveal: the same boat, the same snow, close. Nothing in it has changed since he spoke */
export const SEAT = aim([MOOR[0] + 0.05, 0.5, MOOR[2] - 0.4], 9.4, 0.66, 128, 232, 588), seat = (S, o = {}) => fisherman(S, { near: -5, cam: SEAT, ...o });
export function grandmother(S, o = {}) { S.look(o.cam ?? PORTRAIT); S.c.fill(0x140c34); parlour(S, o); villager(S, 'grandmother', { at: [0, 0, 0], ...o.pose }); ink(S); fireglow(S, [-3.5, 2.6, 1.7], 1.8, 0.3); }
/** the kid at the edge of the lake. loaf: he has brought it out and is eating it */
export function kid(S, o = {}) {
  S.look(o.cam ?? PORTRAIT); sky(S, 'dawn'); S.light = { ...LIGHT.dawn, near: 40 }; water(S, { t: o.t ?? 0, y: -0.35 }); farShore(S);
  const edge = (x, z) => z > 2.1 + Math.sin(x * 0.9) * 0.45 + Math.sin(x * 2.3) * 0.18; snow(S, { z1: 5, edge: (x, z) => edge(x, z - 0.0), shadows: [[0.2, 0.05, 0.95, 0.65]], prints: trail([-6.5, -2.6], [-0.7, -0.15]) });
  for (let x = -7; x < 5; x += 0.35) { const z = 2.1 + Math.sin(x * 0.9) * 0.45 + Math.sin(x * 2.3) * 0.18; S.ball([x, -0.16, z], 0.24, { ...ICE }); }
  for (let i = 0; i < 9; i++) { const x = -5.0 + i * 0.3 + hash(i) * 0.2, z = 2.7 + hash(i, 2) * 0.8, h = 1.5 + hash(i, 1) * 1.1; S.limb([x, -0.4, z], [x + 0.12, h, z], 0.05, 0.04, REED); S.limb([x + 0.1, h - 0.1, z], [x + 0.13, h + 0.35, z], 0.1, 0.1, TIP); }
  // eat: { o: 0 behind his back .. 1 in front, up: 1 at his mouth, bit, c: seconds since the bite }
  const e = o.eat, swing = (a, b, c, k) => a.map((v, i) => (1 - k) ** 2 * v + 2 * k * (1 - k) * c[i] + k * k * b[i]); let pose = o.pose;
  if (e) { const h = swing([-0.35, 1.05, -0.62], [-0.72, 1.5 + 0.24 * e.up, 1.5], [-2.2, 1.0, 0.3], e.o), g = swing([0.95, 1.15, 0.2], [0.1, 1.58 + 0.26 * e.up, 1.5], [1.1, 1.2, 1.1], e.o), D = [0.88, 0.42, 0.2], m = 0.86;
    pose = { ...pose, arms: [g, h], elbows: [[0.95, 1.05, 0.45], [-1.05, 1.0, 0.1 + 0.4 * e.o]] }; loaf(S, [(h[0] + 0.37) * m, (h[1] + 0.54) * m - 0.2 * (1 - e.up), -(h[2] - 0.31) * m], 1.15, D, e.bit ? 1 : 0);
    if (e.bit) for (let i = 0; i < 9; i++) { const v = [(hash(i, 1) - 0.4) * 2.2, 1.6 + hash(i, 2) * 1.6], y = 1.95 + v[1] * e.c - 7 * e.c * e.c; if (y > 0.04) S.ball([0.05 + v[0] * e.c, y, -1.45], 0.055, CRUMB); else S.ball([0.05 + v[0] * (v[1] + Math.hypot(v[1], 7.4)) / 14, 0.04, -1.2 - hash(i, 3) * 0.4], 0.05, CRUMB); } }
  villager(S, 'kid', { at: [0, 0, 0], ...pose }); ink(S);
}
import { mat } from './kit.js'; const ICE = mat([0x6c80b8, 0x9cb4dc, 0xcce0f4, 0xf0f8ff]), REED = mat([0x5c4434, 0x946c3c, 0xc89c50]), TIP = mat([0x3c1c30, 0x643034, 0x8c4c3c]), CRUMB = mat([0xd07c34, 0xf0a850, 0xffd488]);
