"""levels.py film.wav: loudness every two seconds, a bar at a time"""
import sys, wave, numpy as np
w = wave.open(sys.argv[1]); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).mean(1) / 32768; sr = w.getframerate()
for i in range(0, len(a) // sr, 2): s = a[i * sr:(i + 2) * sr]; d = 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9); print(f'{i:3} s {d:6.1f} ' + '#' * int(max(0, d + 60) / 1.5))
