// The village. Every villager is drawn by villager(S, name, o): same body code, same faces, so any of them can be the liar next time.
// o: at, yaw, face, arms, turn, tilt, step (see body.js). GUILTY is the one look all five share.
import { person, hairs, mat, tube, SKIN, HAIR, RED, WHITE, CREAM, TEAL, JEANS, PLUM, INK, NAVY } from './body.js'; import { lathe } from './kit.js';
export const GUILTY = { eyes: 'open', mouth: 'frown', brow: 0.55, look: 0, up: 0.75 };
const LEATHER = mat([0x34182c, 0x5c2c34, 0x88483c, 0xb06c48, 0xd4945c]), IRON = mat([0x20203c, 0x343858, 0x545c80, 0x8490ac, 0xc0ccd8]), WOOD = mat([0x48203c, 0x743840, 0x9c5444, 0xc47c50, 0xe4a468]);
const YELLOW = mat([0x74400c, 0xac6810, 0xdc9818, 0xfcc830, 0xffe468, 0xfff4a8]), GREY = mat([0x54507c, 0x8480a4, 0xb4b4cc, 0xdcdce8, 0xfafaff]), BRASS = mat([0x6c3410, 0xa86018, 0xdc9828, 0xfccc50, 0xfff0a0]), ROSE = mat([0x5c1c40, 0x8c2c50, 0xc04c68, 0xe87884, 0xffaca4]);
const BLACK = mat([0x140c24, 0x241630, 0x3c2440, 0x5c3c54]), COAL = mat([0x181430, 0x28244c, 0x403c6c, 0x605c90]), PINE = mat([0x0c3440, 0x14584c, 0x248454, 0x48b058, 0x84d468]), AUBURN = mat([0x3c1428, 0x642430, 0x94402c, 0xc46434, 0xec9448]);
const front = (L, s, x, y, z, w, h) => { const o = L(0, 0, 0), a = L(1, 0, 0), c = L(0, 0, 1), dx = x - o[0], dz = z - o[2], f = (dx * (c[0] - o[0]) + dz * (c[2] - o[2])) / s / s, u = (dx * (a[0] - o[0]) + dz * (a[2] - o[2])) / s / s, v = (y - o[1]) / s; return f > 0 && Math.abs(u) < w && v < h; };
const beard = (list, m) => (S, D, r) => { for (const [x, y, z, q] of list) S.ball(D(x, y, z), q * r, m); };
export const CAST = {
  baker: { label: 'BAKER', color: 0xffb8c0, s: 1.0, d: { r: 0.92, hip: 0.95, neck: 2.05, belly: 0.72, chest: 0.5, skin: SKIN.c, legs: ROSE, shoe: LEATHER, top: ROSE, sleeve: ROSE, blush: 0xf09080, paint: (L, s) => (x, y, z) => (front(L, s, x, y, z, 0.42, 1.75) ? WHITE : null),
    head: (S, D, r) => { hairs([[0, 0.3, -0.26, 0.86], [0, -0.1, -0.36, 0.86], [0.5, 0.42, 0.12, 0.42], [-0.5, 0.42, 0.12, 0.42], [0.84, -0.3, -0.12, 0.3], [-0.84, -0.3, -0.12, 0.3]], AUBURN)(S, D, r);
      lathe(S, D(0, 0.62, -0.14), D(0, 1.05, -0.2), [[0, 0.74 * r], [1, 0.74 * r]], WHITE); for (const [x, y, z, q] of [[0, 1.24, -0.2, 0.6], [0.42, 1.2, -0.1, 0.46], [-0.42, 1.25, -0.1, 0.46], [0.1, 1.2, 0.18, 0.46], [0, 1.25, -0.55, 0.5]]) S.ball(D(x, y, z), q * r, WHITE); } } },
  blacksmith: { label: 'BLACKSMITH', color: 0xffa860, s: 1.0, d: { r: 0.9, hip: 1.0, neck: 2.2, belly: 0.74, chest: 0.72, shoulder: 0.68, w: 1.28, skin: SKIN.b, legs: COAL, shoe: BLACK, top: RED, sleeve: SKIN.b, paint: (L, s) => (x, y, z) => (front(L, s, x, y, z, 0.5, 1.95) ? LEATHER : null),
    head: (S, D, r) => { beard([[0, -0.62, 0.36, 0.56], [0.46, -0.42, 0.32, 0.42], [-0.46, -0.42, 0.32, 0.42], [0, -0.92, 0.36, 0.4], [0.74, -0.08, 0.02, 0.3], [-0.74, -0.08, 0.02, 0.3]], BLACK)(S, D, r); S.ball(D(0, 0.2, -0.2), r * 0.9, SKIN.b); } } },
  fisherman: { label: 'FISHERMAN', color: 0xffe468, s: 1.0, d: { r: 0.9, hip: 0.98, neck: 2.08, belly: 0.68, chest: 0.52, skin: SKIN.a, legs: NAVY, shoe: BLACK, top: YELLOW, sleeve: YELLOW, blush: 0xe88468, paint: (L, s) => (x, y, z) => (front(L, s, x, y, z, 0.07, 1.95) ? NAVY : null),
    head: (S, D, r) => { beard([[0, -0.66, 0.34, 0.54], [0.44, -0.46, 0.32, 0.42], [-0.44, -0.46, 0.32, 0.42], [0.72, -0.12, 0.04, 0.32], [-0.72, -0.12, 0.04, 0.32], [0, -0.3, -0.4, 0.8]], GREY)(S, D, r);
      S.ball(D(0, 0.42, -0.12), r * 0.86, YELLOW); lathe(S, D(0, 0.56, -0.06), D(0, 0.7, -0.08), [[0, 1.22 * r], [1, 0.8 * r]], YELLOW, { tex: () => -0.9 }); } } },
  grandmother: { label: 'GRANDMOTHER', color: 0xd8b0ff, s: 0.92, d: { r: 0.94, hip: 0.8, neck: 1.95, belly: 0.74, chest: 0.52, skin: SKIN.c, legs: PLUM, shoe: BLACK, top: mat([0x2c1c60, 0x44308c, 0x6c50b8, 0x9878dc, 0xc8acf8]), sleeve: mat([0x2c1c60, 0x44308c, 0x6c50b8, 0x9878dc, 0xc8acf8]), blush: 0xf09890,
    head: (S, D, r, L, s) => { hairs([[0, 0.36, -0.26, 0.88], [0, -0.05, -0.38, 0.86], [0.46, 0.56, 0.16, 0.42], [-0.46, 0.56, 0.16, 0.42], [0, 0.7, 0.16, 0.42], [0, 1.24, -0.3, 0.48]], GREY)(S, D, r); tube(S, L(-0.5, 1.78, 0.1), L(0, 1.45, 0.6), 0.24 * s, 0.2 * s, CREAM); tube(S, L(0.5, 1.78, 0.1), L(0, 1.45, 0.6), 0.24 * s, 0.2 * s, CREAM); } } },
  kid: { label: 'KID', color: 0xa0f0a0, s: 0.86, d: { r: 1.0, hip: 0.86, neck: 1.75, belly: 0.62, chest: 0.44, skin: SKIN.a, legs: JEANS, shoe: BLACK, top: PINE, sleeve: PINE, blush: 0xf08c70,
    head: (S, D, r, L, s) => { hairs([[0, 0.1, -0.34, 0.84], [0.5, 0.3, 0.3, 0.36], [-0.5, 0.3, 0.3, 0.36], [0.74, 0.05, -0.1, 0.32], [-0.74, 0.05, -0.1, 0.32]], HAIR)(S, D, r); S.ball(D(0, 0.42, -0.16), r * 0.9, RED); lathe(S, D(0, 0.42, -0.06), D(0, 0.7, -0.1), [[0, 0.98 * r], [0.5, 1.02 * r], [1, 0.9 * r]], CREAM); S.ball(D(0, 1.42, -0.16), r * 0.28, CREAM);
      tube(S, L(-0.4, 1.72, 0.18), L(0.4, 1.72, 0.18), 0.26 * s, 0.26 * s, RED); } } },
};
export const ORDER = ['baker', 'blacksmith', 'fisherman', 'grandmother', 'kid'];
/** what each one is holding; the right of the picture is +x */
const POSE = {
  baker: { arms: [[0.95, 1.3, 0.3], [-0.95, 1.3, 0.3]] }, blacksmith: { arms: [[1.2, 1.15, 0.3], [-1.2, 1.15, 0.3]] }, fisherman: { arms: [[1.1, 1.45, 0.35], [-0.95, 1.2, 0.25]] },
  grandmother: { arms: [[0.85, 1.1, 0.4], [-1.42, 2.42, 0.72]], elbows: [null, [-1.15, 1.45, 0.4]] }, kid: { arms: [[0.95, 1.15, 0.2], [-0.35, 1.05, -0.62]], elbows: [null, [-0.86, 1.15, -0.2]] },
};
export function villager(S, name, o) {
  const c = CAST[name], q = person(S, { ...POSE[name], s: c.s, ...o, face: { ...GUILTY, ...o.face } }, c.d), { L, D, r, s } = q, T = (a, b, ra, rb, m) => tube(S, a, b, ra * s, rb * s, m), arms = o.arms ?? POSE[name].arms;
  if (name === 'baker') for (const h of arms) { const e = Math.sign(h[0]); T(L(e * 0.72, 1.55, 0.2), L(...h), 0.235, 0.215, WHITE); S.ball(L(...h), 0.25 * s, WHITE); }                                        // flour to the elbow
  if (name === 'blacksmith' && !o.empty) { const h = L(...arms[0]), a = L(arms[0][0] + 0.1, arms[0][1] - 0.85, arms[0][2] + 0.2); T(L(arms[0][0], arms[0][1] + 0.35, arms[0][2]), a, 0.09, 0.09, WOOD); T(L(arms[0][0] - 0.3, arms[0][1] - 0.85, arms[0][2] + 0.2), L(arms[0][0] + 0.5, arms[0][1] - 0.85, arms[0][2] + 0.2), 0.26, 0.26, IRON); S.ball(h, 0.28 * s, SKIN.b); }
  if (name === 'fisherman' && !o.empty) { const [x, y, z] = arms[0]; T(L(x + 0.02, 0.1, z), L(x + 0.1, 3.4, z), 0.085, 0.085, WOOD); T(L(x + 0.1, 3.4, z), L(x + 0.13, 4.3, z), 0.2, 0.17, WOOD); S.ball(L(x, y, z), 0.25 * s, c.d.skin); }
  if (name === 'grandmother' && o.rest) lathe(S, L(-0.95, 1.0, 0.72), L(0.62, 1.5, 0.72), [[0, 0.07 * s], [0.45, 0.13 * s], [0.75, 0.24 * s], [0.92, 0.42 * s], [1, 0.52 * s]], BRASS); else if (name === 'grandmother') { const a = D(-0.98, -0.02, 0.12), b = L(-2.05, 2.75, 0.75); lathe(S, a, b, [[0, 0.07 * s], [0.45, 0.13 * s], [0.75, 0.27 * s], [0.92, 0.5 * s], [1, 0.62 * s]], BRASS); lathe(S, b, L(-1.98, 2.76, 0.74), [[0, 0.62 * s], [1, 0.1 * s]], mat([0x3c1c10, 0x54280c, 0x743c10])); }
  if (name === 'grandmother') specs(S, q, o); return q;
}
/** round glasses, one px of wire */
function specs(S, { H, r }, o) { const up = (o.face?.up ?? GUILTY.up) * 0.3 - 0.1, yaw = (o.yaw ?? 0) + (o.turn ?? 0); for (const e of [-1, 1]) for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, th = yaw + e * 0.42 + Math.cos(a) * 0.29, ph = up + Math.sin(a) * 0.31, P = [H[0] + Math.sin(th) * Math.cos(ph) * r * 1.03, H[1] + Math.sin(ph) * r * 1.03, H[2] - Math.cos(th) * Math.cos(ph) * r * 1.03], [x, y, Z] = S.project(P); S.put(Math.floor(x), Math.floor(y), Z - 0.2 * r, 0xb07828); } }
const LOAF = mat([0x6c2c24, 0xa04c28, 0xd07c34, 0xf0a850, 0xffd488]);
/** a loaf lying along x (or toward dir), three cuts on top */
export function loaf(S, P, s = 1, dir = [1, 0, 0], bite = 0) { const at = (t, y = 0) => [P[0] + dir[0] * t * s, P[1] + (dir[1] * t + y) * s, P[2] + dir[2] * t * s]; tube(S, at(-0.34), at(bite ? 0.12 : 0.34), 0.27 * s, bite ? 0.29 * s : 0.27 * s, LOAF); for (const t of [-0.28, 0, 0.28]) if (!bite || t < 0.1) { const a = at(t - 0.05, 0.25), b = at(t + 0.07, 0.1); tube(S, [a[0], a[1], a[2] - 0.08 * s], [b[0], b[1], b[2] - 0.22 * s], 0.05 * s, 0.05 * s, CREAM); }; if (bite) S.ball(at(0.24, 0.02), 0.22 * s, CREAM); }
export { INK, WOOD, IRON, BRASS, LEATHER, COAL, BLACK, CREAM, WHITE, RED, TEAL };
