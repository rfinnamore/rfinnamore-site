// A. THE STILL WATER. Pearl dawn, high key: one flat endless mirror, everything in it twice, nothing moving.
import { layerStack, rampFrom, skyGradient, mixHex, hash2 } from '../engine/pixelcore.js'; import { paintLobes } from '../engine/lobes.js';
import { heaped } from '../engine/lobes/heaped.js'; import { mottled } from '../engine/lobes/mottled.js'; import { Plate } from '../engine/paint/plate.js';
import { Canvas, clamp } from '../art/canvas.js'; import { angelA } from '../art/angel_a.js'; import { ghost } from '../art/ghost.js'; import { drawLines } from '../art/text.js';
const SKY = rampFrom([0x5f86d0, 0x8fa6e4, 0xbcb4e4, 0xe6bfdc, 0xf9cfc8, 0xffe6c0, 0xfff4d6], 12);
const CLOUD = [0x7c78b8, 0x9c90c8, 0xc2a8d4, 0xe6c4d8, 0xfadccf, 0xfff0d8, 0xfffbee];
const STONE = [0x8f78bc, 0xb794c8, 0xe8bccc, 0xfff4e4];
export const BLUE = [0x2c4a9c, 0x3f69bd, 0x5a8cd8, 0x7db0ea, 0xa6d0f6, 0xcfe9fd, 0xf2fbff];
/** an open gate on the water, h px high; the row of them runs back to the horizon: one for every time a soul has left */
function gate(L, cx, y, h, z) {
  L.brush({ z, mat: { unlit: true } }); const [D, M, B, T] = STONE, w = Math.max(3, Math.round(h * 0.23)), t = Math.max(1, Math.round(h * 0.085)), spring = h - w - t;
  for (let j = 0; j < h; j++) for (let i = -w - t; i <= w + t; i++) { const up = j - spring, r = Math.hypot(i, Math.max(0, up)), out = up > 0 ? r <= w + t + 0.3 : true, inn = up > 0 ? r < w : Math.abs(i) < w; if (!out) continue;
    if (inn) continue;
    L.put(cx + i, y - 1 - j, t < 2 ? M : r > w + t - 0.9 && i < w ? (i < 0 ? T : B) : i > 0 ? (r < w + 1 ? D : M) : r < w + 1 ? M : B); }
  if (t > 1) { L.rect(cx - w - t - 1, y - 2, t + 2, 2, B); L.rect(cx + w - 1, y - 2, t + 2, 2, M); L.rect(cx - w - t - 1, y - spring - 1, t + 2, 1, T); L.rect(cx + w - 1, y - spring - 1, t + 2, 1, B); }
}
/** what the water makes of a colour d px under the line: rose near it, blue where one looks down into it */
const deep = (c, d) => mixHex(mixHex(c, 0xb884c8, Math.max(0.06, 0.24 - d / 500)), 0x3f56b0, clamp(0.06 + d / 270, 0, 0.62));
export function create({ W, H }) {
  const LINE = 312, AX = 142, AY = 176, stack = layerStack({ planes: 3, near: 1, sky: true, haze: { color: 0xfff0e0, to: 0.1 } }), Zs = Object.fromEntries(stack.planes.map((p) => [p.name, p.z]));
  const angel = new Canvas(W, H), gh = new Canvas(W, H);
  const bank = (L, z, seed, places, colors, o) => { const P = new Plate(L.w, L.h), off = Math.round((L.w - W) / 2); L.brush({ z, mat: { unlit: true } }); paintLobes(P, { laid: heaped({ places: places.map(([x, y, w, h]) => [x + off, y, w, h]), puff: 5, flat: 3, front: o.front ?? 0.35, soak: o.soak ?? [9, 30] }), colors, sun: o.sun ?? [0.2, 1], seed }); P.flush(L, CLOUD); };
  const stages = [{ name: 'sky', paint(ctx) {
    const S = ctx.layers.sky, off = Math.round((S.w - W) / 2); S.brush({ mat: { unlit: true } });
    skyGradient(S, 0, 0, S.w, LINE, SKY, { seam: 2, warp: 4, glow: { x: AX + off, y: 230, r: 150, ry: 170, steps: 2.6 }, seed: 5 });
    const P = new Plate(S.w, S.h);
    paintLobes(P, { laid: mottled({ cover: 0.22, cell: [150, 8] }), box: [0, 88, S.w, 90], colors: [6, 5, 5, 4], sun: [0, -1], seed: 11 }); P.flush(S, CLOUD);
  } }, { name: 'far', paint(ctx) {
    bank(ctx.layers.bg3, Zs.bg3, 21, [[60, LINE, 130, 40], [135, LINE, 150, 24], [215, LINE, 140, 48]], [6, 5, 4], { puff: 4 });
    bank(ctx.layers.bg2, Zs.bg2, 8, [[-2, LINE, 118, 146], [44, LINE, 70, 62]], [7, 6, 5, 4, 3], { sun: [-0.9, 1], front: 0.25, soak: [8, 26] });
    bank(ctx.layers.bg2, Zs.bg2, 14, [[288, LINE, 100, 176], [250, LINE, 52, 40]], [7, 6, 5, 4, 3], { sun: [0.9, 1], front: 0.25, soak: [8, 26] });
    const L = ctx.layers.bg2, o = Math.round((L.w - W) / 2); for (const [x, h] of [[118, 7], [123, 11], [131, 17], [144, 27], [165, 44], [202, 74]]) gate(L, x + o, LINE, h, Zs.bg2 - 0.02);
  } }, { name: 'water', paint(ctx) {
    for (const n of ['sky', 'bg3', 'bg2']) { const L = ctx.layers[n]; L.brush({ z: n === 'sky' ? 1 : Zs[n], mat: { unlit: true }, ztest: false });
      for (let y = LINE; y < H; y++) { const d = y - LINE, src = LINE - 1 - d; if (src < 0) break;
        for (let x = 0; x < L.w; x++) { const wob = hash2(y, (x + y * 3) >> 5, 3) < 0.08 + d / 700 ? 1 : 0, sx = clamp(x + wob, 0, L.w - 1); if (!L.has(sx, src)) continue;
          L.put(x, y, deep(L.colorAt(sx, src), d)); } }
      L.brush({ ztest: true }); }
  } }, { name: 'near', paint(ctx) {
    const L = ctx.layers.fore; bank(L, 0.14, 31, [[-6, 494, 120, 44], [276, 494, 130, 62]], [4, 3, 2, 1], { puff: 6 });
  } }];
  const env = stack.apply({ ambient: { near: [1, 1, 1], far: [1, 1, 1] }, sun: { enabled: false }, fog: { density: 0 }, bloom: { threshold: 0.92, halo: 0.1, intensity: 1.2 }, grade: { shoulder: 0.95 } });
  return { layers: stack.layers, depth: stack.depth, stages, env, boxes: [{ name: 'angel', x: 40, y: 80, w: 200, h: 200, hero: true }, { name: 'ghost', x: 40, y: 245, w: 50, h: 66 }],
    render(r) {
      angel.clear(); angelA(angel, { cx: AX, cy: AY, look: [-6, 6], reflect: [0x3f69bd, 0x7db0ea] });
      gh.clear(); ghost(gh, { x: 58, y: 251, s: 1.3, turn: 1, up: 0.9, mouth: 'flat', BLUE, WARM: [0xa6d0f6, 0xffe2c0, 0xfff6e0], INK: 0x1c2458, light: [0.8, -0.6], hands: [[-9, 6], [10, 1]] });
      const fx = r.fx; fx.style({ blend: 'add', lit: false, gain: 1, z: 0.6 }); fx.glow(AX, AY, 135, 0xffd0a0, 0.3, 1.8);
      fx.style({ blend: 'alpha', z: 0.3 });
      const draw = (C) => C.runs((x, y, w, c, a) => fx.rect(x, y, w, 1, c, a));
      const dip = (C, k) => C.runs((x, y, w, c, a) => { const yy = 2 * LINE - 1 - y, d = yy - LINE; if (y < LINE && yy < H) fx.rect(x + (hash2(yy, 9, 1) < 0.1 + d / 500 ? 1 : 0), yy, w, 1, deep(c, d), a * k); });
      dip(angel, 0.8); dip(gh, 0.75);
      for (let k = 0; k < 20; k++) { const y = LINE + 3 + Math.floor(hash2(k, 7, 1) ** 1.6 * 150), w = 8 + Math.floor((y - LINE) / 5 + hash2(k, 5) * 16); fx.rect(Math.floor(hash2(k, 8, 1) * W), y, w, 1, 0xfff4e4, 0.45); }
      draw(angel); draw(gh);
    },
    ui(ui) { drawLines((x, y, w, h, c) => ui.rect(x, y, w, h, c), ['How could I desire', 'more than this?'], 135, 54, { color: 0xe2f4ff, outline: 0x25357e, lead: 15 }); },
  };
}
