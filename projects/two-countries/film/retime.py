"""The shots and the score are written on the first voice's clock (first-voice.json). This pins that clock to the voice there is now.
usage: retime.py   after voice_timing.py and subs.py, for the film and the Short -> world/keys.js, keys.json"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); first = json.load(open(H + '/first-voice.json')); out = {}
for k, p in (('film', ''), ('short', 'short-')):
    try: T, P = json.load(open(f'{H}/{p}timing.json')), json.load(open(f'{H}/{p}phrases.json'))
    except FileNotFoundError: continue
    T0, P0 = first[k]['timing'], first[k]['phrases']; L = lambda t: [x for x in t if 'text' in x]; K = []
    for a, b, p0, p1 in zip(L(T0), L(T), P0, P, strict=True):
        assert [x[0] for x in p0['ph']] == [x[0] for x in p1['ph']], (a['text'], b['text'])
        K += [[x[1], y[1]] for x, y in zip(p0['ph'], p1['ph'])] + [[a['t'] + a['d'], b['t'] + b['d']]]
    S = [(a['t'], b['t']) for a, b in zip((x for x in T0 if 'section' in x), (x for x in T if 'section' in x))]; K += [list(s) for s in S[:1]]; K.sort(); q = [K[0]]
    for a, b in K[1:]:
        if a - q[-1][0] > .15 and b - q[-1][1] > .05: q.append([a, b])
    tail = q[-1]; q.append([tail[0] + 1000, tail[1] + 1000]) # after the last word both clocks run alike
    out[k] = [[round(a, 3), round(b, 3)] for a, b in q] if any(abs(a - b) > .002 for a, b in q) else []
    s = [(b1 - b0) / (a1 - a0) for (a0, b0), (a1, b1) in zip(q, q[1:])]; print(k, len(out[k]), 'keys, new end', round(tail[1], 1), 'was', round(tail[0], 1), 'speed', round(min(s), 2), round(max(s), 2))
json.dump(out, open(H + '/keys.json', 'w')); open(H + '/world/keys.js', 'w').write('// written by ../retime.py\nexport const KEYS = ' + json.dumps(out) + ';\n')
