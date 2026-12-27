// The angel's face is this eye. open 0..1, look [x, y] px, pupil r, glow 0..1. Lids are two arcs that meet in points.
import { clamp, hash, step, mix } from './canvas.js';
/** o: { cx, cy, w, h (half sizes), open, look, iris, pupil, WHITE, IRIS, LID ramps, INK, SPARK, reflect: colour|null, glow, lashes } */
export function eye(C, o) {
  const { cx, cy, w, h, iris: R, pupil: pr, WHITE, IRIS, INK } = o, dusk = Math.max(0, 1 - (o.glow ?? 1)) * 0.75, LID = dusk ? o.LID.map((c) => mix(c, 0x3a1444, dusk)) : o.LID, open = clamp(o.open ?? 1, 0, 1), g = o.glow ?? 1;
  const lx = cx + (o.look?.[0] ?? 0), ly = cy + (o.look?.[1] ?? 0), n = o.spokes ?? 26, thick = o.lid ?? 3;
  const arc = (x) => { const t = Math.abs(x + 0.5 - cx) / w; return t >= 1 ? 0 : Math.pow(1 - t * t, o.pow ?? 0.85); };
  const y0 = cy + 0.12 * h, topO = (x) => y0 - 1.12 * h * arc(x), botO = (x) => y0 + 0.8 * h * arc(x), seam = (x) => y0 + 0.52 * h * arc(x);
  const ease = (a, b) => a + (b - a) * open, top = (x) => ease(seam(x), topO(x)), bot = (x) => ease(seam(x), botO(x));
  for (let x = Math.max(0, Math.floor(cx - w - thick - 2)); x <= Math.min(C.w - 1, cx + w + thick + 2); x++) {
    const A = arc(x), T = Math.round(top(x)), B = Math.round(bot(x)), T0 = Math.round(topO(x)), B0 = Math.round(botO(x)), inside = Math.abs(x + 0.5 - cx) < w;
    if (!inside) continue;
    for (let y = Math.max(0, T); y <= Math.min(C.h - 1, B); y++) {
      const ix = x + 0.5 - lx, iy = y + 0.5 - ly, d = Math.hypot(ix, iy); let c;
      const shade = (y - T < h * 0.07 + 1 ? 2 : y - T < h * 0.17 + 1.5 ? 1 : 0) + (Math.hypot((x + 0.5 - cx) / w, (y + 0.5 - cy) / (h * 1.25)) > 0.78 ? 1 : 0);
      if (d < pr) {                                                           // the pupil holds a small reflection of who it looks at
        c = INK; if (o.reflect != null && d < pr - 1.2 && iy > pr * 0.15 && Math.abs(ix) < pr * 0.42) c = o.reflect[iy > pr * 0.5 ? 0 : 1];
      } else if (d < R) {
        const a = Math.atan2(iy, ix), k = Math.floor(((a / Math.PI + 1) / 2) * n), q = (d - pr) / (R - pr); let t = (IRIS.length - 1) * (0.42 + 0.3 * (iy / R));
        t += hash(k, 7) * 2.2 - 0.8 + (q < 0.22 ? 1.3 : 0) - (q > 0.82 ? 2.6 : 0); if (q > 0.45 && q < 0.56) t -= 0.8; if (R > 34) { const f = hash(Math.floor(((a / Math.PI + 1) / 2) * n * 3.7), Math.floor(q * 5), 3); t += f > 0.7 ? 1 : f < 0.25 ? -1 : 0; if (q < 0.34 + 0.12 * hash(k, 9)) t += 1.2; }
        c = step(IRIS, (t - shade * 0.7) * (0.35 + 0.65 * g));
      } else c = step(WHITE, (WHITE.length - 1 - shade * 1.1 - (d < R + 1.4 ? 1 : 0)) * (0.45 + 0.55 * g));
      C.emis = d < R && d >= pr ? Math.round(o.emis ?? 0) : 0; C.put(x, y, c); C.emis = 0;
    }
    if (open > 0.25) {                                                        // light on the wet of it: over the iris, upper left
      const hx = Math.round(lx - R * 0.42), hy = Math.round(Math.max(ly - R * 0.5, y0 - 1.12 * h * open + 5)), s = Math.max(2, Math.round(R * 0.2));
      for (let j = 0; j < s + 1; j++) if (x >= hx && x < hx + s + (j > 0 && j < s ? 1 : 0) && hy + j <= B && hy + j >= T) C.put(x, hy + j, o.SPARK);
      if (x >= Math.round(lx + R * 0.4) && x < Math.round(lx + R * 0.4) + Math.max(1, s - 2)) C.put(x, Math.round(ly + R * 0.42), o.SPARK);
    }
    // lids: a rim thicker in the middle, lit on top
    const tk = Math.max(1, Math.round(thick * (0.45 + 0.55 * A)));
    for (let y = T0; y < T; y++) C.put(x, y, step(LID, LID.length - 2.2 - Math.abs((y - T0) / Math.max(4, T - T0) - 0.35) * 3 - (A < 0.5 ? 1 : 0)));      // the lid drawn down over the ball
    for (let y = B + 1; y <= B0; y++) C.put(x, y, step(LID, LID.length - 3 - (A < 0.5 ? 1 : 0)));
    if (open < 0.92) { C.put(x, T - 1, LID[1]); C.put(x, T, LID[0]); }
    for (let k = 1; k <= tk; k++) C.put(x, T0 - k, step(LID, 1 + (k / tk) * (LID.length - 2)));
    for (let k = 1; k <= Math.max(1, tk - 1); k++) C.put(x, B0 + k, step(LID, LID.length - 2 - k));
  }
  for (const s of [-1, 1]) { const y = Math.round(y0); for (let k = 0; k < (o.corner ?? 5); k++) { C.put(Math.round(cx + s * (w + k)) - (s < 0 ? 0 : 1), y + (k > 2 ? 1 : 0), step(LID, LID.length - 2 - (k >> 1))); if (k < 2) C.put(Math.round(cx + s * (w + k)) - (s < 0 ? 0 : 1), y + 1, LID[1]); } }
  if (o.inPupil && open > 0.02) o.inPupil({ put: (x, y, c) => { if (y >= Math.round(top(x)) + 1 && y <= Math.round(bot(x))) C.put(x, y, c); } }, lx, ly, pr);
}
