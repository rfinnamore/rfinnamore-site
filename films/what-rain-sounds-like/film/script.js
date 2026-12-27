// The words and their times. Picture and sound both read this, so a blip, a mouth and a letter are the same moment.
const CPS = 27;
/** [id, who, lines, hold after the last letter, { pre: rest before it }] or [id, seconds] for a beat without words */
const SCRIPT = [
  ['shut', 0.45], ['snap', 0.5],
  ['reborn', 'ghost', ['Do I have to be reborn?'], 0.75], ['forever', 'ghost', ['I want to stay', 'up here forever.'], 0.85],
  ['stay', 'angel', ['Oh, you can stay', 'as long as you want...'], 0.55], ['chuckle', 0.8], ['soul', 'angel', ['but every soul desires', 'more than paradise'], 0.4], ['event', 'angel', ['eventually.'], 0.75],
  ['desire', 'ghost', ['How could I desire', 'more than this?'], 1.05],
  ['humme', 'angel', ['Hum me something.'], 0.8], ['breathin', 0.55], ['hum', 1.35],
  ['lovely', 'angel', ['Lovely. When does', 'the next note begin?'], 0.8], ['ends', 'ghost', ['When this one...', 'ends.'], 0.8, { slow: 1.5 }],
  ['uphere', 'angel', ['And what ends,', 'up here?'], 0.9],
  ['been', 'ghost', ["You've been here", 'forever.'], 0.6], ['more', 'ghost', ["Don't you want more?"], 0.75], ['blink', 2.05],
  ['child', 'angel', ['Child, I envy your gifts'], 0.45], ['know', 'angel', ['more than you can know;'], 0.4], ['made', 'angel', ['I was made', 'specifically for you!'], 0.75], ['fold', 0.85],
  ['forme', 'ghost', ['Made...', 'for me?'], 0.8],
  ['greet', 'angel', ['To greet you.'], 0.6], ['sit', 'angel', ['To sit with you.'], 0.65], ['leave', 'angel', ['When you leave,', 'I close my eye'], 0.6], ['back', 'angel', ["until you're back."], 0.75],
  ['times', 'ghost', ['How many times have', 'we had this talk?'], 0.65], ['dim', 0.9],
  ['always', 'angel', ['You always ask that', 'right before you go.'], 0.85],
  ['bring', 'ghost', ['What can I', 'bring you back?'], 0.75],
  ['well', 'angel', ['Well...'], 0.45], ['last', 'angel', ['last time, you said', "you'd tell me"], 0.35], ['like', 'angel', ['what rain sounds like.'], 0.9],
  ['really', 'ghost', ['Really? I loved rain!'], 0.6], ['hated', 'ghost', ['Everyone hated', 'when it rained,'], 1.15], ['smell', 'ghost', ['but the smell when it', 'rains in the summer...'], 1.5], ['black', 2.0] ];
export const T = {}, LINES = []; let now = 0;
for (const [id, who, lines, hold, o = {}] of SCRIPT) {
  if (typeof who === 'number') { T[id] = { a: now, b: (now += who) }; continue; }
  const a = now + 0.08; let t = a; const at = [], blips = [], text = lines.join('\n'), step = (o.slow ?? 1) / CPS; let k = 0;
  for (let i = 0; i < text.length; i++) { const c = text[i], next = text[i + 1]; if (c === '\n') { t += step * 0.5; continue; } at.push(t); if (/[A-Za-z']/.test(c)) { if (k++ % 2 === 0) blips.push(t); } else if (c === ' ') k = 0; t += step; if (c === '.' && next === '.') t += 0.07; else if (/[.?!;]/.test(c) && next) t += 0.2; else if (c === ',' && next) t += 0.13; }
  T[id] = { a, typed: t, b: (now = t + hold) }; LINES.push({ id, who, lines, at, blips, a, b: now, typed: t });
}
export const END = now, NOTE = { on: T.hum.a, off: T.hated.typed + 0.25 }, BLINK = T.blink.a + 0.75;
export const lineAt = (t) => LINES.find((l) => t >= l.a && t < l.b);
/** how the mouth, or the glow, stands on a letter: { n: which blip, k: 1 → 0 since it } or null */
export function voice(who, t) { const l = lineAt(t); if (!l || l.who !== who) return null; let n = -1; while (n + 1 < l.blips.length && l.blips[n + 1] <= t) n++; if (n < 0) return null; const d = t - l.blips[n]; return { n, k: Math.max(0, 1 - d / 0.13), talking: d < 0.13 }; }
