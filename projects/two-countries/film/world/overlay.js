// What stands on the picture: name cards with a family line, years, counters, captions. Exact colours, whole px.
import { draw, measure, scaleFont, FONT_UI, FONT_BOLD, FONT_TINY } from './engine/ui/font.js';
const U2 = scaleFont(FONT_UI, 2), B2 = scaleFont(FONT_BOLD, 2), B3 = scaleFont(FONT_BOLD, 3), B4 = scaleFont(FONT_BOLD, 4), B5 = scaleFont(FONT_BOLD, 5), INK = 0x14121c, PAPER = 0xf6ead0, C = { O: 0x58b8a8, C: 0xe88848, N: 0xf4d078 };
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
const ICON = [0x18, 0x18, 0x3c, 0x5a, 0x18, 0x24]; // a tiny person, 8 bits a row
const tiny = (ui, x, y, c, a = 1) => ICON.forEach((b, j) => { for (let i = 0; i < 8; i++) if (b & (128 >> i)) ui.rect(x + i, y + j, 1, 1, c, a); });
/** what moves by itself: t = seconds since it came up */
const LIVE = {
  /** two crowds of n fill up; hungry: how many of each go out, from when */
  crowd(ui, t, n, hungry = 0, when = 0, full = 0) { [['OSTREL', 'O', 24], ['CALDER', 'C', 252]].forEach(([s, c, x]) => { panel(ui, x, 40, 204, 150, C[c]); const k = full ? n : Math.min(n, Math.floor(t / 1.6 * n)); draw(ui, s, x + 10, 49, { font: B2, color: C[c] }); draw(ui, String(k), x + 194, 49, { font: B2, color: PAPER, align: 'right' });
    for (let i = 0; i < k; i++) { const out = hungry && t > when && (i * 37 + 11) % n < hungry * Math.min(1, (t - when) / 1); tiny(ui, x + 10 + (i % 15) * 12.4 | 0, 76 + Math.floor(i / 15) * 11, out ? 0xe05038 : C[c]); } }); },
  /** a hundred years, four of them bad */
  grid(ui, t) { panel(ui, 106, 34, 268, 154, C.N); for (let i = 0; i < 100; i++) { const bad = [17, 42, 68, 91].includes(i), on = i < t * 60, x = 140 + (i % 20) * 10, y = 48 + Math.floor(i / 20) * 19; if (on) ui.rect(x, y, 8, 15, bad && t > 2.4 ? 0xe05038 : 0x74b050); }
    draw(ui, t > 2.4 ? '4 BAD YEARS IN 100' : '100 YEARS', 240, 158, { font: B2, color: PAPER, align: 'center' }); },
  /** what the code holds about one person; rows [when, name, value] */
  file(ui, t, x, y, w, rows) { const on = rows.filter((r) => t >= r[0]), high = ([, , v]) => (typeof v === 'number' ? 29 : 17 + 16 * Math.ceil(measure(v, U2) / (w - 24))); panel(ui, x, y, w, 12 + on.reduce((s, r) => s + high(r), 0), C.N); let Y = y + 10;
    for (const r of on) { const [t0, k, v] = r; draw(ui, k, x + 11, Y, { color: C.N, font: FONT_BOLD }); if (typeof v === 'number') { ui.rect(x + 11, Y + 13, w - 80, 9, 0x3c3848); ui.rect(x + 11, Y + 13, Math.round((w - 80) * v * Math.min(1, (t - t0) * 2)), 9, C.C); draw(ui, v.toFixed(2), x + w - 11, Y + 10, { font: U2, color: PAPER, align: 'right' }); } else draw(ui, v, x + 11, Y + 12, { font: U2, color: PAPER, maxWidth: w - 20, maxChars: Math.floor((t - t0) * 40), lineHeight: 16 }); Y += high(r); } },
  /** a word struck out */
  strike(ui, t, s, x, y, cut) { const w = measure(s, B3); draw(ui, s, x, y, { font: B3, color: t > cut ? 0xb0a8a0 : PAPER, outline: INK, align: 'center' }); if (t > cut) ui.rect(x - (w >> 1) - 5, y + 9, Math.round((w + 10) * Math.min(1, (t - cut) * 5)), 4, 0xe84830); },
  /** two hundred years on a line, marks [when, year, words] */
  line(ui, t, y, marks, x0 = 52, x1 = 424) { ui.rect(x0 - 34, y - 62, x1 - x0 + 68, 100, INK, .86); ui.rect(x0, y, Math.round((x1 - x0) * Math.min(1, t * 1.4)), 3, PAPER); marks.forEach(([t0, yr, s, c, up]) => { if (t < t0) return; const x = Math.round(x0 + (x1 - x0) * yr / 200); ui.rect(x - 1, y - 6, 3, 15, C[c] ?? c); draw(ui, String(yr), x, up ? y - 54 : y + 12, { font: up ? B2 : FONT_BOLD, color: C[c] ?? c, align: 'center' }); draw(ui, s, x, up ? y - 35 : y + 24, { font: up ? B2 : FONT_UI, color: PAPER, align: 'center' }); if (up) ui.rect(x, y - 17, 1, 12, C[c] ?? c); }); },
  /** a fingerprint typed out */
  print(ui, t, title, hex, y) { panel(ui, 26, y, 428, 70, C.N); draw(ui, title, 38, y + 9, { font: B2, color: PAPER }); for (const i of [0, 1]) draw(ui, hex.slice(i * 32, i * 32 + 32), 38, y + 31 + i * 17, { font: U2, color: C.N, maxChars: Math.max(0, Math.floor(t * 60) - i * 32) }); },
  /** a menu of what someone could choose; at: [[when, row]…] the light moves */
  menu(ui, t, title, rows, x, y, w, at) { let on = -1; for (const [t0, r] of at) if (t >= t0) on = r; panel(ui, x, y, w, 28 + rows.length * 20, C.C); draw(ui, title, x + 10, y + 9, { font: FONT_BOLD, color: C.C }); rows.forEach((s, i) => { const Y = y + 26 + i * 20; if (i === on) ui.rect(x + 5, Y - 2, w - 10, 19, C.C); draw(ui, s, x + 14, Y, { color: i === on ? INK : PAPER, font: U2 }); }); },
  years(ui, t, a, b, d) { KIND.year(ui, Math.round(a + (b - a) * Math.min(1, t / d))); },
  fade(ui, t, a, b, d) { const k = a + (b - a) * Math.min(1, t / d); if (k > 0) ui.rect(0, 0, 480, 270, 0x08070c, Math.round(k * 8) / 8); },
};
/** rows are [kind, …] for the whole shot, or [from, to, kind, …] in its seconds: those pop up 5 px as they come */
export function overlay(ui, list, t = 0) { for (const row of list) {
  if (typeof row[0] !== 'number') { KIND[row[0]](ui, ...row.slice(1)); continue; }
  const [a, b, k, ...arg] = row; if (t < a || t >= b) continue;
  if (LIVE[k]) { LIVE[k](ui, t - a, ...arg); continue; }
  const dy = Math.max(0, 5 - Math.floor((t - a) * 24) * 2); KIND[k](dy ? { rect: (x, y, ...q) => ui.rect(x, y + dy, ...q), bitmap: (p, w, h, x, y, ...q) => ui.bitmap(p, w, h, x, y + dy, ...q) } : ui, ...arg); } }
const SIDE = { ASTA: 'O', AUD: 'O', HALE: 'O', SIV: 'O', CORA: 'C', DELIA: 'C', MARCUS: 'C', GILES: 'C', EFFIE: 'C' };
/** the words being said, one line at a time, twice the size of the small print */
export function subtitle(ui, subs, T, end) { const s = subs.find(([a, b]) => T >= a && T < b); if (!s) return; const [, , text, who] = s, name = who.replace('*', ''), side = SIDE[name], w = measure(text, U2);
  ui.rect(240 - (w >> 1) - 7, 243, w + 14, 21, INK, .84); if (side) { const tag = name + (who.endsWith('*') ? ' (THINKING)' : ''), tw = measure(tag, FONT_BOLD) + 10, x = end === 'right' ? 247 + (w >> 1) - tw : 240 - (w >> 1) - 7; ui.rect(x, 230, tw, 13, C[side]); draw(ui, tag, x + 5, 233, { font: FONT_BOLD, color: INK }); }
  draw(ui, text, 240, 246, { font: U2, color: side ? C[side] : PAPER, align: 'center' }); }
