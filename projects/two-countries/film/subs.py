"""Subtitles and phrase times. Finds the pauses inside each voiced line and pins the punctuation to them.
usage: subs.py <folder of voiced lines> [short]  -> phrases.json, subs.srt, world/subs.js (or short-…)"""
import json, re, sys, os, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1]; SH = sys.argv[2] + '-' if len(sys.argv) > 2 else ''; L = [l for l in json.load(open(f'{H}/{SH}timing.json')) if 'text' in l]
WORDS = {f'{int(k):03d}': v for k, v in json.load(open(D + '/words.json')).items()} if os.path.exists(D + '/words.json') else None
if WORDS: from align import words as spoken
def pauses(a, sr):
    n = int(sr * .01); e = np.sqrt(np.convolve(a ** 2, np.ones(n * 2) / (n * 2), 'same')[::n]); q = e < max(.006, e.max() * .04); r = []; s = None
    for i, v in enumerate(list(q) + [False]):
        if v and s is None: s = i
        if not v and s is not None:
            if i - s >= 7: r.append((s * .01, i * .01))
            s = None
    return r
W = lambda s: sum({'0': 3, '1': 3, '2': 3, '3': 3, '4': 3, '5': 3, '6': 3, '7': 3, '8': 3, '9': 3, ' ': .6}.get(c, 1) for c in s)
def times(text, wav):
    """[(phrase, start, end)] for the phrases between punctuation"""
    if WORDS: # exact, from align.py
        ph = [x for x in re.split(r'(?<=[.,?!…:;]) ', text) if x]; o = []; k = 0
        for p in ph: n = len(spoken(p)); o.append((p, WORDS[wav[-7:-4]][k][1], WORDS[wav[-7:-4]][k + n - 1][2])); k += n
        assert k == len(WORDS[wav[-7:-4]]), text
        return o
    a, sr = sf.read(wav); P = pauses(a, sr); d = len(a) / sr; t0 = P[0][1] if P and P[0][0] < .05 else 0; t1 = P[-1][0] if P and P[-1][1] > d - .06 else d
    P = [p for p in P if p[0] > t0 + .1 and p[1] < t1 - .02]; ph = [x for x in re.split(r'(?<=[.,?!…:;]) ', text) if x]; n = len(ph)
    if n == 1: return [(ph[0], t0, t1)]
    tot = sum(map(W, ph)); c = np.cumsum([W(p) for p in ph])[:-1] / tot * (t1 - t0) + t0; m = len(P); INF = 1e9
    # each break takes a pause (in order) or none, at its estimated place
    best = np.full((n, m + 1), INF); best[0, 0] = 0; back = {}
    for i in range(1, n):
        stop = ph[i - 1][-1] in '.?!'
        for j in range(m + 1):
            if best[i - 1, j] >= INF: continue
            for k in [None] + list(range(j, m)):
                if k is None: cost, nj = (1.6 if stop else .5), j
                else: mid = (P[k][0] + P[k][1]) / 2; dev = abs(mid - c[i - 1]); cost, nj = dev * .8 + dev * dev - (P[k][1] - P[k][0]) * (1.5 if stop else .6), k + 1
                v = best[i - 1, j] + cost
                if v < best[i, nj]: best[i, nj] = v; back[i, nj] = (j, k)
    j = int(np.argmin(best[n - 1])); cut = [None] * (n - 1)
    for i in range(n - 1, 0, -1): j, k = back[i, j]; cut[i - 1] = P[k] if k is not None else None
    # breaks with no pause: spread by length between their neighbours
    s = [t0] + [x and x[1] for x in cut]; e = [x and x[0] for x in cut] + [t1]
    i = 0
    while i < n:
        j = i
        while e[j] is None: j += 1
        if j > i:
            w = [W(p) for p in ph[i:j + 1]]; tt = s[i]; sp = e[j] - s[i]
            for q in range(i, j): tt += sp * w[q - i] / sum(w); e[q] = tt; s[q + 1] = tt
        i = j + 1
    if P and max(len(x) / max(.05, q - r) for x, r, q in zip(ph, s, e)) > 27: # a pause pinned to the wrong comma: go by length alone
        c = [t0, *c, t1]; return list(zip(ph, c, c[1:]))
    return list(zip(ph, s, e))
MAX = 40 if SH else 38; out = []; subs = []
for l in L:
    T = times(l['text'], f"{D}/{l['i']:03d}.wav"); out.append({'i': l['i'], 'who': l['who'], 'ph': [[p, round(l['t'] + a, 2), round(l['t'] + b, 2)] for p, a, b in T]})
    words = []; k = 0
    for p, a, b in T:
        ws = p.split(); w = np.cumsum([0] + [W(x) + .6 for x in ws]); w = w / w[-1] * (b - a) + a
        if WORDS: # a word stands from its own start to the next one's
            q = WORDS[f"{l['i']:03d}"]; w = []
            for x in ws: w.append(q[min(k, len(q) - 1)][1]); k += len(spoken(x))
            w.append(b)
        words += [(x, w[i], w[i + 1], i == len(ws) - 1) for i, x in enumerate(ws)]
    # phrases join while they fit and no sentence ends; one that is too long is cut into even parts
    groups = []; cur = []; txt = lambda ws: ' '.join(x[0] for x in ws)
    for x in words:
        cur.append(x)
        if x[3]: groups.append(cur); cur = []
    lines = []
    for g in groups:
        if lines and lines[-1][-1][0][-1] not in '.?!' and len(txt(lines[-1] + g)) <= MAX: lines[-1] = lines[-1] + g
        else: lines.append(g)
    for g in lines:
        k = -(-len(txt(g)) // MAX)
        while True:
            goal = len(txt(g)) / k; parts = [[]]
            for x in g:
                if parts[-1] and len(parts) < k and len(txt(parts[-1] + [x])) - len(x[0]) / 2 > goal: parts.append([])
                parts[-1].append(x)
            if max(len(txt(q)) for q in parts) <= MAX: break
            k += 1
        for q in parts: subs.append([round(l['t'] + q[0][1], 2), round(l['t'] + q[-1][2] + .12, 2), txt(q), l['who'] + ('*' if l['thought'] else '')])
for a, b in zip(subs, subs[1:]): a[1] = min(a[1], b[0]) if b[0] - a[1] < .25 else a[1]
for a, b in zip(subs, subs[1:]):
    if 0 < b[0] - a[1] < .3: a[1] = b[0]
json.dump(out, open(f'{H}/{SH}phrases.json', 'w'), ensure_ascii=False); open(f'{H}/world/{SH}subs.js', 'w').write('// written by ../subs.py: [from, to, words, who] in film seconds; * marks a thought\nexport const SUBS = ' + json.dumps(subs, ensure_ascii=False).replace('], [', '],\n[') + ';\n')
f = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, round(t % 1 * 1000) % 1000)
open(f'{H}/{SH}subs.srt', 'w').write('\n'.join(f"{i}\n{f(a)} --> {f(b)}\n{'' if w == 'N' else w.strip('*').title() + (' (thinking)' if '*' in w else '') + ': '}{s}\n" for i, (a, b, s, w) in enumerate(subs, 1)))
print(len(subs), 'subtitles, longest', max(len(s[2]) for s in subs), 'fastest', max((round(len(s[2]) / (s[1] - s[0])), s[2]) for s in subs))
