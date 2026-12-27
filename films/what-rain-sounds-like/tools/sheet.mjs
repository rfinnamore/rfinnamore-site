// draws canvases on a flat ground without the engine: node tools/sheet.mjs <module.js> <out.png> [scale]. The module exports draw(C) and SIZE, BG
import { saveImage } from '/home/user/xikhar/pixelcore/skills/pixelcore/scripts/lib/image.mjs';
import { Canvas } from '../art/canvas.js'; import path from 'node:path';
const [m, out, sc = '3'] = process.argv.slice(2), M = await import(path.resolve(m)), [W, H] = M.SIZE, k = +sc, C = new Canvas(W, H);
M.draw(C); const d = new Uint8ClampedArray(W * k * H * k * 4);
for (let y = 0; y < H * k; y++) for (let x = 0; x < W * k; x++) { const i = ((y / k) | 0) * W + ((x / k) | 0), b = typeof M.BG === 'function' ? M.BG((x / k) | 0, (y / k) | 0) : M.BG, a = C.c[i] < 0 ? 0 : C.a[i], c = C.c[i], o = (y * W * k + x) * 4;
  for (let s = 0; s < 3; s++) { const sh = 16 - 8 * s; d[o + s] = ((b >> sh) & 255) * (1 - a) + ((c >> sh) & 255) * a; } d[o + 3] = 255; }
saveImage(out, { width: W * k, height: H * k, data: d });
