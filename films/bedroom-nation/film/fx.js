// fx.js: what is drawn over the set: captions, thought bubbles, stamps, puffs, the week, the spotlight. Whole px, never lit.
import { drawLines, widthOf } from '../art/text.js'; import { PAD, BEAR } from '../art/house.js'; import { mix, hash, clamp } from '../art/canvas.js'; import { mat } from '../art/people.js';
const W = 270, H = 480, INK = 0x140c34, { floor, round, hypot, sin, cos, PI, abs, min, max } = Math;
export const px = (S, x, y, w, h, c) => { for (let j = max(0, y); j < min(H, y + h); j++) for (let i = max(0, x); i < min(W, x + w); i++) S.c[j * W + i] = c; };
const big = (S, k, ox, oy, grow = 0) => (x, y, w, h, c) => px(S, x * k + ox - grow, y * k + oy - grow, w * k + grow * 2, h * k + grow * 2 + (grow ? 2 : 0), c);
/** a caption, three times the font's size. lines of words, * in gold once it is said. y: first baseline */
export function caption(S, c, t, y = 66) {
  const k = 3, u = t - c.a, pop = u < 0.034 ? 5 : u < 0.067 ? 2 : u < 0.1 ? -1 : 0, y0 = c.lines.length > 1 ? y : y + 12;
  for (const pass of [0, 1]) { let n = 0; c.lines.forEach((words, j) => { const full = words.map((w) => w.replace('*', '')).join(' '); let x = -widthOf(full) / 2; for (const w of words) { const s = w.replace('*', ''), hot = w.startsWith('*') && t >= c.at[n] - 0.04, ox = round(135 + x * k), oy = y0 + j * 35 + pop; drawLines(big(S, k, ox, oy, pass ? 0 : 2), [s], widthOf(s) / 2, 0, { color: pass ? (hot ? 0xffdc58 : 0xfffaf0) : INK, outline: null }); x += widthOf(s) + 5; n++; } }); }
}
export const extent = (c, y = 66) => ({ x: Math.max(...c.lines.map((l) => widthOf(l.join(' ').replace(/\*/g, '')) * 3 / 2)) + 2, top: (c.lines.length > 1 ? y : y + 12) - 27, bottom: (c.lines.length > 1 ? y + 35 : y + 12) + 8 });
/** pictures in bubbles */
const A = { p: 0xf88c90, P: 0xd05870, l: 0xffc8bc, d: 0x8c3050, w: 0xf4e8d8, W: 0xc8b8c0, r: 0xe03c48, g: 0x248454, k: INK, v: 0x5c40a4, y: 0xecb428, o: 0xffdc58 };
const art = (rows) => ({ w: rows[0].length, h: rows.length, at: (i, j) => A[rows[j][i]] }), from = (fn, w, h, c) => ({ w, h, at: (i, j) => (fn((i + 0.5) / w, (j + 0.5) / h) ? c : undefined) });
export const ICON = {
  ham: art(['.........ww.', '........www.', '...dddddWw..', '..dPPPPPd...', '.dPpppPPPd..', '.dPplppPPd..', '.dPppppPPd..', '..dPPPPPd...', '...ddddd....']),
  vote: art(['.........rr', '........rrr', 'rr.....rrr.', 'rrr...rrr..', '.rrr.rrr...', '..rrrrr....', '...rrr.....']),
  pad: from(PAD, 13, 10, A.v), bear: from(BEAR, 9, 11, A.g), oh: art(['oo', 'oo', 'oo', 'oo', '..', 'oo']),
  no: { w: 15, h: 15, at: (i, j) => { const a = i - 7, b = j - 7, d = hypot(a, b); return d < 7.6 && (d > 5.4 || abs(a - b) < 1.6) ? A.r : d < 7.6 ? (PAD((i - 1.5) / 12, (j - 3) / 9.5) && i > 1 && i < 14 && j > 2 && j < 13 ? 0x2c2454 : 0xfffaf0) : undefined; } },
};
/** an icon at a place on the picture; out: a dark line round it */
export function icon(S, I, x, y, k, { out = false, dim = 0 } = {}) { x = round(x - I.w * k / 2); y = round(y - I.h * k / 2); if (out) for (let j = 0; j < I.h; j++) for (let i = 0; i < I.w; i++) if (I.at(i, j) !== undefined) px(S, x + i * k - 1, y + j * k - 1, k + 2, k + 2, INK); for (let j = 0; j < I.h; j++) for (let i = 0; i < I.w; i++) { const c = I.at(i, j); if (c !== undefined) px(S, x + i * k, y + j * k, k, k, dim ? mix(c, 0xb8a8b8, dim) : c); } }
/** a round-cornered bubble with an icon; its tail points at (x, y). u 0..1 grows it. thought: beads for a tail */
export function bubble(S, I, x, y, k, u, { thought = false, cross = 0, dim = 0, dx = 0, shake = 0 } = {}) {
  if (u <= 0) return; x = round(x); y = round(y); const s = u < 0.4 ? 0.5 : u < 0.8 ? 1.12 : 1, w = round((I.w * k + 12) * s), h = round((I.h * k + 10) * s), X = round(x + dx - w / 2 + shake), Y = round(y - h - 9);
  const body = (g, c) => { px(S, X + 3 - g, Y - g, w - 6 + g * 2, h + g * 2, c); px(S, X - g, Y + 3 - g, w + g * 2, h - 6 + g * 2, c); px(S, X + 1 - g, Y + 1 - g, w - 2 + g * 2, h - 2 + g * 2, c); };
  const tail = (g, c) => { if (thought) { px(S, round(x + dx * 0.55) - 2 - g, y - 6 - g, 5 + g * 2, 4 + g * 2, c); px(S, round(x + dx * 0.2) - 1 - g, y - g, 3 + g * 2, 3 + g * 2, c); } else for (let i = 0; i < 6; i++) px(S, round(x + dx * 0.4 * (1 - i / 6)) - (3 - (i >> 1)) - g, y - 9 + i, (3 - (i >> 1)) * 2 + g * 2, 1 + g, c); };
  body(1, INK); tail(1, INK); body(0, 0xfffaf0); tail(0, 0xfffaf0); if (s >= 1) icon(S, I, X + w / 2, Y + h / 2, k, { dim });
  if (cross) { const n = min(w, h) - 8, m = round(n * cross); for (let i = 0; i < m; i++) { px(S, round(X + w / 2 - n / 2) + i - 1, round(Y + h / 2 - n / 2) + i, 4, 2, A.r); if (cross >= 1) px(S, round(X + w / 2 + n / 2) - i - 2, round(Y + h / 2 - n / 2) + i, 4, 2, A.r); } }
}
/** dust: a few balls thrown out from P at time a, gone in half a second */
export function puff(S, P, t, a, { n = 7, r = 0.42, far = 1.5, up = 0.5, c = [0x9c90b4, 0xdcc4c0, 0xfff4e4], life = 0.45, seed = 0 } = {}) { const u = (t - a) / life; if (u < 0 || u >= 1) return; const m = mat(c), q = 1 - (1 - u) ** 2; for (let i = 0; i < n; i++) { const g = i / n * PI * 2 + hash(i, seed) * 0.8, d = far * (0.35 + 0.65 * q) * (0.7 + 0.5 * hash(i, seed, 2)); S.ball([P[0] + cos(g) * d, P[1] + abs(sin(g * 1.5)) * up * q + 0.1, P[2] + sin(g) * d * 0.5], r * (1 - u) * (0.55 + 0.6 * hash(i, seed, 3)), m); } }
/** little four-pointed stars flying out on the picture */
export function sparks(S, x, y, t, a, { n = 8, far = 34, life = 0.5, c = 0xffdc58, seed = 0 } = {}) { const u = (t - a) / life; if (u < 0 || u >= 1) return; for (let i = 0; i < n; i++) { const g = i / n * PI * 2 + hash(i, seed), d = far * (1 - (1 - u) ** 3) * (0.7 + hash(i, seed, 1) * 0.5), X = round(x + cos(g) * d), Y = round(y + sin(g) * d), k = u < 0.6 ? 2 : 1; px(S, X - k, Y, k * 2 + 1, 1, c); px(S, X, Y - k, 1, k * 2 + 1, c); px(S, X, Y, 1, 1, 0xfffaf0); } }
/** the week you are left with. shown: how many days are decided; tue: Tuesday has been said; torn 0..1 */
export function week(S, t, y, shown, tue, torn) {
  const cw = 27, w = cw * 7 + 7, x0 = 135 - (w >> 1), h = 42; if (torn >= 1) return;
  for (const half of [0, 1]) { const fall = torn ? round(torn * torn * 260 + torn * 20 * half) : 0, side = torn ? round((half ? 1 : -1) * torn * 46) : 0, cut = (j) => x0 + (w >> 1) + (j % 6 < 3 ? j % 3 : 3 - j % 3), clip = (x, yy, ww, hh, c) => { for (let j = yy; j < yy + hh; j++) { const e = torn ? cut(j - y) : half ? -1 : 1e9; let a = x, b = x + ww; if (half) a = max(a, e); else b = min(b, e); if (b > a) px(S, a + side, j + fall, b - a, 1, c); } };
    if (!torn && half) continue;
    clip(x0 - 2, y - 2, w + 4, h + 4, INK); clip(x0, y, w, h, 0xfff4e4); clip(x0, y, w, 7, 0xd83844); for (const i of [0.2, 0.8]) clip(x0 + round(w * i), y - 5, 3, 8, 0xd0e4e0);
    for (let i = 0; i < 7; i++) { const x = x0 + 4 + i * cw, hot = i === 2 && tue; clip(x, y + 10, cw - 2, h - 13, hot ? 0xffdc58 : 0xe4d4cc); drawLines((a, b, c, d, e) => clip(a * 2, b * 2, c * 2, d * 2, e), ['SMTWTFS'[i]], (x + (cw >> 1)) / 2, (y + 32) / 2 | 0, { color: hot ? INK : 0x6c5078, outline: null });
      if (i !== 2 && i < shown) for (let j = 0; j < 19; j++) { clip(x + 3 + j, y + 14 + j, 3, 3, 0xe03c48); clip(x + 21 - j, y + 14 + j, 3, 3, 0xe03c48); } } }
  if (tue && !torn) { const X = x0 + 4 + 2 * cw + 12; icon(S, ICON.pad, X, y + h + 4 + (floor(t * 6) % 2), 2, { out: true }); }
}
/** everything but one place goes dark */
export function spot(S, x, y, r, k) { if (k <= 0) return; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const d = hypot(i - x, j - y) / r, a = d < 1 ? 0 : d < 1.18 ? 0.5 : 1; if (a) S.c[j * W + i] = mix(S.c[j * W + i], 0x140c34, a * k); } }
export const flash = (S, c, k) => { if (k > 0) for (let i = 0; i < W * H; i++) S.c[i] = mix(S.c[i], c, k); };
/** a strip of paper with words, pinned along the top of the room */
export function banner(S, x, y, s, u) { if (u <= 0) return; const w = widthOf(s) + 12, X = round(x - w / 2), n = round(w * min(1, u)); y = round(y); x = X + w / 2; px(S, X - 1, y - 1, n + 2, 15, INK); px(S, X, y, n, 13, 0xf05048); px(S, X, y + 11, n, 2, 0xac2440); for (let i = 0; i < n; i += 6) px(S, X + i, y, 3, 1, 0xffdc58); drawLines((a, b, c, d, e) => { const m = min(c, X + n - a); if (m > 0) px(S, a, b, m, d, e); }, [s], x, y + 10, { color: 0xfffaf0, outline: null }); }
