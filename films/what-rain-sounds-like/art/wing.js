// Wings, feather by feather. A wing is an arm (a polyline) and rows of feathers rooted along it: flight feathers, then
// three rows of coverts over their roots. Pose = the arm's points and two angles, so the same wing folds and opens.
import { clamp, lerp, smooth, step } from './canvas.js';
const RAD = Math.PI / 180;
/** one feather. u runs root -> tip, v across. o: { bend px, ramp, tone, light(x, y), side, notch, bar } */
export function feather(C, bx, by, ang, len, wid, o) {
  const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(len + Math.abs(o.bend ?? 0) + 2), s = o.side ?? 1, bend = (o.bend ?? 0) * s;
  const x0 = Math.floor(Math.min(bx, bx + ca * len) - wid - Math.abs(bend)), x1 = Math.ceil(Math.max(bx, bx + ca * len) + wid + Math.abs(bend));
  const y0 = Math.floor(Math.min(by, by + sa * len) - wid - Math.abs(bend)), y1 = Math.ceil(Math.max(by, by + sa * len) + wid + Math.abs(bend));
  if (R < 2) return;
  for (let y = Math.max(0, y0); y <= Math.min(C.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(C.w - 1, x1); x++) {
    const dx = x + 0.5 - bx, dy = y + 0.5 - by, u = (dx * ca + dy * sa) / len; if (u < 0 || u > 1) continue;
    const v = (-dx * sa + dy * ca) * s - bend * s * u * u;
    const tip = o.point ?? 0.7, hw = (wid / 2) * Math.min(1, 0.55 + u * 2.4) * (u < tip ? 1 : Math.sqrt(Math.max(0, 1 - ((u - tip) / (1 - tip)) ** 2)));
    if (Math.abs(v) > hw) continue;
    let t = o.tone;
    if (v > hw - 1.15) t -= o.gap ?? 2;                                   // the line where the next one lies over it
    else if (v < -hw + 1.1) t += o.lead ?? 1;                             // its lit leading edge
    else if (Math.abs(v + 0.2) < 0.5 && u > 0.2 && u < 0.9 && wid > 5) t += o.shaft ?? 0.6;
    if (wid > 17 && Math.abs(v) > 1.5) { const b = Math.floor((u * len - Math.abs(v) * 1.1) / 3), h = Math.abs(Math.sin(b * 12.9898 + (v > 0 ? 4 : 0)) * 43758.5) % 1; t += h > 0.72 ? 0.7 : h < 0.2 ? -0.7 : 0; if (u > 0.3 && Math.abs(v) > hw - 5 && h > 0.93) continue; }   // barbs, once one is close enough to see them
    if (u < (o.root ?? 0.25)) t -= 1;
    if (o.tipTone && u > (o.tipFrom ?? 0.8)) t += o.tipTone;
    t += o.light ? o.light(x, y) : 0;
    C.put(x, y, step(o.ramp, t));
  }
}
const along = (P, q) => { const n = P.length - 1, k = clamp(Math.floor(q * n), 0, n - 1), f = q * n - k; return [lerp(P[k][0], P[k + 1][0], f), lerp(P[k][1], P[k + 1][1], f)]; };
/**
 * o: { x, y, side, arm: [[x,y]…] px from the root, a0, a1 (degrees of the feathers at root and tip, 0 = outward, 90 = down), len: [root … tip] px,
 *      n, wid, rows, ramp, tone, light, bend, ease }
 */
export function wing(C, o) {
  const s = o.side, A = o.arm.map(([x, y]) => [o.x + s * x, o.y + y]);
  const ang = (q) => { const a = lerp(o.a0, o.a1, o.ease ? o.ease(q) : q) * RAD; return s > 0 ? a : Math.PI - a; };
  const L = (q) => { const l = o.len, n = l.length - 1, k = clamp(Math.floor(q * n), 0, n - 1); return lerp(l[k], l[k + 1], smooth(q * n - k)); };
  const rows = o.rows ?? [[1, 1, 0], [0.52, 1.25, 0.6], [0.3, 1.5, 1], [0.17, 1.9, 1.6]];
  rows.forEach(([kl, kn, dt], r) => {
    const n = Math.round(o.n * kn), w = o.wid * (r ? Math.max(0.62, 1.25 / kn) : 1);
    for (let i = 0; i < n; i++) {
      const j = o.tipOver ? i : n - 1 - i, q = (j + (r % 2 ? 0.5 : 0.25)) / n, [x, y] = along(A, q);
      feather(C, x, y, ang(q), Math.max(5, L(q) * kl), w, { side: s, bend: (o.bend ?? 0) * kl, ramp: (r === 0 && o.flight) || o.ramp, tone: o.tone + dt, light: o.light, root: r ? 0 : 0.5, gap: o.gap, lead: o.lead,
        point: r ? 0.45 : o.point ?? 0.72, tipTone: r === 0 ? o.tipTone : 0, tipFrom: o.tipFrom, shaft: o.shaft });
    }
  });
  // the arm itself: a soft leading edge of down
  const aw = o.armW ?? 3; for (let q = 0; q <= 1; q += 0.5 / (Math.hypot(A.at(-1)[0] - A[0][0], A.at(-1)[1] - A[0][1]) + 20)) {
    const [x, y] = along(A, q), r = aw * (1 - 0.55 * q); for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) { const X = Math.floor(x + i), Y = Math.floor(y + j); C.put(X, Y, step(o.ramp, o.tone + (j < 0 ? 2.4 : 1.4) + (o.light ? o.light(X, Y) : 0))); }
  }
}
