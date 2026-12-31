// Draws shots of world/film.js to lossless clips, several at once, then joins them.
//   node render.mjs <out folder> [shot ids or prefixes…]     needs pixelcore's scripts (PIXELCORE=<skill folder>) and ffmpeg
// A shot whose clip is newer than nothing is skipped only with --keep, so one shot can be redone without the rest.
import { spawn, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), K = process.env.PIXELCORE ?? path.join(os.homedir(), '.claude/skills/pixelcore'), FPS = 24;
const args = process.argv.slice(2);
if (args[0] === '--one') { // child: one part of one shot, raw frames into ffmpeg
  const [, id, from, a, b, out] = args; console.warn = () => {}; const { drawPage } = await import(pathToFileURL(path.join(K, 'scripts/preview.mjs')).href);
  const p = await drawPage(path.join(HERE, 'world/main.js'), { params: 'shot=' + id, timeout: 100000 });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', id[0] === 'v' ? '270x480' : '480x270', '-r', String(FPS), '-i', '-', '-c:v', 'libx264rgb', '-qp', '0', '-preset', 'veryfast', '-threads', '1', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  if (+a / FPS > +from) await p.frame({ t: Math.max(0, (+a - 1) / FPS - +from) }); // the camera follows the clock of the frame before, so a part starts one frame early
  for (let f = +a; f < +b; f++) { await p.frame({ t: f / FPS - +from }); const v = p.view('final'); if (!ff.stdin.write(Buffer.from(v.data))) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); await p.stop(); process.exit(0);
}
const out = path.resolve(args[0]), want = args.slice(1).filter((a) => a[0] !== '-'), keep = args.includes('--keep'), FILM = [...(await import('./world/film.js')).FILM, ...(await import('./world/short.js')).SHORT, ...(await import('./world/short-b.js')).SHORTB, ...(await import('./world/short-c.js')).SHORTC]; fs.mkdirSync(out, { recursive: true });
const PART = 72, jobs = []; for (const s of FILM) { if (want.length ? !want.some((w) => s.id.startsWith(w)) : s.id[0] === 'v') continue; const a = Math.round(s.from * FPS), b = Math.round(s.to * FPS); for (let i = a, n = 0; i < b; i += PART, n++) { const f = path.join(out, `${s.id}.${n}.mkv`); if (!keep || !fs.existsSync(f)) jobs.push({ id: s.id, from: s.from, a: i, b: Math.min(b, i + PART), f }); } if (!keep) for (const f of fs.readdirSync(out)) if (f.startsWith(s.id + '.')) fs.unlinkSync(path.join(out, f)); }
const total = jobs.reduce((s, j) => s + j.b - j.a, 0); let done = 0, bad = 0; const t0 = Date.now(), N = Math.max(1, Math.min(4, os.cpus().length));
console.log(`${jobs.length} parts, ${total} frames, ${N} at once`);
const work = async () => { for (let j; (j = jobs.shift());) { const tmp = j.f.replace('.mkv', '.part.mkv'), code = await new Promise((r) => spawn(process.execPath, [fileURLToPath(import.meta.url), '--one', j.id, String(j.from), String(j.a), String(j.b), tmp], { stdio: ['ignore', 'ignore', 'inherit'] }).on('close', r)); if (code) { bad++; console.log('FAILED', j.id, j.a); } else fs.renameSync(tmp, j.f); done += j.b - j.a; console.log(`${done}/${total} frames, ${Math.round((Date.now() - t0) / 1000)} s`); } };
await Promise.all(Array.from({ length: N }, work)); process.exit(bad ? 1 : 0);
