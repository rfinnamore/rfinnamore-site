// Shapes every set is built from.
import { mat, tube } from './body.js'; import { norm, cross, sub, add } from './stage.js';
export { mat, tube };
export const flat = (c) => ({ ramp: [c], keep: true, clear: true, tex: () => ({ c }) });
/** a box; tex(x, y, z, face) with face 'f' front, 't' top, 'l', 'r' */
export function box(S, x0, y0, z0, x1, y1, z1, m, tex) {
  const f = (s) => ({ ...m, keep: true, tex: tex ? (x, y, z) => tex(x, y, z, s) : undefined });
  S.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], f('f'), [0, 0, -1]); if (S.p[1] > y1) S.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], f('t'), [0, 1, 0]);
  if (S.p[0] < x0) S.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], f('l'), [-1, 0, 0]); if (S.p[0] > x1) S.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], f('r'), [1, 0, 0]);
}
/** a picture facing us: fn(u 0..1, v 0..1 up) gives a colour, or null for a hole */
export const panel = (S, x0, y0, x1, y1, z, fn) => S.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], { ramp: [0], keep: true, clear: true, tex: (x, y) => { const c = fn((x - x0) / (x1 - x0), (y - y0) / (y1 - y0), x, y); return c == null ? null : { c }; } }, [0, 0, -1]);
/** turned on a lathe from A to B: prof is [[0..1 along, radius], ...]. tex(u 0..1 round, v 0..1 along) adds tone */
export function lathe(S, A, B, prof, m, { N = 30, tex, smooth = true } = {}) {
  const ax = sub(B, A), d = norm(ax), e = norm(cross(Math.abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], d)), g = cross(d, e);
  const at = (i, [t, r]) => { const a = i / N * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r; return [A[0] + ax[0] * t + e[0] * c + g[0] * s, A[1] + ax[1] * t + e[1] * c + g[1] * s, A[2] + ax[2] * t + e[2] * c + g[2] * s]; };
  for (let i = 0; i < N; i++) for (let j = 0; j + 1 < prof.length; j++) { const P = at(i, prof[j]), Q = at(i + 1, prof[j]), R = at(i + 1, prof[j + 1]), T = at(i, prof[j + 1]); S.quad(P, Q, R, T, tex ? { ...m, tex: () => tex(i / N, prof[j][0]) } : m); }
}
export { add };
