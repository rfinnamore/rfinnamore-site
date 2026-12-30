// One page for every shot of the film: ?shot=<id>. The shots are data (shots.js), the things are the kit (kit.js).
import { W, H, TALL } from './frame.js'; // first: the kit sizes itself by the frame
import { createApp, setStyle, withUrlEnv, bakeScene, layerStack, keyLight, mergeEnv, hexToLinear, rampFrom, skyGradient, Plate, starField, createSlantView, createYSort, valueNoise, bakeOcclusion, paintSurfaces, Z } from './engine/pixelcore.js';
import { paintLobes } from './engine/lobes.js';
import { mottled } from './engine/lobes/mottled.js';
import { RAMP, BUILD, CAST, M, folk, person, place, tree, ground, crop } from './kit.js';
import { SHOTS } from './shots.js';
import { FILM } from './film.js';
import { SUBS as FILM_SUBS } from './subs.js';
import { SUBS as SHORT_SUBS } from './short-subs.js';
import { SHORT } from './short.js';
import { SHORTB } from './short-b.js';
import { SHORTC } from './short-c.js';
import { SUBS as SHORTC_SUBS } from './shortc-subs.js';
import { SUBS as SHORTB_SUBS } from './shortb-subs.js';
import { overlay, subtitle, frameSize } from './overlay.js';

const SUBS = !TALL ? FILM_SUBS : (new URLSearchParams(globalThis.location?.search ?? '').get('shot') ?? '').startsWith('vb') ? SHORTB_SUBS : (new URLSearchParams(globalThis.location?.search ?? '').get('shot') ?? '').startsWith('vc') ? SHORTC_SUBS : SHORT_SUBS; setStyle({ seed: 7 }); frameSize(W, H);
for (const f of [...FILM, ...SHORT, ...SHORTB, ...SHORTC]) SHOTS[f.id] = f;
const id = new URLSearchParams(globalThis.location?.search ?? '').get('shot') ?? Object.keys(SHOTS)[0];
const S = typeof SHOTS[id] === 'function' ? SHOTS[id]() : SHOTS[id]; if (!S) throw new Error('no shot ' + id);
const [WW, WH] = S.world ?? [W, H], START = S.from ?? 0;
/** a value along keys [[t, a, b…], …]: straight between them, soft at both ends of a move */
const along = (keys, t, soft = true) => { let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++; const p = keys[i], q = keys[i + 1]; if (!q || t <= p[0]) return p.slice(1); let k = (t - p[0]) / (q[0] - p[0]); if (soft) k = k < .5 ? 2 * k * k * (1 - .0) : 1 - 2 * (1 - k) * (1 - k); return p.slice(1).map((v, j) => v + (q[j + 1] - v) * k); };
const camAt = (t) => (S.cam ? along(S.cam, t, S.soft ?? false).map(Math.round) : [0, 0]);
const lin = hexToLinear, ramp = rampFrom;

const MOOD = {
  day: { sky: [0x3d7fb4, 0x6cb0cc, 0xa4d6d8, 0xe4f0d8], cloud: [0xf8f4e4, 0xffffff, 0xd8e4e4, 0xb0ccd4], hills: [0x7fae9c, 0x5f9474, 0x47794f], sun: 0xfff0d0, i: 1.5, amb: 0x7488a4, haze: 0xc8e0dc, az: 130, el: 48 },
  dawn: { sky: [0x3f5288, 0x8c7aa4, 0xe8a894, 0xfcdca0], cloud: [0xffe4b8, 0xfcc89c, 0xc08c98, 0x8c749c], hills: [0x9c88a0, 0x6c7488, 0x465c60], sun: 0xffcf98, i: 1.45, amb: 0x5c6484, haze: 0xe8b8a0, az: 155, el: 26 },
  dusk: { sky: [0x24244c, 0x5c3c6c, 0xb85c5c, 0xf4a45c], cloud: [0xfcb468, 0xe07c58, 0x8c4c68, 0x4c3860], hills: [0x7c506c, 0x4c3c5c, 0x30304c], sun: 0xffa868, i: 1.35, amb: 0x46466c, haze: 0xb86c64, az: 25, el: 24 },
  night: { sky: [0x080c20, 0x101a38, 0x1c2c50, 0x30446c], cloud: [0x3c5078, 0x30446c, 0x1c2c50, 0x142040], hills: [0x1c2c4c, 0x142440, 0x0e1a30], sun: 0x90b0e8, i: .55, amb: 0x1c2844, haze: 0x24365c, az: 120, el: 45, stars: 1 },
  drought: { sky: [0xa87c4c, 0xcca468, 0xe4c88c, 0xf8e4b4], cloud: [0xf8e8c0, 0xf0d8a0, 0xd8b47c, 0xc4a068], hills: [0xcca878, 0xac8458, 0x8a6444], sun: 0xffe4b0, i: 1.6, amb: 0x90785c, haze: 0xe4c490, az: 100, el: 60, noCloud: 1, disc: 1 },
  bleak: { sky: [0x54484c, 0x7c6860, 0xa88c78, 0xc8ac90], cloud: [0xb8a08c, 0xa08878, 0x7c6860, 0x645458], hills: [0x94806f, 0x74625a, 0x544648], sun: 0xe8ccb0, i: 1.0, amb: 0x605860, haze: 0xb0988a, az: 140, el: 40 },
  rain: { sky: [0x26323e, 0x3a4c58, 0x566c74, 0x7c9490], cloud: [0x7c9094, 0x5c7078, 0x3c4c58, 0x2a3844], hills: [0x54706f, 0x3e5854, 0x2c423c], sun: 0xb8d0d0, i: .85, amb: 0x54666f, haze: 0x6c8488, az: 120, el: 55, heavy: 1 },
  room: { sky: [0x0c0a10, 0x0c0a10], hills: [], sun: 0x8098c8, i: .25, amb: 0x3a2e34, haze: 0x201820, az: 130, el: 50, inside: 1 },
};
const m = { ...MOOD[S.mood ?? 'day'], ...(S.light ?? {}) }, TOP = S.top ?? 104, V = createSlantView({ turn: S.turn ?? (S.mood === 'room' ? 0 : 24), slant: S.slant ?? .5, x: 0, y: 0, z: Z.WALL });
const stack = layerStack({ planes: 3, near: 0, sky: true, haze: { color: m.haze, from: .06, to: .3, limit: false } });
const LAYERS = stack.layers.map((l) => (l.finish ? { ...l, z: Z.WALL, finish: false } : l)), PLAY = LAYERS[LAYERS.length - 1].name;
const at = (x, y) => V.plan(x, y), box = ([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const scaled = (o, k) => (k === 1 ? o : JSON.parse(JSON.stringify(o), (key, v) => (typeof v === 'number' && !['edge', 'thick'].includes(key) ? v * k : v)));

const river = S.river && { bank: S.river.bank, low: S.river.low, at: (x, y) => S.river.pts.reduce((r, p, i, q) => (i && y >= q[i - 1][0] ? q[i - 1][1] + (p[1] - q[i - 1][1]) * (((t) => t * t * (3 - 2 * t))(Math.min(1, (y - q[i - 1][0]) / (p[0] - q[i - 1][0])))) : r), S.river.pts[0][1]), w: (y) => S.river.w[0] + (S.river.w[1] - S.river.w[0]) * (y - TOP) / (H - TOP) };
// a zone or crop is given in picture px: [x, y, long, deep] on the plan's own axes
const zoneBox = (z) => { const [a, b] = at(z.at[0], z.at[1]); return [a, b, a + z.at[2], b + z.at[3]]; };
const zones = (S.zones ?? []).map((z) => ({ ...z, poly: z.px ? z.px.map(([x, y]) => at(x, y)) : box(zoneBox(z)) }));

const stages = [
  { name: 'sky', paint(c) { const L = c.layers.sky; L.brush({ z: 1, occ: 0, emis: 0 }); const T = ramp(m.sky, 9), hor = Math.min(H, TOP + 26);
    skyGradient(L, 0, 0, L.w, hor, T, { curve: 1.1, seam: 5 }); L.rect(0, hor, L.w, L.h - hor, T[8]);
    if (m.stars) for (let i = 0; i < 120; i++) { const q = valueNoise(i * 5.3, 2, 8); L.rect((i * 211) % L.w, (i * 67 + (i % 7) * 13) % Math.max(20, hor - 40), 1, 1, q > .7 ? 0xf0f4ff : q > .45 ? 0xa8bce0 : 0x5c74a4); }
    if (m.disc) { for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) if (x * x + y * y < 170) L.rect((S.sunx ?? 360) + x, (S.suny ?? 34) + y, 1, 1, x * x + y * y < 110 ? 0xfffbe4 : 0xfcecc0); }
    if (!m.inside && !m.noCloud) { const P = new Plate(L.w, L.h); paintLobes(P, { laid: mottled({ cell: m.heavy ? [150, 40] : [96, 20], cover: m.heavy ? .8 : S.cloud ?? .36, belly: 4, fade: .1 }), box: [0, 4, L.w, Math.max(20, TOP - 8)], colors: [1, 2, 3, 4], sun: [1, .6], seed: S.seed ?? 5 }); P.flush(L, m.cloud); } } },
  { name: 'hills', paint(c) { if (m.inside) return; const s = (S.seed ?? 5) * 13;
    [['bg3', 0, 34, .0055, 22], ['bg2', 1, 18, .009, 14], ['bg1', 2, 6, .014, 9]].forEach(([n, i, up, fq, am]) => { const L = c.layers[n], T = ramp([m.hills[i]], 5, { spread: .1 }), z = LAYERS.find((l) => l.name === n).z;
      for (let x = 0; x < L.w; x++) { const e = valueNoise(x * fq, i * 9, s) * am * 1.6 + valueNoise(x * fq * 4, i, s + 2) * am * .5 - am * .6, y0 = Math.round(TOP - up * .7 - e * (S.hill ?? 1)), sl = valueNoise((x + 6) * fq, i * 9, s) - valueNoise(x * fq, i * 9, s);
        const tr = i > 0 ? Math.round(3 * valueNoise(x * .3, i, s + 5) * (valueNoise(x * .03, i, s + 6) > .45 ? 1.6 : .2)) : 0;
        for (let y = Math.max(0, y0 - tr); y < L.h; y++) { const d = y - y0, k = valueNoise(x * .05 + d * .05, d * .11, s + 7); L.brush({ z, occ: 0, emis: 0, nx: sl > 0 ? -.35 : .3, ny: -.45 }).rect(x, y, 1, 1, T[d < 0 ? 1 : (d < 2 ? 3 : k > .62 ? 3 : k < .3 ? 1 : 2)]); } } }); } },
  { name: 'ground', paint(c) { const L = c.layers[PLAY];
    if (m.inside) { // turn 0: one back wall across the picture, a floor of boards before it
      const wy = S.wallY ?? 128, [, wb] = at(0, wy); ground(L, V, { top: 0, seed: 3, zones: [{ kind: 'floor', dir: 'b', poly: [[-2000, -2000], [2000, -2000], [2000, 2000], [-2000, 2000]] }] });
      const wall = S.wall ?? 'plaster', put = (rows, x) => place(L, V, rows, [x, wb]); put([{ kind: 'box', at: [-10, -6, WW + 20, 0], h: S.tall ?? 150, material: wall }], 0);
      put([{ kind: 'box', at: [-10, 0, WW + 20, 2], h: [0, 5], material: 'beam' }, { kind: 'box', at: [-10, 0, WW + 20, 3], h: [S.beam ?? 86, (S.beam ?? 86) + 6], material: 'beam' }], 0);
      for (const x of S.posts ?? [8, 118, 236, 354, 464]) put([{ kind: 'box', at: [0, 0, 7, 3], h: [0, S.tall ?? 150], material: 'beam' }], x);
      for (const [x, lit] of S.windows ?? []) put([{ kind: 'box', at: [0, 0, 40, 2], h: [38, 76], material: 'beam' }, { kind: 'opening', face: 'b+', at: [3, 3, 18, 35], deep: 1, material: 'beam', back: lit ? 'glow' : 'nightpane' }, { kind: 'opening', face: 'b+', at: [22, 3, 37, 35], deep: 1, material: 'beam', back: lit ? 'glow' : 'nightpane' }], x);
      return; }
    ground(L, V, { top: TOP, seed: S.seed ?? 5, dry: S.dry ?? 0, zones, river }); } },
  { name: 'things', paint(c) { const L = c.layers[PLAY];
    for (const z of [...(S.zones ?? [])].filter((z) => z.crop).sort((p, q) => p.at[1] - q.at[1])) crop(L, V, zoneBox(z), { kind: z.crop, dry: z.dry, h: z.h ?? 9, step: z.step ?? 6 });
    const T = [...(S.things ?? []).map((t) => ({ y: t[2], t })), ...(S.trees ?? []).map((t) => ({ y: t[1], tr: t }))].sort((p, q) => p.y - q.y);
    for (const { t, tr } of T) { if (tr) tree(L, tr[0], tr[1], { dry: S.dry, ...(tr[2] ?? {}) }); else { const [n, x, y, o = {}, turn = 0] = t; place(L, V, scaled(BUILD[n]({ lit: S.lit, ...o }), o.k ?? S.k ?? 1), at(x, y), turn); } }
    bakeOcclusion(L, { floor: V.floor.z }); } },
];

const people = (S.people ?? []).map((p) => { const def = p.who ? CAST[p.who] : folk(p.side ?? 'O', p.k ?? 0), R = person(p.kid ? { ...def, kid: true } : def, p.size ?? S.size ?? 34, p.hold); return { p, R }; });
const base = { sky: { top: lin(m.sky[0]), bottom: lin(m.sky[m.sky.length - 1]) }, ambient: { near: lin(m.amb), far: lin(m.amb).map((v) => v * 1.5) }, sun: { color: lin(m.sun), intensity: m.i }, gi: { sky: lin(m.amb).map((v) => v * .5) }, bloom: { threshold: .95, halo: 0 }, lights: { dither: .02, floor: V.floor }, litClamp: 1, actorLight: m.inside ? .85 : .95 };
const ENV = withUrlEnv(stack.apply(mergeEnv(base, keyLight({ azimuth: m.az, elevation: m.el, face: m.inside ? 1 : .72 }))));
const order = createYSort((it) => it.row, V.floor.z, { rise: true });

/** nobody stands in a strict profile: a third of the way round to us */
const turned = (d, walk) => { const lo = walk ? 18 : 38; return d < 0 || d > 180 ? d : d < 90 ? Math.max(d, lo) : Math.min(d, 180 - lo); };
function flame(ui, x, y, w, h, t) { const T = [0xb8381c, 0xf07028, 0xffb03c, 0xfff0a0]; T.forEach((c, i) => { const k = 1 - i * .24, ww = w * k; for (let dx = -ww / 2; dx <= ww / 2; dx++) { const n = valueNoise((dx + i * 9) * .35, t * 5 + 3, 6), hh = h * k * (1 - (dx / (ww / 2 + 1)) ** 2) * (.55 + n * .75); ui.rect(Math.round(x + dx), Math.round(y - hh), 1, Math.max(1, Math.round(hh)), c, 1); } }); }

/** what drifts, falls and glints: drawn over the picture in world px */
function air(ui, t, cx, cy) {
  const h = (i, k) => valueNoise(i * 7.7, k, 3);
  if (river) for (let i = 0; i < (S.glints ?? 26); i++) { const sp = 7 + h(i, 1) * 9, y = TOP + 6 + ((i * 41.3 + t * sp) % (WH - TOP - 6)), w = river.w(y) - 4; if (w < 2) continue; const x = river.at(0, y) + (h(i, 2) - .5) * 1.7 * w, on = Math.sin(t * 2 + i * 2.1); if (on > -.2) ui.rect(Math.round(x), Math.round(y), 2 + Math.round(w * .12 * h(i, 4)), 1, 0xe4f8f0, .3 + .35 * on); }
  if (S.rain) for (let i = 0; i < S.rain; i++) { const k = h(i, 1), x = (i * 97.3 + t * 60) % W, y = (i * 53.1 + t * 300) % H, n = 4 + Math.round(k * 5); ui.rect(cx + Math.round(x), cy + Math.round(y), 1, n, k > .6 ? 0xc4dce0 : 0x84a4b0, k > .6 ? .6 : .4); }
  if (S.dust) for (let i = 0; i < S.dust * 2; i++) { const k = h(i, 1), x = (i * 83.7 + t * (24 + k * 60)) % (W + 20) - 10, y = TOP + (i * 29.3 % (H - TOP)) + Math.sin(t * 1.3 + i) * 4; ui.rect(cx + Math.round(x), cy + Math.round(y), k > .8 ? 11 : k > .4 ? 6 : 3, 1, k > .4 ? 0xfff6dc : 0x9c7040, .35 + .35 * k); }
  for (let i = 0; i < (S.birds ?? 0); i++) { const x = (i * 37 + (S.birdx ?? 40) + t * (15 + i % 3)) % (W + 60) - 30, y = 28 + i * 7 % 23 + Math.sin(t * .7 + i) * 3, f = Math.floor(t * 7 + i * 1.7) % 4, d = f === 0 ? -1 : f === 2 ? 1 : 0, X = cx + Math.round(x), Y = Math.round(y); ui.rect(X - 2, Y + d, 2, 1, 0x28304c, .85); ui.rect(X, Y, 1, 1, 0x28304c, .85); ui.rect(X + 1, Y + d, 2, 1, 0x28304c, .85); }
  if (S.border) { const [a, b] = S.border, gone = t > b; if (!gone || (t < b + .9 && Math.floor(t * 9) % 2)) for (let y = TOP + 4; y < WH; y += 9) { const x = Math.round(river.at(0, y)); ui.rect(x - 1, y, 3, 6, gone ? 0xffffff : 0xff5a48, .95); } }
  if (S.sway) for (const z of (S.zones ?? []).filter((z) => z.crop === 'wheat' && !z.dry)) for (let i = 0; i < z.at[2] * z.at[3] / 90; i++) { const [a, b] = at(z.at[0], z.at[1]), u = h(i, 7) * z.at[2], v = h(i, 9) * z.at[3], on = Math.sin(t * 2.2 - (u + v) * .06); if (on > .55) { const [x, y] = V.pt(a + u, b + v, 9); ui.rect(Math.round(x), Math.round(y), 2, 1, 0xfff0a8, .7); } }
}

const scene = (app) => ({
  camera: { x: 0, y: 0, interp(_, out) { [out.x, out.y] = camAt(app.renderer?.time ?? 0); } },
  enter() { const baked = bakeScene({ layers: LAYERS, stages, view: [W, H], size: [WW, WH], seed: 7 }); app.renderer.setEnvironment(ENV); app.setLayers(baked); },
  render(r) {
    for (const l of S.lamps ?? []) r.addLight({ x: l[0], y: l[1], color: lin(l[3] ?? 0xffb060), intensity: (l[4] ?? 1) * (l[6] ? 1 + l[6] * (valueNoise(Math.floor(r.time * 12) * .55, l[0], 4) - .5) : 1), radius: l[2] ?? 90, kind: 'point', soft: true, lift: l[5] ?? 14 });
    const t = r.time, tq = Math.floor(t * 12 + 1e-4) / 12; // people move on twos
    const items = people.map(({ p, R }, i) => { const now = { ...p }; let act0 = 0, was = null; for (const [t0, v] of p.acts ?? []) if (t >= t0) { was = now.do; Object.assign(now, v); act0 = t0; }
      let x = p.x, y = p.y, walk = false, dist = 0;
      if (p.path) { [x, y] = along(p.path, t, false).map(Math.round); const [x2, y2] = along(p.path, tq + .1, false), [x1, y1] = along(p.path, tq, false); walk = Math.hypot(x2 - x1, y2 - y1) > .15; if (walk) { const [xs, ys] = p.path[0].slice(1), [xn, yn] = along(p.path, tq, false); dist = Math.hypot(xn - xs, yn - ys); now.face = x2 >= x1 ? 0 : 180; } }
      if (now.gone) return null;
      const [a, b] = at(x, y), sz = p.size ?? S.size ?? 34; return { row: V.row(a, b), draw(rr) {
      R.heading = turned(now.face ?? 0, walk) * Math.PI / 180; R.set(walk ? 'walk' : now.legs ?? 'stand', walk ? (dist / (sz * (p.kid ? .5 : .72)) + i * .37) % 1 : now.stride ?? .12);
      const beat = Math.sin((tq * (now.do === 'clap' ? 2.4 : .8) + i * .31) * 6.283), k = (now.amt ?? 1) * (p.acts && act0 ? Math.min(1, (tq - act0 + .083) * 4) : 1); for (const g of now.do ? [now.do].flat() : []) R.set(g, k, { aim: now.aim, side: now.arm ?? 1, beat });
      Object.assign(R.pose, now.pose ?? {}); R.pose.breath = Math.sin(tq * 1.9 + i * 1.7); R.pose.blink = (tq + i * 1.13) % 3.7 < .1 ? 1 : 0; if (now.talk) R.pose.nod = (now.pose?.nod ?? 0) + .07 * Math.max(0, Math.sin(tq * 9)) * (Math.sin(tq * 2.3) > -.3 ? 1 : 0);
      R.build(); R.draw(rr, x, y); } }; }).filter(Boolean);
    order.draw(r, items);
  },
  drawUi(ui0) { const t = app.renderer?.time ?? 0, [cx, cy] = camAt(t), ui = { rect: (x, y, w, h, c, a = 1) => { if (x - cx < W && x - cx + w > 0) ui0.rect(x - cx, y - cy, w, h, c, a); } };
    air(ui, t, cx, cy);
    for (const f of S.flames ?? []) flame(ui, f[0], f[1], f[2] ?? 14, f[3] ?? 18, t);
    for (const [x, y, n = 6] of S.smoke ?? []) for (let i = 0; i < n * 3; i++) { const k = i / n / 3, q = valueNoise(i * 1.3 + t, 4, 2); ui.rect(Math.round(x + k * 14 + (q - .5) * 8), Math.round(y - k * 34), 2 + Math.round(k * 4), 2, 0xd8d0c8, .34 * (1 - k)); }
    overlay(ui0, S.ui ?? [], t); if (S.from !== undefined) subtitle(ui0, SUBS, START + t, S.tag); },
  inspect: () => ({ shot: id }), boxes: () => people.map(({ p }, i) => ({ name: 'p' + i, x: p.x - 12, y: p.y - (p.size ?? S.size ?? 34), w: 24, h: p.size ?? S.size ?? 34 })),
});
const app = await createApp({ canvas: document.getElementById('view'), width: W, height: H, seed: 7, rendererOptions: { depth: stack.depth }, scenes: { main: scene }, initial: 'main' });
app.start();
