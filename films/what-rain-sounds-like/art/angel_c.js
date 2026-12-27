// Direction C: the painted seraph. Banded wings as in an old book, an ink line round every feather, a rayed disc of gold behind.
import { step, Canvas } from './canvas.js'; import { feather } from './wing.js'; import { eye } from './eye.js';
export const INK = 0x2a1424;
const RED = [0x7c1c28, 0xb8302c, 0xdc4c34, 0xf07c54], ROSE = [0xa04858, 0xdc7c78, 0xf4a898, 0xffd4c0], IVORY = [0xb8906c, 0xe2c8a0, 0xf8ecd0, 0xfffaec], GOLD = [0x7a4a14, 0xb87c1c, 0xe8b438, 0xffe48c], GREEN = [0x0e4a48, 0x187868, 0x34a888, 0x8cdcb0];
const IRIS = [0x0c3038, 0x125458, 0x1c8074, 0x3cb090, 0x90e0b0, 0xe4fccc];
const RAD = Math.PI / 180;
/** a wing in bands: long green feathers with ivory tips, rows of rose, gold and red scales at the arm */
function banded(C, x, y, side, arm, a0, a1, len, n, w) {
  const P = arm.map(([a, b]) => [x + side * a, y + b]), at = (q) => { const m = P.length - 1, k = Math.min(m - 1, Math.floor(q * m)), f = q * m - k; return [P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f]; };
  const L = (q) => { const m = len.length - 1, k = Math.min(m - 1, Math.floor(q * m)), f = q * m - k; return len[k] + (len[k + 1] - len[k]) * f; };
  const rows = [[1, 1, GREEN, 1.5], [0.66, 1, IVORY, 1.8], [0.46, 1.25, ROSE, 1.8], [0.3, 1.45, GOLD, 1.7], [0.17, 1.7, RED, 1.9]];
  for (const [k, m, R, t] of rows) { const N = Math.round(n * m), ww = w / Math.max(1, m * 0.9);
    for (let i = N - 1; i >= 0; i--) { const q = (i + 0.4) / N, [bx, by] = at(q), a = (a0 + (a1 - a0) * q) * RAD, ang = side > 0 ? a : Math.PI - a, l = Math.max(6, L(q) * k);
      feather(C, bx, by, ang, l + 1, ww + 1.6, { side, bend: 5 * k, ramp: [INK], tone: 0, point: 0.55, gap: 0, lead: 0 });
      feather(C, bx, by, ang, l - 0.6, ww - 0.9, { side, bend: 5 * k, ramp: R, tone: t, point: 0.55, gap: 1, lead: 1.2, shaft: 0, root: 0, tipTone: 0 }); } }
  for (let q = 0; q <= 1; q += 0.01) { const [bx, by] = at(q), r = 4.2 - 2.2 * q; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const d = Math.hypot(i, j); if (d <= r + 0.9 && C.get(Math.floor(bx + i), Math.floor(by + j)) !== RED[2] && C.get(Math.floor(bx + i), Math.floor(by + j)) !== RED[3]) C.put(Math.floor(bx + i), Math.floor(by + j), d <= r ? RED[j < 0 ? 3 : 2] : INK); } }
}
export function angelC(C, p) {
  const { cx, cy } = p, lift = p.lift ?? 0;
  for (let k = 0; k < 32; k++) { const a = (k / 32) * Math.PI * 2, long = k % 2 ? 50 : 60; for (let r = 30; r < long; r += 0.5) { const w = (k % 2 ? 0 : Math.sin(r * 0.42) * 1.8), hw = (1 - (r - 30) / (long - 30)) * 3.4 + 0.5; for (let v = -hw - 1; v <= hw + 1; v += 0.5) { const x = Math.floor(cx + Math.cos(a) * r - Math.sin(a) * (v + w)), y = Math.floor(cy + Math.sin(a) * r + Math.cos(a) * (v + w)); C.put(x, y, Math.abs(v) > hw ? (C.get(x, y) > 0 && C.get(x, y) !== 0x9a5c14 ? C.get(x, y) : 0x9a5c14) : k % 2 ? 0xf8d468 : 0xf08c3c); } } }
  for (const s of [1, -1]) {
    banded(C, cx + s * 8, cy + 12, s, [[0, 0], [12, 16], [20, 34 + lift * 3]], 62, 104, [26, 40, 46], 6, 9);
    banded(C, cx + s * 8, cy - 12, s, [[0, 0], [15, -20], [30, -42 - lift * 6]], 4, -70, [30, 44, 40], 7, 9);
    banded(C, cx + s * 14, cy, s, [[0, 0], [24, -12 - lift * 5], [50, -9 - lift * 9]], 88, 18, [22, 38, 42], 8, 9.5);
  }
  for (let y = -28; y <= 28; y++) for (let x = -40; x <= 40; x++) { const d = Math.hypot(x / 38, y / 27); if (d <= 1.0) C.put(cx + x, cy + y, d > 0.96 ? INK : d > 0.88 ? 0xffe48c : d > 0.84 ? 0x9a5c14 : 0xb8302c); }
  eye(C, { cx, cy, w: 31, h: 19, open: p.open ?? 1, look: p.look ?? [0, 0], iris: 13, pupil: p.pupil ?? 6, WHITE: [0xc89c78, 0xe8d0a8, 0xf8ecd0, 0xfffaec], IRIS, LID: [INK, 0x9a5c14, 0xe8b438, 0xffe48c], INK, SPARK: 0xffffff, reflect: p.reflect, lid: 3, spokes: 22, corner: 3 });
}
