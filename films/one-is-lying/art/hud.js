// What lies over the picture in every episode: captions, the name of who speaks, the countdown, and the Shorts interface for checks.
import { drawLines, widthOf } from './text.js'; import { mix } from './canvas.js';
const W = 270, H = 480, INKY = 0x140c34;
const rect = (S, k = 1) => (x, y, w, h, c) => { for (let j = y * k; j < (y + h) * k; j++) for (let i = x * k; i < (x + w) * k; i++) if (i >= 0 && i < W && j >= 0 && j < H) S.c[j * W + i] = c; };
const fat = (S) => (a, d, e, f) => rect(S)(a * 2 - 1, d * 2 - 1, e * 2 + 2, f * 2 + 4, INKY);
/** double size letters, ink all round. A word that starts with * is gold. y: first baseline */
export function caption(S, lines, { y = 60, color = 0xfffaf0 } = {}) {
  for (const l of lines) { const w = widthOf(l.replace(/\*/g, '')) * 2 + (l.split(' ').length - 1) * 4; if (w > 236) throw new Error(`caption too wide, ${w}: ${l}`); }
  lines.forEach((l, j) => { const words = l.split(' '), full = words.map((w) => w.replace(/\*/g, '')).join(' '), b = Math.round(y / 2) + j * 13, x = Math.round(W / 4 - widthOf(full) / 2);
    for (const pass of [0, 1]) { let q = x; for (const w of words) { const s = w.replace(/\*/g, ''), c = q + widthOf(s) / 2; drawLines(pass ? rect(S, 2) : fat(S), [s], c, b, { color: w.startsWith('*') ? 0xffdc58 : color, outline: null }); q += widthOf(s) + 5; } } });
}
/** the villager's name, small, over the caption: the same place and size for all five */
export const name = (S, s, color) => drawLines(rect(S), [s], W / 2, 36, { color, outline: INKY });
/** the countdown: top right, clear of the captions and of the Shorts buttons. n: seconds left. It never changes colour, so it cannot point at anyone */
export function timer(S, n, { x = 246, y = 118 } = {}) {
  const s = String(n), r = rect(S), w = 19, h = 14; for (let j = -h; j <= h; j++) for (let i = -w; i <= w; i++) { const e = Math.abs(i) + Math.abs(j) - (w + h - 5); if (e > 0) continue; const edge = Math.abs(i) > w - 2 || Math.abs(j) > h - 2 || e > -1; r(x + i, y + j, 1, 1, edge ? 0xfffaf0 : INKY); }
  drawLines(rect(S, 2), [s], x / 2 + 0.5, Math.round((y + 9) / 2), { color: 0xfffaf0, outline: null });
}
/** nothing that matters under this */
export const safe = (S) => { const r = (x0, y0, x1, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) S.c[y * W + x] = mix(S.c[y * W + x], 0xff2040, 0.35); }; r(0, 0, W, 26); r(0, 382, W, H); r(232, 200, W, 382); };
