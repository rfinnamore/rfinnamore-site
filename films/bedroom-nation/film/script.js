// script.js: the words, and when everything happens. The film, the score and the checks all read their times from here.
import { readFileSync } from 'node:fs';
export const CLIPS = JSON.parse(readFileSync(new URL('./voices/index.json', import.meta.url)));
/** 120 beats a minute; the film is 28 bars and then begins again */
export const BEAT = 0.5, END = 56;
/** where each breath of the narration starts */
export const S = { a1: 0.36, a2: 2.42, a3: 4.86, b1: 7.0, b2: 9.74, c1: 11.96, c2: 13.96, d1: 16.3, d2: 18.7, d3: 19.98, d4: 21.47, e1: 23.96, e2: 25.96, e3: 27.44, f1: 29.2, f2: 31.62, f3: 35.0, g1: 37.0, g2: 39.2, h: 42.7, i1: 45.86, i2: 47.5, i3: 48.8, i4: 49.94, j: 52.1 };
/** when word n (from 0) of a clip is said */
export const W = (id, n) => S[id] + CLIPS[id].words[n][1];
/** the captions: two to four words at a time, * in gold. Each starts with its first word */
const CAP = {
  a1: ['If your|mom *bans', '*video|*games'], a2: ['you|declare', 'your|bedroom', '*a *country'], a3: ['where|her laws', "*don't *apply"],
  b1: ['But your|little', 'brother|keeps', '*sneaking *in', 'to play'], b2: ['So you|build', '*a *pillow|*wall'],
  c1: ['But|someone', 'has to|*watch *it'], c2: ['So you|hire', '*the *dog'],
  d1: ['But|the dog', 'wants to|be paid', '*in *ham'], d2: ["and you're|*out"], d3: ['So you let', 'your|brother *in'], d4: ['for a *tax', 'of *five', '*gummy|*bears'],
  e1: ['But now', 'he pays|*taxes'], e2: ['so he|wants', '*a *vote'], e3: ['So you|give', '*him *one'],
  f1: ['But|he gives', '*citizenship|to', '*three|*friends'], f2: ['and they|vote', 'that you|only get', 'the|controller', '*on|*Tuesdays'], f3: ['So you', '*cancel|*elections'],
  g1: ['But now|there are', '*protests|on the bed'], g2: ['So you|find', '*the *one|*thing', "they're all", '*fighting|*over'],
  h: ['And you|*ban', '*video|*games'], i1: ['Your mom', 'opens|*the *door'], i2: ['sees|*your *face'], i3: ['and|whispers'], i4: ['"Now you|*get *it."'],
  j: ['So your|brother', 'declares|*the *closet', '*a *country'],
};
const plain = (w) => w.toLowerCase().replace(/[^a-z']/g, '');
export const CAPTIONS = Object.entries(CAP).flatMap(([id, list]) => { let n = 0; return list.map((c, i) => { const lines = c.split('|').map((l) => l.split(' ')), words = lines.flat(), at = words.map((w, k) => { const [say] = CLIPS[id].words[n + k]; if (plain(say) !== plain(w)) throw new Error(`${id}: "${say}" is said where the caption has "${w}"`); return W(id, n + k); }); n += words.length; if (i === list.length - 1 && n !== CLIPS[id].words.length) throw new Error(`${id}: words left over`); return { id, lines, at, a: at[0] - 0.05, last: i === list.length - 1 }; }); });
CAPTIONS.forEach((c, i) => { const next = CAPTIONS[i + 1]?.a ?? END, said = S[c.id] + CLIPS[c.id].len; c.b = c.last ? Math.min(next, said + 0.42) : next; });
/** things that happen, for the picture and for the ear */
const five = [0, 1, 2, 3, 4], gum0 = W('d4', 2) + 0.16;
export const AT = {
  plant: 0, off: W('a1', 3) + 0.12, border: 2.7, country: W('a2', 5) + 0.06, bonk: [5.02, 5.44, 5.86], on: W('a3', 3) + 0.1,
  door1: 6.3, sneak: 6.75, tv: 8.45, notice: 9.1, throw0: 9.78, hit: 9.98, stack: [10.02, 10.2, 10.38, 10.54, 10.7, 10.86, 11.02, 11.2],
  peek: 11.55, climb: 12.35, up: 12.8, dogUp: 12.55, dogLeap: 14.12, dogLand: 14.62, box: 15.02, hat: 15.36, bubble: 15.9, ham: W('d1', 8), out: W('d2', 2), gummy: 19.62, hop: W('d3', 5) - 0.36, inn: W('d3', 5) + 0.12,
  gum: five.map((i) => gum0 + i * 0.27), eat: 23.66, taxed: W('e1', 4), vote: 25.62, ballot: 27.5, slip: W('e3', 4) + 0.06,
  heads: [28.62, 28.78, 28.94], land: [W('f1', 3) + 0.1, W('f1', 5) - 0.05, W('f1', 6) + 0.12], cast: [31.7, 31.92, 32.14, 32.36], week: 32.62, days: five.concat(5, 6).map((i) => 32.95 + i * 0.13), take: W('f2', 8) + 0.1, tue: W('f2', 10),
  kick: W('f3', 2) + 0.05, crash: W('f3', 2) + 0.95, tear: W('f3', 3) + 0.1, bed: [36.72, 36.86, 37.0, 37.14], signs: [W('g1', 4) - 0.1, W('g1', 4) + 0.16, W('g1', 4) + 0.42],
  tug: 39.3, light: W('g2', 4), snatch: 42.66, ban: W('h', 2), drop: [43.86, 44.1, 44.42], stairs: 44.7, slip2: 45.05, knock: 45.5, door2: W('i1', 2) + 0.04, topple: W('i1', 2) + 0.28, face: S.i2 - 0.12, near: S.i3 - 0.12, border2: W('j', 3), click: 51.4, whip: 51.6, wind: 54.4, plant2: 55,
};
// a cut takes its caption with it
for (const c of CAPTIONS) for (const cut of [AT.face, AT.near]) if (c.a < cut - 0.2 && c.b > cut) c.b = cut;
