// The ghost: a soft body of balls on a spine (head, chest, a tail that thins away), so any pose keeps its proportions.
import { clamp, lerp, step } from './canvas.js';
const smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); };
const cap = (x, y, ax, ay, bx, by, ra, rb) => { const px = x - ax, py = y - ay, vx = bx - ax, vy = by - ay, t = clamp((px * vx + py * vy) / (vx * vx + vy * vy || 1), 0, 1); return Math.hypot(px - vx * t, py - vy * t) - lerp(ra, rb, t); };
/**
 * o: { x, y: middle of the head; s: size (1 = head r 10), turn −1..1 (which way the face looks), up −1..1, lean, sway,
 *      hands: [[x, y], [x, y]] from the chest in units, eye: 0..1, mouth: 'none'|'flat'|'smile'|'o'|'sad', back: true (seen from behind),
 *      BLUE ramp dark → light, WARM: ramp of the rim on the lit side or null, INK, light: [x, y] toward the lamp, alpha, tail: [[x, y, r]…], outline }
 */
export function ghost(C, o) {
  const s = o.s ?? 1, X = o.x, Y = o.y, tn = o.turn ?? 0, ln = o.lean ?? 0, u = (v) => v * s, R = u(10);
  const chest = [X + u(ln * 5), Y + u(15)], hip = [X + u(ln * 8 + (o.sway ?? 0) * 2), Y + u(24)];
  const tail = (o.tail ?? [[0, 31, 5.6], [-3, 38, 3.8], [-8, 43, 2.3], [-13, 45, 1]]).map(([a, b, r]) => [X + u(a + ln * 8), Y + u(b), u(r)]);
  const curl = (o.curl ?? [[1, -9, 4.4], [4, -14, 2.6], [8, -16, 1.2]]).map(([a, b, r]) => [X + u(a), Y + u(b), u(r)]);
  const hands = (o.hands ?? [[-9, 5], [9, 5]]).map(([a, b]) => [chest[0] + u(a), chest[1] + u(b)]), sh = [-5, 5].map((a) => [chest[0] + u(a), chest[1] - u(1)]);
  const chain = (x, y, P, d, k) => { for (let i = 0; i + 1 < P.length; i++) d = smin(d, cap(x, y, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], P[i][2], P[i + 1][2]), u(k)); return d; };
  const body = (x, y) => {
    let d = Math.hypot((x - X) * 0.97, y - Y) - R;
    d = smin(d, cap(x, y, chest[0], chest[1], hip[0], hip[1], u(6.6), u(7.4)), u(3.5));
    d = chain(x, y, [[hip[0], hip[1], u(7.4)], ...tail], d, 3); return chain(x, y, curl, d, 2.5);
  };
  const arm = (x, y, k) => cap(x, y, sh[k][0], sh[k][1], hands[k][0], hands[k][1], u(2.6), u(2.3));
  const field = (x, y) => Math.min(smin(body(x, y), arm(x, y, 0), u(1.4)), arm(x, y, 1));
  const L = o.light ?? [0.6, -0.8], ln2 = Math.hypot(L[0], L[1]), lx = L[0] / ln2, ly = L[1] / ln2, B = o.BLUE, top = B.length - 1;
  const x0 = Math.floor(X - u(26)), x1 = Math.ceil(X + u(26)), y0 = Math.floor(Y - u(26)), y1 = Math.ceil(Y + u(52)), end = Y + u(46), from = Y + u(20);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5, d = field(px, py); if (d >= 0) continue;
    const gx = field(px + 0.7, py) - field(px - 0.7, py), gy = field(px, py + 0.7) - field(px, py - 0.7), gl = Math.hypot(gx, gy) || 1, f = (gx * lx + gy * ly) / gl, deep = clamp(-d / u(5.5), 0, 1);
    let t = top * 0.5 + f * (1 - deep) * top * 0.42, a = 0.74, c;
    const heart = Math.hypot(px - chest[0], (py - chest[1]) * 0.8) / u(6); if (heart < 1) t += (1 - heart) * 1.5;
    if (d > -1.15) { t += f > 0.05 ? 1.6 : 0.9; a = 0.96; c = f > 0.35 && o.WARM ? step(o.WARM, 0.5 + f * (o.WARM.length - 1)) : undefined; }
    const inArm = Math.min(arm(px, py, 0), arm(px, py, 1)); if (inArm > -0.2 && inArm < 0.9 && body(px, py) < -1 && py > chest[1] - u(1)) t -= 1.3;         // the arm lies on the body
    const down = clamp((py - from) / (end - from), 0, 1); a *= 1 - Math.floor(down * 5) / 5 * 0.82;
    if (o.back && py < Y + R) t -= 0.3;
    C.put(x, y, c ?? step(B, t), a * (o.alpha ?? 1));
  }
  if (o.back) return;
  // the face: large dark eyes, close together, low on the head
  const fx = X + tn * u(3.4), fy = Y + u(1.6) - (o.up ?? 0) * u(2.6), eo = o.eye ?? 1, dot = (x, y, c) => C.put(Math.round(x), Math.round(y), c, 1), INK = o.INK;
  const ew = Math.max(2, Math.round(u(2.6))), eh = Math.max(1, Math.round(u(4.6) * eo)), gap = u(4.1);
  for (const k of [-1, 1]) {
    const w = Math.max(2, ew - (k * tn > 0.5 ? 0 : k * tn < -0.5 ? 1 : 0)), ex = Math.round(fx + k * gap * (1 - 0.18 * Math.abs(tn)) - w / 2), ey = Math.round(fy - eh / 2);
    for (let j = 0; j < eh; j++) for (let i = 0; i < w; i++) { if (w > 2 && eh > 3 && (j === 0 || j === eh - 1) && (i === 0 || i === w - 1)) continue; dot(ex + i, ey + j, INK); }
    if (eh > 3) { const gx = L[0] > 0 ? ex + w - 1 - (w > 2 ? 1 : 0) : ex + (w > 2 ? 1 : 0); dot(gx, ey + 1, B[top]); if (s > 1.4) dot(gx, ey + 2, B[top]); }
    if (o.cheek != null) for (let i = 0; i < Math.max(2, Math.round(u(2))); i++) dot(ex + (k > 0 ? w - 1 : 1 - Math.round(u(2))) + i, fy + u(4), o.cheek);
  }
  const m = o.mouth ?? 'flat', my = Math.round(fy + u(5)), mx = Math.round(fx + tn * u(0.6));
  if (m === 'flat') for (let i = -1; i <= 1; i++) dot(mx + i, my, INK);
  if (m === 'smile' || m === 'sad') { const q = m === 'smile' ? 1 : -1, w = Math.max(2, Math.round(u(2.2))); for (let i = -w; i <= w; i++) dot(mx + i, my + (Math.abs(i) === w ? -q : 0) + (q < 0 ? 1 : 0), INK); }
  if (m === 'o') { const r = Math.max(1, Math.round(u(1.4))); for (let j = 0; j <= r + 1; j++) for (let i = 0; i <= r; i++) dot(mx - (r >> 1) + i, my - 1 + j, INK); }
}
