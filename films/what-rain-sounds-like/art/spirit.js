// The ghost in space: the balls of ghost.js with a front and a back, so it turns through a full circle. yaw 0 faces the viewer, + turns to the right.
import { clamp, lerp, step } from './canvas.js';
export const BLUE = [0x142a7c, 0x2450ae, 0x3f7cd8, 0x66aaf2, 0x9ad2ff, 0xcdeeff, 0xf4fdff], WARM = [0x9ad2ff, 0xffd89a, 0xfff2cc], INK = 0x0c0f3c;
const smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); };
const cap = (x, y, a, b) => { const px = x - a[0], py = y - a[1], vx = b[0] - a[0], vy = b[1] - a[1], t = clamp((px * vx + py * vy) / (vx * vx + vy * vy || 1), 0, 1); return Math.hypot(px - vx * t, py - vy * t) - lerp(a[2], b[2], t); };
export const TAIL = [[0, 28, -1.5, 4.8], [-1, 34, -3, 3.4], [-3.5, 39, -6, 2.1], [-7.5, 41.5, -10, 0.8]], CURL = [[1, -9.5, -1, 4.4], [4, -14.5, -4, 2.7], [8, -17, -7, 1.3], [10.5, -15.5, -9, 0.6]];
/** o: { x, y (middle of the head, px), s, yaw, up −1..1, lean, tail, curl, hands [[x, y, z]…2] from the chest, eyes 'open'|'closed'|'wide'|'soft'|'glad', mouth, brow −1 worried … 1 lifted, light [x, y], warm 0..1, glow, tear, blush } */
export function spirit(C, o) {
  const s = o.s, X = o.x, Y = o.y, yw = o.yaw ?? 0, cy = Math.cos(yw), sy = Math.sin(yw), ln = o.lean ?? 0, u = (v) => v * s, R = u(11.2);
  const at = ([x, y, z = 0, r = 0]) => [X + u(x * cy + z * sy + ln * Math.max(0, y) * 0.3), Y + u(y), u(r), -x * sy + z * cy];
  const chest = at([0, 14.5, 0, 5]), hip = at([0, 22, -0.8, 5.6]), tail = (o.tail ?? TAIL).map(at), curl = (o.curl ?? CURL).map(at);
  const arms = (o.hands ?? [[-9, 5, 1], [9, 5, 1]]).map((h, i) => [at([i ? 4 : -4, 13.5, 0, 2]), at([h[0] * 0.95, 14 + h[1], h[2] ?? 1, 1.9])]);
  const chain = (x, y, P, d, k) => { for (let i = 0; i + 1 < P.length; i++) d = smin(d, cap(x, y, P[i], P[i + 1]), u(k)); return d; };
  const head = (x, y) => Math.hypot((x - X) * 0.97, y - Y) - R, body = (x, y) => chain(x, y, curl, chain(x, y, [hip, ...tail], smin(head(x, y), cap(x, y, chest, hip), u(6)), 3), 2.5);
  const far = arms.filter((a) => a[1][3] < -1.5), near = arms.filter((a) => a[1][3] >= -1.5), field = (x, y) => { let d = body(x, y); for (const [a, b] of arms) d = smin(d, cap(x, y, a, b), u(1.2)); return d; };
  const L = o.light ?? [0.6, -0.8], l2 = Math.hypot(L[0], L[1]) || 1, lx = L[0] / l2, ly = L[1] / l2, top = BLUE.length - 1, w = o.warm ?? 1, e = 0.7;
  const x0 = Math.max(0, Math.floor(X - u(26))), x1 = Math.min(C.w - 1, Math.ceil(X + u(26))), y0 = Math.max(0, Math.floor(Y - u(27))), y1 = Math.min(C.h - 1, Math.ceil(Y + u(52))), end = Y + u(46), from = Y + u(21);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5, d = field(px, py); if (d >= 0) continue; const gx = field(px + e, py) - field(px - e, py), gy = field(px, py + e) - field(px, py - e), gl = Math.hypot(gx, gy) || 1, f = (gx * lx + gy * ly) / gl, deep = clamp(-d / u(6), 0, 1);
    let t = top * (0.44 + 0.08 * (o.glow ?? 1)) + f * (1 - deep) * top * 0.42, a = o.solid ?? 0.82, c; const heart = Math.hypot(px - chest[0], (py - chest[1]) * 0.8) / u(6.5); if (heart < 1) t += (1 - heart) * 1.6 * (o.glow ?? 1);
    if (d > -Math.max(1.15, u(0.75))) { t += f > 0.05 ? 1.6 : 0.8; a = 0.97; if (f > 0.35 && w > 0.3) c = step(WARM, 0.5 + f * w * (WARM.length - 1)); }
    for (const [p, q] of near) { const k = cap(px, py, p, q); if (k > -0.3 && k < Math.max(0.9, u(0.6)) && body(px, py) < -1 && py > chest[1]) t -= 1.4; else if (k <= -0.3 && py > chest[1]) t += 0.5; }
    for (const [p, q] of far) if (cap(px, py, p, q) < 0 && body(px, py) > -0.5) t -= 1;
    const down = clamp((py - from) / (end - from), 0, 1); a *= 1 - (Math.floor(down * 6) / 6) * 0.8; C.put(x, y, c ?? step(BLUE, t), a);
  }
  // the face lies on the ball of the head
  const fy = Y + u(1.4) - (o.up ?? 0) * u(3), dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < C.w && y < C.h && head(x + 0.5, y + 0.5) < -0.4) C.put(x, y, c, 1); };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c); }, px = Math.max(1, Math.round(s * 0.62)), eyes = o.eyes ?? 'open';
  for (const k of [-1, 1]) { const th = yw + k * 0.43, vis = Math.cos(th); if (vis < 0.12) continue; const ex = X + R * 0.93 * Math.sin(th), W = Math.max(1, Math.round(u(2.9) * Math.min(1, vis + 0.15))), H = Math.max(2, Math.round(u(eyes === 'wide' ? 6 : eyes === 'soft' ? 3.4 : 5))), left = Math.round(ex - W / 2), tp = Math.round(fy - H / 2);
    if (eyes === 'closed' || eyes === 'glad') { const g = eyes === 'glad' ? -1 : 1, hw = Math.max(1.5, u(2.3) * Math.min(1, vis + 0.1)); for (let i = -Math.round(hw); i <= Math.round(hw); i++) { const q = (i / hw) ** 2; rect(Math.round(ex) + i, Math.round(fy + u(0.6) + g * (1 - q) * u(1.5)), 1, px, INK); } }
    else { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = (i + 0.5 - W / 2) / (W / 2), b = (j + 0.5 - H / 2) / (H / 2); if (W > 2 && a * a * 0.8 + b * b * 0.85 > 1.02) continue; dot(left + i, tp + j, j > H * 0.62 && s > 1.7 ? 0x24408c : INK); }
      if (eyes === 'soft') rect(left - 1, tp - 1, W + 1, px, INK);
      const g = Math.max(1, Math.round(u(0.95))), hx = lx > 0 ? left + W - g - (W > 3 ? 1 : 0) : left + (W > 3 ? 1 : 0); rect(hx, tp + (H > 4 ? 1 : 0), g, g + (s > 1.4 ? 1 : 0), 0xf4fdff); if (o.lampInEye && s > 2) rect(left + 1, tp + H - 2 - g, g, g, 0xffc860); }
    if (o.brow != null) { const by = Math.round(fy - u(5.2) - o.brow * u(0.6)), n = Math.max(2, Math.round(u(2.8) * vis)); for (let i = 0; i < n; i++) rect(Math.round(ex - n / 2) + i, by + Math.round(k * (i / (n - 1) - 0.5) * u(o.brow < 0 ? 2 : 0.9)), 1, px, 0x2450ae); }
    if (o.blush) rect(Math.round(X + R * 0.95 * Math.sin(yw + k * 0.72) - u(1.4)), Math.round(fy + u(3.8)), Math.max(1, Math.round(u(2.8) * Math.max(0, Math.cos(yw + k * 0.72)))), Math.max(1, Math.round(u(1))), 0xc8a4f4); }
  if (Math.cos(yw) < 0.02) return; const mv = Math.min(1, Math.cos(yw) + 0.2), mx = X + R * 0.95 * Math.sin(yw), my = fy + u(5), m = o.mouth ?? 'flat', w2 = u(2.1) * mv;
  if (m === 'flat') rect(mx - w2 * 0.6, my, Math.max(2, Math.round(w2 * 1.2)), px, INK);
  if (m === 'smile' || m === 'sad') { const g = m === 'smile' ? 1 : -1; for (let i = -Math.round(w2); i <= Math.round(w2); i++) rect(Math.round(mx) + i, Math.round(my + g * (1 - (i / (w2 || 1)) ** 2) * u(1.1)), 1, px, INK); }
  if (m === 'o' || m === 'hum') { const r = u(m === 'o' ? 1.7 : 1.05), rr = Math.max(1, r); for (let j = -Math.ceil(rr * 1.2); j <= rr * 1.2; j++) for (let i = -Math.ceil(rr); i <= rr; i++) if ((i / rr) ** 2 + (j / (rr * 1.2)) ** 2 <= 1.1) dot(mx + i * mv, my + j, INK); }
  if (m === 'laugh') { const r = u(2.9) * mv, h = u(2.7); for (let j = 0; j <= h; j++) for (let i = -Math.ceil(r); i <= r; i++) if ((i / r) ** 2 + (j / h) ** 2 <= 1) dot(mx + i, my - u(0.8) + j, j > h * 0.55 && Math.abs(i) < r * 0.6 ? 0xe0607c : INK); }
}
