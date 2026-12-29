// check.mjs: every frame against the solution and the brief. Exits 1 on the first kind of thing that is wrong.
import { Stage } from '../art/stage.js'; import { frame } from './film.js'; import { LINES, PAGES, CUT, AT, END, left } from './script.js';
const bad = [], ok = (c, m) => { if (!c) bad.push(m); }, S = new Stage(270, 480), at = (t) => { frame(S, t); return Int32Array.from(S.c); }, diff = (a, b) => a.reduce((n, v, i) => n + (v !== b[i]), 0);
ok(END <= 42, 'longer than 42 s'); { let was, n = [];   // caption() throws if a line is too wide. A wall or a floor that drops out shows as a jump inside a shot, or as sky underfoot
  for (let i = 0; i < END * 30; i++) { const t = i / 30, c = at(t), d = was ? diff(c, was) / c.length : 0; was = c; if (t < CUT.night || (t >= CUT.stare && t < CUT.reveal) || t >= CUT.loop) for (let x = 0; x < 270; x += 9) if ((c[479 * 270 + x] >> 16) > (c[479 * 270 + x] & 255)) { n.push(t.toFixed(2)); break; }
    if (d > 0.4 && !Object.values(CUT).some((k) => t >= k - 0.01 && t < k + 0.04) && !(t > CUT.reveal && t < CUT.reveal + 0.8) && !(t > AT.cloud && t < AT.clear + 0.05)) bad.push(`${t.toFixed(2)} s: ${(d * 100).toFixed()}% of the picture jumps`); } ok(!n.length, 'no ground at ' + n.join(' ')); }
for (const [i, l] of LINES.entries()) { const n = LINES[i + 1]; if (n) ok(l.end <= n.a + 0.02, `${l.id} runs into ${n.id} by ${(l.end - n.a).toFixed(2)} s`); }
const row = { open1: 3, open2: 3.1, snow: 8, stole: 8, baker: 12, blacksmith: 16, fisherman: 20, grandmother: 24, kid: 28, last: 31, nobody: 34, hiding: END - 0.05 }; for (const l of LINES) ok(l.end <= row[l.id] + 1e-6, `${l.id} ends at ${l.end.toFixed(2)}, its row at ${row[l.id]}`);
for (const p of PAGES) ok(p.b - p.a >= 0.45, `"${p.lines.join(' ')}" is up for ${(p.b - p.a).toFixed(2)} s`);
ok(left(AT.from) === 30 && left(30.95) === 1 && left(31) === 0 && left(2.85) === null, 'the countdown is off');
const w = ['baker', 'blacksmith', 'fisherman', 'grandmother', 'kid', 'stare'].map((k) => CUT[k]); w.slice(1).forEach((v, i) => ok(v - w[i] === 4, 'unequal screen time'));
const a = at(0), z = at(END - 1 / 30), y = at(1 / 30); console.log('loop: pixels changed between frames 0-1:', diff(a, y), ' last-first:', diff(z, a)); ok(diff(z, a) < 6000, 'the loop jumps');
console.log(LINES.map((l) => `${l.id} ${l.a}-${l.end.toFixed(2)}`).join('  ')); console.log(bad.length ? 'WRONG:\n' + bad.join('\n') : 'all good'); process.exit(bad.length ? 1 : 0);
