"""motion.py film.mp4: watches the finished file. Long still stretches, one-frame flashes, the join between the last frame and the first"""
import sys, subprocess, numpy as np
W, H = 135, 240; raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', f'scale={W}:{H}:flags=area', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(float); d = np.abs(np.diff(f, axis=0)).mean((1, 2)); n = len(f)
change = np.array([(np.abs(f[min(n - 1, i + 15)] - f[i]) > 14).mean() for i in range(n)]); run = best = at = 0  # share of the picture that is different half a second on
for i, c in enumerate(change): run = run + 1 if c < .01 else 0; best, at = (run, i) if run > best else (best, at)
print(f'{n} frames; longest stretch with under 1% of the picture changing: {best / 30:.1f} s, ending {at / 30:.1f} s')
flash = [round(i / 30, 2) for i in range(1, n - 1) if np.abs(f[i] - f[i - 1]).mean() > 6 and np.abs(f[i + 1] - f[i]).mean() > 6 and np.abs(f[i + 1] - f[i - 1]).mean() < 2.5]
print('one-frame flashes:', flash or 'none'); print('hard cuts:', [round((i + 1) / 30, 2) for i in range(n - 1) if d[i] > 22]); print(f'black frames: {int((f.mean((1, 2)) < 12).sum())}')
