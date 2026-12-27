// score.mjs out.wav: the sound, written like the picture: a function of the same times (script.js). Chip voices only: pulse, triangle, noise, held at 22 kHz steps, in one big soft room.
import { writeFileSync, readFileSync } from 'node:fs'; import { VOICES, T, LINES, NOTE, BLINK, END } from './script.js';
const SR = 44100, N = Math.ceil(END * SR), { PI, sin, exp, min, max, floor, pow } = Math, hz = (m) => 440 * pow(2, (m - 69) / 12);
const bus = () => [new Float32Array(N), new Float32Array(N)], dry = bus(), wetB = bus(), bed = bus(), talk = bus(); let sd = 1; const rnd = () => { sd = (Math.imul(sd, 1664525) + 1013904223) | 0; return (sd >>> 0) / 4294967296; };
const tri = (p) => { const x = p - floor(p); return floor((4 * Math.abs(x - 0.5) - 1) * 8 + 0.5) / 8; }, pulse = (d) => (p) => (p - floor(p) < d ? 1 : -1) - (2 * d - 1), sine = (p) => sin(2 * PI * p);
const S = (x) => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); };
/** one voice: f(t) hz, env(t) 0..1 for len seconds from at */
function voice(at, len, f, env, wave, g, { pan = 0, wet = 0.3, to = dry, lp = 0 } = {}) {
  const i0 = floor(at * SR), n = floor(len * SR), l = g * Math.cos((pan + 1) * PI / 4) * 1.41, r = g * sin((pan + 1) * PI / 4) * 1.41; let ph = 0, y = 0; const k = lp ? 1 - exp(-2 * PI * lp / SR) : 1;
  for (let i = 0; i < n; i++) { const j = i0 + i; if (j < 0 || j >= N) continue; const t = i / SR; ph += f(t) / SR; y += k * (wave(ph) * env(t) - y); to[0][j] += y * l * (1 - wet * 0.4); to[1][j] += y * r * (1 - wet * 0.4); wetB[0][j] += y * l * wet; wetB[1][j] += y * r * wet; } }
const adsr = (a, len, rel) => (t) => min(1, t / a) * (t > len - rel ? max(0, (len - t) / rel) : 1), pluck = (d, a = 0.003) => (t) => min(1, t / a) * exp(-t / d);
/** noise through a band: fc(t), held at `hold` samples as an old chip does */
function noise(at, len, fc, q, env, g, { pan = 0, wet = 0.3, hold = 2, to = dry } = {}) {
  const i0 = floor(at * SR), n = floor(len * SR), l = g * Math.cos((pan + 1) * PI / 4) * 1.41, r = g * sin((pan + 1) * PI / 4) * 1.41; let lo = 0, bd = 0, x = 0;
  for (let i = 0; i < n; i++) { const j = i0 + i; if (i % hold === 0) x = rnd() * 2 - 1; const t = i / SR, f = 2 * sin(PI * min(0.24, fc(t) / SR)); lo += f * bd; bd += f * (x - lo - bd / q); if (j < 0 || j >= N) continue; const v = bd * env(t) / Math.sqrt(q); to[0][j] += v * l; to[1][j] += v * r; wetB[0][j] += v * l * wet; wetB[1][j] += v * r * wet; } }
const curve = (P) => (t) => { let i = 0; while (i + 1 < P.length && P[i + 1][0] <= t) i++; const [a, x] = P[i], [b, y] = P[min(i + 1, P.length - 1)]; return b > a ? x + (y - x) * S((t - a) / (b - a)) : x; };
/** how much light there is is how much heaven one hears */
const heaven = curve([[0, 0.12], [T.snap.a, 0.12], [T.snap.a + 0.3, 1], [BLINK, 1], [BLINK + 0.2, 0.1], [BLINK + 0.46, 0.1], [BLINK + 1.3, 1], [T.leave.a + 0.5, 1], [T.leave.typed, 0.35], [T.back.a + 0.2, 0.35], [T.back.typed, 0.9], [T.dim.a, 0.9], [T.dim.b, 0.4], [NOTE.off, 0.38], [NOTE.off + 0.12, 0.0], [NOTE.off + 1.0, 0.0], [NOTE.off + 3.2, 0.55], [T.black.a - 0.9, 0.55], [T.black.a + 0.2, 0]]);
// ---- heaven: one chord that never changes. When the note breaks, it moves for the first time
const before = [38, 50, 57, 62, 66, 69], after = [43, 55, 59, 62, 66, 71];
for (const [ch, a, b] of [[before, 0, NOTE.off + 0.15], [after, NOTE.off + 1.0, END]]) ch.forEach((m, i) => { for (const d of [-0.06, 0.06]) voice(a, b - a, (t) => hz(m + d + 0.03 * sin(t * (0.5 + i * 0.13) + i)), (t) => heaven(a + t) * (0.62 + 0.38 * sin(t * (0.23 + i * 0.07) + i * 1.9)), i < 2 ? tri : i % 2 ? sine : tri, [0.05, 0.04, 0.026, 0.022, 0.015, 0.012][i], { pan: d * 9 * (i % 2 ? 1 : -1), wet: 0.6, to: bed, lp: 1500 }); });
// glints: the same five notes, in no hurry
const GL = [74, 78, 81, 86, 88, 81, 78, 90]; for (let t = 1.2, i = 0; t < NOTE.off - 0.5; i++, t += 0.62 + rnd() * 0.75) { const m = GL[floor(rnd() * GL.length)], h = heaven(t); if (h > 0.3) voice(t, 1.3, () => hz(m), pluck(0.32), pulse(0.25), 0.0085 * h, { pan: rnd() * 1.4 - 0.7, wet: 0.85, lp: 3200 }); }
// the falls, far off
noise(0, NOTE.off + 0.1, () => 900, 0.7, (t) => heaven(t) * (0.8 + 0.2 * sin(t * 0.7)), 0.013, { hold: 4, wet: 0.4, to: bed });
// ---- the hummed note. It never stops, until it does
{ const len = NOTE.off - NOTE.on, d = len, e = (t) => { const at = NOTE.on + t, talk = LINES.some((l) => at > l.a - 0.1 && at < l.typed + 0.15); return S(t / 0.12) * (0.55 + 0.45 * exp(-max(0, t - 1.4) / 1.2)) * duck(t, talk) * (t > d - 0.03 ? (d - t) / 0.03 : 1); }; let k = 1; const duck = (_, talk) => (k += ((talk ? 0.62 : 1) - k) * 0.00012);
  const f = (t) => hz(69 + 0.12 * sin(2 * PI * 5.1 * t) * S((t - 0.5) / 0.8) - (t > d - 0.28 ? 1.1 * S((t - d + 0.28) / 0.28) : 0)); voice(NOTE.on, len, f, e, tri, 0.075, { wet: 0.5, lp: 2600 }); k = 1; voice(NOTE.on, len, (t) => f(t) * 2.001, e, sine, 0.014, { wet: 0.7 }); }
noise(T.breathin.a + 0.1, 0.45, (t) => 900 + 2600 * t, 1.6, (t) => S(t / 0.4) * (t > 0.4 ? 0.2 : 1), 0.03);
// ---- a blip a letter: the ghost a small square, high; the angel a round low one with a bell on it
for (const L of LINES) if (!VOICES[L.id]) L.blips.forEach((t, i) => { const up = /\?$/.test(L.lines.at(-1)) ? 3 * S((i - L.blips.length + 4) / 4) : 0, r = floor(rnd() * 3);
  if (L.who === 'ghost') { const m = 76 + [0, 2, -1][r] + up; voice(t, 0.075, (u) => hz(m) * (1 + 0.04 * exp(-u * 60)), adsr(0.003, 0.07, 0.045), pulse(0.25), L.id === 'smell' ? 0.056 : 0.042, { wet: 0.16, lp: 4200, pan: -0.12 }); }
  else { const soft = L.a > T.dim.a ? 0.8 : 1, m = 57 + [0, 2, -3][r] + up; voice(t, 0.12, (u) => hz(m) * (1 + 0.03 * exp(-u * 50)), adsr(0.006, 0.12, 0.08), tri, 0.125 * soft, { wet: 0.3, pan: 0.12 }); voice(t, 0.2, () => hz(m + 24), pluck(0.05), sine, 0.024 * soft, { wet: 0.55, pan: 0.12 }); } });
// recorded lines: dry and near for the ghost, larger and further into the room for the angel; everything else steps back while they speak
const RIDE = { made: 0.68, really: 0.82, ends: 1.3, been: 1.3, more: 1.15, forme: 1.25, smell: 1.12 };   // by hand, line by line
const spoken = new Float32Array(N); for (const id in VOICES) { const at = T[id].a, L = LINES.find((l) => l.id === id), who = L?.who ?? 'angel', w = readFileSync(new URL(`./voices/${id}.wav`, import.meta.url)), s = w.indexOf('data') + 8, n = (w.length - s) >> 1, i0 = floor(at * SR), wet = who === 'angel' ? 0.3 : 0.14, pan = who === 'angel' ? 0.08 : -0.08;
  for (let i = 0; i < n && i0 + i < N; i++) { const v = w.readInt16LE(s + i * 2) / 32768 * (RIDE[id] ?? 1); for (const c of [0, 1]) { const g = 1 + (c ? pan : -pan); talk[c][i0 + i] += v * g; wetB[c][i0 + i] += v * wet * g; } } for (let i = max(0, i0 - 4000); i < min(N, i0 + n + 6000); i++) spoken[i] = 1; }
// ---- what happens
voice(T.snap.a, 0.5, (t) => 120 * exp(-t * 9) + 46, pluck(0.13), sine, 0.34, { wet: 0.25 }); [62, 69, 74, 78, 81, 86].forEach((m, i) => voice(T.snap.a + 0.02 + i * 0.028, 1.5, () => hz(m), pluck(0.42), pulse(0.25), 0.03, { wet: 0.7, lp: 3800, pan: (i % 2 ? 1 : -1) * 0.5 })); noise(T.snap.a, 0.5, (t) => 5200 * exp(-t * 4) + 500, 0.9, pluck(0.12), 0.09, { wet: 0.5 });
const wings = (at, len, f0, f1, g, flaps = 1) => { for (let i = 0; i < flaps; i++) noise(at + i * len * 0.8, len, (t) => f0 + (f1 - f0) * S(t / len), 1.2, (t) => sin(PI * min(1, t / len)) ** 1.5, g, { hold: 3, wet: 0.4, pan: i % 2 ? 0.3 : -0.3 }); };
if (!VOICES.chuckle) [66, 69, 66, 62].forEach((m, i) => { voice(T.chuckle.a + 0.04 + i * 0.15, 0.13, (u) => hz(m - 5) * (1 + 0.12 * exp(-u * 30)), adsr(0.005, 0.12, 0.07), tri, 0.15 - i * 0.018, { wet: 0.35 }); voice(T.chuckle.a + 0.04 + i * 0.15, 0.16, () => hz(m + 19), pluck(0.05), sine, 0.03, { wet: 0.5 }); }); wings(T.chuckle.a, 0.17, 500, 1100, 0.035, 4);
wings(T.desire.a - 0.05, 2.2, 260, 900, 0.03); wings(T.stay.a - 2.6, 2.6, 300, 800, 0.03);                // air, when the camera flies
wings(T.uphere.a, 1.9, 350, 1000, 0.03);
voice(BLINK + 0.17, 0.7, (t) => 150 * exp(-t * 9) + 62, pluck(0.13, 0.012), sine, 0.24, { wet: 0.35 }); noise(BLINK, 0.26, () => 420, 1, (t) => sin(PI * min(1, t / 0.26)), 0.05); [57, 62, 66, 69].forEach((m, i) => voice(BLINK + 0.55 + i * 0.07, 1.4, () => hz(m + 12), pluck(0.4, 0.03), tri, 0.03, { wet: 0.8 }));
wings(T.made.a - 0.15, 0.7, 300, 1900, 0.13); [62, 66, 69, 74, 78].forEach((m, i) => voice(T.made.a + i * 0.045, 1.8, () => hz(m), pluck(0.5, 0.01), pulse(0.25), 0.021, { wet: 0.75, lp: 3000, pan: i / 2.5 - 0.8 }));
wings(T.fold.a - 0.14, 0.55, 1500, 260, 0.15); voice(T.fold.a + 0.3, 0.35, (t) => 110 * exp(-t * 10) + 55, pluck(0.08), sine, 0.17);
wings(T.greet.a - 0.05, 1.7, 300, 700, 0.035);
voice(T.dim.a - 0.05, 1.7, (t) => hz(50 - 5 * S(t / 1.3)), (t) => sin(PI * min(1, t / 1.7)), tri, 0.12, { wet: 0.6, lp: 900 }); wings(T.dim.a, 1.2, 900, 200, 0.05);
[74, 78, 81].forEach((m, i) => voice(T.really.a - 0.06 + i * 0.06, 0.9, () => hz(m), pluck(0.2), pulse(0.25), 0.02, { wet: 0.5, lp: 4000 }));
// ---- the note breaks. a breath of nothing. then what rain sounds like: one drop, a few, all of them
const drop = (t, g, pan, m) => voice(t, 0.16, (u) => hz(m) * (1 + 0.55 * (1 - exp(-u * 26))), pluck(0.028), sine, g, { pan, wet: 0.45 });
for (let i = 0; i < 9; i++) voice(NOTE.off + 0.02 + i * 0.024 * (1 + i * 0.06), 0.2, () => hz(93 - i * 2.4), pluck(0.032), pulse(0.125), 0.018, { wet: 0.7, pan: rnd() * 1.6 - 0.8 });
drop(NOTE.off + 0.71, 0.12, -0.3, 79); drop(NOTE.off + 1.02, 0.095, 0.4, 83); drop(NOTE.off + 1.2, 0.1, 0.05, 76);
const R0 = NOTE.off + 0.95, wetA = curve([[0, 0], [2.3, 0.85], [T.smell.typed - R0, 0.85], [T.black.a - R0, 1.35], [END - R0 - 0.5, 1.35], [END - R0, 0]]);
for (let t = R0 + 0.4; t < END - 0.2;) { const k = wetA(t - R0); drop(t, 0.018 + 0.05 * rnd() * rnd(), rnd() * 1.8 - 0.9, 74 + floor(rnd() * 22)); t += (0.03 + 0.12 * rnd()) / (0.25 + k); }
for (const p of [-0.75, 0.75]) { noise(R0, END - R0, () => 5200, 0.6, (t) => wetA(t), 0.055, { pan: p, wet: 0.08 }); noise(R0, END - R0, () => 1500, 0.6, (t) => wetA(t) * (0.9 + 0.1 * sin(t * 1.3 + p)), 0.06, { pan: p, wet: 0.12, hold: 2 }); noise(R0, END - R0, () => 260, 0.7, (t) => wetA(t), 0.05, { pan: p, wet: 0.1, hold: 6 }); }
[[0.0, 67], [0.5, 71], [1.0, 74], [1.75, 78], [2.5, 79]].forEach(([d, m]) => voice(T.smell.a + 0.6 + d, 1.8, () => hz(m), pluck(0.55, 0.01), tri, 0.05, { wet: 0.7 }));
// ---- the room: a Schroeder reverb, large and soft
const comb = [1557, 1617, 1491, 1422, 1277, 1356], ap = [225, 556, 441];
for (const c of [0, 1]) { const x = wetB[c], y = new Float32Array(N); for (const L0 of comb) { const L = floor(L0 * 1.9) + c * 41, b = new Float32Array(L); let p = 0, lp = 0; for (let i = 0; i < N; i++) { const o = b[p]; lp += 0.32 * (o - lp); b[p] = x[i] + lp * 0.86; y[i] += o / 6; if (++p === L) p = 0; } } for (const L0 of ap) { const L = L0 + c * 23, b = new Float32Array(L); let p = 0; for (let i = 0; i < N; i++) { const o = b[p], v = y[i] + o * 0.5; b[p] = v; y[i] = o - v * 0.5; if (++p === L) p = 0; } } wetB[c] = y; }
// the room holds its breath when the note breaks
const hush = curve([[0, 1], [NOTE.off + 0.12, 1], [NOTE.off + 0.36, 0.1], [NOTE.off + 0.6, 0.12], [NOTE.off + 1.3, 1]]); for (const c of [0, 1]) for (let i = floor(NOTE.off * SR); i < N; i++) wetB[c][i] *= hush(i / SR);
// the world steps back while someone speaks: quick to leave, slow to come back
{ let k = 1; for (let i = 0; i < N; i++) { const to = spoken[i] ? (i > NOTE.off * SR ? 0.36 : 0.5) : 1; k += (to - k) * (to < k ? 0.0004 : 0.00006); for (const c of [0, 1]) { dry[c][i] *= k; bed[c][i] *= k; wetB[c][i] *= k; } } }
// ---- together. A little of an old chip's grain, never on the reverb
const LEVEL = Object.keys(VOICES).length ? 0.48 : 1;   // room for the voices' peaks; master.sh brings both versions to the same loudness
const mixd = [0, 1].map((c) => Float32Array.from({ length: N }, (_, i) => (Math.tanh((dry[c][i] + bed[c][i] + wetB[c][i] * 1.15) * 1.5) + talk[c][i] * 1.25) * LEVEL * min(1, i / 400, (N - i) / 2000)));
const out = Buffer.alloc(44 + N * 4); out.write('RIFF', 0); out.writeUInt32LE(36 + N * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (const c of [0, 1]) out.writeInt16LE(max(-32767, min(32767, Math.round(mixd[c][i] * 32767))), 44 + i * 4 + c * 2); writeFileSync(process.argv[2] ?? 'out/film.wav', out); console.log(`${END.toFixed(2)} s`);
