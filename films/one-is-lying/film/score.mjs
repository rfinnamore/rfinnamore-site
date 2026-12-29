// score.mjs out.wav: wind and a clock, no music. Small sounds on the things that happen, and none on a clue before the reveal.
// The instruments and the room are the earlier Shorts'. Every villager's room gets the same quiet level, so the ear learns nothing the eye has not.
import { writeFileSync, readFileSync } from 'node:fs'; import { VOICES, LINES, CUT, AT, COUNT, END } from './script.js';
const SR = 44100, N = Math.round(END * SR), { PI, sin, exp, min, max, floor, pow } = Math, hz = (m) => 440 * pow(2, (m - 69) / 12);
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

// ---- the wind, from first frame to last. Made a second too long and folded over the join, so the loop has no seam
{ const M = N + SR; for (const [c, fc0, g, w] of [[0, 420, 0.075, 0.31], [1, 500, 0.075, 0.27], [0, 1150, 0.018, 0.5], [1, 1000, 0.018, 0.43]]) { const x = new Float32Array(M); let lo = 0, bd = 0, n = 0;
  for (let i = 0; i < M; i++) { if (i % 2 === 0) n = rnd() * 2 - 1; const t = i / SR, gust = 0.6 + 0.25 * sin(t * w * 2 + c) + 0.15 * sin(t * w * 5.3 + 2 * c), f = 2 * sin(PI * fc0 * (0.75 + 0.5 * gust) / SR); lo += f * bd; bd += f * (n - lo - bd / 1.6); const inside = t % END >= CUT.baker && t % END < CUT.fisherman || t % END >= CUT.grandmother && t % END < CUT.kid ? 0.7 : 1; x[i] = bd * gust * g * inside; }
  for (let i = 0; i < N; i++) { const k = i < SR ? i / SR : 1; bed[c][i] += x[i] * Math.sqrt(k) + (i < SR ? x[N + i] * Math.sqrt(1 - k) : 0); } } }
// ---- the clock: one tick to a count, on the same beat before the count begins. Loud when all five look at us, then nothing at all
const tick = (t, g, hi) => { voice(t, 0.06, (u) => (hi ? 2100 : 1650) * (1 + 0.4 * exp(-u * 300)), pluck(0.009, 0.001), tri, g, { wet: 0.22 }); voice(t, 0.09, (u) => (hi ? 420 : 340) * (1 + exp(-u * 120)), pluck(0.016, 0.001), tri, g * 0.9, { wet: 0.15 }); noise(t, 0.03, () => 3600, 1.2, pluck(0.005, 0.001), g * 0.7, { wet: 0.2 }); };
for (let i = -3; i < 30; i++) { const t = AT.from + i * COUNT; tick(t, t < AT.from - 0.01 ? 0.05 : t >= CUT.stare - 0.02 ? 0.26 : 0.075, i & 1); }
// ---- midnight, once; and then a cloud over the moon
for (const [r, a, d] of [[0.5, 0.5, 2.2], [1, 1, 1.6], [1.19, 0.5, 1.1], [1.5, 0.35, 0.9], [2.01, 0.4, 0.7], [2.98, 0.2, 0.35]]) voice(AT.midnight, 3, () => 233 * r, pluck(d * 0.45, 0.004), sine, 0.04 * a, { wet: 0.6 });
noise(AT.cloud - 0.15, 1.5, (t) => 300 + 700 * sin(PI * min(1, t / 1.5)), 1.1, (t) => sin(PI * min(1, t / 1.5)) ** 2, 0.09, { hold: 3, wet: 0.5 });
// ---- rooms: a fire for two, water for two, and she has her window
const crackle = (a, b) => { for (let t = a + 0.1; t < b - 0.1; t += 0.05 + rnd() * 0.22) noise(t, 0.03, () => 1500 + rnd() * 2500, 1.3, pluck(0.004, 0.001), 0.03 + rnd() * 0.035, { pan: -0.5 + rnd() * 0.3, wet: 0.15 }); }, lap = (a, b) => { for (let t = a + 0.2; t < b - 0.5; t += 0.8 + rnd() * 0.3) noise(t, 0.5, (u) => 500 + 500 * sin(u * 7), 1.6, (u) => sin(PI * min(1, u / 0.5)) ** 2, 0.03, { hold: 3, pan: rnd() * 0.8 - 0.6, wet: 0.2 }); };
crackle(CUT.baker, CUT.blacksmith); crackle(CUT.blacksmith, CUT.fisherman); lap(CUT.fisherman, CUT.grandmother); lap(CUT.kid, CUT.stare); lap(CUT.him, CUT.loop);
// ---- the reveal: the zoom, and where it lands
noise(CUT.reveal, 0.32, (t) => 600 + 9000 * t, 1.0, (t) => S(t / 0.22) * S((0.32 - t) / 0.08), 0.22, { hold: 2, wet: 0.25 });
voice(CUT.reveal + 0.28, 1.1, (t) => 62 + 90 * exp(-t * 22), pluck(0.24, 0.002), sine, 0.2, { wet: 0.25 }); voice(CUT.reveal + 0.28, 0.4, (t) => 124 + 160 * exp(-t * 22), pluck(0.07, 0.002), tri, 0.1, { wet: 0.35 });
voice(AT.eyes, 0.16, (t) => 300 + 900 * t, adsr(0.02, 0.16, 0.08), tri, 0.05, { wet: 0.25 });          // eyes, sideways
// ---- crust, and then chewing
[0, 0.035, 0.06, 0.1, 0.13].forEach((d, i) => noise(AT.crunch + d, 0.05, () => 2600 - i * 260, 0.9, pluck(0.012, 0.001), 0.2 - i * 0.025, { hold: 2, wet: 0.12 })); for (let i = 1; i < 5; i++) noise(AT.crunch + 0.1 + i * 0.285, 0.05, () => 900, 1.1, pluck(0.014, 0.003), 0.06, { hold: 3, wet: 0.1 });
// ---- the voices, near; everything else steps back a little while they speak
const spoken = new Float32Array(N); for (const { id, who, a } of LINES) if (VOICES[id]) { const w = readFileSync(new URL(`./voices/${id}.wav`, import.meta.url)), s = w.indexOf('data') + 8, n = (w.length - s) >> 1, i0 = floor(a * SR), wet = who === 'narrator' ? 0.05 : 0.12;
  for (let i = 0; i < n && i0 + i < N; i++) { const v = w.readInt16LE(s + i * 2) / 32768; for (const c of [0, 1]) { talk[c][i0 + i] += v; wetB[c][i0 + i] += v * wet; } } for (let i = max(0, i0 - 3000); i < min(N, i0 + n + 4000); i++) spoken[i] = 1; }
// ---- the room
const comb = [1557, 1617, 1491, 1422, 1277, 1356], ap = [225, 556, 441];
for (const c of [0, 1]) { const x = wetB[c], y = new Float32Array(N); for (const L0 of comb) { const L = floor(L0 * 1.9) + c * 41, b = new Float32Array(L); let p = 0, lp = 0; for (let i = 0; i < N; i++) { const o = b[p]; lp += 0.32 * (o - lp); b[p] = x[i] + lp * 0.86; y[i] += o / 6; if (++p === L) p = 0; } } for (const L0 of ap) { const L = L0 + c * 23, b = new Float32Array(L); let p = 0; for (let i = 0; i < N; i++) { const o = b[p], v = y[i] + o * 0.5; b[p] = v; y[i] = o - v * 0.5; if (++p === L) p = 0; } } wetB[c] = y; }
{ let k = 1; for (let i = 0; i < N; i++) { const to = spoken[i] ? 0.6 : 1; k += (to - k) * (to < k ? 0.0004 : 0.0001); for (const c of [0, 1]) { dry[c][i] *= k; bed[c][i] *= k; wetB[c][i] *= k; } } }
const mixd = [0, 1].map((c) => Float32Array.from({ length: N }, (_, i) => (Math.tanh((dry[c][i] + bed[c][i] + wetB[c][i]) * 1.6) + talk[c][i] * 1.5) * 0.55));
const out = Buffer.alloc(44 + N * 4); out.write('RIFF', 0); out.writeUInt32LE(36 + N * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (const c of [0, 1]) out.writeInt16LE(max(-32767, min(32767, Math.round(mixd[c][i] * 32767))), 44 + i * 4 + c * 2); writeFileSync(process.argv[2] ?? 'out/film.wav', out); console.log(`${END.toFixed(2)} s`);
