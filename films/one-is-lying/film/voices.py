"""voices.py: the six voices, through OpenRouter (the last Short's voice tool). The key is added to requests by the environment; it is never in here.
  take            three takes of every part into voices/raw/, with word times and a listener's notes
  cut             the chosen takes (PICK) into voices/<line>.wav, trimmed and levelled, and voices/index.json for captions and mouths"""
import base64, json, os, re, subprocess, sys, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)) + '/voices'; R = D + '/raw'; SR = 44100; API = 'https://openrouter.ai/api/v1/'
DRY = ' Deadpan and level, almost flat, like someone who hopes there are no more questions. Not a cartoon, not a trailer voice, no laughing, no singing.'
PARTS = {  # part: voice, direction, its lines in order
 'narrator': ('Schedar', 'Dry, calm, deadpan narrator of a tiny mystery, talking to one person. Level and matter-of-fact, never winking. Brisk, with a clear pause between paragraphs.', {
   'open1': 'One of these five is lying.', 'open2': 'You have thirty seconds.', 'snow': 'The snow stopped at midnight.', 'stole': 'Then someone stole the bell.', 'last': 'Last chance.', 'nobody': 'Nobody sat in that boat last night.', 'hiding': 'But someone else is hiding something...'}),
 'baker': ('Sulafat', 'A tired, warm village baker, a woman in her forties, giving a statement.' + DRY, {'baker': 'I was baking all night.'}),
 'blacksmith': ('Orus', 'A big, slow blacksmith with a very deep voice, giving a statement.' + DRY, {'blacksmith': 'I never left my forge.'}),
 'fisherman': ('Algenib', 'An old fisherman with a gravelly, weathered voice, giving a statement.' + DRY, {'fisherman': 'I was out in my boat till dawn.'}),
 'grandmother': ('Gacrux', 'A very old, small, slightly creaky grandmother, giving a statement.' + DRY, {'grandmother': "I didn't hear a thing."}),
 'kid': ('Leda', 'An eight-year-old child with a small, high, plain voice, giving a statement.' + DRY, {'kid': 'I saw a lantern go by the lake.'})}
PICK = {p: 1 for p in PARTS}
def post(path, body):
    r = urllib.request.Request(API + path, json.dumps(body).encode(), {'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r, timeout=180) as f: return f.read()
    except urllib.error.HTTPError as e: sys.exit(f'{path}: {e.code} {e.read()[:300]}')
def mp3(w): return base64.b64encode(subprocess.run(['ffmpeg', '-v', 'error', '-i', w, '-ac', '1', '-ar', '24000', '-b:a', '96k', '-f', 'mp3', '-'], capture_output=True, check=True).stdout).decode()
def take(job):
    p, n = job; voice, how, lines = PARTS[p]; f = f'{R}/{p}-{n}'; text = '\n\n'.join(lines.values())
    pcm = post('audio/speech', {'model': 'google/gemini-3.8-flash-tts', 'voice': voice, 'input': text, 'instructions': how, 'response_format': 'pcm'})
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', f + '.flac'], input=pcm, check=True); a = {'data': mp3(f + '.flac'), 'format': 'mp3'}
    w = json.loads(post('audio/transcriptions', {'model': 'elevenlabs/scribe-v3', 'input_audio': a, 'response_format': 'verbose_json', 'timestamp_granularities': ['word']}))
    words = [[x['word'].strip(), x['start'], x['end']] for x in w['words'] if x['word'].strip()]; json.dump(words, open(f + '.json', 'w'))
    ask = f'One take for an animated Short. Wanted: {how}\nScript: {text}\nListen closely. Reply ONLY JSON: {{"fits_character":0-10,"deadpan":0-10,"human":0-10,"apparent_age_and_gender":"","word_errors":[],"artifacts":[],"note":"max 25 words"}}'
    note = json.loads(post('chat/completions', {'model': 'google/gemini-3.8-flash', 'max_tokens': 4000, 'messages': [{'role': 'user', 'content': [{'type': 'text', 'text': ask}, {'type': 'input_audio', 'input_audio': a}]}]}))['choices'][0]['message']['content']
    return f"{p}-{n} {len(pcm) / 48000:.2f}s | {' '.join(x[0] for x in words)}\n   {re.sub(r'\s+', ' ', note)}"
def cut():
    index = {}
    for p, (_, _, lines) in PARTS.items():
        f = f'{R}/{p}-{PICK[p]}'; words = json.load(open(f + '.json')); fx = 'highpass=f=85,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=2.5,acompressor=threshold=-24dB:ratio=2.5:attack=5:release=120'
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f + '.flac', '-af', fx, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout, '<i2') / 32768; q = 0
        for k, line in lines.items():
            W = words[q:q + len(line.split())]; q += len(W); plain = lambda s: re.sub(r"[^a-z']", '', s.lower())
            if [plain(w[0]) for w in W] != [plain(w) for w in line.split()]: sys.exit(f'{k}: heard {[w[0] for w in W]}')
            lo = words[q - len(W) - 1][2] if q > len(W) else 0; hi = words[q][1] if q < len(words) else len(x) / SR; a = max(W[0][1] - 0.06, (lo + W[0][1]) / 2); b = min(W[-1][2] + 0.16, (hi + W[-1][2]) / 2 if q < len(words) else hi)
            y = x[int(a * SR):int(b * SR)].copy(); e = np.array([np.mean(y[i:i + 2205] ** 2) for i in range(0, len(y) - 2205, 2205)]); y *= 0.13 / np.sqrt(e[e > e.max() * .05].mean()); y[:530] *= np.linspace(0, 1, 530); y[-2200:] *= np.linspace(1, 0, 2200); y = np.tanh(y)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', '-bitexact', f'{D}/{k}.wav'], input=(y * 32767).astype('<i2').tobytes(), check=True)
            env = [float(np.sqrt(np.mean(y[i:i + 1470] ** 2))) for i in range(0, len(y), 1470)]; index[k] = {'len': round(len(y) / SR, 3), 'words': [[w, round(max(0, s - a), 3), round(t - a, 3)] for w, s, t in W], 'env': [round(v / max(env), 2) for v in env]}; print(k, index[k]['len'])
    json.dump(index, open(D + '/index.json', 'w'), separators=(',', ':'))
if __name__ == '__main__':
    if sys.argv[1:] == ['cut']: cut()
    elif sys.argv[1:2] == ['take']:
        os.makedirs(R, exist_ok=True); who = sys.argv[2:] or list(PARTS)
        with ThreadPoolExecutor(4) as ex: [print(r) for r in ex.map(take, [(p, n) for p in who for n in (1, 2, 3)])]
    else: print(__doc__)
