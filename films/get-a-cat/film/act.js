// act.js: pose to pose. A track is a list of [time, seconds it takes, pose, how]; what a pose leaves out stays as it was.
// how: { jump: height, walk: true (steps by the distance), out: true (overshoots and settles), lin: true, cut: true }
const { sin, PI, hypot, min, max } = Math;
export const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)), back = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2);
const blend = (a, b, k) => (typeof a === 'number' && typeof b === 'number' ? a + (b - a) * k : Array.isArray(a) && Array.isArray(b) ? b.map((v, i) => blend(a[i], v, k)) : k > 0.3 ? b : a);
export function track(keys) {
  const segs = []; let cur = {};
  const at = (t) => { let i = segs.length - 1; while (i > 0 && segs[i].t > t) i--; const s = segs[i]; if (!s) return {}; const u = s.d ? min(1, max(0, (t - s.t) / s.d)) : 1, k = s.how.lin ? u : s.how.out ? back(u) : ease(u), o = {};
    for (const f in s.to) o[f] = f in s.from ? blend(s.from[f], s.to[f], f === 'at' && s.how.out ? ease(u) : k) : s.to[f];
    if (u < 1 && s.how.jump) o.at = [o.at[0], o.at[1] + s.how.jump * 4 * u * (1 - u), o.at[2]]; o.step = u < 1 && s.how.walk ? s.far * u * (s.how.stride ?? 1.9) : null; return o; };
  for (const [t, d, pose, how = {}] of keys) { const from = segs.length ? at(t) : {}; delete from.step; cur = { ...cur, ...pose }; segs.push({ t, d, from, to: { ...cur }, how, far: from.at && cur.at ? hypot(cur.at[0] - from.at[0], cur.at[2] - from.at[2]) : 0 }); }
  return at;
}
/** 0..1 between two times */
export const span = (t, a, b) => min(1, max(0, (t - a) / (b - a)));
/** a ring that dies away: amount at t after a knock at a */
export const ring = (t, a, f = 5, k = 6) => (t < a ? 0 : sin((t - a) * f * 2 * PI) * Math.exp(-(t - a) * k));
