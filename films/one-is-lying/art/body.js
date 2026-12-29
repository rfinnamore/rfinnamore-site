// Bodies and faces, from bedroom-nation: balls and limbs on the stage, faces laid on the ball of the head. The cast is in cast.js.
import { add } from './stage.js';
export const INK = 0x140e34;
export const mat = (ramp, o = {}) => ({ ramp, amb: 0.34, day: 0.4, lamp: 0.55, wrap: 0.4, ...o });
export const SKIN = { a: mat([0x6c3040, 0x9c4c40, 0xc8784c, 0xe8a060, 0xfcc484, 0xffe0ac]), b: mat([0x3a1c2c, 0x5c3034, 0x82483c, 0xa86848, 0xcc8c5c, 0xf0b87c]), c: mat([0x844858, 0xb87064, 0xe09c80, 0xf8c4a0, 0xffdcbc, 0xfff0d8]) };
export const HAIR = mat([0x1c1030, 0x2c1a3c, 0x442844, 0x643c50, 0x90585c], { day: 0.34, lamp: 0.42 });
export const RED = mat([0x4c1034, 0x7c1838, 0xac2440, 0xd83844, 0xf05048, 0xfc7858]), WHITE = mat([0x685c88, 0x9c90b4, 0xcccad8, 0xf0ece4, 0xfffaf0]), NAVY = mat([0x14143c, 0x20245c, 0x303c84, 0x4860ac, 0x7090d0]);
export const GREEN = mat([0x0c3440, 0x14584c, 0x248454, 0x48b058, 0x84d468, 0xc4f090]), BELLY = mat([0x6c7848, 0xa0ac60, 0xd4dc88, 0xf4f4b4, 0xfffcd8]), ORANGE = mat([0x74281c, 0xb44820, 0xe87828, 0xffa840, 0xffd070]);
export const JEANS = mat([0x1c2048, 0x2c3868, 0x445890, 0x6480b4, 0x90acd0]), PLUM = mat([0x34103c, 0x541850, 0x7c286c, 0xa43c80, 0xc85c98, 0xec88b4]), CREAM = mat([0x7c5c60, 0xb09080, 0xdcc4a0, 0xf8e8c4, 0xfffae4]), TEAL = mat([0x0c2c44, 0x14485c, 0x207078, 0x389c90, 0x70c8a8]), PINK = mat([0x742848, 0xb84c68, 0xf08090, 0xffb4b0, 0xffdcd0]);

/** a smooth limb: a ball about every px */
export function tube(S, A, B, ra, rb, m, o = {}) { const k = Math.max(S.project(A)[3], S.project(B)[3]), d = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), n = Math.max(2, Math.ceil(d * k * 0.8)); for (let i = 0; i <= n; i++) { const t = i / n; S.ball([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t], ra + (rb - ra) * t, m, o); } }
/** a frame of reference: x to the right of the picture when it faces us, y up, z the way it looks. yaw 0 looks at us, + turns to our right */
export const frame = (at, yaw = 0, s = 1) => { const S = Math.sin(yaw), c = Math.cos(yaw); return (x, y, z = 0) => [at[0] + (x * c + z * S) * s, at[1] + y * s, at[2] + (x * S - z * c) * s]; };

/** eyes open|glad|down|wide|half|angry, mouth flat|smile|laugh|o|frown|grit|none. up: chin lift, look: pupils' side */
export function face(S, P, r, yaw, o = {}) {
  const k = S.project(P)[3] * r, up = (o.up ?? 0) * 0.3, L = frame([0, 0, 0], yaw), px = Math.max(1, Math.round(k * 0.06)), side = o.look ?? 0;
  const mark = (th, ph, w, h, c, bend = 0, solid = false, slant = 0) => {
    const d = L(Math.sin(th) * Math.cos(ph), Math.sin(ph), Math.cos(th) * Math.cos(ph)), Q = add(P, d, r), [x, y, Z] = S.project(Q), to = [S.p[0] - Q[0], S.p[1] - Q[1], S.p[2] - Q[2]], v = (d[0] * to[0] + d[1] * to[1] + d[2] * to[2]) / Math.hypot(...to); if (v < 0.12) return;
    const W = Math.max(1, Math.round(w * k * Math.min(1, v + 0.15))), H = Math.max(1, Math.round(h * k)), x0 = Math.round(x - W / 2), y0 = Math.round(y - H / 2);
    for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { const a = (i + 0.5 - W / 2) / (W / 2), b = (j + 0.5 - H / 2) / (H / 2); if (!bend && !solid && W > 2 && a * a * 0.8 + b * b * 0.85 > 1.02) continue; S.put(x0 + i, y0 + j + Math.round(bend * k * (1 - a * a) + slant * k * a), Z - 0.16 * r, typeof c === 'function' ? c(a, b) : c); }
    return [x0, y0, W, H, Z]; };
  for (const s of [-1, 1]) {
    const e = o.eyes ?? 'open', th = s * 0.42 + side * 0.16;
    if (e === 'glad') mark(th, up - 0.08, 0.4, px / k, INK, -0.14); else if (e === 'down') mark(th, up - 0.18, 0.34, px / k, INK, 0.08);
    else { const tall = { wide: 0.56, half: 0.22, angry: 0.34 }[e] ?? 0.45, q = mark(th, up - (e === 'half' ? 0.17 : 0.1), 0.27, tall, INK, 0, e === 'half'); if (q && q[2] > 1 && e !== 'half') { const g = Math.max(1, Math.round(k * 0.09)); for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) S.put(q[0] + (q[2] > 3 ? 1 : 0) + i, q[1] + 1 + j, q[4] - 0.3 * r, 0xf4fdff); } if (e === 'half') mark(th, up - 0.03, 0.34, px / k, INK, 0, true); }
    if (o.brow != null) mark(th, up + 0.3 + (o.lift ?? 0) * 0.12, 0.34, px * 1.2 / k, o.hair ?? 0x2c1a3c, 0, true, s * 0.13 * o.brow);   // brow > 0 worried, < 0 cross
    if (o.bags) mark(th, up - 0.42, 0.26, px / k, 0xa86458, 0.05);
    if (o.blush) mark(s * 0.76, up - 0.42, 0.24, 0.1, o.blush, 0, true);
  }
  const m = o.mouth ?? 'flat', y = up - 0.52, x = side * 0.12;
  if (m === 'flat') mark(x, y, 0.22, px / k, INK, 0, true); if (m === 'smile') mark(x, y + 0.08, 0.42, px / k, INK, 0.1); if (m === 'frown') mark(x, y - 0.02, 0.38, px / k, INK, -0.1); if (m === 'o') mark(x, y, 0.2, 0.24, INK);
  if (m === 'smirk') mark(x + 0.1, y + 0.03, 0.36, px / k, INK, 0.03, true, -0.09);
  if (m === 'grit') mark(x, y, 0.5, 0.2, (a, b) => (Math.abs(b) > 0.7 || Math.abs(a) > 0.86 ? INK : 0xfff6e0), 0, true);
  if (m === 'laugh' || m === 'shout') mark(x, y + 0.02, m === 'shout' ? 0.46 : 0.6, 0.42, (a, b) => (b < -0.45 ? 0xfff6e0 : b > 0.35 && Math.abs(a) < 0.6 ? 0xe0607c : INK));
}

/** shared body. o: at, yaw, s (scale), arms [[x,y,z] right of picture, left], tilt, sit, step, face. d: the design */
export function person(S, o, d) {
  const s = (o.s ?? 1) * (d.s ?? 1), yaw = o.yaw ?? 0, L = frame([o.at[0], o.at[1] + (o.hop ?? 0), o.at[2]], yaw, s), hip = d.hip ?? 1.0, neck = d.neck ?? 2.05, w = d.w ?? 1, T = (A, B, a, b, m, q) => tube(S, A, B, a * s, b * s, m, q), B = (P, r, m, q) => S.ball(P, r * s, m, q);
  const HP = [o.tilt ?? 0, neck + 0.98 * (d.r ?? 0.9) + 0.08, 0.06], H = L(...HP), r = (d.r ?? 0.9) * s, D = (x, y, z) => L(HP[0] + x * (d.r ?? 0.9), HP[1] + y * (d.r ?? 0.9), HP[2] + z * (d.r ?? 0.9)), yh = yaw + (o.turn ?? 0);
  for (const e of [-1, 1]) {
    const st = o.step == null ? 0 : e * Math.sin(o.step) * 0.42, f = o.sit ? L(e * 0.34, hip - 0.75, 0.95) : L(e * (o.wide ?? 0.32) * w, 0.17 + Math.max(0, o.step == null ? 0 : e * Math.cos(o.step)) * 0.25, 0.06 + st);
    if (o.sit) { const kn = L(e * 0.34, hip - 0.05, 0.85); T(L(e * 0.28, hip, 0), kn, 0.26 * w, 0.24 * w, d.legs); T(kn, f, 0.23 * w, 0.2 * w, d.legs); } else T(L(e * 0.26 * w, hip + 0.1), f, 0.25 * w, 0.2 * w, d.legs);
    const sh = o.sit ? L(e * 0.34, hip - 0.82, 1.15) : L(e * (o.wide ?? 0.32) * w, 0.2 + Math.max(0, o.step == null ? 0 : e * Math.cos(o.step)) * 0.25, 0.24 + st); B(f, 0.23, d.shoe); B(sh, 0.23, d.shoe);
  }
  T(L(0, hip + 0.06), L(0, neck - 0.16), d.belly ?? 0.6, d.chest ?? 0.42, d.top, { paint: d.paint?.(L, s) });
  const arms = o.arms ?? [[0.9, 1.25, 0.12], [-0.9, 1.25, 0.12]], sh = d.shoulder ?? 0.36;
  arms.forEach((h, i) => { if (!h) return; const e = i ? -1 : 1, a = L(e * sh, neck - 0.2, 0), b = L(...h), el = o.elbows?.[i] ? L(...o.elbows[i]) : null; if (el) { T(a, el, 0.23 * w, 0.21 * w, d.sleeve ?? d.top); T(el, b, 0.21 * w, 0.17 * w, d.sleeve ?? d.top); } else T(a, b, 0.23 * w, 0.18 * w, d.sleeve ?? d.top); B(b, 0.23, d.skin); });
  S.ball(H, r, d.skin); if (!d.noEars) for (const e of [-1, 1]) S.ball(D(e * 0.98, -0.1, 0), r * 0.2, d.skin);
  d.head(S, D, r, L, s, o); face(S, H, r, yh, { blush: d.blush, ...o.face });
  return { L, D, H, r, s };
}
export const hairs = (list, m) => (S, D, r) => { for (const [x, y, z, q] of list) S.ball(D(x, y, z), q * r, m); };

