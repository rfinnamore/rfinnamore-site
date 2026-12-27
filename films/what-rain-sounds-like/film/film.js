// WHAT RAIN SOUNDS LIKE: every frame as a function of time. Shots are cameras in one world (art/world.js); the words and their times are script.js.
import { clamp, lerp, smooth, hash, mix } from '../art/canvas.js'; import { scene, note, rain, seen, say, mixv } from '../art/shots.js'; import { EYE } from '../art/world.js'; import { TAIL, CURL } from '../art/spirit.js';
import { T, LINES, NOTE, BLINK, END, lineAt, voice } from './script.js';
const { PI, sin, exp, min, max } = Math, ramp = (t, a, b) => smooth((t - a) / (b - a)), E = (x, y, z) => [EYE[0] + x, EYE[1] + y, EYE[2] + z];
/** slow through both ends but never quite still */
const glide = (u) => 0.75 * smooth(u) + 0.25 * u;
const P0 = [-3.58, 4.58, -6.62], DIR = [0.864, 0.503], G0 = [-4.3, 5.2, -6], SNAP = T.snap.a;

// ---- the angel. How far its eye is open is how much light there is
const lids = (t, open) => { const d = t - BLINK; let k = 1; if (d > 0 && d < 1.1) k = d < 0.24 ? 1 - smooth(d / 0.24) : d < 0.46 ? 0 : smooth((d - 0.46) / 0.6);
  for (const b of [T.always.a + 0.9, T.last.typed]) { const e = t - b; if (e > 0 && e < 0.36) k = min(k, e < 0.12 ? 1 - e / 0.12 : (e - 0.12) / 0.24); } return open * clamp(k, 0, 1); };   // it has learnt to: after the first, small ones
function seraph(t, o = {}) {
  const v = voice('angel', t), say = v ? v.k : 0, br = sin(t * 1.15), ch = t > T.chuckle.a - 0.05 && t < T.chuckle.b ? Math.abs(sin((t - T.chuckle.a) * 13)) * (1 - (t - T.chuckle.a) / 0.9) : 0;
  const p = o.pos ?? EYE; return { ...o, open: lids(t, clamp((o.open ?? 0.86) - ch * 0.25 + say * 0.035, 0, 1)), look: [(o.look?.[0] ?? -1) + sin(t * 0.7) * 0.6, o.look?.[1] ?? 9], pupil: (o.pupil ?? 12) + say * 0.9, lift: (o.lift ?? 0) + br * 0.22 + ch * 0.7, flare: (o.flare ?? 0) + say * 0.05, pos: [p[0], p[1] + sin(t * 0.8) * 0.28 + ch * 0.5, p[2]] };
}
const shine = (t) => { const v = voice('angel', t); return v ? v.k * 0.07 : 0; };

// ---- the ghost: it bobs, its wisps trail, its mouth goes with the letters
const MOUTHS = ['o', 'hum', 'laugh', 'hum', 'o', 'flat'];
function soul(t, o = {}) {
  const v = voice('ghost', t), s = o.sway ?? 1, wave = (P, a, w) => P.map(([x, y, z, r], i) => [x + sin(t * w - i * 0.8) * a * (i + 0.3) * s, y, z + sin(t * w * 0.7 - i * 0.7) * a * i * 0.7, r]), at = o.at ?? G0;
  const hands = (o.hands ?? [[-9, 5, 1], [9, 5, 1]]).map(([x, y, z], i) => [x, y + sin(t * 1.9 + i * 1.3) * 0.7 - (v ? v.k * 0.7 : 0), z]);
  const bl = (t * 0.37 + 0.2) % 1 < 0.035 && (o.eyes ?? 'open') !== 'glad';
  return { ...o, at: [at[0], at[1] + sin(t * 1.6) * 0.14, at[2]], tail: wave(TAIL, 0.7, 2.1), curl: wave(CURL, 0.45, 1.7), hands, mouth: v?.talking && o.mouth !== 'none' ? (o.glad ? ['laugh', 'o'][v.n % 2] : MOUTHS[v.n % 6 === 2 ? 0 : v.n % 6]) : o.mouth ?? 'flat', eyes: bl ? 'closed' : o.eyes, up: (o.up ?? 0) + (v ? v.k * 0.08 : 0) };
}
// ---- the note. From the moment it is hummed it is a thing in the world, and every shot has it
const hum = (S, t) => { if (t < NOTE.on) return; if (t < NOTE.off) note(S, P0, DIR, { reach: min(420, 3 + (t - NOTE.on) ** 1.6 * 70), t }); else if (t < NOTE.off + 2.2) note(S, P0, DIR, { broke: t - NOTE.off + 0.001 }); };
const wet = (t) => ramp(t, NOTE.off + 0.45, NOTE.off + 2.6);

const shot = (from, to, draw) => ({ a: from, b: to, draw });
export const SHOTLIST = [
  // the eye snaps open and heaven comes on with it; then we fall back out of its look
  shot(0, T.stay.a - 0.06, (S, u, t) => { const d = t - SNAP, open = d < 0 ? 0.0 : d < 0.1 ? d / 0.1 * 1.04 : lerp(1, 0.93, ramp(d, 0.1, 0.8)), on = d < 0 ? 0 : min(1, d / 0.14), q = smooth((t - 1.15) / (T.stay.a - 1.0));
    return { cam: { p: mixv([0, 19.4, 5.5 + min(t, 1.2) * 0.4], [5, 17, -44], q), at: mixv([0, 18.6, 30], [0, 9.5, 14], q), f: 285 }, dim: lerp(0.9, 0, on), a: { open, pupil: d < 0 ? 12 : lerp(6, 11.5, ramp(d, 0.1, 0.9)), look: [0, lerp(1, 9, q)], inPupil: q < 0.32 ? seen : null, flare: d > 0 ? 0.8 * exp(-d * 2.2) : -0.3 }, g: { at: [-2.5, 5.4, -6], yaw: PI, up: 0.6 }, l: { glow: lerp(0.2, 1.05, on) + (d > 0 ? 0.35 * exp(-d * 5) : 0), day: lerp(0.12, 1, on), haze: mix(0x3a1c60, 0xf09a64, on) } }; }),
  // it answers, and laughs
  shot(T.stay.a - 0.06, T.soul.a - 0.05, (S, u, t) => ({ cam: { p: mixv([-5, 11.5, -5], [1.5, 14, -3.5], glide(u)), at: mixv([0.5, 20.5, 30], [-0.4, 20.6, 30], u), f: 285 }, a: { open: 0.84, look: [-3, 10] }, g: { hide: true } })),
  // low, over the ghost's shoulder
  shot(T.soul.a - 0.05, T.desire.a - 0.05, (S, u, t) => ({ cam: { p: mixv([-7, 5.2, -15.8], [-4.4, 4, -16.4], glide(u)), at: mixv([0.6, 12.8, 14], [-0.2, 12.4, 14], glide(u)), f: 285 }, a: { open: lerp(0.86, 0.7, ramp(t, T.event.a, T.event.b)), look: [-4, 9] }, g: { at: [-3.6, 4.5, -7.4], yaw: PI - 0.5, up: 0.8 } })),
  // paradise, all of it
  shot(T.desire.a - 0.05, T.humme.a - 0.05, (S, u) => { const q = glide(u), a = lerp(0.02, -0.52, q), d = lerp(22, 47, q); return { cam: { p: [-2 + sin(a) * -d, lerp(7.5, 25, q), -6 - Math.cos(a) * d], at: mixv([0, 13, 20], [1, 10, 16], q), f: 285 }, a: { open: 0.88 }, g: { at: [-2.5, 5.4, -6], yaw: PI - 0.1, up: 0.6, hands: [[-11, 1, 3], [11, 0, 3]] } }; }),
  shot(T.humme.a - 0.05, T.breathin.a, (S, u, t) => ({ cam: { p: mixv([6.5, 16.5, 3.5], [3.4, 17.4, 6], glide(u)), at: [0.3, 20.2, 30], f: 285, roll: lerp(-0.02, 0.07, smooth(u)) }, a: { open: lerp(0.9, 0.76, smooth(u * 1.5)), pupil: 13, look: [-4, 9] }, g: { hide: true } })),
  // one note
  shot(T.breathin.a, T.ends.a - 0.06, (S, u, t) => { const on = t > NOTE.on, inh = ramp(t, T.breathin.a, T.breathin.b - 0.08); return { cam: { p: mixv([-5, 6, -14.4], [-8.2, 7.2, -15.4], glide(u)), at: mixv([0.7, 9.3, 6], [0.2, 9.9, 8], glide(u)), f: 285 }, a: { open: 0.8 + 0.12 * ramp(t, NOTE.on, NOTE.on + 0.4), look: [lerp(-6, 7, ramp(t, NOTE.on + 0.1, NOTE.on + 0.8) * (1 - ramp(t, T.lovely.a, T.lovely.a + 0.5))), 9], lift: -0.2 }, g: { at: [G0[0], G0[1] + (on ? 0 : 0.35 * inh), G0[2]], yaw: 0.72, up: 0.15 + (on ? 0 : inh * 0.5), eyes: 'closed', mouth: on ? 'hum' : 'flat', hands: [[-7, 4, 5], [6, 3, 6]] } }; }),
  // its mouth has stopped. the note has not
  shot(T.ends.a - 0.06, T.uphere.a - 0.06, (S, u, t) => ({ cam: { p: mixv([1.6, 6.4, 0.4], [0.2, 6, 1.4], glide(u)), at: mixv([-3.4, 5.1, -6.2], [-3.2, 5, -6.2], u), f: 285 }, a: {}, g: { yaw: lerp(-0.95, -0.3, ramp(t, T.ends.a + 0.75, T.ends.a + 1.2)), up: 0.1, eyes: t > T.ends.a + 1.0 ? 'wide' : 'open', brow: t > T.ends.a + 1.0 ? 1 : null } })),
  // along it, and it goes on
  shot(T.uphere.a - 0.06, T.been.a - 0.05, (S, u) => { const s = lerp(27.5, 39, glide(u)); return { cam: { p: [P0[0] + DIR[0] * s + 1.4, lerp(6.4, 8.6, u), P0[2] + DIR[1] * s - 2.4], at: [P0[0] + DIR[0] * 92, lerp(14, 9, u), P0[2] + DIR[1] * 92 + lerp(16, 6, u)], f: 285, roll: lerp(0.05, -0.03, u) }, a: {}, g: { hide: true } }; }),
  shot(T.been.a - 0.05, T.blink.a, (S, u, t) => ({ cam: { p: mixv([-6.4, 5.9, 3.6], [-3.6, 5.5, 2.2], glide(u)), at: mixv([-4.2, 5.3, -6], [-4.3, 5.1, -6], u), f: 285 }, a: {}, g: { yaw: lerp(0.25, -0.05, u), up: 0.45, brow: 1, eyes: 'open', hands: t > T.more.a ? [[-10, 1, 4], [10, 0, 4]] : undefined } })),
  // it blinks for the first time, and for that long there is no light
  shot(T.blink.a, T.child.a - 0.05, (S, u, t) => ({ cam: { p: mixv([0, 19.3, 8.6], [0, 19.1, 12.2], glide(u)), at: [0, 18.7, 30], f: 285 }, a: { open: 0.93, pupil: lerp(11, 14.5, ramp(t, BLINK + 0.5, BLINK + 1.2)), look: [0, 3], inPupil: seen, still: true }, g: { hide: true } })),
  // it leans in, says too much, and shuts its wings on it
  shot(T.child.a - 0.05, T.forme.a - 0.05, (S, u, t) => { const lean = ramp(t, T.child.a, T.know.b), big = ramp(t, T.made.a - 0.05, T.made.a + 0.35), f = ramp(t, T.fold.a - 0.12, T.fold.a + 0.42), pos = mixv(E(0, -1, -3), [1, 14, 15], lean); pos[2] += f * 5; pos[1] += f * 1.2;
    return { cam: { p: mixv([-5.6, 4.6, -18], [-2.6, 3.7, -16.8], glide(u)), at: mixv([0.2, 11.4, 12], [-0.6, 11, 12], u), f: 270 }, a: { pos, size: 0.15, pitch: -0.12, open: lerp(0.86 + 0.14 * big, 0.6, f), pupil: lerp(12, 14.5, big), flare: big * (1 - f), lift: 0.3 + 0.4 * big, fold: f * 0.95, look: [lerp(-5, 6, f), lerp(10, 11, f)] }, g: { at: [-5.2, 4, -6.6], yaw: PI - 0.95, up: 1, eyes: 'wide', mouth: 'o', hands: [[-8, 2, 5], [8, 1, 5]] }, l: { glow: 1 + 0.16 * big - 0.34 * f, day: 0.85 - 0.2 * f, lamp: [pos[0], pos[1] + 2, pos[2] + 1], reach: 22 } }; }),
  shot(T.forme.a - 0.05, T.greet.a - 0.05, (S, u, t) => ({ cam: { p: mixv([-0.8, 5.6, 1.6], [-2.2, 5.4, 0.2], glide(u)), at: [-4.2, 5.1, -6], f: 285 }, a: {}, g: { yaw: lerp(-0.6, -0.25, u), up: 0.6, eyes: 'wide', brow: 1, mouth: 'flat', hands: t > T.forme.a + 0.5 ? [[-3, 1, 7], [3, 2, 7]] : undefined }, l: { glow: 0.85 } })),
  // it has come up to sit with it
  shot(T.greet.a - 0.05, T.times.a - 0.05, (S, u, t) => { const c = ramp(t, T.leave.a + 0.55, T.leave.typed), o = ramp(t, T.back.a + 0.15, T.back.typed), shut = c * (1 - o); return { cam: { p: mixv([11, 14.5, -3.5], [-8.5, 16.5, -2], glide(u)), at: mixv([-1, 18, 25], [-0.6, 18, 25], u), f: 285 }, a: { open: lerp(0.8, 0.0, shut), fold: lerp(0.8, 0.15, ramp(t, T.greet.a, T.sit.b)), pupil: 13.5, look: [-5, 9] }, g: { at: mixv([1.6, 9.5, 10], [-4.2, 12.9, 15], ramp(t, T.greet.a - 0.3, T.sit.typed)), yaw: PI - 0.5, up: 0.7 }, dim: 0.75 * shut, l: { glow: lerp(0.95, 0.24, shut), day: lerp(0.95, 0.3, shut), haze: mix(0xf09a64, 0x5c2a70, shut) } }; }),
  // the island is a long way down behind it
  shot(T.times.a - 0.05, T.always.a - 0.05, (S, u, t) => { const k = ramp(t, T.dim.a - 0.1, T.dim.b); return { cam: { p: mixv([-1, 17.4, 29], [-3.4, 16.6, 27.6], glide(u)), at: mixv([-3.7, 12.6, 19], [-3.8, 12.9, 19], u), f: 285 }, a: { gone: true }, g: { at: [-4, 13.4, 19], yaw: 0.12, up: 0.5, brow: k > 0.4 ? -1 : 1, eyes: k > 0.4 ? 'soft' : 'open' }, dim: 0.62 * k, l: { glow: lerp(0.9, 0.42, k), day: lerp(0.95, 0.34, k), haze: mix(0xf09a64, 0x5c2a70, k), lamp: [0, 19, 34], reach: 30 } }; }),
  // the light goes, and heaven with it
  shot(T.always.a - 0.05, T.bring.a - 0.05, (S, u, t) => ({ cam: { p: mixv([6.4, 9.4, -25], [12, 14.5, -37], glide(u)), at: [0, 11, 14], f: 285 }, dim: 0.62, a: { open: lerp(0.56, 0.46, u), pupil: 14, fold: 0.8, look: [-4, 10], gold: 0.2 }, g: { at: mixv([-2.6, 9, 4], [-2, 5.4, -3], ramp(u, 0, 0.85)), yaw: PI + 0.35, up: 0.4 }, l: { glow: 0.42, day: 0.34, haze: 0x5c2a70 } })),
  shot(T.bring.a - 0.05, T.well.a - 0.05, (S, u, t) => ({ cam: { p: mixv([3.4, 4.9, -17], [1.8, 4.7, -17.2], glide(u)), at: mixv([0, 9.6, 6], [-0.1, 9.5, 6], u), f: 285 }, dim: 0.64, a: { open: 0.5, pupil: 14, fold: 0.6, look: [-1, 10], gold: 0.2 }, g: { at: [-1, 4.7, -8], yaw: lerp(1.75, 1.05, ramp(u, 0, 0.35)), up: 0.75, mouth: 'smile' }, l: { glow: 0.44, day: 0.34, haze: 0x5c2a70 } })),
  // what it wants
  shot(T.well.a - 0.05, T.really.a - 0.05, (S, u, t) => { const h = ramp(t, T.like.a, T.like.b); return { cam: { p: mixv([5.6, 16.6, 4.4], [1.2, 18.2, 8.8], glide(u)), at: mixv([0.3, 20, 30], [0, 19.6, 30], u), f: 285 }, dim: lerp(0.62, 0.5, h), a: { open: lerp(0.5, 0.74, h), pupil: lerp(13.5, 15.5, h), fold: lerp(0.6, 0.35, u), look: [t < T.last.a ? 8 : lerp(8, -3, ramp(t, T.last.a, T.last.a + 0.4)), 9], gold: 0.3 }, g: { hide: true }, l: { glow: lerp(0.46, 0.66, h), day: 0.36, haze: 0x5c2a70 } }; }),
  // it remembers. the note breaks, the petals fall, it rains
  shot(T.really.a - 0.05, END + 1, (S, u0, t) => { const u = clamp((t - T.really.a) / (T.black.a - T.really.a), 0, 1), w = wet(t), joy = ramp(t, T.really.a - 0.05, T.really.a + 0.25); return { cam: { p: mixv([2.3, 4.7, -18], [0.7, 4.8, -14.6], glide(u)), at: mixv([0, 9.7, 6], [-0.6, 8.7, 6], glide(u)), f: 285 }, dim: lerp(0.62, 0.8, w), a: { open: lerp(0.5, 0.8, ramp(t, NOTE.off, NOTE.off + 1.6)), pupil: lerp(14, 16, w), fold: lerp(0.5, 0.1, ramp(t, NOTE.off + 0.3, NOTE.off + 2.4)), look: [0, lerp(10, 4, ramp(t, NOTE.off + 0.2, NOTE.off + 0.9) * (1 - ramp(t, NOTE.off + 1.7, NOTE.off + 2.5)))], gold: 0.2 }, g: { at: [-0.8, 4.7, -8], yaw: lerp(1.05, 0.1, joy), up: lerp(0.5, 0.75, joy), glad: t > T.really.a + 0.3, eyes: t < T.really.a + 0.55 ? 'wide' : t < T.hated.a ? 'glad' : t < NOTE.off ? 'open' : 'glad', mouth: t < T.really.a + 0.4 ? 'o' : t < NOTE.off ? 'smile' : 'laugh', blush: joy > 0.5, hands: [mixv([-9, 5, 1], [-11, -3, 3], w), mixv([9, 5, 1], [11, -4, 3], w)], glow: 1 + 0.4 * w }, l: { glow: lerp(0.46, 0.68, ramp(t, NOTE.off, NOTE.off + 2)), day: lerp(0.34, 0.3, w), haze: mix(0x5c2a70, 0x44508c, w) }, rain: w }; }),
];
export const shotAt = (t) => SHOTLIST.find((s) => t < s.b) ?? SHOTLIST[SHOTLIST.length - 1];
export { END, T, LINES, NOTE, BLINK };
/** one frame onto the stage S */
export function frame(S, t) {
  const { W, H } = S, black = smooth((t - (T.black.a - 1.0)) / 0.95); if (black >= 1) { S.c.fill(0); return; }
  const s = shotAt(t), o = s.draw(S, clamp((t - s.a) / (s.b - s.a), 0, 1), t), a = seraph(t, o.a), open = clamp(a.open / max(0.3, o.a.open ?? 0.86), 0, 1), dark = t > BLINK - 0.1 && t < BLINK + 1.2 ? 1 - open : 0, l = { glow: 1, day: 1, haze: 0xf09a64, ...o.l };
  S.drop = max(0, t - NOTE.off); l.glow = (l.glow + shine(t)) * lerp(1, 0.16, dark); l.day *= lerp(1, 0.1, dark); if (dark) l.haze = mix(l.haze, 0x24104a, dark);
  if (o.a.gone) a.pos = [0, 0, -4000];
  scene(S, { cam: o.cam, a: { ...a, gold: (o.a.gold ?? 1) * lerp(1, 0.1, dark) }, g: soul(t, o.g), l, dim: max(o.dim ?? 0, dark * 0.95), t, after: (Q) => { hum(Q, t); if (o.rain > 0.01) rain(Q, t, Math.round(620 * o.rain)); } });
  if (black > 0) { const k = 1 - Math.round(black * 10) / 10; for (let i = 0; i < W * H; i++) { const c = S.c[i]; S.c[i] = (((c >> 16) & 255) * k << 16) | (((c >> 8) & 255) * k << 8) | ((c & 255) * k); } }
  const n = lineAt(t); if (n) { let k = 0; while (k < n.at.length && n.at[k] <= t) k++; const fade = max(0, 1 - black); const seenPx = new Set(); say((x, y, w, h, c) => { if (c === 0x0c0a2c) for (let j = max(0, y - 2); j < min(H, y + h + 2); j++) for (let i = max(0, x - 2); i < min(W, x + w + 2); i++) { const q = j * W + i; if (!seenPx.has(q)) { seenPx.add(q); S.c[q] = mix(S.c[q], mix(0, 0x0c0a2c, fade), 0.55); } }
    for (let j = max(0, y); j < min(H, y + h); j++) for (let i = max(0, x); i < min(W, x + w); i++) S.c[j * W + i] = fade < 1 ? mix(0, c, Math.round(fade * 10) / 10) : c; }, n.who, n.lines, 54, k); }
}
