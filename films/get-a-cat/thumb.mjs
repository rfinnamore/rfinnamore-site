// thumb.mjs [out.png]: the cover. The cat is calm; nobody else is
import { spawnSync } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { dirname } from 'node:path';
import { Stage } from './art/stage.js'; import { sky, shoot } from './art/blocks.js'; import { kid, cat, creeper } from './art/cast.js'; import { home, halo } from './art/sets.js'; import { DAY, lights } from './art/frames.js'; import { drawLines, widthOf } from './art/text.js'; import { px } from './film/fx.js';
const S = new Stage(270, 480), out = process.argv[2] ?? 'out/thumbnail.png'; mkdirSync(dirname(out), { recursive: true });
sky(S, DAY, { sun: [40, 100, 14], clouds: 6 }); shoot(S, { at: [0, 1.45, -3], yaw: -0.12, pitch: -0.2, k: 60, sx: 135, sy: 306 }); S.light = lights.day; home().draw(S);
creeper(S, { at: [1.05, 0, -1.6], yaw: -0.12, s: 1.45, t: 0.3, fuse: 0.8, eyes: 'worried', mouth: 'big' });
kid(S, { at: [-1.1, 0, -2.0], yaw: 0.2, s: 1.15, singed: true, soot: 0.2, arms: [{ rz: 2.5 }, { rz: 2.5 }], face: { eyes: 'wide', mouth: 'shout', look: 1 } });
cat(S, { at: [0.0, 0, -3.9], yaw: 0.05, pose: 'loaf', eyes: 'half', s: 2.1 });
S.contour(0.4, 0.2, 1e7); halo(S, [1.05, 2.9, -1.6], 60, 0xffc040, 0.5);
const line = (s, y, k, c) => { for (const g of [4, 0]) drawLines((x, v, w, h, col) => px(S, x * k + 135 - g, v * k + y - g, w * k + g * 2, h * k + g * 2 + (g ? 3 : 0), col), [s], 0, 0, { color: g ? 0x140c34 : c, outline: null }); };
line('just get', 98, 4, 0xfffaf0); line('a cat', 156, 6, 0xffdc58);
const b = Buffer.alloc(270 * 480 * 3); S.c.forEach((c, i) => { b[i * 3] = c >> 16; b[i * 3 + 1] = c >> 8; b[i * 3 + 2] = c; });
const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '270x480', '-i', '-', '-vf', 'scale=1080:1920:flags=neighbor', '-frames:v', '1', out], { input: b }); if (r.status) throw new Error(r.stderr);
