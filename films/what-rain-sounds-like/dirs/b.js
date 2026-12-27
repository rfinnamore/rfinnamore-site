// B. THE LAMP IN THE DARK. Night, low key: a nave of cloud with one light in it. When the eye dims, heaven dims.
import { layerStack, rampFrom, skyGradient, starField, mixHex, hash2 } from '../engine/pixelcore.js'; import { paintLobes } from '../engine/lobes.js';
import { heaped } from '../engine/lobes/heaped.js'; import { Plate } from '../engine/paint/plate.js';
import { Canvas } from '../art/canvas.js'; import { angelB } from '../art/angel_b.js'; import { ghost } from '../art/ghost.js'; import { drawLines } from '../art/text.js';
const SKY = rampFrom([0x080922, 0x0f1138, 0x1a1a54, 0x2c2470, 0x4a2f82], 8), STAR = [0x4a4c90, 0x8c8cd0, 0xe6e2ff];
const FARC = [0x141440, 0x1e1b56, 0x32266c, 0x553080, 0x8a4280], MIDC = [0x0c0c2c, 0x15143f, 0x241d58, 0x43296f, 0x7c3b72, 0xbe5c62, 0xf09a5c], FLOOR = [0x0b0b28, 0x14133c, 0x241e58, 0x46306f, 0x86466f, 0xd07c62, 0xf8bc74, 0xffe6ac];
export const BLUE = [0x142a7c, 0x2450ae, 0x3f7cd8, 0x66aaf2, 0x9ad2ff, 0xcdeeff, 0xf4fdff];
export function create({ W, H }) {
  const AX = 135, AY = 158, stack = layerStack({ planes: 3, near: 1, sky: true, haze: { color: 0x101030, to: 0.1 } }), Zs = Object.fromEntries(stack.planes.map((p) => [p.name, p.z]));
  const angel = new Canvas(W, H), gh = new Canvas(W, H);
  const bank = (L, z, seed, places, colors, RAMP, sun, { fall, at, sq, ...h } = {}) => { const P = new Plate(L.w, L.h), off = Math.round((L.w - W) / 2); L.brush({ z, mat: { unlit: true } }); paintLobes(P, { laid: heaped({ places: places.map(([x, y, w, h]) => [x + off, y, w, h]), puff: 5, flat: 2, front: 0.15, soak: [7, 24], ...h }), colors, sun, seed });
    // the lamp is the only light: every step of distance costs a step of tone, along a border that follows the lumps
    if (fall) for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) { const v = P.get(x, y); if (!v) continue; const d = at ? Math.hypot((x - off - at[0]) * (sq ?? 1), y - at[1]) : Math.hypot(x - off - AX, y - AY); P.put(x, y, Math.max(1, v - Math.max(0, Math.floor((d - fall[0]) / fall[1] + hash2(x >> 3, y >> 2, seed) * 0.5)))); }
    P.flush(L, RAMP); };
  const stages = [{ name: 'sky', paint(ctx) {
    const S = ctx.layers.sky, off = Math.round((S.w - W) / 2); S.brush({ mat: { unlit: true } });
    skyGradient(S, 0, 0, S.w, H, SKY, { seam: 2, warp: 6, curve: 1.2, glow: { x: AX + off, y: AY + 30, r: 170, ry: 200, steps: 2.4 }, seed: 5 });
    starField(S, 0, 0, S.w, 210, STAR, { density: 9, seed: 4 });
  } }, { name: 'nave', paint(ctx) {
    bank(ctx.layers.bg3, Zs.bg3, 5, [[40, 400, 120, 150], [235, 400, 130, 170], [135, 400, 150, 70]], [5, 4, 3, 2, 1], FARC, [0, 1], { puff: 4, fall: [130, 42] });
    bank(ctx.layers.bg2, Zs.bg2, 9, [[-14, 430, 110, 330], [6, 430, 90, 170]], [7, 6, 5, 4, 3, 2, 1], MIDC, [-1, 0.35], { fall: [66, 30] });
    bank(ctx.layers.bg2, Zs.bg2, 12, [[286, 430, 112, 350], [262, 430, 90, 190]], [7, 6, 5, 4, 3, 2, 1], MIDC, [1, 0.35], { fall: [66, 30] });
  } }, { name: 'floor', paint(ctx) {
    const L = ctx.layers.surface; bank(L, 0.44, 23, [[135, 480, 330, 118], [70, 480, 170, 98], [215, 480, 170, 92]], [8, 7, 6, 5, 4, 3, 2], FLOOR, [0.05, 1], { front: 0.1, soak: [5, 18], flat: 1, fall: [22, 17], at: [118, 384], sq: 0.62 });
    bank(ctx.layers.fore, 0.14, 31, [[0, 500, 170, 70], [262, 500, 180, 86], [135, 500, 160, 40]], [3, 2, 1], FLOOR, [0, 1], { puff: 6 });
  } }];
  const env = stack.apply({ ambient: { near: [1, 1, 1], far: [1, 1, 1] }, sun: { enabled: false }, fog: { density: 0 }, bloom: { threshold: 0.8, halo: 0.15, intensity: 1.4 }, grade: { shoulder: 0.95 } });
  return { layers: stack.layers, depth: stack.depth, stages, env, boxes: [{ name: 'angel', x: 20, y: 40, w: 230, h: 270, hero: true }, { name: 'ghost', x: 90, y: 290, w: 80, h: 90 }],
    render(r) {
      angel.clear(); angelB(angel, { cx: AX, cy: AY, look: [-2, 9], pupil: 12, open: 0.86, reflect: [0x2450ae, 0x66aaf2] });
      gh.clear(); ghost(gh, { x: 118, y: 322, s: 1.45, back: true, turn: 0.2, BLUE, WARM: [0x9ad2ff, 0xffd89a, 0xfff2cc], INK, light: [0.25, -1], hands: [[-11, 4], [11, 4]], lean: 0.1, tail: [[0, 31, 5.6], [2, 38, 3.8], [6, 43, 2.3], [11, 45, 1]] });
      const fx = r.fx, draw = (C, z) => { fx.style({ blend: 'alpha', lit: false, gain: 1, z }); C.runs((x, y, w, c, a) => fx.rect(x, y, w, 1, c, a)); };
      fx.style({ blend: 'add', lit: false, gain: 1, z: 0.6 }); fx.glow(AX, AY, 165, 0xff7466, 0.32, 1.6);
      draw(angel, 0.6);
      fx.style({ blend: 'add', gain: 1, z: 0.3 });
      for (const [w0, w1, c, k] of [[20, 66, 0xff9468, 0.13], [10, 38, 0xffb478, 0.15]]) for (let y = AY + 36; y < 388; y++) { const q = (y - AY - 36) / (388 - AY - 36), m = AX - 15 * q, w = Math.round(w0 + (w1 - w0) * q - (y > 380 ? (y - 380) ** 1.6 / 2 : 0)); fx.rect(Math.round(m - w), y, 2 * w, 1, c, k * (1 - Math.floor(q * 6) / 6 * 0.45)); }   // the look itself, falling on the floor
      draw(gh, 0.2);
      fx.style({ blend: 'add', gain: 1, z: 0.2 }); fx.glow(118, 336, 46, 0x3c78ff, 0.35, 1.7);
      for (let k = 0; k < 26; k++) fx.rect(Math.floor(AX - 60 + hash2(k, 1) * 120), Math.floor(AY + 50 + hash2(k, 2) * 180), 1 + (k % 3 === 0), 1 + (k % 3 === 0), 0xffd48a, 0.55);
    },
    ui(ui) { drawLines((x, y, w, h, c) => ui.rect(x, y, w, h, c), ['How could I desire', 'more than this?'], 135, 54, { color: 0xa8dcff, outline: 0x070820, lead: 15 }); },
  };
}
const INK = 0x0c0820;
