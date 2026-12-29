// script.js: the words, and when everything happens. The film, the score and the checks all read their times from here.
import { readFileSync } from 'node:fs';
export const CLIPS = JSON.parse(readFileSync(new URL('./voices/index.json', import.meta.url)));
/** 120 beats a minute; the film is 25 bars and ends in the explosion it begins with */
export const BEAT = 0.5, END = 50;
/** where each breath of the narration starts */
export const S = { a1: 0.36, a2: 2.21, a3: 3.32, b1: 5.75, b2: 7.58, b3: 9.4, c1: 12.4, c2: 14.95, d1: 17.25, d2: 19.02, d3: 21.15, e1: 24.6, e2: 26.74, e3: 28.15, e4: 29.95, f1: 32.6, f2: 34.7, g: 38.15, h1: 40.4, h2: 42.2, i: 45.7 };
/** when word n (from 0) of a clip is said */
export const W = (id, n) => S[id] + CLIPS[id].words[n][1];
/** the captions: two to four words at a time, * in gold. Each starts with its first word */
const CAP = {
  a1: ['If a|*creeper', 'blows up|your *house,'], a2: ['you get|*a *cat,'], a3: ['because|creepers', 'are *scared|*of *cats.'],
  b1: ['But the cat', 'sits on|*your *chest,'], b2: ['and now', "it *won't|*open."], b3: ['So you|trade with', 'a *villager|instead.'],
  c1: ['But the|villager', 'falls *asleep', 'in *your|*bed.'], c2: ['So you|build him', 'his *own|*house.'],
  d1: ['But you|put in', '*too *many|*beds,'], d2: ['and now|there are', '*ten|*of *them.'], d3: ['So an|*iron *golem', 'shows up', 'to guard|them.'],
  e1: ['But you|accidentally', '*hit|a villager.'], e2: ['*Four|*times.'], e3: ['And the|golem *saw.'], e4: ['So you|move to', '*the|*Nether.'],
  f1: ["But you|haven't", 'slept in|*three *days.'], f2: ['So you|put down', '*a *bed.'], g: ['Beds|*explode', 'in the|Nether.'],
  h1: ['So you|walk home', 'with|*nothing,'], h2: ['and the cat', '*finally|gets off', '*your|*chest.'], i: ['But that|*cat', 'was the|only thing', 'keeping the', '*creeper|*away.'],
};
const plain = (w) => w.toLowerCase().replace(/[^a-z']/g, '');
export const CAPTIONS = Object.entries(CAP).flatMap(([id, list]) => { let n = 0; return list.map((c, i) => { const lines = c.split('|').map((l) => l.split(' ')), words = lines.flat(), at = words.map((w, k) => { const [say] = CLIPS[id].words[n + k]; if (plain(say) !== plain(w)) throw new Error(`${id}: "${say}" is said where the caption has "${w}"`); return W(id, n + k); }); n += words.length; if (i === list.length - 1 && n !== CLIPS[id].words.length) throw new Error(`${id}: words left over`); return { id, lines, at, a: at[0] - 0.05, last: i === list.length - 1 }; }); });
CAPTIONS.forEach((c, i) => { const next = CAPTIONS[i + 1]?.a ?? END, said = S[c.id] + CLIPS[c.id].len; c.b = c.last ? Math.min(next, said + 0.42) : next; });
const run = (n, a, d) => Array.from({ length: n }, (_, i) => a + i * d);
/** where the picture cuts */
export const CUT = { chest: 5.45, bed: 11.95, village: 14.85, hit: 24.1, chase: 29.85, nether: 31.75, home: 39.65, inside: 41.95, last: 45.2 };
/** things that happen, for the picture and for the ear */
export const AT = {
  land: 0.78, land2: 1.12, cat: 1.75, catSit: 3.0, shake: 3.1, sneak: 3.15, fright: W('a3', 3) + 0.02, flee: W('a3', 3) + 0.3, build: [3.25, 5.15],
  leap: 5.45, onChest: 5.86, reach: 6.55, tug: [7.2, 7.5, 7.8, 8.12, 8.42], slam: 8.7, hungry: 8.85, enter: 9.0, coin: W('b3', 2), bread: W('b3', 5) - 0.1, bite: [11.0, 11.3, 11.6],
  poke: [13.45, 13.7, 13.95], idea: 14.5, hut: [14.95, 16.35], beds: run(10, 17.0, 0.155), born: run(10, W('d2', 0), 0.145), huts: [18.75, 20.2], drop: W('d3', 1), thud: W('d3', 2) + 0.04, tulip: 22.75, love: 23.05,
  whack: [W('e1', 3) + 0.03, W('e2', 0) + 0.02, W('e2', 1) - 0.02, W('e2', 1) + 0.25], fall: W('e2', 1) + 0.4, lamps: W('e3', 2) - 0.02, turn: 27.75, plank: 28.95, up: 29.05, run: 29.5, jump: 31.05, gone: 31.42, wipe: 31.4,
  out: 31.98, moons: [W('f1', 5) - 0.3, W('f1', 5) - 0.1, W('f1', 5) + 0.1], bed: W('f2', 2) + 0.02, toBed: 35.75, inBed: 36.4, blink: [36.95, 37.17, 37.33, 37.43], boom: 37.5, pillow: 39.1,
  splat: 39.95, trudge: 40.45, stretch: W('h2', 3), off: W('h2', 4), offLand: W('h2', 4) + 0.36, rush: 44.05, open: 44.35, cheer: 44.6, leave: 45.2, peek: 46.35, tiptoe: W('i', 8), inside: 48.55, sees: 48.75, hiss: 48.95, flash: [49.1, 49.35, 49.55, 49.7, 49.82],
};
// a cut takes its caption with it
for (const c of CAPTIONS) for (const cut of Object.values(CUT)) if (c.a < cut - 0.2 && c.b > cut) c.b = cut;
