"""cut.py [take]: the narrator's take into the film's clips, one breath each. Clips are counted in words, so any reading of the script will do.
Reads raw/<take>.flac and raw/<take>.json ([[word, start, end], ...]); cuts in the quietest place between two breaths.
Writes <id>.wav (44.1 kHz, levelled together) and index.json: length, loudness at 30 fps, and when each word starts and lasts."""
import json, subprocess, os, sys
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 44100; TAKE = sys.argv[1] if len(sys.argv) > 1 else 'guide'
CLIPS = {'a1': 7, 'a2': 4, 'a3': 6, 'b1': 7, 'b2': 5, 'b3': 7, 'c1': 8, 'c2': 7, 'd1': 7, 'd2': 7, 'd3': 9, 'e1': 6, 'e2': 2, 'e3': 4, 'e4': 6, 'f1': 7, 'f2': 6, 'g': 5, 'h1': 6, 'h2': 8, 'i': 11}
W = json.load(open(f'{D}/raw/{TAKE}.json')); assert sum(CLIPS.values()) == len(W), (sum(CLIPS.values()), len(W))
f = 'highpass=f=95,equalizer=f=280:t=q:w=1:g=-1.5,equalizer=f=3000:t=q:w=1:g=1.5,acompressor=threshold=-24dB:ratio=3:attack=4:release=110'  # phones have no bass
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/raw/{TAKE}.flac', '-af', f, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
X = np.frombuffer(r, '<i2').astype(np.float64) / 32768; H = SR // 100; E = np.array([np.sqrt((X[i:i + 2 * H] ** 2).mean()) for i in range(0, len(X) - 2 * H, H)])
def loud(x): b = np.array([np.mean(x[i:i + 2205] ** 2) for i in range(0, len(x) - 2205, 2205)]); return np.sqrt(b[b > b.max() * .05].mean())
ref = loud(X); index = {}; n = 0; quiet = E.max() * .02
for k, c in CLIPS.items():
    w = W[n:n + c]; before = W[n - 1][2] if n else 0; n += c; after = W[n][1] if n < len(W) else len(X) / SR; a, b = w[0][1], w[-1][2]
    p = int(a * 100)  # back to where the breath begins, on to where it dies away; never into a neighbour's word
    lo = max(0, int((before + a) / 2 * 100) - 3)
    while p > lo and E[p - 1] > quiet: p -= 1
    if a - before < .06: p = lo + int(np.argmin(E[lo:int(a * 100) + 4]))
    q = int(b * 100); hi = min(len(E) - 2, int((b + after) / 2 * 100) + 3)
    while q < hi and E[q] > quiet: q += 1
    if after - b < .06: q = int(b * 100) - 4 + int(np.argmin(E[int(b * 100) - 4:int(after * 100) + 4]))
    A, B = p / 100 - .01, q / 100 + .03; x = X[max(0, int(A * SR)):int(B * SR)].copy(); g = (ref / loud(x)) ** .7; x *= g * .13 / ref; m = int(.012 * SR); x[:m] *= np.linspace(0, 1, m); m = int(.04 * SR); x[-m:] *= np.linspace(1, 0, m); x = np.tanh(x)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', '-bitexact', f'{D}/{k}.wav'], input=(x * 32767).astype('<i2').tobytes(), check=True)
    env = [float(np.sqrt(np.mean(x[i:i + 1470] ** 2))) for i in range(0, len(x), 1470)]; m = max(env)
    index[k] = {'len': round(len(x) / SR, 3), 'words': [[s, round(max(0, u - A), 3), round(v - u, 3)] for s, u, v in w], 'env': [round(e / m, 2) for e in env]}
    print(f"{k:3}{index[k]['len']:6.2f} {20 * np.log10(g):5.1f} dB  start {env[0] / m:.2f} end {env[-1] / m:.2f}  ", ' '.join(f'{s}@{u}' for s, u, _ in index[k]['words']))
json.dump(index, open(f'{D}/index.json', 'w'), separators=(',', ':')); print(TAKE, 'speech', round(sum(v['len'] for v in index.values()), 1), 's,', len(W), 'words')
