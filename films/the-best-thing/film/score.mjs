// score.mjs out.wav: the sound, the first film's instruments (same chip voices, same room), a new score. Chip voices only: pulse, triangle, noise, held at 22 kHz steps, in one big soft room.
import { writeFileSync, readFileSync } from 'node:fs'; import { VOICES, T, LINES, CUT, AT, LEAVES, END } from './script.js';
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
/** heaven is a room one hears; the street is another, and only one is open at a time */
const heaven = curve([[0, 0.7], [0.5, 1], [AT.push, 1], [CUT.bus, 0.04], [CUT.bus + 0.1, 0], [CUT.still - 0.05, 0], [CUT.still + 0.5, 0.42], [CUT.shut, 0.55], [AT.slam, 0.7], [T.does.typed, 0.75], [END - 0.7, 0.7], [END, 0]]);
[38, 50, 57, 62, 66, 69].forEach((m, i) => { for (const d of [-0.06, 0.06]) voice(0, END, (t) => hz(m + d + 0.03 * sin(t * (0.5 + i * 0.13) + i)), (t) => heaven(t) * (0.62 + 0.38 * sin(t * (0.23 + i * 0.07) + i * 1.9)), i < 2 ? tri : i % 2 ? sine : tri, [0.05, 0.04, 0.026, 0.022, 0.015, 0.012][i], { pan: d * 9 * (i % 2 ? 1 : -1), wet: 0.6, to: bed, lp: 1500 }); });
const GL = [74, 78, 81, 86, 88, 81, 78, 90]; for (let t = 1.0; t < END - 1; t += 0.62 + rnd() * 0.75) { const m = GL[floor(rnd() * GL.length)], h = heaven(t); if (h > 0.6 && !(t > CUT.still)) voice(t, 1.3, () => hz(m), pluck(0.32), pulse(0.25), 0.0085 * h, { pan: rnd() * 1.4 - 0.7, wet: 0.85, lp: 3200 }); }
noise(0, END, () => 900, 0.7, (t) => heaven(t) * (0.8 + 0.2 * sin(t * 0.7)), 0.013, { hold: 4, wet: 0.4, to: bed });
// ---- the street: an engine at rest, a bigger one beyond it, a few sparrows
const st = curve([[CUT.bus - 0.35, 0], [CUT.bus + 0.12, 1], [CUT.still - 0.7, 1], [CUT.still + 0.15, 0]]), street = (t) => (t < CUT.bus - 0.35 || t > CUT.still + 0.15 ? 0 : st(t)), S0 = CUT.bus - 0.4, SL = CUT.still - S0 + 0.2;
const rev = (t) => max(0, t - AT.leave), away = (t) => exp(-max(0, rev(t) - 1.1) * 1.15);
// an engine heard through glass: strokes soft enough to run into one another, and air shaken by them. n(t) strokes a second, summed so the pull is one unbroken climb
const gears = (t) => { const u = rev(t); return u < 1.15 ? 17 + 12 * S(u / 1.1) : u < 1.45 ? 29 - 8 * S((u - 1.15) / 0.3) : 21 + 8 * S((u - 1.45) / 1.6); };
const engine = (n, gain, lo, g, air, pan) => { let q = 0, at = -1; const beat = (u) => { if (u < at) q = 0; q += u > at ? n(S0 + u) * (u - at < 0.01 ? u - at : 0) : 0; at = u; return 0.8 + 0.14 * Math.cos(2 * PI * q) + 0.06 * Math.cos(PI * q); };
  for (const [m, a] of [[1, 1], [2, 0.7], [3.02, 0.32]]) { at = -1; q = 0; voice(S0, SL, (u) => lo * m * (0.7 + n(S0 + u) / 36), (u) => street(S0 + u) * gain(S0 + u) * beat(u), tri, g * a, { pan, wet: 0.18, lp: 520, to: bed }); }
  at = -1; q = 0; noise(S0, SL, () => 330, 0.7, (u) => street(S0 + u) * gain(S0 + u) * beat(u), air, { hold: 3, pan, wet: 0.2, to: bed }); };
engine(() => 23, () => 1, 54, 0.018, 0.026, -0.15);                                              // the car one is sitting in
engine(gears, (t) => away(t) * (0.45 + 0.55 * S(rev(t) / 0.5)), 60, 0.055, 0.085, 0.28);          // the bus: at rest, then the pull, one change of gear, gone
for (const q of [-0.7, 0.7]) noise(S0, SL, (u) => 520 + 160 * sin(u * 0.9 + q * 2), 0.6, (u) => street(S0 + u) * (0.7 + 0.3 * sin(u * 0.6 + q)), 0.03, { hold: 3, pan: q, wet: 0.15, to: bed });   // a town, some streets away
noise(AT.leave - 0.32, 0.3, (t) => 3000 - 5000 * t, 0.8, (t) => S(t / 0.03) * exp(-t * 14), 0.05, { hold: 2, pan: 0.15, wet: 0.3 });     // its brakes let go
const bird = (t, m, n, g, pan) => { for (let i = 0; i < n; i++) voice(t + i * 0.105, 0.07, (u) => hz(m + (i % 2) * 2) * (1 + 0.16 * sin(u * 2 * PI * 13)), adsr(0.008, 0.07, 0.03), sine, g, { pan, wet: 0.5 }); };
bird(20.2, 98, 3, 0.012, -0.7); bird(22.4, 101, 2, 0.010, 0.6); bird(27.3, 98, 3, 0.017, -0.6); bird(28.05, 102, 2, 0.013, 0.7); bird(29.9, 99, 4, 0.017, -0.5); bird(30.7, 102, 2, 0.014, 0.5);
// small red boots, between windows
for (const [a, b] of [[20.45, 20.85], [22.1, 22.5], [23.7, 24.15], [27.25, 27.85]]) for (let t = a + 0.05; t < b; t += 0.21) noise(t, 0.05, () => 1300, 1.5, pluck(0.012), 0.06, { hold: 2, wet: 0.1, pan: 0.1 });
// two fingers: almost nothing. Then he sees it, and hops: three notes, and no more than that
noise(AT.fingers, 0.06, () => 700, 1.4, pluck(0.018), 0.06, { hold: 3, wet: 0.08, pan: -0.2 });
[[0, 69], [0.13, 74], [0.26, 78]].forEach(([d, m]) => { voice(AT.lit + d, 1.1, () => hz(m), pluck(0.26, 0.004), tri, 0.042, { wet: 0.5, lp: 2600, pan: 0.1 }); voice(AT.lit + d, 1.2, () => hz(m - 12), pluck(0.3, 0.006), tri, 0.045, { wet: 0.4 }); });
for (let i = 0; i < 4; i++) voice(AT.lit + 0.44 * (i + 1), 0.09, (u) => 190 * (1 + exp(-u * 60)), pluck(0.022), tri, 0.24 - i * 0.045, { wet: 0.12, pan: 0.1 }); for (let i = 0; i < 4; i++) noise(AT.lit + 0.44 * (i + 1), 0.06, () => 900, 1.3, pluck(0.016), 0.12 - i * 0.02, { hold: 2, wet: 0.1, pan: 0.1 });
// ---- the book
const air = (at, len, f0, f1, g, pan = 0) => noise(at, len, (t) => f0 + (f1 - f0) * S(t / len), 1.2, (t) => sin(PI * min(1, t / len)) ** 1.5, g, { hold: 3, wet: 0.4, pan }), thud = (at, g, f = 105) => { voice(at, 0.6, (t) => f * exp(-t * 10) + 48, pluck(0.1), sine, g, { wet: 0.2 }); voice(at, 0.3, (t) => f * 1.6 * exp(-t * 14) + 130, pluck(0.05), tri, g * 0.75, { wet: 0.4 }); noise(at, 0.25, (t) => 1500 * exp(-t * 12) + 200, 0.9, pluck(0.045), g * 0.55, { hold: 3, wet: 0.4 }); };
air(CUT.open - 0.2, 0.8, 250, 700, 0.035); air(CUT.open + 0.6, AT.opened - CUT.open - 0.55, 300, 900, 0.045); thud(CUT.open + 0.45, 0.2, 90); thud(AT.opened + 0.06, 0.5);
LEAVES.forEach(([a, b], i) => { const p = 0.45 - 0.9 * (i % 3) / 2, d = b - a, last = i === LEAVES.length - 1; noise(a, d, (t) => 1000 + 1300 * S(t / d), 1.0, (t) => sin(PI * min(1, t / d)) ** 3 * (0.7 + 0.3 * sin(t * 150 + i)), 0.034, { hold: 2, wet: 0.25, pan: p }); noise(b - 0.02, 0.07, () => 800, 1.1, pluck(0.016, 0.002), last ? 0.24 : 0.12, { hold: 1, wet: 0.3, pan: -p }); voice(b - 0.02, 0.08, (u) => 210 * (1 + exp(-u * 70)), pluck(0.016), tri, last ? 0.12 : 0.045, { wet: 0.3, pan: -p }); });
air(CUT.shut + 0.2, AT.slam - CUT.shut - 0.2, 900, 300, 0.04); thud(AT.slam, 0.55, 120);
// ---- a blip a letter: the ghost a small square, high; the angel a round low one with a bell on it
for (const L of LINES) if (!VOICES[L.id]) L.blips.forEach((t, i) => { const up = /\?$/.test(L.lines.at(-1)) ? 3 * S((i - L.blips.length + 4) / 4) : 0, r = floor(rnd() * 3);
  if (L.who === 'ghost') { const m = 76 + [0, 2, -1][r] + up; voice(t, 0.075, (u) => hz(m) * (1 + 0.04 * exp(-u * 60)), adsr(0.003, 0.07, 0.045), pulse(0.25), 0.042, { wet: 0.16, lp: 4200, pan: -0.12 }); }
  else { const soft = 1, m = 57 + [0, 2, -3][r] + up; voice(t, 0.12, (u) => hz(m) * (1 + 0.03 * exp(-u * 50)), adsr(0.006, 0.12, 0.08), tri, 0.125 * soft, { wet: 0.3, pan: 0.12 }); voice(t, 0.2, () => hz(m + 24), pluck(0.05), sine, 0.024 * soft, { wet: 0.55, pan: 0.12 }); } });
// recorded lines: dry and near for the ghost, larger and further into the room for the angel; everything else steps back while they speak
const RIDE = { house: 0.82 };   // by hand, line by line
const spoken = new Float32Array(N); for (const id in VOICES) { const at = T[id].a, L = LINES.find((l) => l.id === id), who = L?.who ?? 'angel', w = readFileSync(new URL(`./voices/${id}.wav`, import.meta.url)), s = w.indexOf('data') + 8, n = (w.length - s) >> 1, i0 = floor(at * SR), wet = who === 'angel' ? 0.3 : 0.14, pan = who === 'angel' ? 0.08 : -0.08;
  for (let i = 0; i < n && i0 + i < N; i++) { const v = w.readInt16LE(s + i * 2) / 32768 * (RIDE[id] ?? 1); for (const c of [0, 1]) { const g = 1 + (c ? pan : -pan); talk[c][i0 + i] += v * g; wetB[c][i0 + i] += v * wet * g; } } for (let i = max(0, i0 - 4000); i < min(N, i0 + n + 6000); i++) spoken[i] = 1; }
// ---- the room: a Schroeder reverb, large and soft
const comb = [1557, 1617, 1491, 1422, 1277, 1356], ap = [225, 556, 441];
for (const c of [0, 1]) { const x = wetB[c], y = new Float32Array(N); for (const L0 of comb) { const L = floor(L0 * 1.9) + c * 41, b = new Float32Array(L); let p = 0, lp = 0; for (let i = 0; i < N; i++) { const o = b[p]; lp += 0.32 * (o - lp); b[p] = x[i] + lp * 0.86; y[i] += o / 6; if (++p === L) p = 0; } } for (const L0 of ap) { const L = L0 + c * 23, b = new Float32Array(L); let p = 0; for (let i = 0; i < N; i++) { const o = b[p], v = y[i] + o * 0.5; b[p] = v; y[i] = o - v * 0.5; if (++p === L) p = 0; } } wetB[c] = y; }
// the world steps back while someone speaks: quick to leave, slow to come back
{ let k = 1; for (let i = 0; i < N; i++) { const to = spoken[i] ? 0.5 : 1; k += (to - k) * (to < k ? 0.0004 : 0.00006); for (const c of [0, 1]) { dry[c][i] *= k; bed[c][i] *= k; wetB[c][i] *= k; } } }
// ---- together. A little of an old chip's grain, never on the reverb
const LEVEL = Object.keys(VOICES).length ? 0.48 : 1;   // room for the voices' peaks; master.sh brings both versions to the same loudness
const mixd = [0, 1].map((c) => Float32Array.from({ length: N }, (_, i) => (Math.tanh((dry[c][i] + bed[c][i] + wetB[c][i] * 1.15) * 2.5) + talk[c][i] * 1.25) * LEVEL * min(1, i / 400, (N - i) / 2000)));
const out = Buffer.alloc(44 + N * 4); out.write('RIFF', 0); out.writeUInt32LE(36 + N * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (const c of [0, 1]) out.writeInt16LE(max(-32767, min(32767, Math.round(mixd[c][i] * 32767))), 44 + i * 4 + c * 2); writeFileSync(process.argv[2] ?? 'out/film.wav', out); console.log(`${END.toFixed(2)} s`);
