// Direction B: the lamp. An eye the size of a house in the dark; its wings are only seen where its own light touches them.
import { step } from './canvas.js'; import { wing } from './wing.js'; import { eye } from './eye.js';
export const NIGHT = [0x0d0c2a, 0x16143f, 0x221c58, 0x3a2670, 0x6a3478, 0xa84a68, 0xe07c4e, 0xf8b854, 0xffe49a, 0xfff8dc];
export const AMBER = [0x2c0e2c, 0x5e1c34, 0xa33a2e, 0xdf6e28, 0xf9a63a, 0xffd86c, 0xfff4c4];
export const LID = [0x2a1238, 0x5a2146, 0xa3443c, 0xe58a3c, 0xffc860, 0xffedb0];
export const WHITE = [0x6a3a6e, 0xb8685e, 0xf0b078, 0xffe2b0, 0xfff6de];
export const INK = 0x0c0820;
export function angelB(C, p) {
  const { cx, cy } = p, g = p.glow ?? 1, lift = p.lift ?? 0;
  const light = (x, y) => { const d = Math.hypot((x - cx) * 0.86, y - cy); return Math.max(-2.2, 6.6 * g * Math.exp(-Math.max(0, d - 34) / 40) - 1.6); };
  const W = { ramp: NIGHT, light, wid: 12, gap: 1.4, lead: 1, shaft: 0.5, tone: 1.6 };
  for (const side of [1, -1]) {
    wing(C, { ...W, side, x: cx + side * 34, y: cy + 20, arm: [[0, 0], [44, 34], [74, 92], [70, 150 + lift * 4]], a0: 74, a1: 118, len: [60, 78, 70, 52], n: 12, wid: 13, bend: 10, armW: 5 });       // the lower pair comes round who it speaks to
    wing(C, { ...W, side, x: cx + side * 34, y: cy - 10, arm: [[0, 0], [38, -30], [66, -74], [60, -112 - lift * 5]], a0: 20, a1: -96, len: [58, 74, 62, 44], n: 12, wid: 13, bend: 9, armW: 5 });     // the upper pair closes overhead
    wing(C, { ...W, side, x: cx + side * 46, y: cy + 4, arm: [[0, 0], [30, -14], [70, -8 - lift * 7]], a0: 86, a1: 14, len: [34, 50, 56], n: 10, wid: 11, bend: 8, tone: 2.2, armW: 5 });
    wing(C, { ...W, side, x: cx + side * 24, y: cy - 26, arm: [[0, 0], [18, -12], [30, -30]], a0: -20, a1: -70, len: [20, 30, 34], n: 6, wid: 9, bend: 5, tone: 2.2 });
    wing(C, { ...W, side, x: cx + side * 24, y: cy + 28, arm: [[0, 0], [16, 8], [26, 24]], a0: 100, a1: 66, len: [18, 28, 32], n: 6, wid: 9, bend: 5, tone: 2.2 });
  }
  eye(C, { cx, cy, w: 58, h: 36, open: p.open ?? 1, look: p.look ?? [0, 0], iris: 25, pupil: p.pupil ?? 10, WHITE, IRIS: AMBER, LID, INK, SPARK: 0xffffff, reflect: p.reflect, glow: g, lid: 6, spokes: 44, corner: 8 });
}
