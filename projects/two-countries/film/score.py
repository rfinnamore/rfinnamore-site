"""The film's sound: an 8-bit score, effects placed from the shot list, and the voice on top.
usage: score.py <folder of voiced lines> <from> <to> <out.wav> [parts.wav] [--short]     film seconds, or the Short's"""
import json, subprocess, sys, os, numpy as np, soundfile as sf
THIRD = '--shortc' in sys.argv; SECOND = '--shortb' in sys.argv; SHORT = THIRD or SECOND or '--short' in sys.argv; sys.argv = [a for a in sys.argv if a not in ('--short', '--shortb', '--shortc')]; H = os.path.dirname(os.path.abspath(__file__)); D, A, B, OUT = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
SR = 48000; N = int((B - A) * SR); mus, fx, vox = (np.zeros(N + SR) for _ in range(3)); rng = np.random.default_rng(7)
KEYS = not (SECOND or THIRD) and json.load(open(H + '/keys.json')).get('short' if SHORT else 'film') or [[0, 0], [1, 1]] # the score is written on the first voice's clock
CLOCK = lambda t: float(np.interp(t, *zip(*KEYS))) if KEYS[-1][0] > 1 else t
def put(bus, t, a, g=1.):
    i = int((t - A) * SR)
    if i < 0: a = a[-i:]; i = 0
    n = min(len(a), len(bus) - i)
    if n > 0: bus[i:i + n] += a[:n] * g
NOTE = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def hz(n): return 440 * 2 ** ((NOTE[n[0]] + (n.count('#') - n[1:].count('b')) + 12 * (int(n[-1]) + 1) - 69) / 12)
def env(n, a, r, hold=1.):
    e = np.ones(n) * hold; k = min(n, int(a * SR)); e[:k] = np.linspace(0, 1, k); d = np.exp(-np.arange(n) / SR / max(.01, r)); return e * d
def tail(x, s=.03): k = min(len(x), int(s * SR)); x[-k:] *= np.linspace(1, 0, k); return x
def soften(x, f): # one-pole low pass, twice, in the frequency domain
    X = np.fft.rfft(x); w = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (w / f) ** 2), len(x))
def band(x, lo, hi): X = np.fft.rfft(x); w = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * np.exp(-(np.log((w + 1) / np.sqrt(lo * hi)) / np.log(hi / lo)) ** 2 * 3), len(x))
def pulse(n, d, duty=.5, dec=.5, vib=0., f=5000):
    k = int(d * SR); t = np.arange(k) / SR; ph = hz(n) * t + vib * np.sin(6.283 * 5.2 * t) * np.clip(t * 2 - .3, 0, 1); return tail(soften(((ph % 1 < duty) * 2. - 1 - (2 * duty - 1)) * env(k, .004, dec), f))
def tri(n, d, dec=.8): k = int(d * SR); t = np.arange(k) / SR; ph = hz(n) * t % 1; return tail(np.round((abs(ph * 4 - 2) - 1) * 8) / 8 * env(k, .004, dec))
def hat(d=.04, f=7000): k = int(d * SR * 3); return band(rng.standard_normal(k), f * .7, f * 1.4) * env(k, .001, d)
def drum(): k = int(.5 * SR); t = np.arange(k) / SR; return np.sin(6.283 * (52 * t + 9 * (1 - np.exp(-t * 26)))) * env(k, .002, .16) + .12 * band(rng.standard_normal(k), 200, 900) * env(k, .001, .04)

CH = {'F': 'F3 A3 C4 F4', 'C': 'E3 G3 C4 E4', 'Dm': 'D3 F3 A3 D4', 'Bb': 'D3 F3 Bb3 D4', 'Gm': 'D3 G3 Bb3 D4', 'Am': 'E3 A3 C4 E4', 'G': 'D3 G3 B3 D4', 'Em': 'E3 G3 B3 E4', 'A': 'E3 A3 C#4 E4', 'Dm9': 'D3 A3 E4 F4'}
ROOT = {'F': 'F2', 'C': 'C2', 'Dm': 'D2', 'Bb': 'Bb1', 'Gm': 'G1', 'Am': 'A1', 'G': 'G1', 'Em': 'E2', 'A': 'A1', 'Dm9': 'D2'}
# the two countries' tunes: [note, beats]. Ostrel walks in step; Calder skips and never repeats a bar the same way
OSTREL = [('C5', 1), ('A4', 1), ('F4', 1), ('A4', 1), ('Bb4', 1), ('A4', 1), ('G4', 2), ('A4', 1), ('F4', 1), ('D4', 1), ('F4', 1), ('G4', 3), ('A4', 1)]
CALDER = [('E5', .5), ('G5', 1), ('E5', .5), ('C5', 1.5), ('D5', .5), ('E5', .5), ('D5', 1), ('A4', .5), ('C5', 2), ('G5', .5), ('A5', .5), ('G5', 1), ('E5', .5), ('D5', .5), ('C5', 1), ('D5', 1.5), ('G4', .5), ('B4', 2)]
def part(t0, t1, bpm, chords, arp=0., bass=0., hats=0., pad=0., tune=None, tg=.0, duty=.25, step=.5, drums=0., fade=(.2, .8), beats=4):
    """chords change each `beats`; every voice's loudness is its own number"""
    t0, t1 = CLOCK(t0), CLOCK(t1)
    if t1 < A or t0 > B: return
    q = 60 / bpm; L = int((t1 - t0 + 1.5) * SR); m = np.zeros(L); add = lambda t, a, g: (lambda i: m.__setitem__(slice(i, min(L, i + len(a))), m[i:min(L, i + len(a))] + a[:max(0, L - i)] * g))(int(t * SR))
    n = int(np.ceil((t1 - t0) / (q * beats)))
    for b in range(n):
        c = chords[b % len(chords)]; T = b * beats * q; ns = CH[c].split()
        if bass: [add(T + k * q, tri(ROOT[c], q * 1.6, .5), bass * (1 if k == 0 else .7)) for k in range(0, beats, 2)]
        if pad: [add(T, soften(pulse(x, beats * q, .5, 3.), 900), pad * .5) for x in ns[:3]]
        if arp: [add(T + k * step * q, pulse(ns[[0, 1, 2, 3, 2, 1][k % 6]], step * q * 1.4, .25, .16, f=2600), arp * (1. if k % 4 == 0 else .75)) for k in range(int(beats / step))]
        if hats: [add(T + (k + .5) * q, hat(), hats) for k in range(beats)]
        if drums: [add(T + k * q, drum(), drums * g) for k, g in ((0, 1), (.5, .5), (2, .8))]
    if tune:
        T = 0
        while T < t1 - t0:
            for x, d in tune:
                if x and T < t1 - t0: add(T, pulse(x, d * q * .96, duty, .55, .05, 3200), tg)
                T += d * q
    e = np.ones(L); k = int(fade[0] * SR); e[:k] = np.linspace(0, 1, k); j = int((t1 - t0) * SR); k = int(fade[1] * SR); e[max(0, j - k):j] = np.linspace(1, 0, min(j, k)); e[j:] = 0; put(mus, t0, m * e)

MINOR = [('D5', 2), ('A4', 2), ('F4', 2), ('D4', 2), ('G4', 3), ('F4', 1), ('D4', 4)]
if THIRD:
    part(0, 10.5, 66, ['Am', 'Em', 'F', 'Am'], pad=.07, bass=.14, arp=.04, fade=(.05, .3))
    part(10.5, 20.1, 104, ['Am', 'Dm', 'Am', 'Em'], arp=.08, bass=.18, hats=.028, fade=(.1, .2))
    part(20.15, 25.7, 66, ['Dm', 'A'], bass=.18, drums=.3, pad=.05, fade=(.05, .15))
    part(25.75, 30.6, 72, ['F', 'C', 'Dm'], pad=.075, bass=.13, tune=OSTREL, tg=.05, duty=.5, fade=(.1, 1.2))
elif SECOND:
    part(0, 14.5, 104, ['Dm', 'Bb', 'F', 'C'], arp=.075, bass=.19, hats=.028, fade=(.02, .1))
    part(14.6, 18.2, 60, ['Dm'], pad=.1, bass=.15, fade=(.05, .2))
    part(18.2, 24.5, 112, ['C', 'Am', 'F', 'G'], arp=.075, bass=.18, hats=.028, tune=CALDER, tg=.055, fade=(.05, .2))
    part(24.55, 38.7, 60, ['Dm', 'Bb', 'Gm', 'A'], pad=.08, bass=.17, drums=.18, arp=.04, fade=(.3, .4))
    part(38.75, 44.6, 72, ['F', 'C', 'Dm', 'Bb'], pad=.075, bass=.13, tune=OSTREL, tg=.055, duty=.5, fade=(.1, 1.2))
elif SHORT:
    part(0, 5.25, 96, ['F', 'C'], arp=.08, bass=.19, hats=.025, tune=OSTREL, tg=.06, duty=.5, fade=(.02, .06))
    part(6.4, 26.2, 60, ['Dm', 'Bb', 'Gm', 'A'], pad=.08, bass=.16, drums=.16, arp=.04, fade=(.3, .5))
    part(47.3, 56.5, 50, ['Dm', 'Gm'], pad=.085, bass=.19, drums=.2, fade=(.3, .8))
    part(56.6, 62.3, 60, ['F', 'C'], pad=.07, bass=.1, tune=OSTREL, tg=.055, duty=.5, fade=(.3, 1.2))
else:
    part(0, 12.4, 88, ['F', 'C', 'Dm', 'Bb'], arp=.10, bass=.20, pad=.05, tune=OSTREL, tg=.055, duty=.5, beats=4)
    part(12.4, 18.25, 88, ['Dm', 'Bb'], arp=.11, bass=.22, hats=.03, pad=.06, step=.25, fade=(.05, .05))
    part(18.25, 23.9, 60, ['Dm'], pad=.13, bass=.2, tune=[('D4', 4), ('C4', 4)], tg=.05, fade=(.02, 1.2))
    part(24, 40.2, 88, ['F', 'Dm', 'Bb', 'C'], arp=.09, bass=.17, hats=.018, fade=(.3, .5))
    part(40.25, 59.7, 92, ['F', 'Bb', 'Dm', 'C'], bass=.2, pad=.07, hats=.02, tune=OSTREL, tg=.075, duty=.5, fade=(.1, .5))
    part(59.7, 75.7, 112, ['C', 'Am', 'F', 'G'], arp=.08, bass=.2, hats=.03, tune=CALDER, tg=.07, duty=.25, fade=(.1, .4))
    part(75.7, 80.4, 70, ['Am', 'Em'], bass=.16, pad=.08, tune=[('E5', 1), ('C5', 1), ('A4', 2)], tg=.05, fade=(.05, 1.))
    part(80.4, 102.6, 80, ['Dm9', 'Bb', 'Gm', 'Am'], arp=.085, pad=.05, fade=(.5, 1.))
    part(102.6, 113.2, 66, ['F', 'Dm', 'Bb', 'C'], pad=.08, bass=.12, tune=[('C5', 3), ('D5', 1), ('F5', 4), ('E5', 2), ('C5', 2), ('A4', 4)], tg=.05, duty=.5, fade=(.8, .6))
    part(113.2, 122.1, 88, ['Dm', 'Bb', 'Dm', 'A'], arp=.08, bass=.18, hats=.022, step=.25, fade=(.1, .4))
    part(122.1, 128.4, 56, ['Dm'], pad=.12, bass=.2, fade=(.4, .4))
    part(128.4, 134.5, 80, ['F', 'Bb', 'Dm', 'C'], pad=.05, bass=.1, tune=OSTREL, tg=.05, duty=.5, fade=(.5, 1.2))
    part(134.5, 142.4, 72, ['Dm'], pad=.09, drums=.34, fade=(.1, .6))
    part(142.4, 149.9, 66, ['Bb', 'F'], arp=.06, pad=.08, bass=.14, fade=(.3, 2.2))
    # year 117: thin, gone before Asta speaks, and nothing until the harvest fails
    part(915.4, 936.6, 60, ['Dm', 'Bb', 'Gm', 'Dm'], arp=.055, pad=.07, bass=.12, tune=MINOR, tg=.045, duty=.5, fade=(1., 8.))
    part(973.4, 992.9, 46, ['Dm', 'Gm'], pad=.075, bass=.2, fade=(2., 3.))
    part(994.4, 1003.2, 60, ['Dm9'], tune=[('C5', 1), ('A4', 1), ('F4', 1), ('A4', 1), ('Bb4', 2), ('A4', 4)], tg=.06, duty=.5, fade=(.1, 1.5))
    WARM = [('A4', 2), ('C5', 1), ('Bb4', 1), ('A4', 2), ('F4', 2), ('G4', 2), ('Bb4', 1), ('A4', 1), ('G4', 4)]
    # alone
    part(149.9, 175.0, 80, ['F', 'Dm', 'Bb', 'C'], arp=.07, bass=.14, pad=.05, tune=WARM, tg=.04, duty=.5, fade=(.4, .8))
    part(175.1, 191.2, 92, ['F', 'Bb', 'Dm', 'C'], bass=.19, hats=.02, pad=.05, tune=OSTREL, tg=.065, duty=.5, fade=(.1, .6))
    part(191.2, 219.4, 58, ['Dm', 'Bb', 'Gm', 'Dm'], pad=.10, bass=.16, drums=.16, fade=(.3, 1.6))
    part(230.2, 235.6, 92, ['F', 'Bb'], bass=.15, pad=.05, tune=OSTREL, tg=.05, duty=.5, fade=(.2, .7))
    part(235.65, 255.2, 66, ['Am', 'Em', 'F', 'Am'], pad=.08, bass=.14, tune=[('E5', 1), ('C5', 1), ('A4', 2), ('B4', 3), ('G4', 1)], tg=.042, fade=(.4, 1.))
    part(255.3, 278.9, 60, ['Dm', 'Bb', 'Gm', 'A'], arp=.05, pad=.08, bass=.13, tune=MINOR, tg=.04, duty=.5, fade=(.4, 1.))
    part(279, 294, 76, ['Am', 'F', 'Dm', 'Em'], pad=.06, bass=.14, tune=CALDER, tg=.032, fade=(.2, 1.))
    part(294.1, 304.6, 60, ['Am', 'F'], pad=.08, arp=.05, bass=.1, fade=(.3, .8))
    part(304.7, 322.8, 112, ['C', 'Am', 'F', 'G'], arp=.07, bass=.19, hats=.03, tune=CALDER, tg=.06, fade=(.1, .4))
    part(322.8, 345.1, 92, ['F', 'Dm', 'Bb', 'C'], arp=.08, bass=.17, hats=.02, step=.25, fade=(.1, .8))
    part(345.2, 364.2, 72, ['F', 'C', 'Dm', 'Bb'], arp=.055, pad=.07, bass=.13, tune=OSTREL, tg=.055, duty=.5, fade=(.3, 1.6))
    # discovery
    part(364.6, 395.1, 72, ['Dm9', 'Bb', 'Gm', 'Am'], arp=.08, pad=.05, bass=.1, fade=(1.2, .8))
    part(395.2, 405.8, 66, ['F', 'Bb', 'F', 'C'], pad=.08, bass=.12, tune=WARM, tg=.05, duty=.5, fade=(.4, .8))
    part(405.9, 421.2, 84, ['Dm', 'Bb', 'F', 'C'], arp=.055, bass=.15, hats=.015, fade=(.2, .5))
    part(421.3, 448.2, 104, ['Am', 'Dm', 'Am', 'Em'], arp=.075, bass=.18, hats=.026, fade=(.1, .5))
    part(448.3, 472.3, 84, ['Dm', 'C', 'Bb', 'C'], bass=.19, pad=.06, drums=.17, arp=.05, fade=(.1, .7))
    part(472.4, 489.8, 60, ['Dm', 'Bb', 'Gm', 'F'], pad=.09, bass=.13, arp=.04, fade=(.3, 1.4))
    # neighbours
    part(490, 517.4, 100, ['F', 'C', 'Bb', 'C'], arp=.06, bass=.18, hats=.022, tune=CALDER, tg=.05, duty=.5, fade=(.5, .9))
    part(517.7, 529.3, 62, ['Dm', 'Bb', 'Gm', 'C'], pad=.08, bass=.13, tune=OSTREL, tg=.035, duty=.5, fade=(.3, .5))
    part(529.4, 542.4, 88, ['Dm', 'Bb', 'C', 'Dm'], bass=.19, arp=.06, hats=.018, fade=(.1, .4))
    part(542.5, 549.2, 56, ['Gm', 'Dm'], pad=.09, bass=.13, fade=(.3, .8))
    part(549.3, 562.9, 66, ['Dm', 'Dm', 'Bb', 'A'], bass=.17, drums=.24, pad=.05, fade=(.2, .4))
    part(562.9, 567.2, 66, ['F'], pad=.07, tune=WARM, tg=.045, duty=.5, fade=(.1, .3))
    part(567.2, 570.5, 66, ['A'], pad=.09, drums=.36, fade=(.05, .15)) # and stops: the two graves have none
    part(592.3, 610.5, 62, ['Dm', 'Bb', 'Dm', 'A'], pad=.08, bass=.15, drums=.16, fade=(1., .8))
    part(610.6, 625.3, 66, ['Gm', 'Bb', 'Dm', 'C'], pad=.07, bass=.12, arp=.045, fade=(.3, .7))
    part(625.45, 638.3, 92, ['F', 'C', 'Bb', 'C'], arp=.055, bass=.16, hats=.016, tune=OSTREL, tg=.045, duty=.5, fade=(.3, .7))
    part(638.4, 658.9, 72, ['Am', 'F', 'Dm', 'Em'], pad=.07, bass=.14, arp=.045, tune=[('E5', 1), ('C5', 1), ('A4', 2), ('B4', 3), ('G4', 1)], tg=.04, fade=(.2, 1.))
    # one country: the music goes with the border
    part(659.4, 669.9, 66, ['F', 'C', 'Bb'], pad=.08, bass=.13, tune=WARM, tg=.04, duty=.5, fade=(.4, .06))
    part(674.8, 694.8, 88, ['Dm', 'Bb', 'F', 'C'], arp=.075, bass=.17, hats=.02, fade=(.2, .6))
    part(694.9, 711.5, 66, ['Am', 'Dm', 'F', 'C'], pad=.07, bass=.12, arp=.035, fade=(.3, .6))
    part(711.6, 726.8, 84, ['F', 'Dm', 'Bb', 'C'], bass=.17, arp=.06, hats=.018, fade=(.2, .5))
    part(726.9, 747.6, 72, ['Dm', 'Bb', 'Gm', 'C'], arp=.06, pad=.05, bass=.13, fade=(.3, .6))
    part(747.7, 770, 80, ['F', 'C', 'Dm', 'Bb'], bass=.16, pad=.05, arp=.045, hats=.014, fade=(.2, .5))
    part(770.1, 779.3, 96, ['F', 'C', 'Bb', 'C'], arp=.06, bass=.18, hats=.022, tune=OSTREL, tg=.06, duty=.5, fade=(.1, .25))
    # the drought: less and less of it
    part(787, 812.6, 50, ['Dm', 'Gm', 'Dm', 'Bb'], pad=.08, bass=.12, tune=MINOR, tg=.03, duty=.5, fade=(2., 1.))
    part(812.7, 829.7, 60, ['Dm', 'Bb', 'Gm', 'A'], pad=.07, bass=.16, drums=.15, fade=(.4, .6))
    part(829.8, 847.5, 66, ['Am', 'Dm', 'Am', 'Em'], bass=.16, arp=.05, pad=.05, fade=(.2, .8))
    part(847.7, 853.9, 72, ['F', 'Bb'], pad=.07, bass=.11, tune=WARM, tg=.045, duty=.5, fade=(.4, .8))
    part(854, 870.9, 50, ['Gm', 'Dm'], pad=.075, bass=.11, fade=(.4, 3.))
    part(876.3, 897.2, 46, ['Dm9'], tune=[('D5', 3), ('A4', 3), ('F4', 4), (None, 2)], tg=.035, duty=.5, fade=(.4, 3.))
    part(904.95, 915.2, 60, ['F', 'Bb', 'C'], arp=.05, pad=.06, bass=.1, tune=OSTREL, tg=.05, duty=.5, fade=(.5, 1.))
    # after
    part(1003.4, 1023, 50, ['Dm', 'Gm', 'Bb', 'Dm'], pad=.075, bass=.11, fade=(1.5, 1.))
    part(1023.1, 1040.1, 56, ['Bb', 'Dm', 'Gm', 'C'], pad=.07, bass=.12, tune=MINOR, tg=.03, duty=.5, fade=(.6, .8))
    part(1040.2, 1059.6, 66, ['Dm', 'Bb', 'F', 'C'], bass=.15, arp=.045, pad=.05, fade=(.4, 1.))
    part(1072.9, 1092.2, 54, ['Dm', 'Bb', 'Gm', 'A'], pad=.075, bass=.11, fade=(.8, 2.5))
    part(1093, 1104.3, 66, ['Bb', 'F', 'C'], pad=.09, arp=.06, bass=.14, tune=WARM, tg=.065, duty=.5, fade=(1.2, 1.))
    # half and half
    part(1104.4, 1127.2, 92, ['F', 'Bb', 'Dm', 'C'], arp=.055, bass=.19, hats=.022, pad=.05, tune=OSTREL, tg=.065, duty=.5, fade=(.1, .6))
    part(1127.3, 1148.4, 76, ['F', 'C', 'Dm', 'Bb'], pad=.07, bass=.14, arp=.05, tune=WARM, tg=.055, duty=.5, fade=(.3, .7))
    part(1148.5, 1192.5, 88, ['Dm', 'Bb', 'F', 'C'], arp=.075, bass=.16, hats=.018, fade=(.1, .8))
    part(1192.6, 1206.6, 60, ['Bb', 'Gm', 'Dm'], pad=.08, bass=.11, fade=(.4, 1.))
    part(1206.7, 1218, 56, ['Dm', 'Bb'], pad=.07, arp=.04, fade=(.5, 1.))
    part(1218.1, 1237, 96, ['F', 'C', 'Bb', 'C'], arp=.06, bass=.17, hats=.02, tune=CALDER, tg=.05, duty=.5, fade=(.2, .5))
    part(1237.1, 1254.7, 72, ['Am', 'F', 'Dm', 'C'], pad=.06, bass=.14, arp=.045, fade=(.2, .8))
    part(1254.8, 1275.5, 60, ['F', 'Dm', 'Bb', 'C'], pad=.08, bass=.12, tune=OSTREL, tg=.05, duty=.5, fade=(.6, 2.2)) # ends on C, still asking

# ---- effects, from what each shot holds
FILM = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"console.log(JSON.stringify((await import('{H}/world/{'short-c' if THIRD else 'short-b' if SECOND else 'short' if SHORT else 'film'}.js')).{'SHORTC' if THIRD else 'SHORTB' if SECOND else 'SHORT' if SHORT else 'FILM'}))"], capture_output=True, text=True, check=True).stdout)
def bed(t0, t1, make, g):
    n = int((t1 - t0 + .3) * SR); a = make(n); a = a / (np.abs(a).max() + 1e-9); k = int(.3 * SR); a[:k] *= np.linspace(0, 1, k); a[-k:] *= np.linspace(1, 0, k); put(fx, t0, a, g)
slow = lambda n, f, lo: lo + (1 - lo) * np.interp(np.arange(n) / SR, np.arange(int(n / SR * f) + 3) / f, rng.random(int(n / SR * f) + 3))
wind = lambda n: band(rng.standard_normal(n), 180, 700) * slow(n, .7, .25)
water = lambda n: band(rng.standard_normal(n), 500, 2600) * slow(n, 6, .6)
def crackle(n):
    a = np.zeros(n)
    for i in rng.integers(0, max(1, n - 2000), int(n / SR * 7)): k = rng.integers(60, 500); a[i:i + k] += rng.standard_normal(k) * np.exp(-np.arange(k) / k * 5) * rng.random()
    return a + .06 * band(rng.standard_normal(n), 100, 400)
def cricket(n): t = np.arange(n) / SR; return np.sin(6.283 * 4300 * t) * np.clip(np.sin(6.283 * 27 * t), 0, 1) * (np.sin(6.283 * 1.1 * t) > .1) * slow(n, .5, .3)
def step_(): k = int(.09 * SR); return band(rng.standard_normal(k), 250, 1100) * env(k, .002, .02)
def blip(a='C6', b='G6'): return np.concatenate([pulse(a, .045, .5, .1), pulse(b, .1, .5, .05)])
def chirp(): k = int(.08 * SR); t = np.arange(k) / SR; f = 2600 + 900 * rng.random(); return np.sin(6.283 * (f * t + 5000 * t * t)) * np.sin(np.pi * t / t[-1]) ** 2
for s in FILM:
    a, b = s['from'], s['to']
    if b < A or a > B: continue
    if s.get('dust') or s.get('mood') == 'bleak': bed(a, b, wind, .13)
    if s['id'] in ('f05', 'f17', 'b01', 'b05', 'b16', 'c02', 'c26', 'i15'): bed(a, b, water, .045)
    if s['id'] == 'e01': bed(a, b, water, .015)
    if s.get('rain'): bed(a, b, lambda n: band(rng.standard_normal(n), 900, 5200) * slow(n, 1.5, .8) + .5 * band(rng.standard_normal(n), 200, 700), .085)
    if s.get('mood') == 'night' and not s.get('dry') and s['id'][0] in 'abci' and not any(u[0] == 'dim' for u in s.get('ui', [])): bed(a, b, cricket, .018)
    if s.get('flames'): bed(a, b, crackle, .09)
    if s.get('mood') == 'room' and (a > CLOCK(780) or SHORT): bed(a, b, lambda n: band(rng.standard_normal(n), 60, 200), .02)
    if s.get('mood') in ('day', 'dawn') and s.get('birds'): [put(fx, a + x + j * .13, chirp(), .035) for x in np.arange(.6, b - a, 2.3) for j in range(int(rng.integers(2, 4)))]
    w = [p for p in s.get('people', []) if p.get('path')]
    for i, p in enumerate(w[:3]):
        t = p['path'][0][0] + i * .11
        while t < min(p['path'][-1][0], b - a): put(fx, a + t, step_(), .10 / (1 + i * .5)); t += .36
    for u in s.get('ui', []):
        if not isinstance(u[0], (int, float)): continue
        t, k, r = a + u[0], u[2], u[3:]
        if k in ('label', 'big') and u[0] > 0: put(fx, t, blip(), .05)
        if k == 'crowd' and len(r) < 5: [put(fx, t + j * .08, pulse('E6', .02, .5, .02), .03) for j in range(20)]
        if k == 'grid': [put(fx, t + j * .066, pulse('C6', .02, .5, .02), .03) for j in range(25)]; put(fx, t + 2.4, pulse('D3', .5, .25, .2), .10)
        if k == 'strike': put(fx, t + r[3], band(rng.standard_normal(9000), 1500, 6000) * env(9000, .01, .05), .22)
        if k == 'print': [put(fx, t + j * .07, pulse('A5', .015, .5, .02), .03) for j in range(16)]; put(fx, t + 1.2, drum(), .3)
        if k == 'file': [put(fx, t + x[0], blip('G5', 'C6'), .05) for x in r[3]]
        if k == 'line': [put(fx, t + x[0], pulse('D3' if len(x) > 4 else 'G5', .3, .25, .12), .10 if len(x) > 4 else .04) for x in r[1]]
        if k == 'menu': [put(fx, t + x[0], pulse('A3' if x[1] == 3 else 'E5', .12, .25, .08), .06) for x in r[5]]
        if k == 'who': put(fx, t + .02, blip('G5', 'D6'), .05); [put(fx, t + r[6] + j * .35 if len(r) > 6 else t + 1 + j * .35, pulse('D3' if '*' in x else 'A5', .12, .5, .06), .035 if '*' not in x else .09) for j, x in enumerate(r[3] if len(r) > 3 else [])]
        if k == 'score': [put(fx, t + t0 + j / max(6, n / 1.2), pulse('D4', .04, .25, .03), .045) for t0, n in r for j in range(n)]
        if k == 'toll': [put(fx, t + t0 + j * d, pulse('D4', .04, .25, .03), .035) for t0, n, *q in (r[1], r[2]) for d in [min(1 / 6, (q or [1.6])[0] / n)] for j in range(n)]
        if k == 'pops': [put(fx, t + j * .06, pulse('C6', .02, .5, .02), .025) for j in range(40)]
        if k == 'part': put(fx, t + r[4], pulse('D3', .6, .25, .3), .12)
        if k == 'strips': [put(fx, t + x[0] + j * .055, pulse('G5', .015, .5, .02), .02) for x in r[0] for j in range(30)]; [put(fx, t + x[0] + v / 60, pulse('D3', .12, .25, .08), .06) for x in r[0] for v in x[3]]
        if k == 'ideas': [put(fx, t + x[0] + v / 60, blip('E6', 'A6'), .035) for x in r[0] for v in x[3]]
        if k == 'split': [put(fx, t + x[0], pulse('A4', .2, .25, .12), .07) for x in r[1] if x[0] > 0]
        if k == 'meter': [put(fx, t + x[0], np.concatenate([pulse(q, .05, .25, .06) for q in ('A4', 'C5', 'E5')][::1 if j == 0 or x[1] > r[1][j - 1][1] else -1]), .06) for j, x in enumerate(r[1]) if x[0] > 0]
        if k == 'versus': [put(fx, t + x[0], blip('G5', 'C6'), .055) for x in r[0] if x[0] > 0]
        if k == 'says': put(fx, t, blip('E5', 'G5'), .05)
        if k == 'tree': [put(fx, t + x[0], pulse('A4', .1, .5, .08), .05) for c in r[0] for x in c[2] if x[0] >= 0]
        if k == 'years': [put(fx, t + j * .12, pulse('G5', .02, .5, .02), .02) for j in range(int(r[2] / .12))]
    if s.get('border'): t = a + s['border'][1]; put(fx, t, np.concatenate([pulse(x, .09, .25, .2) for x in ('A5', 'E5', 'C5', 'A4', 'D4')]), .11); put(fx, t + .45, drum(), .5)

# ---- voice, and the music stepping back under it
duck = np.zeros(N + SR)
for l in json.load(open(f'{H}/{"shortc-" if THIRD else "shortb-" if SECOND else "short-" if SHORT else ""}timing.json')):
    if 'text' not in l or l['t'] + l['d'] < A or l['t'] > B: continue
    a, sr = sf.read(f"{D}/{l['i']:03d}.wav"); n = len(a) * SR // sr; X = np.fft.rfft(a); Y = np.zeros(n // 2 + 1, complex); Y[:len(X)] = X[:len(Y)]; a = np.fft.irfft(Y, n) * SR / sr
    a *= .11 / np.sqrt(np.mean(a[np.abs(a) > .01] ** 2)) # every line as loud as the next
    if l['thought']: a = band(a, 160, 3400) * 1.25; e = np.zeros(n + SR // 2); [e.__setitem__(slice(int(q * SR), int(q * SR) + n), e[int(q * SR):int(q * SR) + n] + a * g) for q, g in ((0, 1), (.09, .28), (.19, .13))]; a = e
    put(vox, l['t'], a); put(duck, l['t'] - .15, np.ones(n + int(.35 * SR)))
k = int(.18 * SR); c = np.cumsum(np.concatenate([np.zeros(k), np.minimum(duck, 1), np.zeros(k)])); duck = (c[2 * k:] - c[:-2 * k])[:N + SR] / (2 * k)
if len(sys.argv) > 5: sf.write(sys.argv[5], np.stack([mus[:N], fx[:N], vox[:N]], 1), SR, subtype='FLOAT') # the three parts, to measure
mix = mus * (1 - .5 * duck) * 1.15 + fx * (1 - .3 * duck) + vox * 1.6
mix = mix[:N]; mix = np.tanh(mix * .95); sf.write(OUT, mix, SR)
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); print(OUT, 'music', db(mus[:N]), 'fx', db(fx[:N]), 'voice', db(vox[:N]), 'dB, peak', round(np.abs(mix).max(), 2))
