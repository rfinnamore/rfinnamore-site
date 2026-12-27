// voices.mjs: recorded lines into the film. Put takes in film/voices/raw/<id>.(mp3|wav|m4a|ogg), one a page of script.js (chuckle too), run this, render again.
// --list prints every id with its speaker and words. Each take is trimmed, levelled and measured; its length then sets the film's timing.
import { execFileSync } from 'node:child_process'; import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const D = new URL('./voices/', import.meta.url).pathname;
if (process.argv.includes('--list')) { const { LINES } = await import('./script.js'); for (const l of LINES) console.log(l.id.padEnd(9), l.who.padEnd(6), l.lines.join(' ')); process.exit(); }
const out = {}, raw = existsSync(`${D}raw`) ? readdirSync(`${D}raw`) : [];
for (const f of raw) { const id = f.replace(/\.\w+$/, ''), to = `${D}${id}.wav`, cut = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02';
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${D}raw/${f}`, '-af', `${cut},areverse,${cut},areverse,highpass=f=80`, '-ac', '1', '-ar', '44100', '-c:a', 'pcm_s16le', '-bitexact', to]);
  const w = readFileSync(to), s = w.indexOf('data') + 8, n = (w.length - s) >> 1, x = Float32Array.from({ length: n }, (_, i) => w.readInt16LE(s + i * 2) / 32768), H = 1470, env = []; for (let i = 0; i < n; i += H) { let e = 0; for (let j = i; j < Math.min(n, i + H); j++) e += x[j] * x[j]; env.push(Math.sqrt(e / H)); }
  const loud = [...env].sort((a, b) => a - b)[Math.floor(env.length * 0.85)] || 1e-6;   // for the mouth and the wings: the take as it was played
  // for the ear: a whisper and a shout brought near each other, then every take equally loud where speech lives
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', to, '-af', 'acompressor=threshold=-30dB:ratio=3:attack=4:release=90,aresample=44100', '-ac', '1', '-c:a', 'pcm_s16le', '-bitexact', `${D}tmp.wav`]);
  const c = readFileSync(`${D}tmp.wav`), cs = c.indexOf('data') + 8, m = Math.min(n, (c.length - cs) >> 1), y = Float32Array.from({ length: n }, (_, i) => (i < m ? c.readInt16LE(cs + i * 2) / 32768 : 0)), blocks = []; rmSync(`${D}tmp.wav`);
  let lp = 0, e = 0; for (let i = 0; i < n; i++) { lp += 0.045 * (y[i] - lp); e += (y[i] - lp) ** 2; if (i % 4410 === 4409) { blocks.push(e / 4410); e = 0; } }
  const top = Math.max(...blocks), on = blocks.filter((v) => v > top * 0.03), g = 0.085 / Math.sqrt(on.reduce((q, v) => q + v, 0) / on.length || 1); for (let i = 0; i < n; i++) w.writeInt16LE(Math.round(Math.tanh(y[i] * g) * 32767), s + i * 2); writeFileSync(to, w);
  out[id] = { len: +(n / 44100).toFixed(3), env: env.map((e) => +Math.min(1, e / loud).toFixed(2)) }; }
writeFileSync(`${D}index.json`, JSON.stringify(out)); console.log(`${raw.length} takes, ${Object.values(out).reduce((a, v) => a + v.len, 0).toFixed(1)} s of voice`);
