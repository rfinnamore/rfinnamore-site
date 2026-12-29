// The words and their times: the table in the brief is the clock. Picture, captions and sound all read from here.
// With recordings (voices/index.json, from film/voices.py) captions follow each word; without, they are spread by length.
import { existsSync, readFileSync } from 'node:fs';
const VF = new URL('./voices/index.json', import.meta.url); export const VOICES = existsSync(VF) ? JSON.parse(readFileSync(VF, 'utf8')) : {};
/** where each row starts */
export const CUT = { open: 0, night: 3, baker: 8, blacksmith: 12, fisherman: 16, grandmother: 20, kid: 24, stare: 28, reveal: 31, him: 32.7, bite: 34, loop: 36.45 }, END = 37;
/** what happens inside them. from: the countdown starts when the first line ends */
export const AT = { from: 2.9, midnight: 4.75, cloud: 5.75, gone: 6.35, clear: 7.0, zero: 31, eyes: 33.05, out: 34.3, crunch: 35.15 };
// id, who, starts at, est. seconds, pages of two short lines, * in gold. Nothing that names a clue is gold before the reveal
const SCRIPT = [
  ['open1', 'narrator', 0.12, 1.45, ['One of these|five is *lying.']], ['open2', 'narrator', 1.65, 1.25, ['You have|*thirty *seconds.']],
  ['snow', 'narrator', 3.25, 1.7, ['The snow|stopped', 'at *midnight.']], ['stole', 'narrator', 5.6, 1.7, ['Then someone|*stole *the *bell.']],
  ['baker', 'baker', 8.6, 1.6, ['I was baking|all night.']], ['blacksmith', 'blacksmith', 12.6, 1.6, ['I never left|my forge.']], ['fisherman', 'fisherman', 16.6, 2.0, ['I was out in my|boat till dawn.']], ['grandmother', 'grandmother', 20.6, 1.6, ["I didn't|hear a thing."]], ['kid', 'kid', 24.6, 2.0, ['I saw a lantern|go by the lake.']],
  ['last', 'narrator', 28.7, 0.9, ['Last chance.']], ['nobody', 'narrator', 31.4, 2.2, ['*Nobody sat|in that boat', 'last night.']], ['hiding', 'narrator', 34.15, 2.4, ['But someone|else', 'is hiding|*something...']] ];
export const LINES = SCRIPT.map(([id, who, a, est, pages]) => { const V = VOICES[id], len = V?.len ?? est, words = pages.flatMap((p, j) => p.split(/[| ]/).map((w) => ({ w, j }))), total = words.reduce((q, w) => q + w.w.length + 1, 0); let q = 0;
  if (V && V.words.length !== words.length) throw new Error(`${id}: ${V.words.length} words heard, ${words.length} written`);
  for (const [i, w] of words.entries()) { w.at = a + (V ? V.words[i][1] : q / total * len); q += w.w.length + 1; } return { id, who, a, len, end: a + len, pages: pages.map((p, j) => ({ lines: p.split('|'), a: Math.max(a - 0.04, words.find((w) => w.j === j).at - 0.05) })) }; });
const cuts = Object.values(CUT);
export const PAGES = LINES.flatMap((l, i) => l.pages.map((p, j) => { const last = j === l.pages.length - 1, cut = cuts.find((c) => c > l.end - 0.12 && !(l.id === 'hiding' && c < END - 0.01 && c === CUT.loop) && !(l.id === 'nobody' && c === CUT.him)) ?? END, next = LINES[i + 1]?.a ?? END; return { ...p, id: l.id, who: l.who, b: last ? Math.min(cut, next, l.end + (l.who === 'narrator' ? 0.4 : 1.4)) : l.pages[j + 1].a }; }));
export const pageAt = (t) => PAGES.find((p) => t >= p.a && t < p.b);
/** how open a mouth is, 0..1, and how many times it has moved */
export function talk(who, t) { const l = LINES.find((q) => q.who === who && t >= q.a && t < q.end); if (!l) return null; const V = VOICES[l.id], k = V ? V.env[Math.floor((t - l.a) * 30)] ?? 0 : 0.35 + 0.65 * Math.abs(Math.sin((t - l.a) * 13)); return { k, n: Math.floor((t - l.a) * 9) }; }
/** thirty counts between AT.from and AT.zero; null when there is no clock on the picture */
export const COUNT = (AT.zero - AT.from) / 30, left = (t) => (t < AT.from || t > AT.zero + 0.3 ? null : Math.max(0, Math.ceil((AT.zero - t) / COUNT - 1e-6)));
