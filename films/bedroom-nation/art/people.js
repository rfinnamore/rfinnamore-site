// The cast: you, your little brother, mom, the dog, three friends. Balls and limbs on the stage; faces laid on the ball of the head.
import { add } from './stage.js';
export const INK = 0x140e34;
export const mat = (ramp, o = {}) => ({ ramp, amb: 0.34, day: 0.4, lamp: 0.55, wrap: 0.4, ...o });
export const SKIN = { a: mat([0x6c3040, 0x9c4c40, 0xc8784c, 0xe8a060, 0xfcc484, 0xffe0ac]), b: mat([0x3a1c2c, 0x5c3034, 0x82483c, 0xa86848, 0xcc8c5c, 0xf0b87c]), c: mat([0x844858, 0xb87064, 0xe09c80, 0xf8c4a0, 0xffdcbc, 0xfff0d8]) };
export const HAIR = mat([0x1c1030, 0x2c1a3c, 0x442844, 0x643c50, 0x90585c], { day: 0.34, lamp: 0.42 });
export const RED = mat([0x4c1034, 0x7c1838, 0xac2440, 0xd83844, 0xf05048, 0xfc7858]), WHITE = mat([0x685c88, 0x9c90b4, 0xcccad8, 0xf0ece4, 0xfffaf0]), NAVY = mat([0x14143c, 0x20245c, 0x303c84, 0x4860ac, 0x7090d0]);
export const GREEN = mat([0x0c3440, 0x14584c, 0x248454, 0x48b058, 0x84d468, 0xc4f090]), BELLY = mat([0x6c7848, 0xa0ac60, 0xd4dc88, 0xf4f4b4, 0xfffcd8]), ORANGE = mat([0x74281c, 0xb44820, 0xe87828, 0xffa840, 0xffd070]);
export const JEANS = mat([0x1c2048, 0x2c3868, 0x445890, 0x6480b4, 0x90acd0]), PLUM = mat([0x34103c, 0x541850, 0x7c286c, 0xa43c80, 0xc85c98, 0xec88b4]), CREAM = mat([0x7c5c60, 0xb09080, 0xdcc4a0, 0xf8e8c4, 0xfffae4]), TEAL = mat([0x0c2c44, 0x14485c, 0x207078, 0x389c90, 0x70c8a8]), PINK = mat([0x742848, 0xb84c68, 0xf08090, 0xffb4b0, 0xffdcd0]);
const FUR = mat([0x5c2828, 0x904428, 0xc87030, 0xec9c48, 0xffc474, 0xffe4a8]), DARKFUR = mat([0x2c1430, 0x4c2438, 0x743c40, 0xa05c4c]), SNOUT = mat([0x907470, 0xc4a890, 0xf0dcbc, 0xfff4dc, 0xfffcf0]), STEEL = mat([0x34345c, 0x5c6488, 0x8c9cb8, 0xc0d0dc, 0xf0fcfc], { lamp: 0.8 });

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
function person(S, o, d) {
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
const hairs = (list, m) => (S, D, r) => { for (const [x, y, z, q] of list) S.ball(D(x, y, z), q * r, m); };

// ---- YOU: messy hair with one tuft that never lies down, a striped shirt. In office: a bath towel cape and a cardboard crown.
const KIDHAIR = [[0, 0.44, -0.24, 0.84], [0, 0.02, -0.36, 0.82], [0.44, 0.52, 0.14, 0.42], [-0.44, 0.54, 0.16, 0.4], [0.05, 0.72, 0.3, 0.38], [0.66, 0.12, -0.28, 0.4], [-0.66, 0.12, -0.28, 0.4], [-0.72, 0.62, -0.2, 0.26], [0.78, 0.5, -0.3, 0.24], [0.24, 1.08, -0.1, 0.26], [0.4, 1.28, -0.12, 0.17], [0.56, 1.4, -0.12, 0.1]];
const KID = { skin: SKIN.a, legs: JEANS, shoe: WHITE, top: WHITE, sleeve: WHITE, blush: 0xe88468, paint: (L, s) => (x, y) => { const v = (y - L(0, 0)[1]) / s; return v < 0.86 ? JEANS : Math.floor((v - 0.86) / 0.21) % 2 ? RED : WHITE; }, head: (S, D, r, L, s, o) => hairs(o.hat ? KIDHAIR.filter(([, y]) => y < 0.8) : KIDHAIR, HAIR)(S, D, r) };
/** a crown cut from a cereal box: gold card, crayon jewels, a little too big */
export function crown(S, D, r) {
  const M = mat([0x7c4010, 0xb87018, 0xe8a428, 0xffd048, 0xffec90]), N = 30, pt = (i, v) => { const a = i / N * Math.PI * 2, q = 0.8 + v * 0.13; return D(Math.sin(a) * q, 0.56 + v, Math.cos(a) * q - 0.06); };
  for (let i = 0; i < N; i++) { const z = (k) => 0.44 + 0.46 * Math.abs(((k / N * 6 + 0.5) % 1) * 2 - 1), A = pt(i, 0), B = pt(i + 1, 0), C = pt(i + 1, z(i + 1)), E = pt(i, z(i)); S.quad(A, B, C, E, { ...M, tex: (x, y) => { const v = (y - A[1]) / r; return v < 0.09 ? -1 : 0.3; } }); }
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; S.ball(D(Math.sin(a) * 0.87, 0.82, Math.cos(a) * 0.87 - 0.06), r * 0.11, [RED, GREEN][k % 2]); }
}
/** a towel round the neck: a strip that falls and flares. wind lifts it */
export function cape(S, L, m, { wind = 0, t = 0, len = 1.85, neck = 2.02 } = {}) {
  const N = 8, M = 7, pt = (i, j) => { const u = i / N * 2 - 1, v = j / M, fold = Math.sin(u * 7 + t) * 0.09 * v; return L(u * (0.44 + v * 0.62) + wind * v * v * 0.9, neck - v * len * (1 - Math.abs(wind) * 0.22 * v), -0.34 - v * 0.42 - (1 - u * u) * 0.22 + fold); };
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) S.quad(pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1), { ...m, tex: () => (j === M - 1 ? 0.9 : 0) - 0.2 });
}
export function kid(S, o) { const q = person(S, o, KID); if (o.cape) { cape(S, q.L, RED, o.cape === true ? {} : o.cape); tube(S, q.L(-0.42, 1.98, 0.12), q.L(0.42, 1.98, 0.12), 0.13 * q.s, 0.13 * q.s, RED); } if (o.hat) crown(S, q.D, q.r); return q; }

// ---- YOUR LITTLE BROTHER: dinosaur pyjamas, all hood and tail
const BRO = { s: 0.8, r: 0.96, hip: 0.72, neck: 1.62, belly: 0.66, chest: 0.44, skin: SKIN.a, legs: GREEN, shoe: GREEN, top: GREEN, blush: 0xf08c70, noEars: true,
  paint: (L, s) => (x, y, z) => { const c = L(0, 1.15, 0.62), a = Math.hypot(x - c[0], (y - c[1]) * 0.8, z - c[2]); return a < 0.52 * s ? BELLY : null; },
  head: (S, D, r, L, s, o) => {
    S.ball(D(0, 0.14, -0.3), r * 1.08, GREEN); S.ball(D(0, 0.86, 0.34), r * 0.5, GREEN, { squash: 0.72 }); for (const e of [-1, 1]) S.ball(D(e * 0.2, 1.02, 0.74), r * 0.07, mat([0x14584c]));   // the snout, over the brow
    for (const e of [-1, 1]) { const [x, y, Z, k] = S.project(D(e * 0.7, 0.86, 0.36)), g = Math.max(2, Math.round(k * r * 0.17)); if (Z < S.project(D(0, 0.14, -0.3))[2]) for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) S.put(Math.round(x - g / 2) + i, Math.round(y - g / 2) + j, Z - 0.35 * r, i === 0 && j === 0 && g > 2 ? 0xf4fdff : INK); }
    for (let i = -2; i <= 2; i++) tube(S, D(i * 0.27, 0.72 - i * i * 0.035, 0.72 - i * i * 0.03), D(i * 0.27, 0.52 - i * i * 0.035, 0.84 - i * i * 0.03), r * 0.1, r * 0.03, WHITE);   // its teeth, over his face
    for (const [x, y, z, q] of [[0, 0.5, 0.56, 0.28], [0.32, 0.46, 0.52, 0.24], [-0.32, 0.48, 0.52, 0.22]]) S.ball(D(x, y, z), r * q, HAIR);
    for (const [a, q] of [[1.35, 0.26], [1.85, 0.34], [2.35, 0.34], [2.85, 0.3], [3.35, 0.26]]) { const c = Math.sin(a), v = Math.cos(a); tube(S, D(0, 0.14 + c * 1.0, -0.3 + v * 1.0), D(0, 0.14 + c * 1.62, -0.3 + v * 1.62), r * q, r * 0.05, ORANGE); }
    let p = L(0, 0.86, -0.4); const w = o.wag ?? 0; for (let i = 1; i <= 6; i++) { const q = L(w * i * 0.1 + (o.tail ?? 0.12) * i, 0.86 - i * 0.12 + i * i * 0.012, -0.4 - i * 0.22); tube(S, p, q, (0.42 - i * 0.05) * s, (0.37 - i * 0.05) * s, GREEN); if (i < 6) tube(S, q, add(q, [0, 0.42 * s, 0]), 0.17 * s, 0.04 * s, ORANGE); p = q; }
  } };
export const brother = (S, o) => person(S, o, BRO);

// ---- MOM: tall, a bun, a plum cardigan, slippers
const MOM = { r: 0.88, hip: 2.0, neck: 3.72, belly: 0.62, chest: 0.5, shoulder: 0.5, w: 1.02, skin: SKIN.a, legs: TEAL, shoe: PINK, top: PLUM, blush: 0xe07c68,
  paint: (L, s) => (x, y, z) => { const c = L(0, 0, 1), o = L(0, 0, 0), a = L(1, 0, 0), dx = x - o[0], dz = z - o[2], f = (dx * (c[0] - o[0]) + dz * (c[2] - o[2])) / s / s, u = (dx * (a[0] - o[0]) + dz * (a[2] - o[2])) / s / s; return f > 0 && Math.abs(u) < 0.2 ? CREAM : null; },
  head: hairs([[0, 0.38, -0.26, 0.88], [0, -0.05, -0.38, 0.84], [0.4, 0.6, 0.2, 0.42], [-0.44, 0.52, 0.22, 0.4], [-0.1, 0.72, 0.28, 0.34], [0.74, 0.1, -0.16, 0.34], [-0.74, 0.1, -0.16, 0.34], [0.1, 1.24, -0.42, 0.46], [0.34, 1.52, -0.5, 0.16]], HAIR) };
export const mom = (S, o) => person(S, o, MOM);
/** arms folded across the front */
export const FOLDED = { arms: [[-0.42, 2.72, 0.66], [0.42, 2.9, 0.62]], elbows: [[0.98, 2.62, 0.3], [-0.98, 2.66, 0.3]] };

// ---- THE DOG: a barrel on short legs, one dark ear, a colander for a helmet
export function dog(S, o) {
  const s = o.s ?? 1, yaw = o.yaw ?? 0, L = frame([o.at[0], o.at[1] + (o.hop ?? 0), o.at[2]], yaw, s), T = (A, B, a, b, m, q) => tube(S, A, B, a * s, b * s, m, q), sit = o.sit ? 1 : 0;
  const rear = L(0, sit ? 0.72 : 1.0, -0.95), front = L(0, sit ? 1.45 : 1.08, 0.55), y0 = o.at[1];
  T(rear, front, 0.66, 0.6, FUR, { paint: (x, y) => (y < y0 + (sit ? 0.5 : 0.72) * s ? SNOUT : null) }); S.ball(L(0, sit ? 1.2 : 0.95, 0.86), 0.44 * s, SNOUT);
  for (const e of [-1, 1]) { T(L(e * 0.36, 0.9, 0.66), L(e * 0.36, 0.2, 0.76), 0.24, 0.2, FUR); S.ball(L(e * 0.36, 0.18, 0.88), 0.24 * s, SNOUT); const hx = e * (sit ? 0.56 : 0.38); if (sit) S.ball(L(hx, 0.5, -0.8), 0.48 * s, FUR); else T(L(hx, 0.9, -1.05), L(hx, 0.2, -1.05), 0.27, 0.2, FUR); S.ball(L(hx, 0.18, sit ? -0.25 : -0.92), 0.23 * s, SNOUT); }
  let p = L(0, sit ? 0.7 : 1.3, -1.45); for (let i = 1; i < 5; i++) { const q = L((o.wag ?? 0.15) * i, (sit ? 0.7 : 1.3) + i * 0.24, -1.45 - Math.sin(i * 0.8) * 0.3); T(p, q, 0.2 - i * 0.02, 0.18 - i * 0.02, i > 2 ? SNOUT : FUR); p = q; }
  const hy = sit ? 2.45 : 2.0, hz = sit ? 0.72 : 1.05, tn = yaw + (o.turn ?? 0), G = frame(L(0, hy, hz), tn, s), H = G(0, 0, 0), r = 0.78 * s;
  T(front, H, 0.5, 0.5, FUR); tube(S, L(-0.3, sit ? 1.72 : 1.42, 0.62), L(0.3, sit ? 1.72 : 1.42, 0.62), 0.47 * s, 0.47 * s, RED);
  S.ball(H, r, FUR); T(G(0, -0.22, 0.5), G(0, -0.26, 0.98), 0.42, 0.34, SNOUT); S.ball(G(0, -0.06, 1.28), 0.17 * s, mat([0x140e34, 0x2c2048, 0x584c7c]));
  T(G(0.6, 0.36, 0), G(0.92, 0.74 - (o.ears ?? 0), 0.02), 0.3, 0.12, DARKFUR); T(G(-0.6, 0.36, 0), G(-0.94, 0.8 - (o.ears ?? 0), 0.02), 0.3, 0.12, FUR); S.ball(G(0.38, 0.16, 0.4), 0.4 * s, DARKFUR);
  const k = S.project(H)[3] * r; for (const e of [-1, 1]) { const P = G(e * 0.36, 0.2, 0.76), [x, y, Z] = S.project(P); if (Math.sin(tn) * e < -0.75 || Math.cos(tn) < -0.2) continue; const w = Math.max(2, Math.round(k * 0.24)), h = o.eyes === 'half' ? Math.max(1, Math.round(k * 0.12)) : Math.max(2, Math.round(k * 0.36)); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { if (w > 3 && h > 3 && (i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue; S.put(Math.round(x - w / 2) + i, Math.round(y - h / 2) + j, Z - 0.3 * s, i === 1 && j === 1 && h > 2 ? 0xf4fdff : INK); } if (o.eyes === 'half') for (let i = -1; i <= w; i++) S.put(Math.round(x - w / 2) + i, Math.round(y - h / 2) - 1, Z - 0.3 * s, INK); }
  if (o.tongue) { const [x, y, Z, q] = S.project(G(0, -0.5, 1.22)), w = Math.max(2, Math.round(q * s * 0.24)); for (let i = 0; i < w; i++) for (let j = 0; j < Math.round(w * 1.5); j++) S.put(Math.round(x - w / 2) + i, Math.round(y) + j, Z - 0.2, j < 1 ? 0xc84868 : 0xf47c90); }
  if (o.helmet) {   // the colander: half a ball with holes, a rim, two handles
    const c = G(0, 0.42, -0.04), up = c[1]; S.ball(c, 0.82 * s, STEEL, { paint: (x, y, z) => { if (y < up) return FUR; const a = Math.atan2(x - c[0], c[2] - z) * 4.2, b = (y - up) / s * 5.2; return Math.abs(a - Math.round(a)) < 0.27 && Math.abs(b - Math.round(b)) < 0.27 && b > 0.7 ? mat([0x20204c]) : null; } });
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; S.ball(add(c, [Math.cos(a) * 0.84 * s, 0, Math.sin(a) * 0.84 * s]), 0.1 * s, STEEL, { off: 0.6 }); } for (const e of [-1, 1]) T(G(e * 0.9, 0.44, 0), G(e * 1.12, 0.44, 0), 0.1, 0.1, STEEL);
  }
}

// ---- three friends, new citizens
const FRIENDS = [
  { s: 0.88, skin: SKIN.b, legs: JEANS, shoe: RED, top: ORANGE, neck: 1.95, head: hairs([[0, 0.5, -0.1, 0.86], [0.5, 0.45, 0, 0.5], [-0.5, 0.45, 0, 0.5], [0, 0.98, -0.1, 0.55], [0.62, 0.0, -0.4, 0.5], [-0.62, 0, -0.4, 0.5]], mat([0x140c24, 0x241630, 0x3c2440, 0x5c3c54])) },
  { s: 0.82, skin: SKIN.c, legs: PLUM, shoe: WHITE, top: mat([0x3c2470, 0x5c40a4, 0x8468d0, 0xb098f0, 0xdcccff]), blush: 0xf09890, neck: 1.95, head: hairs([[0, 0.44, -0.24, 0.86], [0, 0, -0.36, 0.84], [0.4, 0.6, 0.2, 0.4], [-0.4, 0.6, 0.2, 0.4], [1.02, 0.3, -0.2, 0.36], [-1.02, 0.3, -0.2, 0.36], [1.24, -0.1, -0.2, 0.28], [-1.24, -0.1, -0.2, 0.28]], mat([0x6c2424, 0xa04024, 0xd86c30, 0xf8a04c, 0xffcc80])) },
  { s: 0.92, skin: SKIN.a, legs: NAVY, shoe: ORANGE, top: TEAL, neck: 2.0, head: (S, D, r) => { S.ball(D(0, 0.3, -0.12), r * 1.0, mat([0x7c4c10, 0xb87c18, 0xecb428, 0xffdc58, 0xfff4a0])); tube(S, D(-0.5, 0.42, 0.75), D(0.5, 0.42, 0.75), r * 0.2, r * 0.2, mat([0x7c4c10, 0xb87c18, 0xecb428, 0xffdc58])); S.ball(D(0, 1.3, -0.12), r * 0.2, WHITE); } },
];
export const friend = (S, i, o) => person(S, o, FRIENDS[i]);
