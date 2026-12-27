// The living: the kid, the driver, thirty-one passengers. Balls and limbs on the stage of the first film, faces laid on the ball of the head like the spirit's.
import { clamp } from '../../what-rain-sounds-like/art/canvas.js'; import { add } from '../../what-rain-sounds-like/art/stage.js'; import { CURL } from '../../what-rain-sounds-like/art/spirit.js';
export const INK = 0x0c0f3c, mat = (ramp, o = {}) => ({ ramp, amb: 0.3, day: 0.42, lamp: 0.55, wrap: 0.35, ...o });
export const SKIN = { a: mat([0x5a2c34, 0x8c4a3c, 0xb86c48, 0xda9058, 0xf4b474, 0xffd89a]), b: mat([0x3a1c2c, 0x5c3034, 0x82483c, 0xa86848, 0xcc8c5c, 0xf0b87c]), c: mat([0x7c4444, 0xb4705c, 0xdc9c78, 0xf4c098, 0xffdcb4, 0xfff0d0]) };
export const COAT = mat([0x7c3c1c, 0xb8641c, 0xe49420, 0xffc034, 0xffdc58, 0xfff09c]), BOOT = mat([0x4c1428, 0x84202c, 0xbc3c34, 0xe06444, 0xf89868]), HAIR = mat([0x1c1028, 0x2a182c, 0x402430, 0x5c3634, 0x844c3c], { day: 0.36, lamp: 0.42 }), TROUSER = mat([0x282848, 0x3c4060, 0x586078, 0x808890]);
export const JUMPER = mat([0x142a7c, 0x2450ae, 0x3f7cd8, 0x66aaf2, 0x9ad2ff, 0xcdeeff]), NAVY = mat([0x0c1034, 0x121a48, 0x1c2c68, 0x2c4c94, 0x4474c0], { day: 0.36, lamp: 0.42 });
/** a smooth limb: a ball every px */
export function tube(S, A, B, ra, rb, m, o = {}) { const k = Math.min(150, Math.max(S.project(A)[3], S.project(B)[3])), d = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), n = Math.max(2, Math.ceil(d * k * 0.9 * (o.fine ?? 1))); for (let i = 0; i <= n; i++) { const t = i / n; S.ball([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t], ra + (rb - ra) * t, m, o); } }
/** a place on a body: x to its left as we face it, y up, z the way it looks. yaw 0 looks at us, π away */
const body = (at, yaw) => { const s = Math.sin(yaw), c = Math.cos(yaw); return (x, y, z = 0) => [at[0] + x * c + z * s, at[1] + y, at[2] + x * s - z * c]; };
/** marks on a head at P, radius r. Same eyes as the spirit's. eyes open|glad|down|wide, mouth flat|smile|laugh|o|none */
export function face(S, P, r, yaw, o = {}) {
  const k = S.project(P)[3] * r, up = (o.up ?? 0) * 0.3, L = body([0, 0, 0], yaw), px = Math.max(1, Math.round(k * 0.06));
  const mark = (th, ph, w, h, c, bend = 0, solid = false) => { const d = L(Math.sin(th) * Math.cos(ph), Math.sin(ph), Math.cos(th) * Math.cos(ph)), Q = add(P, d, r), [x, y, Z] = S.project(Q), to = [S.p[0] - Q[0], S.p[1] - Q[1], S.p[2] - Q[2]], v = (d[0] * to[0] + d[1] * to[1] + d[2] * to[2]) / Math.hypot(...to); if (v < 0.12 || Z < 0.6) return; const W = Math.max(1, Math.round(w * k * Math.min(1, v + 0.15))), H = Math.max(1, Math.round(h * k)), x0 = Math.round(x - W / 2), y0 = Math.round(y - H / 2);
    for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { const a = (i + 0.5 - W / 2) / (W / 2), b = (j + 0.5 - H / 2) / (H / 2); if (!bend && !solid && W > 2 && a * a * 0.8 + b * b * 0.85 > 1.02) continue; S.put(x0 + i, y0 + j + Math.round(bend * k * (1 - a * a)), Z - 0.12, typeof c === 'function' ? c(a, b) : c); } return [x0, y0, W, H, Z]; };
  for (const s of [-1, 1]) { const e = o.eyes ?? 'open', th = s * 0.43;
    if (e === 'glad') mark(th, up - 0.08, 0.44, px / k, INK, -0.14); else if (e === 'down') mark(th, up - 0.2, 0.36, px / k, INK, 0.08);
    else { const q = mark(th, up - 0.1, 0.27, e === 'wide' ? 0.54 : 0.45, INK); if (q && q[2] > 1) { const g = Math.max(1, Math.round(k * 0.085)); for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) S.put(q[0] + (q[2] > 3 ? 1 : 0) + i, q[1] + 1 + j, q[4] - 0.2, 0xf4fdff); } }
    if (o.brow != null) mark(th, up + 0.32 + o.brow * 0.1, 0.3, px / k, o.hair ?? 0x38202c, -0.03 * o.brow);
    if (o.blush) mark(s * 0.74, up - 0.42, 0.26, 0.1, o.blush, 0, true); }
  const m = o.mouth ?? 'flat', y = up - 0.52; if (m === 'flat') mark(0, y, 0.2, px / k, INK, 0, true); if (m === 'smile') mark(0, y + 0.08, 0.4, px / k, INK, 0.1); if (m === 'o') mark(0, y, 0.2, 0.26, INK);
  if (m === 'laugh') mark(0, y + 0.02, 0.62, 0.42, (a, b) => (b < -0.45 ? 0xfff6e0 : b > 0.35 && Math.abs(a) < 0.6 ? 0xe0607c : INK));
}
/** the kid, 4 high. arm: [x, y, z] of the raised hand, other: of the other */
export function kid(S, o) {
  const y = o.yaw ?? 0, hop = o.hop ?? 0, L = body([o.at[0], o.at[1] + hop, o.at[2]], y), F = body(o.at, y), H = L(o.tilt ?? 0, 3.05, 0.05), r = 0.9;
  for (const s of [-1, 1]) { const f = hop ? L(s * 0.36, 0.15, -0.12) : F(s * 0.3, 0.16 + Math.max(0, s * Math.cos(o.step ?? 0)) * (o.step == null ? 0 : 0.22), 0.08 + (o.step == null ? 0 : s * Math.sin(o.step) * 0.42)); tube(S, L(s * 0.26, 1.1), f, 0.24, 0.2, TROUSER); S.ball(add(f, [0, 0.08, 0]), 0.28, BOOT); S.ball(add(f, L(0, 0, 0.18).map((v, i) => v - L(0, 0, 0)[i])), 0.25, BOOT); }
  tube(S, L(0, 1.02), L(0, 2.0), 0.72, 0.42, COAT); S.ball(L(0, 2.18, -0.32), 0.46, COAT, { off: -0.6 });   // the coat and its hood
  for (const [s, h] of [[1, o.arm ?? [0.95, 1.3, 0.1]], [-1, o.other ?? [-0.9, 1.2, 0.1]]]) { const a = L(s * 0.36, 1.95, 0), b = L(...h); tube(S, a, b, 0.25, 0.22, COAT); S.ball(b, 0.25, SKIN.b); if (h[1] > 2.4) for (const q of [-0.5, 0, 0.5]) S.ball(add(b, L(q * 0.42, 0.3 - Math.abs(q) * 0.12).map((v, i) => v - L(0, 0, 0)[i])), 0.12, SKIN.b); }
  S.ball(H, r, SKIN.b); for (const s of [-1, 1]) S.ball(add(H, L(s * 0.88, -0.1).map((v, i) => v - L(0, 0, 0)[i])), 0.2, SKIN.b);
  const D = (x, y2, z) => { const a = L(x, y2, z), b = L(0, 0, 0); return add(H, [a[0] - b[0], a[1] - b[1], a[2] - b[2]]); };
  for (const [x, v, z, q] of [[0, 0.42, -0.25, 0.8], [0, 0.05, -0.36, 0.78], [0.42, 0.52, 0.1, 0.42], [-0.42, 0.52, 0.12, 0.42], [0, 0.72, 0.22, 0.4], [0.22, 1.0, -0.1, 0.2], [-0.3, 0.95, -0.2, 0.22], [0.62, 0.1, -0.3, 0.4], [-0.62, 0.1, -0.3, 0.4]]) S.ball(D(x, v, z), q, HAIR);
  face(S, H, r, y, { eyes: 'open', mouth: 'flat', blush: o.lit ? 0xf08870 : 0, ...o.face });
}
/** the spirit when alive: the same ball of a head, the same curl, the same eyes, a jumper of the same blue. at: the middle of the head. hands: two places in the world */
export function driver(S, o) {
  const H = o.at, r = 1.12, y = o.yaw ?? 0, L = body(H, y), B = body(H, o.turn ?? y);
  tube(S, B(0, -1.55, -0.05), B(0, -3.4, -0.1), 0.86, 1.15, JUMPER); tube(S, B(-0.62, -1.75), B(0.62, -1.75), 0.55, 0.55, JUMPER); tube(S, B(-0.3, -1.12), B(0.3, -1.12), 0.36, 0.36, JUMPER, { off: 1.2 });
  for (const [i, h] of (o.hands ?? []).entries()) { const s = i ? 1 : -1, a = B(s * 0.95, -1.95, 0.05), e = o.elbow?.[i] ?? add(add(a, [(h[0] - a[0]) * 0.5, (h[1] - a[1]) * 0.5, (h[2] - a[2]) * 0.5]), [s * 0.25, -0.5, 0]); tube(S, a, e, 0.42, 0.34, JUMPER, { fine: 5 }); tube(S, e, h, 0.34, 0.28, JUMPER, { fine: 5 }); }
  S.ball(H, r, SKIN.a); for (const s of [-1, 1]) S.ball(L(s * 1.08, -0.12), 0.24, SKIN.a);
  for (const [x, v, z, q] of [[0, 0.32, -0.3, 1.0], [0, -0.1, -0.42, 0.92], [0.5, 0.6, 0.12, 0.52], [-0.5, 0.6, 0.12, 0.52], [0, 0.78, 0.2, 0.5]]) S.ball(L(x, v, z), q, NAVY);
  for (let i = 0; i + 1 < CURL.length; i++) { const a = CURL[i], b = CURL[i + 1]; tube(S, L(a[0] * 0.1, -a[1] * 0.1, a[2] * 0.1 + 0.1), L(b[0] * 0.1, -b[1] * 0.1, b[2] * 0.1 + 0.1), Math.max(0.12, a[3] * 0.1), Math.max(0.09, b[3] * 0.1), NAVY); }
  if (o.face !== null) face(S, H, r, y, { brow: 0.3, hair: 0x182458, blush: 0xe88468, ...o.face });
}
const CLOTHES = [[0x2c2440, 0x54405c, 0x8c6878, 0xc89c94], [0x1c3040, 0x34586a, 0x5c8890, 0x98b8a8], [0x40282c, 0x744840, 0xb07858, 0xdcac78], [0x2c3428, 0x505c40, 0x808a58, 0xb8b880]].map((r) => mat(r)), HAIRS = [[0x1c1428, 0x342430, 0x583c3c, 0x8c6450], [0x38202c, 0x6c3c30, 0xa86838, 0xdca058], [0x3c3848, 0x6c6474, 0xa09898, 0xd4ccbc], [0x20182c, 0x3c2838, 0x6c4040, 0x9c6450]].map((r) => mat(r));
/** someone looking at a phone. side: which way they face along the bus */
export function passenger(S, at, i) {
  const k = [SKIN.a, SKIN.b, SKIN.c][(i * 7) % 3], hair = HAIRS[(i * 5) % 4], P = (x, y, z) => [at[0] + x, at[1] + y, at[2] + z];
  tube(S, P(-0.05, -1.5, 0), P(0, -0.95, 0), 0.72, 0.52, CLOTHES[(i * 3) % 4]); S.ball(P(0.2, -0.16, -0.06), 0.56, k); S.ball(P(-0.1, 0.1, 0), 0.62, hair); if (i % 3 === 0) S.ball(P(-0.45, -0.25, 0), 0.46, hair); if (i % 4 === 1) S.ball(P(-0.3, 0.62, 0), 0.3, hair);
  const e = S.project(P(0.55, -0.28, -0.38)); if (e[3] > 9) { const n = Math.max(2, Math.round(e[3] * 0.16)); for (let j = 0; j < n; j++) S.put(Math.round(e[0]) + j, Math.round(e[1]), e[2] - 0.3, INK); }   // eyes down
  tube(S, P(0.3, -1.2, -0.3), P(0.85, -1.0, -0.3), 0.2, 0.17, CLOTHES[(i * 3) % 4]);
  const A = P(0.84, -1.12, -0.55), B = P(1.12, -0.5, -0.55); S.quad([A[0], A[1], A[2]], [A[0] + 0.3, A[1] + 0.06, A[2]], [B[0] + 0.22, B[1], B[2]], [B[0] - 0.12, B[1] - 0.04, B[2]], { ramp: [0xe4f4f0], keep: true, clear: true, tex: () => ({ c: 0xe4f4f0 }) });
}
