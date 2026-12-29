"""mixcheck.py voice.wav rest.wav: how far each line stands clear of everything else, where speech lives (300-4000 Hz)"""
import sys, wave, json, os, re, numpy as np
def rd(p): w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).mean(1) / 32768, w.getframerate()
v, sr = rd(sys.argv[1]); r, _ = rd(sys.argv[2]); D = os.path.dirname(os.path.abspath(__file__)); idx = json.load(open(D + '/voices/index.json')); at = dict((k, float(x)) for k, x in re.findall(r'(\w\d?): ([\d.]+)', re.search(r'export const S = \{(.*?)\}', open(D + '/script.js').read()).group(1)))
def band(x): X = np.fft.rfft(x * np.hanning(len(x))); f = np.fft.rfftfreq(len(x), 1 / sr); return np.sqrt((np.abs(X[(f > 300) & (f < 4000)]) ** 2).sum())
low = []
for k in at:
    a, b = int(at[k] * sr), int((at[k] + idx[k]['len']) * sr); n = 2205; d = [20 * np.log10((band(v[i:i + n]) + 1e-9) / (band(r[i:i + n]) + 1e-9)) for i in range(a, b - n, n) if np.sqrt((v[i:i + n] ** 2).mean()) > .02]
    whole = 20 * np.log10(band(v[a:b]) / band(r[a:b])); low.append(whole); print(f'{k:3} {whole:5.1f} dB clear   worst 50 ms {min(d):6.1f}')
print('least', round(min(low), 1))
