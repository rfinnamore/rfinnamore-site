// The words and their times. The table in the brief is the clock; a line sits inside its row, and its letters keep pace with the voice.
import { existsSync, readFileSync } from 'node:fs';
const VF = new URL('./voices/index.json', import.meta.url); export const VOICES = existsSync(VF) ? JSON.parse(readFileSync(VF, 'utf8')) : {};
/** where each shot starts */
export const CUT = { ask: 0, open: 3, proud: 7, dry: 12, pages: 14.15, bus: 19.2, wave: 26.3, still: 31.4, shut: 35.2 }, END = 38.4;
/** what happens inside them */
export const AT = { opened: 4.7, stop: 15.95, push: 18.55, leave: 25.75, fingers: 28.0, sees: 28.4, lit: 28.75, slam: 36.35 };
const SCRIPT = [['best', 'ghost', ['What was the best', 'thing I did?'], 0.3, 2.95], ['sure', 'angel', ["You're sure you", 'want to know?'], 4.75, 6.95], ['house', 'ghost', ['Was it the house?', 'I built a whole house.'], 7.4, 11.6], ['nothouse', 'angel', ["It's not the house."], 12.42, 14.15],
  ['tuesday', 'angel', ['A Tuesday. You were', 'at a red light.'], 16.1, 19.1], ['waved', 'angel', ['He waved at', 'thirty-one people.'], 23.5, 26.2], ['remember', 'ghost', ["...I don't", 'remember that.'], 32.7, 35.15], ['does', 'angel', ['He does.'], 36.8, END]];
export const T = {}, LINES = SCRIPT.map(([id, who, lines, a, b]) => {
  const V = VOICES[id] ?? { len: 1.6, env: Array(48).fill(1) }, text = lines.join('\n'), n = [...text].filter((c) => /[A-Za-z']/.test(c)).length, sum = V.env.reduce((q, e) => q + (e > 0.12 ? 1 : 0), 0), at = []; let k = 0;
  for (const c of text) { if (c === '\n') continue; const want = (k / n) * sum; let i = 0, q = 0; while (i < V.env.length && q <= want) q += V.env[i++] > 0.12 ? 1 : 0; at.push(a + Math.max(0, (i - 1) / 30 - 0.03)); if (/[A-Za-z']/.test(c)) k++; }
  T[id] = { a, typed: a + V.len, b }; return { id, who, lines, at, a, b, typed: a + V.len }; });
export const lineAt = (t) => LINES.find((l) => t >= l.a && t < l.b);
export function voice(who, t) { const l = lineAt(t); if (!l || l.who !== who) return null; const e = VOICES[l.id]?.env[Math.floor((t - l.a) * 30)] ?? 0; return { n: Math.floor((t - l.a) * 9), k: e, talking: e > 0.16 }; }
/** leaves in the air: they start fast, one after another, and the last one lands at AT.stop */
export const LEAVES = Array.from({ length: 15 }, (_, i) => { const q = i / 14, end = CUT.pages + 0.25 + (AT.stop - CUT.pages - 0.25) * q ** 0.8; return [end - (0.38 + 0.22 * q), end]; });
