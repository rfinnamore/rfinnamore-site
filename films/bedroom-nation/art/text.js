// Subtitles: Jersey 10 on its own grid, whole px, drawn by r.ui after the palette snap (exact colours, never lit).
import { GLYPHS } from './font_data.js';
const SPACE = 1;                                                    // extra px between letters: phone legibility
const g = (/** @type {string} */ c) => GLYPHS[c === '’' && !GLYPHS[c] ? "'" : c] ?? GLYPHS['?'];
export const widthOf = (/** @type {string} */ s) => [...s].reduce((w, c) => w + g(c)[0] + SPACE, 0) - SPACE;
/** px of a text as runs, painter(x, y, w) once a run */
function runs(s, x, y, fn) {
  for (const c of s) {
    const [adv, ox, oy, rows] = g(c);
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length;) {
      if (rows[j][i] !== '#') { i++; continue; }
      let n = 1; while (rows[j][i + n] === '#') n++;
      fn(x + ox + i, y + oy + j, n); i += n;
    }
    x += adv + SPACE;
  }
}
/** @param {(x:number,y:number,w:number,h:number,c:number)=>void} rect
 *  lines centred on cx, first baseline y. chars: how many letters show (typewriter) */
export function drawLines(rect, lines, cx, y, { color, outline, shadow = null, lead = 14, chars = 1e9 }) {
  const rows = [];
  for (const l of lines) { const x = Math.round(cx - widthOf(l) / 2); rows.push([l.slice(0, Math.max(0, chars)), x, y]); chars -= l.length; y += lead; }
  if (shadow != null) for (const [l, x, v] of rows) runs(l, x, v, (a, b, n) => rect(a - 1, b, n + 2, 3, shadow));
  if (outline != null) for (const [l, x, v] of rows) runs(l, x, v, (a, b, n) => { rect(a - 1, b, n + 2, 1, outline); rect(a, b - 1, n, 3, outline); rect(a - 1, b - 1, n + 2, 3, outline); });
  for (const [l, x, v] of rows) runs(l, x, v, (a, b, n) => rect(a, b, n, 1, color));
}
