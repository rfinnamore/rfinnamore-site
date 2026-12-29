"""cut.py: the narrator's two takes into the film's clips. Pauses are ours, so every clip is one breath of speech, trimmed close.
Writes voices/<id>.wav (44.1 kHz, levelled together) and voices/index.json: length, loudness at 30 fps, and when each word starts and ends."""
import json, subprocess, os, sys
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 44100
CLIPS = {  # id: take, from, to. i4, her whisper, is brought up a little below
 'a1': (4, .40, 2.42), 'a2': (4, 2.50, 4.30), 'a3': (4, 4.74, 6.14), 'b1': (4, 6.95, 9.10), 'b2': (4, 9.72, 10.94), 'c1': (4, 11.62, 13.12), 'c2': (4, 13.46, 14.58),
 'd1': (4, 15.43, 17.46), 'd2': (4, 18.00, 18.74), 'd3': (4, 19.40, 20.62), 'd4': (4, 20.82, 22.70), 'e1': (4, 23.38, 25.20), 'e2': (4, 25.31, 26.38), 'e3': (4, 27.09, 27.94),
 'f1': (4, 28.59, 30.74), 'f2': (4, 31.23, 33.96), 'f3': (4, 34.48, 35.74), 'g1': (4, 36.34, 37.98), 'g2': (4, 38.55, 40.74), 'h': (3, 46.76, 48.22),
 'i1': (4, 43.71, 44.98), 'i2': (4, 45.39, 46.27), 'i3': (4, 46.61, 47.27), 'i4': (4, 47.90, 48.74), 'j': (4, 49.33, 51.52)}
words = json.load(open(f'{D}/words.json'))
def load(n):  # a little less boom, a little more consonant: phones have no bass
    f = 'highpass=f=85,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=2.5,acompressor=threshold=-24dB:ratio=2.5:attack=5:release=120'
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/raw/take{n}.flac', '-af', f, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, '<i2').astype(np.float64) / 32768
T = {n: load(n) for n in (3, 4)}
def loud(x):
    b = [np.mean(x[i:i + 2205] ** 2) for i in range(0, len(x) - 2205, 2205)]; b = np.array(b); return np.sqrt(b[b > b.max() * .05].mean())
ref = loud(T[4]); index = {}
for k, (n, a, b) in CLIPS.items():
    x = T[n][int(a * SR):int(b * SR)].copy(); g = (ref / loud(x)) ** .7 * (1.3 if k == 'i4' else 1); x *= g * .13 / ref; f = int(.012 * SR); x[:f] *= np.linspace(0, 1, f); f = int(.05 * SR); x[-f:] *= np.linspace(1, 0, f); x = np.tanh(x * 1.0)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', '-bitexact', f'{D}/{k}.wav'], input=(x * 32767).astype('<i2').tobytes(), check=True)
    env = [float(np.sqrt(np.mean(x[i:i + 1470] ** 2))) for i in range(0, len(x), 1470)]; m = max(env)
    index[k] = {'len': round(len(x) / SR, 3), 'words': [[w, round(max(0, s - a), 3), round(e - a, 3)] for w, s, e in words[str(n)] if a < (s + e) / 2 < b], 'env': [round(e / m, 2) for e in env]}
    print(k, index[k]['len'], round(20 * np.log10(g), 1), ' '.join(w for w, *_ in index[k]['words']))
json.dump(index, open(f'{D}/index.json', 'w'), separators=(',', ':')); print('speech', round(sum(v['len'] for v in index.values()), 1), 's')
