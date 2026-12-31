"""Joins board.json (frame, first words of its narration, camera) with timing.json -> storyboard.json"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(f'{H}/timing.json')); out = []; sec = None; last = -1
for l in L:
    if 'section' in l: sec = l['section']
    else: l['sec'] = sec
V = [l for l in L if 'text' in l]
for shot, start, cam in json.load(open(f'{H}/board.json')):
    m = [l for l in V if l['text'].startswith(start)]
    assert len(m) == 1, (shot, start, len(m))
    l = m[0]; print(shot, '%d:%02d' % (l['t'] // 60, l['t'] % 60), '' if l['t'] > last else '  <-- out of order'); last = l['t']
    out.append({'shot': shot, 'time': '%d:%02d' % (l['t'] // 60, l['t'] % 60), 'sec': l['sec'], 'who': l['who'], 'line': l['text'], 'cam': cam})
json.dump(out, open(f'{H}/storyboard.json', 'w'), ensure_ascii=False, indent=1)
