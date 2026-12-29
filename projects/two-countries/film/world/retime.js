// A new voice, the same film: moves every time in the shots from the first voice's clock to the new one.
// keys.js holds [old film second, new film second] pairs, written by ../retime.py; between two keys time runs straight.
/** film time on the new clock */
export const clock = (keys) => (t) => { if (!keys.length) return t; let i = 1; while (i < keys.length - 1 && t > keys[i][0]) i++; const [a, A] = keys[i - 1], [b, B] = keys[i]; return b === a ? B : A + (t - a) * (B - A) / (b - a); };
const r3 = (v) => +v.toFixed(3);
export function retime(film, keys) {
  if (!keys.length) return film; const at = clock(keys);
  return film.map((s) => {
    const F = s.from, N = at(F), rel = (t) => (typeof t === 'number' ? r3(at(F + t) - N) : t), first = (v) => (v ? v.map((r) => [rel(r[0]), ...r.slice(1)]) : v);
    // a graphic's own times count from when it comes up
    const ui = (s.ui ?? []).map((row) => { if (typeof row[0] !== 'number') return row; const [a, b, kind, ...arg] = row, A = F + a, sub = (t) => (typeof t === 'number' ? r3(at(A + t) - at(A)) : t), list = (v) => v?.map((r) => [sub(r[0]), ...r.slice(1)]), q = [...arg];
      if (kind === 'crowd' && q.length > 2) q[2] = sub(q[2]);
      if (kind === 'file') q[3] = list(q[3]);
      if (kind === 'strike') q[3] = sub(q[3]);
      if (kind === 'line') q[1] = list(q[1]);
      if (kind === 'menu') q[5] = list(q[5]);
      if (kind === 'who' && q.length > 6) q[6] = sub(q[6]);
      if (kind === 'toll') { q[1] = [sub(q[1][0]), ...q[1].slice(1)]; q[2] = [sub(q[2][0]), ...q[2].slice(1)]; if (q[3]) q[3] = q[3].map((r) => r && [sub(r[0]), ...r.slice(1)]); }
      if (kind === 'part') q[4] = sub(q[4]);
      if (kind === 'strips') q[0] = q[0].map((r) => [sub(r[0]), ...r.slice(1, 6), [sub(r[6][0]), ...r[6].slice(1)]]);
      if (kind === 'ideas') { q[0] = list(q[0]); q[1] = [sub(q[1][0]), ...q[1].slice(1)]; }
      if (kind === 'split' || kind === 'meter') q[1] = list(q[1]);
      if (kind === 'versus') q[0] = list(q[0]);
      if (kind === 'tree') q[0] = q[0].map(([c, x, names]) => [c, x, list(names)]);
      if (kind === 'years') q[2] = sub(q[2]);
      return [rel(a), rel(b), kind, ...q]; });
    return { ...s, from: r3(N), to: r3(at(s.to)), ui, ...(s.cam ? { cam: first(s.cam) } : {}), ...(s.border ? { border: s.border.map(rel) } : {}), people: (s.people ?? []).map((p) => ({ ...p, ...(p.path ? { path: first(p.path) } : {}), ...(p.acts ? { acts: first(p.acts) } : {}) })) };
  });
}
