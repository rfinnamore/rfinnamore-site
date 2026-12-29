// boards.mjs name[,name]|all --out x.png --cols n --scale k [--safe]: the pictures of art/frames.js. all is c1..c7 and s01..s10
import { spawnSync } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { dirname } from 'node:path';
import { Stage } from './art/stage.js'; import { FRAMES, safe } from './art/frames.js';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, W = 270, H = 480, names = process.argv[2] === 'all' ? Object.keys(FRAMES) : process.argv[2].split(','), cols = +arg('cols', names.length), out = arg('out', 'out/x.png'), k = arg('scale', 4);
mkdirSync(dirname(out), { recursive: true });
const buf = Buffer.concat(names.map((n) => { const S = new Stage(W, H), b = Buffer.alloc(W * H * 3); FRAMES[n](S); if (process.argv.includes('--safe')) safe(S); for (let i = 0; i < W * H; i++) { const c = S.c[i]; b[i * 3] = c >> 16; b[i * 3 + 1] = c >> 8; b[i * 3 + 2] = c; } return b; }));
const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', '1', '-i', '-', '-vf', `scale=iw*${k}:ih*${k}:flags=neighbor,tile=${cols}x${Math.ceil(names.length / cols)}:padding=${names.length > 1 ? 4 : 0}`, '-frames:v', '1', out], { input: buf, maxBuffer: 1e9 });
if (r.status) { console.log(r.stderr.toString()); process.exit(1); } console.log(names.length, '->', out);
