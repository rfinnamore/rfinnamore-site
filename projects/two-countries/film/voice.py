"""Voices the script with ElevenLabs through OpenRouter. The key is read from OPENROUTER_KEY_FILE and never written anywhere.
usage: voice.py <george|chris> <out folder> [script.txt] [--max dollars] [--dry]     a line already voiced with the same words, voice and direction is kept"""
import re, sys, os, json, hashlib, subprocess, time, threading, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); arg = sys.argv[1:]; DRY = '--dry' in arg; CAP = float(arg[arg.index('--max') + 1]) if '--max' in arg else 1.3
pos = [a for i, a in enumerate(arg) if a[:2] != '--' and (i == 0 or arg[i - 1] != '--max')]; WHO, OUT = pos[:2]; SCRIPT = pos[2] if len(pos) > 2 else 'script.txt'; os.makedirs(OUT, exist_ok=True)
NARR = {'george': 'elevenlabs/eleven-v3', 'chris': 'elevenlabs/eleven-v4'}[WHO]; CAST = 'elevenlabs/eleven-v4-turbo'; PRICE = {'elevenlabs/eleven-v3': 8e-5, 'elevenlabs/eleven-v4': 8e-5, CAST: 4e-5}
V = {'ASTA': 'lily', 'CORA': 'matilda', 'AUD': 'jessica', 'DELIA': 'sarah', 'MARCUS': 'bill', 'HALE': 'roger', 'GILES': 'callum', 'SIV': 'laura', 'EFFIE': 'bella'}
# how a line is said, by the words it starts with; the rest are read as they come. The words themselves are never changed
HOW = json.load(open(H + '/directions.json'))
L = [m.groups() for l in open(f'{H}/{SCRIPT}') if (m := re.match(r'(N|' + '|'.join(V) + r')( \(thought\))?: (.*)', l.strip()))]; jobs = []; used = set()
for i, (w, th, x) in enumerate(L):
    k = next((k for k in HOW if x.startswith(k)), None); used.add(k); d = HOW[k] if k else 'quietly' if th else ''; m, v = (NARR, WHO) if w == 'N' else (CAST, V[w]); said = (f'[{d}] ' if d else '') + x
    f = f'{OUT}/{i:03d}'; tag = hashlib.md5(f'{m}{v}{said}'.encode()).hexdigest()
    if not (os.path.exists(f + '.wav') and os.path.exists(f + '.tag') and open(f + '.tag').read() == tag): jobs.append((f, m, v, said, tag))
cost = sum(len(j[3]) * PRICE[j[1]] for j in jobs); print(f'{len(L)} lines, {len(jobs)} to voice, ${cost:.2f}'); print('directions not used here:', [k for k in HOW if k not in used])
if DRY: sys.exit()
if cost > CAP: sys.exit(f'over the ${CAP} limit, nothing sent')
KEY = open(os.environ['OPENROUTER_KEY_FILE']).read().strip()
def go(j):
    f, m, v, said, tag = j; q = urllib.request.Request('https://openrouter.ai/api/v1/audio/speech', json.dumps({'model': m, 'voice': v, 'input': said, 'response_format': 'mp3'}).encode(), {'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json'})
    for k in range(5):
        try: b = urllib.request.urlopen(q, timeout=180).read(); break
        except urllib.error.HTTPError as e:
            t = e.read(); busy = b'in_flight' in t # credit held for requests still settling
            if not (busy or e.code in (429, 500, 502, 503)) or k == 4: return f'{f} {e.code} {t[:200]}'
            time.sleep(125 if busy else 3 * (k + 1))
    open(f + '.mp3', 'wb').write(b); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f + '.mp3', '-ar', '44100', '-ac', '1', f + '.wav'], check=True); open(f + '.tag', 'w').write(tag)
with ThreadPoolExecutor(int(os.environ.get("AT_ONCE", 5))) as p: bad = [r for r in p.map(go, jobs) if r]
print('voiced', len(jobs) - len(bad)); [print('FAILED', b) for b in bad]; sys.exit(bool(bad))
