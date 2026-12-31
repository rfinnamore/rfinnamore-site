// What stands on the picture: name cards with a family line, years, counters, captions. Exact colours, whole px.
import { portrait, crack } from './portrait.js'; let FACE_RUNS;
import { draw, measure, scaleFont, FONT_UI, FONT_BOLD, FONT_TINY } from './engine/ui/font.js';
const U2 = scaleFont(FONT_UI, 2), B2 = scaleFont(FONT_BOLD, 2), B3 = scaleFont(FONT_BOLD, 3), B4 = scaleFont(FONT_BOLD, 4), B5 = scaleFont(FONT_BOLD, 5), INK = 0x14121c, PAPER = 0xf6ead0, C = { O: 0x58b8a8, C: 0xe88848, N: 0xf4d078 };
let FW = 480, FH = 270, CX = 240;
/** the picture's size, for the Short */
export const frameSize = (w, h) => { FW = w; FH = h; CX = w >> 1; };
const panel = (ui, x, y, w, h, c) => { ui.rect(x, y, w, h, INK, .86); ui.rect(x, y, w, 2, c); ui.rect(x, y + h - 1, w, 1, c, .5); };
const KIND = {
  /** name, what they are, side, family line oldest first, where */
  card(ui, name, role, side, line = [], pos = 'left') { const w = Math.max(measure(name, B2), measure(role), ...line.map((l) => measure(l) + 14)) + 18, h = 40 + (line.length ? line.length * 10 + 5 : 0), x = pos === 'left' ? 12 : 480 - 12 - w, y = 270 - 40 - h;
    panel(ui, x, y, w, h, C[side]); draw(ui, name.toUpperCase(), x + 9, y + 7, { font: B2, color: PAPER }); draw(ui, role, x + 9, y + 26, { color: C[side] });
    line.forEach((l, i) => { const ly = y + 40 + i * 10, last = i === line.length - 1; ui.rect(x + 10, ly + 1, 5, 5, last ? C[side] : 0x6c6878); if (!last) ui.rect(x + 12, ly + 6, 1, 5, 0x6c6878); draw(ui, l, x + 21, ly, { color: last ? PAPER : 0xa8a4b0 }); }); },
  year(ui, n) { const s = 'YEAR ' + n, w = measure(s, B2) + 16; ui.rect(12, 12, w, 23, INK, .86); ui.rect(12, 12, 3, 23, C.N); draw(ui, s, 21, 17, { font: B2, color: PAPER }); },
  big(ui, s, y, side = 'N', size = 3) { draw(ui, s, CX, y, { font: size === 3 ? B3 : B2, color: side === 'P' ? PAPER : C[side], outline: INK, align: 'center' }); },
  sub(ui, s) { const w = measure(s) + 16; ui.rect(240 - (w >> 1), 246, w, 15, INK, .82); draw(ui, s, 240, 250, { color: PAPER, align: 'center' }); },
  label(ui, s, x, y, side = 'N', font) { const f = font === 'big' ? B2 : FONT_BOLD, w = measure(s, f) + 10; ui.rect(x - (w >> 1), y, w, font === 'big' ? 21 : 13, INK, .82); draw(ui, s, x, y + 3, { font: f, color: C[side], align: 'center' }); },
  note(ui, lines, x, y, w, side = 'N') { panel(ui, x, y, w, lines.length * 12 + 14, C[side]); lines.forEach((l, i) => draw(ui, l, x + 9, y + 9 + i * 12, { color: i ? PAPER : C[side], font: i ? FONT_UI : FONT_BOLD })); },
  /** a name under a figure on a sheet */
  tag(ui, name, role, x, y, side) { draw(ui, name, x, y, { font: FONT_BOLD, color: PAPER, align: 'center' }); draw(ui, role, x, y + 12, { color: C[side], align: 'center' }); },
  bar(ui, y, h) { ui.rect(0, y, 480, h, INK, .9); },
  swatch(ui, cols, x, y, w = 18, h = 14) { cols.forEach((c, i) => ui.rect(x + i * w, y, w, h, c)); },
  /** the thumbnail's split face, and a wash of colour over part of the picture */
  face(ui, o) { (FACE_RUNS ??= portrait(o)).forEach(([x, y, n, c]) => ui.rect(x, y, n, 1, c)); },
  crack(ui, cx) { crack(FH, (x, y, c) => ui.rect(cx + x, y, 1, 1, c)); },
  wash(ui, x, y, w, h, c, a) { ui.rect(x, y, w, h, c, a); },
  /** a computer's question box, and the arrow about to answer it: px of n */
  ask(ui, title, words, x, y, w, h) { ui.rect(x + 5, y + 5, w, h, INK, .55); ui.rect(x - 3, y - 3, w + 6, h + 6, INK); ui.rect(x, y, w, h, 0xe8e0d0); ui.rect(x, y, w, 2, 0xffffff); ui.rect(x, y, 2, h, 0xffffff); ui.rect(x, y + h - 2, w, 2, 0x9c9488); ui.rect(x + w - 2, y, 2, h, 0x9c9488);
    ui.rect(x + 4, y + 4, w - 8, 24, 0xc82820); draw(ui, title, x + 11, y + 8, { font: B2, color: PAPER }); draw(ui, 'X', x + w - 15, y + 8, { font: B2, color: PAPER, align: 'center' }); draw(ui, words, x + (w >> 1), y + 40, { font: B5, color: 0xd82818, outline: INK, align: 'center' });
    [['YES', 0xffd860], ['NO', 0xc8c0b0]].forEach(([s, c], i) => { const bw = (w - 48) >> 1, bx = x + 16 + i * (bw + 16), by = y + h - 50; ui.rect(bx - 2, by - 2, bw + 4, 40, INK); ui.rect(bx, by, bw, 36, c); ui.rect(bx, by, bw, 3, 0xffffff, .6); ui.rect(bx, by + 33, bw, 3, INK, .3); draw(ui, s, bx + (bw >> 1), by + 7, { font: B3, color: INK, align: 'center' }); }); },
  arrow(ui, x, y, n) { ['#', '##', '#.#', '#..#', '#...#', '#....#', '#.....#', '#......#', '#.......#', '#........#', '#.....#####', '#..#..#', '#.# #..#', '##  #..#', '#    #..#', '     #..#', '      ##'].forEach((r, j) => [...r].forEach((c, i) => c !== ' ' && ui.rect(x + i * n, y + j * n, n, n, c === '#' ? INK : 0xffffff))); },
  arrowDown(ui, x, y) { for (const [c, g] of [[INK, 2], [0xffd860, 0]]) { ui.rect(x - 7 - g, y - g, 14 + 2 * g, 18 + 2 * g, c); for (let i = 0; i < 16; i++) ui.rect(x - 16 + i - g, y + 18 + i, 32 - 2 * i + 2 * g, 1 + g, c); } },
  /** n spears standing in a row, x the middle, y the tip */
  spears(ui, n, x, y, gap, h) { for (let i = 0; i < n; i++) { const X = Math.round(x + (i - (n - 1) / 2) * gap); ui.rect(X - 3, y + 14, 7, h - 12, INK); ui.rect(X - 1, y + 14, 3, h - 14, 0xc89050); for (let j = 0; j < 18; j++) { const w = j < 12 ? 1 + (j >> 1) : 6 - (j - 12); ui.rect(X - w - 2, y + j, 2 * w + 5, 1, INK); ui.rect(X - w, y + j, 2 * w + 1, 1, j < 6 ? 0xffffff : 0xc4ccd8); } } },
  /** a thumbnail's words: few and huge */
  shout(ui, s, x, y, n, color = PAPER) { draw(ui, s, x, y, { font: n === 5 ? B5 : n === 4 ? B4 : n === 2 ? B2 : B3, color, outline: INK, align: 'center' }); },
  split(ui, x) { ui.rect(x - 2, 0, 4, 270, INK); },
  dim(ui, a = .5) { ui.rect(0, 0, FW, FH, INK, a); },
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
  /** upright: the two counts side by side, each [when, how many] */
  score(ui, t, o, c) { [['OSTREL', 'O', 8, ...o], ['CALDER', 'C', 139, ...c]].forEach(([s, side, x, t0, n]) => { panel(ui, x, 100 + 34, 123, 150, C[side]); draw(ui, s, x + 61, 144, { font: B2, color: C[side], align: 'center' }); const k = t < t0 ? 0 : Math.min(n, Math.ceil((t - t0) * Math.max(6, n / 1.2))); draw(ui, t < t0 ? '?' : String(k), x + 61, 166, { font: B5, color: PAPER, outline: INK, align: 'center' }); for (let i = 0; i < k; i++) tiny(ui, x + 12 + (i % 9) * 11.5 | 0, 218 + Math.floor(i / 9) * 12, 0xf06848); }); },
  /** an arrow bobbing down at where the app puts the link to the film */
  tap(ui, t, x, y) { const d = Math.floor(t * 4) % 2 * 4; KIND.arrowDown(ui, x, y + d); },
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
  menu(ui, t, title, rows, x, y, w, at, side = 'C') { let on = -1; for (const [t0, r] of at) if (t >= t0) on = r; panel(ui, x, y, w, 28 + rows.length * 20, C[side]); draw(ui, title, x + 10, y + 9, { font: FONT_BOLD, color: C[side] }); rows.forEach((s, i) => { const Y = y + 26 + i * 20; if (i === on) ui.rect(x + 5, Y - 2, w - 10, 19, C[side]); draw(ui, s, x + 14, Y, { color: i === on ? INK : PAPER, font: U2 }); }); },
  /** who this is: name, what they are, and the family line drawing itself in, oldest first; a * marks someone who starved */
  who(ui, t, name, role, side, line = [], pos = 'right', y = 26, lineAt = 1) { const w = Math.max(measure(name, B2), measure(role, U2), ...line.map((l) => measure(l.replace('*', ''), U2) + 18)) + 22, on = line.filter((_, i) => t >= lineAt + i * .35), x = pos === 'right' ? 464 - w : 16; panel(ui, x, y, w, 50 + (on.length ? on.length * 17 + 4 : 0), C[side]);
    draw(ui, name, x + 11, y + 9, { font: B2, color: PAPER }); draw(ui, role, x + 11, y + 28, { font: U2, color: C[side] }); on.forEach((l, i) => { const Y = y + 50 + i * 17, last = i === line.length - 1, dead = l.endsWith('*'); ui.rect(x + 12, Y + 4, 7, 7, dead ? 0xe05038 : last ? C[side] : 0x8c8898); if (i < on.length - 1) ui.rect(x + 15, Y + 11, 1, 10, 0x8c8898); draw(ui, l.replace('*', ''), x + 27, Y, { font: U2, color: last ? PAPER : dead ? 0xf0a090 : 0xb8b4c0 }); }); },
  /** how many starved on each side, counted up: [when, how many] each */
  toll(ui, t, title, [ta, a, da = 1.6], [tb, b, db = 1.6], sub) { draw(ui, title, 240, 18, { font: B2, color: C.N, outline: INK, align: 'center' }); [['OSTREL', 'O', 24, ta, a, da], ['CALDER', 'C', 252, tb, b, db]].forEach(([s, c, x, t0, n, d], j) => { panel(ui, x, 44, 204, 168, C[c]); draw(ui, s, x + 11, 54, { font: B2, color: C[c] }); if (t < t0) return; const k = Math.min(n, Math.ceil((t - t0) * Math.max(6, n / d))), per = n > 40 ? 14 : 9, st = n > 40 ? 13 : 20; draw(ui, String(k), x + 193, 50, { font: B3, color: PAPER, align: 'right' });
    for (let i = 0; i < k; i++) { const X = x + 13 + (i % per) * st, Y = 84 + Math.floor(i / per) * (n > 40 ? 14 : 20); if (n > 40) tiny(ui, X, Y, 0xf06848); else ICON.forEach((bt, r) => { for (let q = 0; q < 8; q++) if (bt & (128 >> q)) ui.rect(X + q * 2, Y + r * 2, 2, 2, 0xf06848); }); } if (sub?.[j] && k >= n && t > sub[j][0]) draw(ui, sub[j][1], x + 102, 190, { font: B2, color: C.N, align: 'center' }); }); },
  /** one person drawn for every person alive */
  pops(ui, t, a, b, title) { draw(ui, title, 240, 14, { font: B2, color: C.N, outline: INK, align: 'center' }); [['OSTREL', 'O', 16, a], ['CALDER', 'C', 246, b]].forEach(([s, c, x, n], j) => { panel(ui, x, 38, 218, 184, C[c]); const k = Math.min(n, Math.floor(Math.max(0, t - j * .3) / 2.4 * a)); draw(ui, s, x + 11, 47, { font: B2, color: C[c] }); draw(ui, String(k), x + 207, 43, { font: B3, color: PAPER, align: 'right' }); for (let i = 0; i < k; i++) tiny(ui, x + 9 + (i % 22) * 9, 73 + Math.floor(i / 22) * 7, C[c]); }); },
  /** some of the crowd: k of every n turn red at a time */
  part(ui, t, title, side, n, k, at) { panel(ui, 70, 36, 340, 176, C[side]); draw(ui, title, 240, 46, { font: B2, color: C[side], align: 'center' }); for (let i = 0; i < 120; i++) { const out = i % n < k && t > at + (i * 37 % 120) / 160, X = 88 + (i % 20) * 15, Y = 74 + Math.floor(i / 20) * 22; ICON.forEach((bt, r) => { for (let q = 0; q < 8; q++) if (bt & (128 >> q)) ui.rect(X + Math.round(q * 1.5), Y + r * 2, 2, 2, out ? 0xf06848 : C[side]); }); } },
  /** ninety-nine years in a strip for each side; the years when somebody starved are red */
  strips(ui, t, rows) { rows.forEach(([t0, s, c, yrs, n, words, tw], j) => { const y = 30 + j * 98; panel(ui, 16, y, 448, 90, C[c]); draw(ui, s, 28, y + 10, { font: B2, color: C[c] }); if (t < t0) return; const k = Math.min(99, Math.floor((t - t0) * 60)), seen = yrs.filter((v) => v <= k).length; draw(ui, String(Math.round(n * seen / yrs.length)) + ' STARVED', 452, y + 10, { font: B2, color: PAPER, align: 'right' }); for (let i = 1; i <= k; i++) ui.rect(30 + (i - 1) * 4.2 | 0, y + 34, 3, 26, yrs.includes(i) ? 0xf06848 : 0x4c4858); if (t > tw[0]) draw(ui, words, 28, y + 67, { font: B2, color: C.N }); }); },
  /** the two lists of inventions along the same ninety-nine years */
  ideas(ui, t, rows, gap) { rows.forEach(([t0, s, c, yrs, star], j) => { const y = 34 + j * 80; panel(ui, 16, y, 448, 66, C[c]); draw(ui, s, 28, y + 10, { font: B2, color: C[c] }); if (t < t0) return; const k = (t - t0) * 60, on = yrs.filter((v) => v <= k); draw(ui, String(on.length), 452, y + 6, { font: B3, color: PAPER, align: 'right' }); ui.rect(34, y + 47, Math.min(396, k * 4) | 0, 3, 0x8c8898); on.forEach((v) => { const X = 34 + v * 4, big = v === star && t > gap[0]; ui.rect(X - (big ? 5 : 3), y + (big ? 38 : 42), big ? 11 : 7, big ? 21 : 13, big ? C.N : C[c]); }); });
    if (t > gap[0]) { const [, a, b, words] = gap; ui.rect(34 + a * 4, 103, (b - a) * 4, 3, C.N); draw(ui, words, 460, 186, { font: B2, color: C.N, outline: INK, align: 'right' }); } },
  /** one bar shared by two sides; keys [when, Ostrel's part of 100] */
  split(ui, t, title, keys, y = 24, names = 1) { let p = keys[0][1], q = p, t0 = 0; for (const [a, v] of keys) if (t >= a) { q = p; p = v; t0 = a; } const k = Math.min(1, (t - t0) * 2.5), v = q + (p - q) * k, x = Math.round(400 * v / 100); ui.rect(28, y - 12, 424, 64, INK, .86); draw(ui, title, 240, y - 5, { font: FONT_BOLD, color: PAPER, align: 'center' }); ui.rect(40, y + 9, x, 26, C.O); ui.rect(40 + x, y + 9, 400 - x, 26, C.C); ui.rect(40 + x - 1, y + 5, 3, 34, PAPER); draw(ui, (names ? 'OSTREL ' : '') + Math.round(v), 48, y + 15, { font: B2, color: INK }); draw(ui, Math.round(100 - v) + (names ? ' CALDER' : ''), 432, y + 15, { font: B2, color: INK, align: 'right' }); },
  /** a part of a whole as a bar that moves: keys [when, percent, words] */
  meter(ui, t, title, keys, side = 'C', y = 24) { let p = 0, q = 0, t0 = 0, w = ''; for (const [a, v, s] of keys) if (t >= a) { q = p; p = v; t0 = a; w = s ?? w; } const v = q + (p - q) * Math.min(1, (t - t0) * 1.6); panel(ui, 60, y, 360, 68, C[side]); draw(ui, title, 72, y + 10, { font: B2, color: PAPER }); ui.rect(72, y + 31, 336, 14, 0x3c3848); ui.rect(72, y + 31, Math.round(336 * v / 100), 14, C[side]); draw(ui, w, 72, y + 51, { font: FONT_BOLD, color: C[side] }); },
  /** the two versions side by side, a row at a time: [when, words, apart, together] */
  versus(ui, t, rows) { panel(ui, 14, 22, 452, 40 + rows.length * 25, C.N); draw(ui, 'APART', 322, 32, { font: B2, color: C.N, align: 'right' }); draw(ui, 'TOGETHER', 456, 32, { font: B2, color: C.N, align: 'right' }); rows.forEach(([t0, s, a, b], i) => { if (t < t0) return; const y = 56 + i * 25, hot = t < t0 + 1.2; if (hot) ui.rect(18, y - 4, 444, 23, 0x3c3848); draw(ui, s, 26, y, { font: U2, color: PAPER }); draw(ui, String(a), 322, y, { font: B2, color: PAPER, align: 'right' }); draw(ui, String(b), 456, y, { font: B2, color: PAPER, align: 'right' }); }); },
  /** what somebody passes on, over their head */
  says(ui, t, lines, x, y, side) { const w = Math.max(...lines.map((l) => measure(l, B2))) + 18, dy = Math.max(0, 5 - Math.floor(t * 24) * 2), X = Math.max(8, Math.min(472 - w, x - (w >> 1))); panel(ui, X, y + dy, w, lines.length * 19 + 14, C[side]); lines.forEach((l, i) => draw(ui, l, X + 9, y + dy + 9 + i * 19, { font: B2, color: PAPER })); ui.rect(x - 2, y + dy + lines.length * 19 + 14, 5, 5, INK, .86); },
  /** two mothers, two daughters, two grandchildren still to come */
  tree(ui, t, cols) { for (const [side, x, names] of cols) names.forEach(([t0, s, role], i) => { if (t < t0) return; const y = 24 + i * 62; if (i) ui.rect(x - 1, y - 16, 3, 16, C[side]); panel(ui, x - 96, y, 192, 46, C[side]); draw(ui, s, x, y + 8, { font: B2, color: PAPER, align: 'center' }); draw(ui, role, x, y + 26, { font: U2, color: C[side], align: 'center' }); }); },
  years(ui, t, a, b, d) { KIND.year(ui, Math.round(a + (b - a) * Math.min(1, t / d))); },
  fade(ui, t, a, b, d) { const k = a + (b - a) * Math.min(1, t / d); if (k > 0) ui.rect(0, 0, FW, FH, 0x08070c, Math.round(k * 8) / 8); },
};
/** rows are [kind, …] for the whole shot, or [from, to, kind, …] in its seconds: those pop up 5 px as they come */
export function overlay(ui, list, t = 0) { for (const row of list) {
  if (typeof row[0] !== 'number') { KIND[row[0]](ui, ...row.slice(1)); continue; }
  const [a, b, k, ...arg] = row; if (t < a || t >= b) continue;
  if (LIVE[k]) { LIVE[k](ui, t - a, ...arg); continue; }
  const dy = Math.max(0, 5 - Math.floor((t - a) * 24) * 2); KIND[k](dy ? { rect: (x, y, ...q) => ui.rect(x, y + dy, ...q), bitmap: (p, w, h, x, y, ...q) => ui.bitmap(p, w, h, x, y + dy, ...q) } : ui, ...arg); } }
const SIDE = { ASTA: 'O', AUD: 'O', HALE: 'O', SIV: 'O', CORA: 'C', DELIA: 'C', MARCUS: 'C', GILES: 'C', EFFIE: 'C' };
/** the words being said, one line at a time, twice the size of the small print */
export function subtitle(ui, subs, T, end) { const s = subs.find(([a, b]) => T >= a && T < b); if (!s) return; const [, , text, who] = s, name = who.replace('*', ''), side = SIDE[name], w = measure(text, U2); if (FH > FW) return tall(ui, text, who, side);
  ui.rect(240 - (w >> 1) - 7, 243, w + 14, 21, INK, .84); if (side) { const tag = name + (who.endsWith('*') ? ' (THINKING)' : ''), tw = measure(tag, FONT_BOLD) + 10, x = end === 'right' ? 247 + (w >> 1) - tw : 240 - (w >> 1) - 7; ui.rect(x, 230, tw, 13, C[side]); draw(ui, tag, x + 5, 233, { font: FONT_BOLD, color: INK }); }
  draw(ui, text, 240, 246, { font: U2, color: side ? C[side] : PAPER, align: 'center' }); }

/** the Short's words: one or two even lines, above the app's own buttons */
function tall(ui, text, who, side) { const ws = text.split(' '); let rows = [text];
  if (measure(text, U2) > 236) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const p = [ws.slice(0, i).join(' '), ws.slice(i).join(' ')], m = Math.max(...p.map((x) => measure(x, U2))); if (m < best) { best = m; rows = p; } } }
  const w = Math.max(...rows.map((r) => measure(r, U2))), x = CX - (w >> 1) - 8, y = 344; ui.rect(x, y, w + 16, rows.length * 19 + 7, INK, .88);
  if (side) { const tag = who.replace('*', '') + (who.endsWith('*') ? ' (THINKING)' : ''), tw = measure(tag, FONT_BOLD) + 12; ui.rect(x, y - 14, tw, 14, C[side]); draw(ui, tag, x + 6, y - 10, { font: FONT_BOLD, color: INK }); }
  rows.forEach((r, i) => draw(ui, r, CX, y + 4 + i * 19, { font: U2, color: side ? C[side] : PAPER, align: 'center' })); }
