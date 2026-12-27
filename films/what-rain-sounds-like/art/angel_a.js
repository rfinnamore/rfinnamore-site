// Direction A: the pearl seraph. Six wings round one eye, a thin gold ring behind.
import { step, smooth } from './canvas.js'; import { wing } from './wing.js'; import { eye } from './eye.js';
export const PEARL = [0x6a5a94, 0x8d76ac, 0xb294c0, 0xd3b0cc, 0xecccd2, 0xf8e2d6, 0xfff3e0, 0xfffbf0];
export const GOLD = [0x5a2f3e, 0x8c4a3c, 0xbd7436, 0xe3a23c, 0xf7cb5c, 0xffe89a, 0xfff8d8];
export const WHITE = [0xb7a0cc, 0xd9c3dc, 0xf3e2e2, 0xfff6e8, 0xfffdf6];
export const INK = 0x231a44;
/** p: { cx, cy, open, look, pupil, glow, lift −1..1 (wings up), fold 0..1 } */
export function angelA(C, p) {
  const { cx, cy } = p, g = p.glow ?? 1, lift = p.lift ?? 0, light = (x, y) => (1 - Math.hypot(x - cx, (y - cy) * 1.1) / 92) * 2.6 * g - 1.2 * (1 - g);
  // the ring, behind everything
  const R = 58; for (let y = -R - 2; y <= R + 2; y++) for (let x = -R - 2; x <= R + 2; x++) { const d = Math.hypot(x + 0.5, y + 0.5); if (Math.abs(d - R) < 1.05 || Math.abs(d - R + 5) < 0.5) C.put(cx + x, cy + y, step(GOLD, 4.6 - y / 40 - (d < R - 3 ? 1 : 0))); }
  const W = { ramp: PEARL, light, wid: 9, gap: 2.2, lead: 1, tipTone: -0.6 };
  for (const side of [1, -1]) {
    wing(C, { ...W, side, x: cx + side * 10, y: cy + 14, arm: [[0, 0], [10, 16], [16, 38 + lift * 3]], a0: 60, a1: 98, len: [34, 44, 54], n: 7, tone: 3.0, bend: 5 });       // the lower pair
    wing(C, { ...W, side, x: cx + side * 10, y: cy - 14, arm: [[0, 0], [16, -26], [28, -52 - lift * 6]], a0: -8, a1: -76, len: [40, 52, 46], n: 8, tone: 3.3, bend: 7 });   // the upper pair
    wing(C, { ...W, side, x: cx + side * 14, y: cy, arm: [[0, 0], [30, -17 - lift * 5], [66, -9 - lift * 9]], a0: 84, a1: 10, len: [26, 40, 46], n: 10, tone: 3.8, bend: 7, armW: 4 });   // the wide pair, nearest
  }
  eye(C, { cx, cy, w: 33, h: 21, open: p.open ?? 1, look: p.look ?? [0, 0], iris: 14, pupil: p.pupil ?? 6, WHITE, IRIS: GOLD, LID: GOLD, INK, SPARK: 0xffffff, reflect: p.reflect, glow: g, lid: 4, spokes: 30 });
}
