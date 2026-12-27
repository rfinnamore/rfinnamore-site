// The angel in space. Same eye, feathers and colours as key frame B; its joints now have depth, so it can turn, lean in and close its wings.
import { step, lerp, clamp, smooth, Canvas } from './canvas.js'; import { feather } from './wing.js'; import { eye } from './eye.js'; import { NIGHT, AMBER, LID, WHITE, INK } from './angel_b.js';
const RAD = Math.PI / 180;
// each wing: arm open / arm folded (px from the middle of the eye: out, down, back), feather angles root and tip, lengths
const PAIRS = [
  { n: 12, wid: 13, bend: 10, tone: 1.6, armW: 5, len: [60, 78, 70, 52], open: [[34, 20, 4], [78, 54, -4], [108, 112, -16], [104, 170, -30]], shut: [[26, 24, 4], [40, 62, -10], [36, 112, -22], [16, 156, -26]], a: [74, 118], b: [92, 112], z: -0.12 },
  { n: 12, wid: 13, bend: 9, tone: 1.6, armW: 5, len: [58, 74, 62, 44], open: [[34, -10, 4], [72, -40, -2], [100, -84, -12], [94, -122, -24]], shut: [[24, -14, 4], [40, -44, -6], [32, -84, -14], [12, -112, -18]], a: [20, -96], b: [-52, -112], z: -0.12 },
  { n: 10, wid: 11, bend: 8, tone: 2.2, armW: 5, len: [34, 50, 56], open: [[46, 4, 0], [76, -10, -10], [116, -4, -26]], shut: [[48, -4, -4], [54, 16, -24], [34, 44, -34]], a: [86, 14], b: [96, 122], z: -0.2 },
  { n: 6, wid: 9, bend: 5, tone: 2.2, armW: 3, len: [20, 30, 34], open: [[24, -26, 0], [42, -38, -4], [54, -56, -8]], shut: [[24, -28, 0], [32, -44, -4], [30, -60, -8]], a: [-20, -70], b: [-60, -100], z: -0.1 },
  { n: 6, wid: 9, bend: 5, tone: 2.2, armW: 3, len: [18, 28, 32], open: [[24, 28, 0], [40, 36, -4], [50, 52, -8]], shut: [[24, 28, 0], [32, 40, -4], [28, 56, -8]], a: [100, 66], b: [104, 100], z: -0.1 } ];
const ROWS = [[1, 1, 0], [0.52, 1.25, 0.6], [0.3, 1.5, 1], [0.17, 1.9, 1.6]];
/** p: { pos, size (world a px), yaw, pitch, open, look [px], pupil, glow, lift, fold, flare, breathe, inPupil }. Draws onto C; returns where the eye is on the picture */
export function angel(S, C, p) {
  const u = p.size ?? 0.167, cy = Math.cos(p.yaw ?? 0), sy = Math.sin(p.yaw ?? 0), cp = Math.cos(p.pitch ?? 0), sp = Math.sin(p.pitch ?? 0), g = p.glow ?? 1, fold = p.fold ?? 0, flare = p.flare ?? 0, lift = p.lift ?? 0;
  const W = ([x, y, z]) => { x *= u; y *= -u; z *= u; const y2 = y * cp - z * sp, z2 = y * sp + z * cp; return [p.pos[0] + x * cy + z2 * sy, p.pos[1] + y2, p.pos[2] - x * sy + z2 * cy]; };
  const [ex, ey, Z, kk] = S.project(p.pos), k = kk * u, gold = p.gold ?? 1;
  const light = (x, y) => { const d = Math.hypot(((x - ex) / k) * 0.86, (y - ey) / k); return Math.max(-1.4, 6.6 * g * Math.exp(-Math.max(0, d - 34) / 48) - 1.2 + gold * 0.5); };
  C.clear();
  for (const side of [1, -1]) for (const [w, P] of PAIRS.entries()) { if (p.only && w < 3) continue;
    const arm = P.open.map((a, i) => { const b = P.shut[i], q = i / (P.open.length - 1), up = w === 1 || w === 3 ? -1 : w === 0 || w === 4 ? 1 : -1; return [side * lerp(a[0] * (1 + flare * 0.1 * q), b[0], fold), lerp(a[1] + up * lift * 9 * q + up * flare * 8 * q, b[1], fold), lerp(a[2] - flare * 12 * q, b[2], fold)]; });
    const at = (q) => { const m = arm.length - 1, i = clamp(Math.floor(q * m), 0, m - 1), f = q * m - i; return [0, 1, 2].map((e) => lerp(arm[i][e], arm[i + 1][e], f)); };
    const L = (q) => { const l = P.len, m = l.length - 1, i = clamp(Math.floor(q * m), 0, m - 1); return lerp(l[i], l[i + 1], smooth(q * m - i)); };
    for (const [r, [kl, kn, dt]] of ROWS.entries()) { const n = Math.round(P.n * kn); for (let i = 0; i < n; i++) {
      const j = n - 1 - i, q = (j + (r % 2 ? 0.5 : 0.25)) / n, B = at(q), a = lerp(lerp(P.a[0], P.b[0], fold), lerp(P.a[1], P.b[1], fold), q) * RAD, l = Math.max(5, L(q) * kl), T = [B[0] + side * Math.cos(a) * l, B[1] + Math.sin(a) * l, B[2] + P.z * l * (0.4 + q) + (r ? -0.5 * r : 0)];
      const b = S.project(W(B)), t = S.project(W(T)); if (b[2] < 1 || t[2] < 1) continue; const len = Math.hypot(t[0] - b[0], t[1] - b[1]), wd = P.wid * (r ? Math.max(0.62, 1.25 / kn) : 1) * ((b[3] + t[3]) / 2) * u; if (len < 1.5) continue;
      feather(C, b[0], b[1], Math.atan2(t[1] - b[1], t[0] - b[0]), len, wd, { side, bend: P.bend * kl * k, ramp: NIGHT, tone: P.tone + dt, light, root: r ? 0 : 0.5, gap: 1.4, lead: 1, shaft: 0.5, point: r ? 0.45 : 0.72 }); } }
    for (let q = 0; q <= 1; q += 0.006) { const [x, y, zz, kz] = S.project(W(at(q))); if (zz < 3) continue; const r = P.armW * (1 - 0.55 * q) * kz * u; for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) { const X = Math.floor(x + i), Y = Math.floor(y + j); C.put(X, Y, step(NIGHT, P.tone + (j < -r * 0.3 ? 2.2 : j < r * 0.4 ? 1.4 : 0.6) + light(X, Y))); } }
  }
  const nose = S.project(W([0, 0, -14])), q = k; eye(C, { cx: Math.round(nose[0]), cy: Math.round(nose[1]), w: 58 * q * Math.max(0.35, Math.cos((p.yaw ?? 0) - Math.atan2(S.p[0] - p.pos[0], p.pos[2] - S.p[2]) * -1) || 1), h: 36 * q, open: p.open ?? 0.9, look: [(p.look?.[0] ?? 0) * q, (p.look?.[1] ?? 0) * q], iris: 25 * q, pupil: (p.pupil ?? 12) * q, WHITE, IRIS: AMBER, LID, INK, SPARK: 0xffffff, reflect: p.inPupil ? null : [0x2450ae, 0x66aaf2], glow: 0.35 + 0.65 * g, lid: 6 * q, spokes: 44, corner: q > 0.55 ? 3 : 0, inPupil: p.inPupil });
  return { x: nose[0], y: nose[1], Z, k: q };
}
