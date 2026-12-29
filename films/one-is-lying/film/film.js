// Every frame of the film as a function of time. The set and the cast are art/; this file only moves them.
import * as shot from '../art/shots.js'; import { CAST, ORDER } from '../art/cast.js'; import { caption, name, timer } from '../art/hud.js'; import { clamp, lerp, smooth, mix } from '../art/canvas.js';
import { CUT, AT, END, pageAt, talk, left } from './script.js';
const { sin, cos, abs, max, min, exp, PI } = Math, ramp = (t, a, b) => smooth((t - a) / (b - a)), out3 = (u) => 1 - (1 - clamp(u, 0, 1)) ** 3;
const blink = (t, seed = 0) => ((t + seed * 0.83) % 2.7) < 0.11;
/** one villager, giving evidence. The same acting for all five, timed from the start of their own shot, so that no one is the odd one out */
function witness(who, t, t0) {
  const d = t - t0, v = talk(who, t), aside = ramp(d, 2.95, 3.1) * (1 - ramp(d, 3.55, 3.7)), MOUTH = ['o', 'flat', 'laugh', 'o', 'flat', 'o'];
  return { hop: 0.035 * sin(d * 2.4) + (v ? v.k * 0.035 : 0), tilt: 0.03 * sin(d * 1.3), face: { eyes: (d > 0.35 && d < 0.46) || (d > 2.8 && d < 2.93) ? 'down' : 'open', mouth: v && v.k > 0.16 ? MOUTH[v.n % 6] : 'frown', look: 1.1 * aside, brow: 0.55 + 0.25 * (v ? v.k : 0) } };
}
const push = (d) => shot.portrait(12 - 0.1 * d);
/** the lineup, run on one clock through the end of the film and into its beginning: s is 0 at the first frame */
function line(S, s) { const who = {}; ORDER.forEach((n, i) => { const q = sin(s * 2.2 + i * 1.3), g = ramp(s, 1.0 + i * 0.09, 1.12 + i * 0.09) * (1 - ramp(s, 1.75 + i * 0.09, 1.87 + i * 0.09)); who[n] = { hop: 0.03 * q, face: { look: (i % 2 ? -1 : 1) * 1.2 * g, eyes: s > 0.3 && blink(s, i * 1.7) ? 'down' : 'open' } }; }); shot.lineup(S, { D: 26 - 0.22 * s, who }); }
const SHOTS = [
  [CUT.night, (S, t) => line(S, t)],
  [CUT.baker, (S, t) => { const d = t - CUT.night, gone = t >= AT.gone, spin = t < AT.midnight ? 11.93 + 0.07 * smooth(d / (AT.midnight - CUT.night)) : 12 + 2.6 * ramp(t, AT.cloud - 0.1, 7.7), sw = t > AT.midnight ? exp(-(t - AT.midnight) * 1.5) * sin((t - AT.midnight) * 7) * 0.12 : 0;
    shot.night(S, { bell: !gone, clock: spin, t: d, swing: sw, D: 26 - 0.18 * d }); const k = min(ramp(t, AT.cloud, AT.gone - 0.08), 1 - ramp(t, AT.gone + 0.08, AT.clear)) * 0.8; if (k > 0) for (let i = 0; i < S.c.length; i++) S.c[i] = mix(S.c[i], 0x0c0a28, Math.round(k * 10) / 10); }],
  [CUT.blacksmith, (S, t) => shot.baker(S, { t, cam: push(t - CUT.baker), pose: witness('baker', t, CUT.baker) })],
  [CUT.fisherman, (S, t) => shot.blacksmith(S, { t, cam: push(t - CUT.blacksmith), pose: witness('blacksmith', t, CUT.blacksmith) })],
  [CUT.grandmother, (S, t) => shot.fisherman(S, { t, bob: bob(t), cam: push(t - CUT.fisherman), pose: witness('fisherman', t, CUT.fisherman) })],
  [CUT.kid, (S, t) => shot.grandmother(S, { t, cam: push(t - CUT.grandmother), pose: witness('grandmother', t, CUT.grandmother) })],
  [CUT.stare, (S, t) => shot.kid(S, { t, cam: push(t - CUT.kid), pose: witness('kid', t, CUT.kid) })],
  // all five, at us. Nobody blinks
  [CUT.reveal, (S, t) => { const d = t - CUT.stare, who = {}; ORDER.forEach((n, i) => { who[n] = { hop: 0.02 * sin(d * 2.2 + i * 1.3), face: { look: 0 } }; }); shot.lineup(S, { D: 24.4 - 0.75 * d, who }); }],
  [CUT.him, (S, t) => { const k = out3((t - CUT.reveal) / 0.3), d = t - CUT.reveal - 0.3, bump = d > 0 ? exp(-d * 14) * sin(d * 60) * 1.6 : 0; shot.fisherman(S, { t, bob: bob(t), near: -5, cam: shot.between(shot.portrait(11.6), shot.SEAT, k, bump), pose: { face: { mouth: 'frown' } } }); }],
  [CUT.bite, (S, t) => { const d = t - CUT.him, e = ramp(t, AT.eyes, AT.eyes + 0.16); shot.fisherman(S, { t, bob: bob(t), near: -7, cam: shot.close(9.6 - 0.12 * d), pose: { hop: 0.02 * sin(t * 2.4), face: { mouth: 'frown', look: -1.9 * e, brow: 0.55 + 0.35 * e } } }); }],
  [CUT.loop, (S, t) => { const o = ramp(t, AT.out, AT.out + 0.42), bit = t >= AT.crunch, c = t - AT.crunch, chew = bit ? abs(sin(c * 11)) : 0, up = t < AT.crunch ? ramp(t, AT.crunch - 0.2, AT.crunch) : 1 - ramp(t, AT.crunch + 0.12, AT.crunch + 0.3);
    shot.kid(S, { t, cam: push(3.6 + (t - CUT.bite) * 1.5), eat: { o, up, bit, c }, pose: { hop: 0.02 * chew, face: { mouth: bit ? (chew > 0.5 ? 'flat' : 'o') : o > 0.8 ? 'o' : 'frown', look: bit ? 0 : -1.0 * o, brow: 0.55, eyes: c > 0.5 && c < 0.62 ? 'down' : 'open' } } }); }],
  [1e9, (S, t) => line(S, t - END)],
];
const bob = (t) => 0.05 * sin(t * 1.7);
export function frame(S, t) {
  SHOTS.find(([b]) => t < b - 1e-6)[1](S, t); const p = pageAt(t), who = Object.entries(CUT).find(([k, a]) => CAST[k] && t >= a && t < a + 4)?.[0];
  if (who) name(S, CAST[who].label, CAST[who].color); if (p) caption(S, p.lines, { y: who ? 63 : 60 }); const n = left(t); if (n !== null) timer(S, n);
}
export { END };
