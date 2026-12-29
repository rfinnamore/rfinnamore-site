// Concept stills. Nothing here moves yet: each frame is one pose of the set and the cast.
import { drawLines, widthOf } from './text.js'; import { kid, brother, mom, dog, friend, FOLDED, tube, mat, RED, WHITE, CREAM, ORANGE } from './people.js';
import { house, box, flag, WIDE, PLANT, BED, BF, LF, FLAG, SUITCASE, PAD } from './house.js'; import { clamp, mix } from './canvas.js';
const W = 270, H = 480, PI = Math.PI, INKY = 0x140c34;
const rect = (S, k = 1, ox = 0, oy = 0) => (x, y, w, h, c) => { for (let j = y * k; j < (y + h) * k; j++) for (let i = x * k; i < (x + w) * k; i++) if (i + ox >= 0 && i + ox < W && j + oy >= 0 && j + oy < H) S.c[(j + oy) * W + i + ox] = c; };
export const label = (S, s, x, y, c = 0xf4dcf0) => drawLines(rect(S), [s], x, y, { color: c, outline: INKY });
/** the film's captions: twice the size of the old subtitles, two lines at most, the word that matters in gold. y: first baseline */
export function caption(S, lines, y = 60) {
  lines.forEach((l, j) => { const words = l.split(' '), full = words.map((w) => w.replace(/\*/g, '')).join(' '); let x = Math.round(W / 4 - widthOf(full) / 2); const b = Math.round(y / 2) + j * 13;
    for (const pass of [0, 1]) { let q = x; for (const w of words) { const s = w.replace(/\*/g, ''), hot = w.startsWith('*'); const c = q + widthOf(s) / 2; drawLines(pass ? rect(S, 2) : (a, d, e, f) => rect(S, 1)(a * 2 - 1, d * 2 - 1, e * 2 + 2, f * 2 + 4, INKY), [s], c, b, { color: hot ? 0xffdc58 : 0xfffaf0, outline: null }); q += widthOf(s) + 5; } } });
}
/** a studio: flat dusk, a floor line, one light. k: px a unit */
function studio(S, k, top, bottom, line) {
  S.look({ p: [0, 3, -60], yaw: 0, pitch: 0, f: k * 60, cx: 135, cy: 240 }); S.light = { lamp: [-7, 14, -22], glow: 0.66, reach: 80, day: 0.66, dir: [-0.5, 0.6, -0.62], haze: 0, near: 1e6, far: 2e6, most: 0 };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = y / line, n = Math.floor(clamp(v, 0, 1) * 6 + Math.sin(x * 0.02 + 1) * 0.3) / 6; S.c[y * W + x] = y > line ? mix(bottom, 0x140c34, Math.floor((y - line) / 60) * 0.12) : mix(top, bottom, n * 0.6); S.z[y * W + x] = 1e8; }
}
/** the world place under a px of the picture */
const at = (S, x, y) => [(x - S.cx) / S.f * 60 + S.p[0], (S.cy - y) / S.f * 60 + S.p[1], 0];
const shade = (S, x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r * 4; i <= r * 4; i++) if ((i / 4) ** 2 + j * j <= r * r) { const q = (y + j) * W + x + i; if (S.c[q] !== undefined) S.c[q] = mix(S.c[q], 0x140c34, 0.4); } };
function sheet(S, title, color, bg, k, rows) {
  studio(S, k, bg[0], bg[1], 188); label2(S, title, 135, 34, color);
  for (const [x, y, name, fn] of rows) { shade(S, x, y, 5); fn(at(S, x, y)); }
  S.contour(0.4, 0.7); for (const [x, y, name] of rows) if (name) label(S, name, x, y + 20);
}
const label2 = (S, s, x, y, c) => drawLines(rect(S, 2), [s], x / 2, y / 2, { color: c, outline: INKY });
/** a game pad held in a hand */
export function pad(S, P, s = 1) { const M = mat([0x3c2470, 0x5c40a4, 0x8468d0, 0xb098f0, 0xdcccff]); tube(S, [P[0] - 0.36 * s, P[1], P[2]], [P[0] + 0.36 * s, P[1], P[2]], 0.22 * s, 0.22 * s, M); for (const e of [-1, 1]) tube(S, [P[0] + e * 0.4 * s, P[1], P[2]], [P[0] + e * 0.54 * s, P[1] - 0.3 * s, P[2]], 0.2 * s, 0.14 * s, M); S.ball([P[0] - 0.28 * s, P[1] + 0.04, P[2] - 0.2 * s], 0.09 * s, WHITE); S.ball([P[0] + 0.28 * s, P[1] + 0.04, P[2] - 0.2 * s], 0.09 * s, ORANGE); }
/** a bear made of sugar */
export const gummy = (S, P, s, c) => { const M = mat(c); S.ball(P, 0.2 * s, M); S.ball([P[0], P[1] + 0.28 * s, P[2]], 0.16 * s, M); for (const e of [-1, 1]) { S.ball([P[0] + e * 0.12 * s, P[1] + 0.42 * s, P[2]], 0.07 * s, M); S.ball([P[0] + e * 0.18 * s, P[1] + 0.06 * s, P[2] - 0.1], 0.08 * s, M); S.ball([P[0] + e * 0.13 * s, P[1] - 0.2 * s, P[2] - 0.05], 0.1 * s, M); } };
export const GUMS = [[0x841c3c, 0xe85048, 0xffa088], [0x14584c, 0x48b058, 0xc4f090], [0xb87c18, 0xffdc58, 0xfff4a0], [0xb44820, 0xffa840, 0xffe0a0], [0x5c40a4, 0xb098f0, 0xf0e4ff]];
export const ham = (S, P, s = 1) => { const M = mat([0x8c3050, 0xd05870, 0xf88c90, 0xffc0b4]); tube(S, P, [P[0] + 0.4 * s, P[1] + 0.12 * s, P[2]], 0.42 * s, 0.34 * s, M); tube(S, [P[0] + 0.7 * s, P[1] + 0.24 * s, P[2]], [P[0] + 1.0 * s, P[1] + 0.36 * s, P[2]], 0.1 * s, 0.13 * s, WHITE); };

/** a placard; art(u, v) is its picture */
export const sign = (S, x, y, z, c, art) => { tube(S, [x, y, z], [x, y + 1.9, z], 0.09, 0.09, ORANGE); box(S, x - 0.8, y + 1.2, z - 0.25, x + 0.8, y + 2.4, z - 0.12, WHITE, (a, b, d, f) => { const u = (a - x + 0.6) / 1.2, v = 1 - (b - y - 1.35) / 0.9; return f === 'f' && u > 0 && u < 1 && v > 0 && v < 1 && art(u, v) ? { c: art(u, v) === true ? c : art(u, v) } : 0; }); };
const NIGHT = [0x34206c, 0x5c3484], TEALS = [0x1c3468, 0x286484], WARM = [0x6c2c64, 0xa84c6c], GOLD = [0x3c2468, 0x7c3c78];
const CASTLE = { flag: {}, pillowsGone: true, pillows: 1, post: true, ballot: true, closet: 0.1 };
export const FRAMES = {
  kid: (S) => sheet(S, 'YOU', 0xffdc58, NIGHT, 24, [
    [48, 160, 'day one', (p) => kid(S, { at: p, yaw: 0.25, face: { mouth: 'flat', brow: -0.4 } })],
    [136, 160, 'in office', (p) => kid(S, { at: p, yaw: 0.12, cape: true, hat: true, face: { mouth: 'smirk', brow: -0.4 } })],
    [224, 160, 'back', (p) => kid(S, { at: p, yaw: PI + 0.35, cape: { wind: 0.25 }, hat: true })],
    [48, 302, 'declares', (p) => { flag(S, [p[0] + 1.25, p[1], 0.1], { h: 5.0, w: 1.6, dir: 1 }); kid(S, { at: p, yaw: 0.35, cape: { wind: -0.5 }, hat: true, arms: [[1.15, 2.3, 0.3], [-0.85, 1.35, 0.3]], face: { mouth: 'shout', brow: -0.6 } }); }],
    [142, 302, 'governs', (p) => { kid(S, { at: p, yaw: 0.1, cape: true, hat: true, arms: [[0.6, 1.45, 0.8], [-0.6, 1.45, 0.8]], face: { eyes: 'half', mouth: 'flat', bags: true } }); S.quad([p[0] - 0.75, p[1] + 1.0, -1.2], [p[0] + 0.75, p[1] + 1.0, -1.2], [p[0] + 0.7, p[1] + 1.95, -1.05], [p[0] - 0.7, p[1] + 1.95, -1.05], { ramp: [0], keep: true, clear: true, tex: (x, y) => ({ c: Math.floor((y - p[1]) * 9) % 2 && Math.abs(x - p[0]) < 0.5 ? 0xb8a8b8 : 0xfffaf0 }) }, [0, 0, -1]); }],
    [224, 302, 'outvoted', (p) => kid(S, { at: p, yaw: -0.3, cape: true, hat: true, face: { eyes: 'wide', mouth: 'o', brow: 0.9, lift: 1 } })],
    [82, 444, 'bans games', (p) => { kid(S, { at: p, yaw: 0, cape: true, hat: true, arms: [[1.45, 2.75, 0.4], [-1.0, 1.3, 0.1]], face: { eyes: 'angry', mouth: 'grit', brow: -1 } }); pad(S, [p[0] + 1.55, p[1] + 3.1, -0.6], 1.1); }],
    [192, 444, 'gets it', (p) => kid(S, { at: p, yaw: 0.15, cape: true, hat: true, tilt: 0.1, arms: [[0.8, 1.0, 0.05], [-0.8, 1.0, 0.05]], face: { eyes: 'half', mouth: 'frown', brow: 0.8, bags: true, up: -0.2 } })],
  ]),
  brother: (S) => sheet(S, 'LITTLE BROTHER', 0xa4ec80, GOLD, 29, [
    [48, 160, 'front', (p) => brother(S, { at: p, yaw: 0, face: { mouth: 'smile' } })], [136, 160, '3/4', (p) => brother(S, { at: p, yaw: 0.75, face: { mouth: 'flat' } })], [220, 160, 'back', (p) => brother(S, { at: p, yaw: PI - 0.7 })],
    [48, 300, 'sneaks in', (p) => brother(S, { at: p, yaw: 1.0, step: 1.1, arms: [[0.7, 1.7, 0.7], [-0.6, 1.75, 0.7]], face: { eyes: 'wide', mouth: 'flat', look: 0.6 } })],
    [136, 300, 'pays tax', (p) => { brother(S, { at: p, yaw: 0, arms: [[0.7, 0.85, 0.95], [-0.7, 0.85, 0.95]], face: { eyes: 'down', mouth: 'frown', brow: 0.8 } }); GUMS.forEach((c, i) => gummy(S, [p[0] - 0.8 + i * 0.4, p[1] + 0.95 + (i % 2) * 0.1, -1.35], 0.95, c)); }],
    [222, 300, 'votes', (p) => brother(S, { at: p, yaw: -0.15, arms: [[1.2, 3.1, 0.1], [-0.85, 1.0, 0.1]], face: { mouth: 'shout', brow: 0.4, lift: 1 } })],
    [82, 440, 'protests', (p) => { sign(S, p[0] + 1.35, p[1] + 1.5, -0.3, 0xe03c48, PAD); brother(S, { at: p, yaw: 0.1, arms: [[1.5, 2.0, 0.3], [-0.95, 2.1, 0.2]], face: { eyes: 'glad', mouth: 'laugh' } }); }],
    [196, 440, 'gets ideas', (p) => brother(S, { at: p, yaw: 0.2, arms: [[0.95, 1.1, 0.2], [-0.95, 1.1, 0.2]], face: { mouth: 'smirk', brow: -0.6 }, wag: 0.4 })],
  ]),
  mom: (S) => sheet(S, 'MOM', 0xffb4d0, TEALS, 28, [
    [46, 232, 'front', (p) => mom(S, { at: p, yaw: 0, arms: [[0.95, 2.3, 0.15], [-0.95, 2.3, 0.15]], face: { mouth: 'smile', brow: 0.1 } })], [135, 232, '3/4', (p) => mom(S, { at: p, yaw: 0.75, arms: [[0.95, 2.3, 0.15], [-0.95, 2.3, 0.15]], face: { brow: 0 } })], [222, 232, 'back', (p) => mom(S, { at: p, yaw: PI - 0.5, arms: [[0.95, 2.3, 0.15], [-0.95, 2.3, 0.15]] })],
    [46, 444, 'bans games', (p) => { mom(S, { at: p, yaw: 0.1, arms: [[1.55, 4.0, 0.4], [-1.0, 2.25, 0.35]], elbows: [[1.4, 2.95, 0.2], [-1.25, 2.95, -0.1]], face: { eyes: 'angry', mouth: 'flat', brow: -1 } }); pad(S, [p[0] + 1.75, p[1] + 4.4, -0.6], 1.1); }],
    [140, 444, 'has spoken', (p) => mom(S, { at: p, yaw: -0.1, ...FOLDED, face: { eyes: 'half', mouth: 'flat', brow: -0.5 } })],
    [224, 444, 'whispers', (p) => mom(S, { at: p, yaw: -0.4, tilt: -0.16, arms: [[1.0, 2.4, 0.2], [-0.75, 3.85, 0.95]], elbows: [[1.1, 3.0, 0], [-1.15, 3.0, 0.6]], face: { eyes: 'half', mouth: 'smirk', brow: 0.7, lift: 0.6 } })],
  ]),
  dog: (S) => sheet(S, 'THE DOG', 0xffc474, WARM, 26, [
    [36, 156, 'front', (p) => dog(S, { at: p, yaw: 0, tongue: true })], [112, 156, '3/4', (p) => dog(S, { at: p, yaw: 0.8 })], [202, 156, 'side', (p) => dog(S, { at: p, yaw: PI / 2 - 0.12 })],
    [70, 298, 'hired', (p) => dog(S, { at: p, yaw: 0.15, sit: true, helmet: true })],
    [196, 298, 'on duty', (p) => dog(S, { at: p, yaw: -0.5, sit: true, helmet: true, turn: 0.3, eyes: 'half' })],
    [62, 440, 'names a price', (p) => { dog(S, { at: p, yaw: 0.65, sit: true, helmet: true, tongue: true }); ham(S, [p[0] + 2.2, p[1] + 2.2, 0], 0.9); }],
    [214, 440, 'unpaid', (p) => dog(S, { at: p, yaw: -0.9, turn: -0.7, sit: true, ears: 0.55, eyes: 'half' })],
  ]),
  house: (S) => { house(S, { t: 0.3, closet: 0.15, cast: (Q) => kid(Q, { at: [-1.6, BF, 1.6], yaw: 0.2, face: { mouth: 'frown', brow: 0.7, look: 0 } }), downstairs: (Q) => { mom(Q, { at: [1.1, LF, 2.4], yaw: -0.15, arms: [[1.15, 4.1, 0.5], [-1.0, 2.25, 0.35]], elbows: [[1.35, 3.0, 0.2], [-1.25, 2.95, -0.1]], face: { eyes: 'angry', brow: -1 } }); pad(Q, [2.35, LF + 4.4, 1.7], 1.1); dog(Q, { at: [-4.0, LF + 0.3, 2.3], yaw: 0.5, sit: true, s: 0.9 }); }, screen: 'off' }); caption(S, ['your mom *bans', '*video *games']); },
  nation: (S) => { house(S, { t: 0.3, ...CASTLE, door: 0.75, dogOut: true, cast: (Q) => {
    kid(Q, { at: [1.9, BED.y, 2.7], yaw: -0.15, cape: true, hat: true, arms: [[1.0, 1.25, 0.2], [-0.95, 1.9, 0.35]], face: { mouth: 'smirk', brow: -0.5 } }); brother(Q, { at: [-6.2, BF + 1.0, 4.4], yaw: 0.2, arms: [[0.8, 2.0, 0.55], [-0.8, 2.0, 0.55]], face: { mouth: 'flat', eyes: 'wide' } }); },
    downstairs: (Q) => mom(Q, { at: [1.1, LF, 2.4], yaw: -0.1, ...FOLDED, face: { eyes: 'half', brow: -0.4, up: 0.5 } }) }); caption(S, ['now he *pays', '*taxes']); },
  protest: (S) => { house(S, { t: 0.7, ...CASTLE, door: 0.2, dogOut: true, guard: { ears: 0.4, eyes: 'half' }, cast: (Q) => {
    const B = BED.y; friend(Q, 0, { at: [2.15, B, 5.0], arms: [[0.95, 2.9, 0.2], [-0.95, 3.0, 0.2]], face: { mouth: 'shout', brow: -0.6 } }); friend(Q, 1, { at: [2.15, BF, 0.6], yaw: -0.35, arms: [[0.9, 1.5, 0.3], [-1.05, 2.5, 0.3]], face: { mouth: 'shout', brow: -0.6 } }); friend(Q, 2, { at: [3.3, B, 2.6], yaw: -0.2, arms: [[0.8, 1.4, 0.3], [-1.0, 2.0, 0.3]], face: { eyes: 'glad', mouth: 'laugh' } }); brother(Q, { at: [1.05, B, 2.2], arms: [[0.95, 2.2, 0.3], [-1.3, 2.0, 0.2]], face: { mouth: 'shout', brow: -0.5 } });
    sign(Q, -0.2, B + 1.2, 2.0, 0xe03c48, PAD);
    kid(Q, { at: [-5.9, BF, 0.9], yaw: 0.55, cape: true, hat: true, arms: [[0.7, 2.3, 0.6], [-0.7, 2.3, 0.6]], face: { eyes: 'wide', mouth: 'o', brow: 0.9, lift: 0.8 } }); },
    downstairs: (Q) => mom(Q, { at: [1.1, LF, 2.4], yaw: -0.1, ...FOLDED, face: { eyes: 'half', mouth: 'smirk', up: 0.6 } }) }); caption(S, ['now there are', '*protests']); },
  first: (S) => { const x = FLAG[0] - 1.2; house(S, { t: 0.3, cam: PLANT(x, BED.y), closet: 0.15, screen: 'play', flag: {}, cast: (Q) => kid(Q, { at: [x - 0.1, BED.y, 2.6], yaw: 0.2, cape: { wind: -0.35 }, hat: true, arms: [[1.2, 2.3, 0.2], [-0.95, 1.3, 0.3]], face: { mouth: 'shout', brow: -0.6 } }) }); },
  last: (S) => { const [x, y, z] = SUITCASE; house(S, { t: 0.3, cam: PLANT(x, y), closet: 1, flag: {}, screen: 'ban', flag2: {}, closetCast: (Q) => brother(Q, { at: [x - 0.1, y, z], yaw: 0.2, arms: [[1.5, 2.2, 0.2], [-0.95, 1.2, 0.3]], face: { mouth: 'shout', brow: -0.6 } }) }); },
};
/** the Shorts interface, for checks: nothing that matters under it */
export const safe = (S) => { const r = (x0, y0, x1, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) S.c[y * W + x] = mix(S.c[y * W + x], 0xff2040, 0.35); }; r(0, 0, W, 38); r(0, 382, W, H); r(232, 200, W, 382); };
