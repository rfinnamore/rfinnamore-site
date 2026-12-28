// What stands on the picture: name cards with a family line, years, counters, captions. Exact colours, whole px.
import { draw, measure, scaleFont, FONT_UI, FONT_BOLD, FONT_TINY } from './engine/ui/font.js';
const B2 = scaleFont(FONT_BOLD, 2), B3 = scaleFont(FONT_BOLD, 3), B4 = scaleFont(FONT_BOLD, 4), B5 = scaleFont(FONT_BOLD, 5), INK = 0x14121c, PAPER = 0xf6ead0, C = { O: 0x58b8a8, C: 0xe88848, N: 0xf4d078 };
const panel = (ui, x, y, w, h, c) => { ui.rect(x, y, w, h, INK, .86); ui.rect(x, y, w, 2, c); ui.rect(x, y + h - 1, w, 1, c, .5); };
const KIND = {
  /** name, what they are, side, family line oldest first, where */
  card(ui, name, role, side, line = [], pos = 'left') { const w = Math.max(measure(name, B2), measure(role), ...line.map((l) => measure(l) + 14)) + 18, h = 40 + (line.length ? line.length * 10 + 5 : 0), x = pos === 'left' ? 12 : 480 - 12 - w, y = 270 - 40 - h;
    panel(ui, x, y, w, h, C[side]); draw(ui, name.toUpperCase(), x + 9, y + 7, { font: B2, color: PAPER }); draw(ui, role, x + 9, y + 26, { color: C[side] });
    line.forEach((l, i) => { const ly = y + 40 + i * 10, last = i === line.length - 1; ui.rect(x + 10, ly + 1, 5, 5, last ? C[side] : 0x6c6878); if (!last) ui.rect(x + 12, ly + 6, 1, 5, 0x6c6878); draw(ui, l, x + 21, ly, { color: last ? PAPER : 0xa8a4b0 }); }); },
  year(ui, n) { const s = 'YEAR ' + n, w = measure(s, B2) + 16; ui.rect(12, 12, w, 23, INK, .86); ui.rect(12, 12, 3, 23, C.N); draw(ui, s, 21, 17, { font: B2, color: PAPER }); },
  big(ui, s, y, side = 'N', size = 3) { draw(ui, s, 240, y, { font: size === 3 ? B3 : B2, color: side === 'P' ? PAPER : C[side], outline: INK, align: 'center' }); },
  sub(ui, s) { const w = measure(s) + 16; ui.rect(240 - (w >> 1), 246, w, 15, INK, .82); draw(ui, s, 240, 250, { color: PAPER, align: 'center' }); },
  label(ui, s, x, y, side = 'N', font) { const f = font === 'big' ? B2 : FONT_BOLD, w = measure(s, f) + 10; ui.rect(x - (w >> 1), y, w, font === 'big' ? 21 : 13, INK, .82); draw(ui, s, x, y + 3, { font: f, color: C[side], align: 'center' }); },
  note(ui, lines, x, y, w, side = 'N') { panel(ui, x, y, w, lines.length * 12 + 14, C[side]); lines.forEach((l, i) => draw(ui, l, x + 9, y + 9 + i * 12, { color: i ? PAPER : C[side], font: i ? FONT_UI : FONT_BOLD })); },
  /** a name under a figure on a sheet */
  tag(ui, name, role, x, y, side) { draw(ui, name, x, y, { font: FONT_BOLD, color: PAPER, align: 'center' }); draw(ui, role, x, y + 12, { color: C[side], align: 'center' }); },
  bar(ui, y, h) { ui.rect(0, y, 480, h, INK, .9); },
  swatch(ui, cols, x, y, w = 18, h = 14) { cols.forEach((c, i) => ui.rect(x + i * w, y, w, h, c)); },
  /** a thumbnail's words: few and huge */
  shout(ui, s, x, y, n, color = PAPER) { draw(ui, s, x, y, { font: n === 5 ? B5 : n === 4 ? B4 : B3, color, outline: INK, align: 'center' }); },
  split(ui, x) { ui.rect(x - 2, 0, 4, 270, INK); },
  dim(ui, a = .5) { ui.rect(0, 0, 480, 270, INK, a); },
  table(ui, head, rows, x, y, cols) { const w = cols.reduce((a, b) => a + b, 0) + 16; panel(ui, x, y, w, rows.length * 17 + 30, C.N); let cx = x + 10; head.forEach((h, i) => { draw(ui, h, i ? cx + cols[i] - 8 : cx, y + 9, { font: FONT_BOLD, color: C.N, align: i ? 'right' : 'left' }); cx += cols[i]; });
    rows.forEach((r, k) => { let rx = x + 10; r.forEach((v, i) => { draw(ui, String(v), i ? rx + cols[i] - 8 : rx, y + 27 + k * 17, { font: i ? FONT_BOLD : FONT_UI, color: PAPER, align: i ? 'right' : 'left' }); rx += cols[i]; }); }); },
};
export function overlay(ui, list) { for (const [k, ...a] of list) KIND[k](ui, ...a); }
