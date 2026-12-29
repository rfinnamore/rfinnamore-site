"""cut.py: the narrator's takes into the film's clips. The pauses between lines are ours, so every clip is one breath of speech, trimmed close and never cut inside.
All of it is take 5 but the last line, which take 6 says with more glee.
Writes voices/<id>.wav (44.1 kHz, levelled together) and voices/index.json: length, loudness at 30 fps, and when each word starts and ends."""
import json, subprocess, os
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 44100
CLIPS = {  # id: take, from, to
 'a1': (5, 0.27, 2.07), 'a2': (5, 2.21, 4.52), 'a3': (5, 4.67, 6.17), 'b1': (5, 6.60, 8.53), 'b2': (5, 8.66, 10.17), 'c1': (5, 10.66, 11.81), 'c2': (5, 11.97, 13.15),
 'd1': (5, 13.49, 15.27), 'd2': (5, 15.35, 15.91), 'd3': (5, 16.22, 17.47), 'd4': (5, 17.47, 19.46), 'e1': (5, 20.12, 21.42), 'e2': (5, 21.46, 22.43), 'e3': (5, 22.82, 23.83),
 'f1': (5, 24.28, 26.52), 'f2': (5, 26.75, 29.48), 'f3': (5, 29.83, 31.15), 'g1': (5, 31.83, 33.69), 'g2': (5, 34.03, 36.29), 'h': (5, 36.91, 38.57),
 'i1': (5, 39.29, 40.34), 'i2': (5, 40.38, 41.10), 'i3': (5, 41.10, 41.72), 'i4': (5, 42.03, 43.25), 'j': (6, 45.85, 48.27),
}
words = json.load(open(f'{D}/words.json'))
def load(n):  # a little less boom, a little more consonant: phones have no bass
    f = 'highpass=f=95,equalizer=f=280:t=q:w=1:g=-1.5,equalizer=f=3000:t=q:w=1:g=1.5,acompressor=threshold=-24dB:ratio=3:attack=4:release=110'
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/raw/take{n}.flac', '-af', f, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, '<i2').astype(np.float64) / 32768
T = {n: load(n) for n in (5, 6)}
def loud(x): b = np.array([np.mean(x[i:i + 2205] ** 2) for i in range(0, len(x) - 2205, 2205)]); return np.sqrt(b[b > b.max() * .05].mean())
ref = loud(T[5]); index = {}
for k, (n, a, b) in CLIPS.items():
    x = T[n][int(a * SR):int(b * SR)].copy(); g = (ref / loud(x)) ** .7 * (1.15 if k == 'i4' else 1); x *= g * .13 / ref; m = int(.012 * SR); x[:m] *= np.linspace(0, 1, m); m = int(.05 * SR); x[-m:] *= np.linspace(1, 0, m); x = np.tanh(x)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', '-bitexact', f'{D}/{k}.wav'], input=(x * 32767).astype('<i2').tobytes(), check=True)
    env = [float(np.sqrt(np.mean(x[i:i + 1470] ** 2))) for i in range(0, len(x), 1470)]; m = max(env)
    index[k] = {'len': round(len(x) / SR, 3), 'words': [[w, round(max(0, s - a), 3), round(e - a, 3)] for w, s, e in words[str(n)] if a < (s + e) / 2 < b], 'env': [round(e / m, 2) for e in env]}
    print(f"{k:3}{index[k]['len']:6.2f}  {20 * np.log10(g):5.1f} dB ", ' '.join(w for w, *_ in index[k]['words']))
json.dump(index, open(f'{D}/index.json', 'w'), separators=(',', ':')); print('speech', round(sum(v['len'] for v in index.values()), 1), 's,', sum(len(v['words']) for v in index.values()), 'words')
